import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "next-i18next/pages";

export type SpeechStatus = "idle" | "loading" | "ready" | "playing" | "error";
export type SpeechSource = "ai" | "browser" | null;

export type StyleOptionId = (typeof STYLE_OPTIONS)[number]["id"];

export type StyleOption = {
  id: StyleOptionId;
  label: string;
  value: string;
};

export type VoiceOption = {
  id: string;
  label: string;
  value: string;
  hintKey: string;
  hint: string;
};

const STYLE_OPTIONS = [
  { id: "bold" },
  { id: "warm" },
  { id: "elegant" },
  { id: "formal" },
] as const;

const VOICE_OPTIONS = [
  {
    id: "charon",
    value: "Charon",
    hintKey: "aiSpeech.voiceCharonHint",
  },
  {
    id: "kore",
    value: "Kore",
    hintKey: "aiSpeech.voiceKoreHint",
  },
  {
    id: "zephyr",
    value: "Zephyr",
    hintKey: "aiSpeech.voiceZephyrHint",
  },
  {
    id: "aoede",
    value: "Aoede",
    hintKey: "aiSpeech.voiceAoedeHint",
  },
] as const;

const DAILY_CHAR_LIMIT = 1000;
const API_KEY_STORAGE_KEY = "ai_speech_api_key";

type SpeechErrorDetails = {
  cooldownSeconds?: number;
  message: string;
  shouldFallbackToBrowser?: boolean;
};

export function isStyleOptionId(value: string): value is StyleOptionId {
  return STYLE_OPTIONS.some((style) => style.id === value);
}

function getStyleKey(id: StyleOptionId, suffix: "Label" | "Value") {
  const capitalized = `${id[0].toUpperCase()}${id.slice(1)}`;

  return `aiSpeech.style${capitalized}${suffix}` as const;
}

function getVoiceKey(id: string, suffix: "Label" | "Hint") {
  const capitalized = `${id[0].toUpperCase()}${id.slice(1)}`;

  return `aiSpeech.voice${capitalized}${suffix}` as const;
}

function parseSpeechError(
  message: string,
  t: (key: string, options?: Record<string, unknown>) => string
): SpeechErrorDetails {
  const retryMatch = message.match(/Please retry in ([\d.]+)s/i);
  const quotaExceeded =
    /quota exceeded|rate limit|exceeded your current quota/i.test(message);

  if (quotaExceeded) {
    const retrySeconds = retryMatch
      ? Math.max(1, Math.ceil(Number.parseFloat(retryMatch[1])))
      : undefined;

    return {
      cooldownSeconds: retrySeconds,
      message:
        typeof retrySeconds === "number"
          ? t("aiSpeech.quotaRetryError", { seconds: retrySeconds })
          : t("aiSpeech.quotaError"),
      shouldFallbackToBrowser: true,
    };
  }

  return { message };
}

async function fetchAudio(
  text: string,
  voice: string,
  style: string,
  apiKey: string | null,
  retryCount = 0
): Promise<Blob> {
  try {
    const response = await fetch("/api/ai-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        voice,
        style,
        apiKey,
      }),
    });

    if (!response.ok) {
      let message = "Could not connect to the speech server.";
      const shouldRetry =
        response.status >= 500 ||
        response.status === 429 ||
        response.status === 0;

      try {
        const errorResponse = (await response.json()) as { error?: string };
        message = errorResponse.error ?? message;
      } catch {}

      if (shouldRetry && retryCount < 5) {
        const delay = Math.pow(2, retryCount) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return fetchAudio(text, voice, style, apiKey, retryCount + 1);
      }

      throw new Error(message);
    }

    return response.blob();
  } catch (error) {
    console.error(error);
    throw error;
  }
}

function pickBrowserVoice(
  voices: SpeechSynthesisVoice[],
  language: string
) {
  const normalizedLanguage = language.toLowerCase();

  return (
    voices.find((voice) => voice.lang.toLowerCase() === normalizedLanguage) ??
    voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(normalizedLanguage.split("-")[0])
    ) ??
    voices[0] ??
    null
  );
}

export function useAiSpeech() {
  const { t, i18n } = useTranslation("common");
  const [text, setText] = useState("");
  const [selectedStyle, setSelectedStyle] = useState<StyleOptionId>(
    STYLE_OPTIONS[0].id
  );
  const [selectedVoice, setSelectedVoice] = useState(VOICE_OPTIONS[0].value);
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [speechSource, setSpeechSource] = useState<SpeechSource>(null);
  const [browserVoiceLabel, setBrowserVoiceLabel] = useState("");
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>(
    []
  );
  const [dailyCharsRemaining, setDailyCharsRemaining] =
    useState(DAILY_CHAR_LIMIT);
  const [storedApiKey, setStoredApiKey] = useState("");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isApiKeyReady, setIsApiKeyReady] = useState(false);
  const latestAudioUrlRef = useRef<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const shouldAutoplayRef = useRef(false);

  const styleOptions = useMemo<StyleOption[]>(
    () =>
      STYLE_OPTIONS.map((style) => ({
        id: style.id,
        label: t(`${getStyleKey(style.id, "Label")}`),
        value: t(`${getStyleKey(style.id, "Value")}`),
      })),
    [t]
  );

  const voiceOptions = useMemo<VoiceOption[]>(
    () =>
      VOICE_OPTIONS.map((voice) => ({
        id: voice.id,
        value: voice.value,
        hintKey: voice.hintKey,
        label: t(`${getVoiceKey(voice.id, "Label")}`),
        hint: t(voice.hintKey),
      })),
    [t]
  );

  const currentStyle = useMemo(
    () =>
      styleOptions.find((style) => style.id === selectedStyle)?.value ??
      styleOptions[0].value,
    [selectedStyle, styleOptions]
  );

  const currentStyleLabel =
    styleOptions.find((style) => style.id === selectedStyle)?.label ??
    styleOptions[0].label;

  const selectedVoiceOption =
    voiceOptions.find((voice) => voice.value === selectedVoice) ??
    voiceOptions[0];

  const currentVoiceLabel =
    speechSource === "browser"
      ? browserVoiceLabel || t("aiSpeech.fallbackVoice")
      : selectedVoiceOption.label;

  const currentVoiceHint =
    speechSource === "browser"
      ? t("aiSpeech.fallbackVoiceHint")
      : selectedVoiceOption.hint;

  const hasCustomApiKey = storedApiKey.trim().length > 0;
  const canUseSystemQuota = !hasCustomApiKey;
  const isDailyLimitReached = canUseSystemQuota
    ? text.trim().length > dailyCharsRemaining
    : false;

  const samplePrompts = useMemo(
    () => [
      t("aiSpeech.quickFill1"),
      t("aiSpeech.quickFill2"),
      t("aiSpeech.quickFill3"),
    ],
    [t]
  );

  const previewSummary = useMemo(() => {
    const shortText = text.trim().slice(0, 140);

    if (!shortText) {
      return t("aiSpeech.outputEmpty");
    }

    return `${t("aiSpeech.outputTemplatePrefix")} "${shortText}${
      text.trim().length > 140 ? "..." : ""
    }"`;
  }, [t, text]);

  const sourceLabel = useMemo(() => {
    if (speechSource === "browser") {
      return t("aiSpeech.sourceBrowser");
    }

    if (speechSource === "ai") {
      return t("aiSpeech.sourceAi");
    }

    return t("aiSpeech.sourcePending");
  }, [speechSource, t]);

  useEffect(() => {
    latestAudioUrlRef.current = audioUrl;
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (latestAudioUrlRef.current) {
        URL.revokeObjectURL(latestAudioUrlRef.current);
      }

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const refreshQuota = useCallback(async () => {
    if (!canUseSystemQuota) {
      setDailyCharsRemaining(DAILY_CHAR_LIMIT);
      return;
    }

    try {
      const response = await fetch("/api/ai-speech");

      if (!response.ok) {
        return;
      }

      const payload = (await response.json()) as {
        limit?: number;
        remaining?: number;
        used?: number;
      };

      setDailyCharsRemaining(
        typeof payload.remaining === "number"
          ? payload.remaining
          : DAILY_CHAR_LIMIT
      );
    } catch (error) {
      console.error(error);
    }
  }, [canUseSystemQuota]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void refreshQuota();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [refreshQuota]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const savedKey = window.localStorage.getItem(API_KEY_STORAGE_KEY) ?? "";
      setStoredApiKey(savedKey);
      setApiKeyInput(savedKey);
      setIsApiKeyReady(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setCooldownSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [cooldownSeconds]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    const loadVoices = () => {
      setBrowserVoices(window.speechSynthesis.getVoices());
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  const clearAudioUrl = () => {
    setAudioUrl((currentAudioUrl) => {
      if (currentAudioUrl) {
        URL.revokeObjectURL(currentAudioUrl);
      }

      return null;
    });
  };

  const persistApiKey = (nextKey: string) => {
    setStoredApiKey(nextKey);
    setApiKeyInput(nextKey);
    window.localStorage.setItem(API_KEY_STORAGE_KEY, nextKey);
  };

  const handleOpenApiKeyModal = () => {
    setApiKeyInput(storedApiKey);
    setIsApiKeyModalOpen(true);
  };

  const handleCloseApiKeyModal = () => {
    setIsApiKeyModalOpen(false);
  };

  const handleSaveApiKey = () => {
    persistApiKey(apiKeyInput.trim());
    setIsApiKeyModalOpen(false);
    void refreshQuota();
  };

  const handleClearApiKey = () => {
    persistApiKey("");
    setIsApiKeyModalOpen(false);
    void refreshQuota();
  };

  const playBrowserSpeech = (content: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      throw new Error(t("aiSpeech.browserUnsupportedError"));
    }

    const speechSynthesisApi = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(content);
    const selectedBrowserVoice = pickBrowserVoice(
      browserVoices,
      i18n.language
    );

    speechSynthesisApi.cancel();

    if (selectedBrowserVoice) {
      utterance.voice = selectedBrowserVoice;
      utterance.lang = selectedBrowserVoice.lang;
      setBrowserVoiceLabel(selectedBrowserVoice.name);
    } else {
      utterance.lang = i18n.language;
      setBrowserVoiceLabel(t("aiSpeech.fallbackVoice"));
    }

    utterance.onstart = () => {
      setStatus("playing");
    };

    utterance.onend = () => {
      speechUtteranceRef.current = null;
      setStatus("ready");
    };

    utterance.onerror = () => {
      speechUtteranceRef.current = null;
      setStatus("error");
      setErrorMessage(
        `${t("aiSpeech.failedError")} ${t("aiSpeech.browserPlaybackError")}`
      );
    };

    speechUtteranceRef.current = utterance;
    speechSynthesisApi.speak(utterance);
  };

  const handleGenerate = async () => {
    const trimmedText = text.trim();
    const trimmedTextLength = trimmedText.length;

    if (!trimmedText) {
      setStatus("error");
      setErrorMessage(t("aiSpeech.emptyError"));
      return;
    }

    if (canUseSystemQuota && trimmedTextLength > dailyCharsRemaining) {
      setStatus("error");
      setErrorMessage(
        t("aiSpeech.dailyLimitExceeded", {
          remaining: dailyCharsRemaining,
          limit: DAILY_CHAR_LIMIT,
        })
      );
      return;
    }

    if (cooldownSeconds > 0) {
      setStatus("error");
      setErrorMessage(
        t("aiSpeech.cooldownError", { seconds: cooldownSeconds })
      );
      return;
    }

    setErrorMessage("");
    setNoticeMessage("");
    setStatus("loading");
    shouldAutoplayRef.current = true;
    setSpeechSource(null);

    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    try {
      const audioBlob = await fetchAudio(
        trimmedText,
        selectedVoice,
        currentStyle,
        hasCustomApiKey ? storedApiKey : null
      );
      const nextAudioUrl = URL.createObjectURL(audioBlob);

      setAudioUrl((currentAudioUrl) => {
        if (currentAudioUrl) {
          URL.revokeObjectURL(currentAudioUrl);
        }

        return nextAudioUrl;
      });
      setBrowserVoiceLabel("");
      setSpeechSource("ai");
      if (canUseSystemQuota) {
        void refreshQuota();
      }
      setStatus("ready");
    } catch (error) {
      const rawMessage =
        error instanceof Error ? error.message : t("aiSpeech.failedError");
      const parsedError = parseSpeechError(rawMessage, t);

      if (parsedError.shouldFallbackToBrowser) {
        try {
          clearAudioUrl();
          playBrowserSpeech(trimmedText);
          shouldAutoplayRef.current = false;
          setSpeechSource("browser");
          setCooldownSeconds(parsedError.cooldownSeconds ?? 0);
          setNoticeMessage(t("aiSpeech.browserFallbackNotice"));
          setErrorMessage("");
          if (canUseSystemQuota) {
            void refreshQuota();
          }
          setStatus("ready");
          return;
        } catch (browserError) {
          const browserMessage =
            browserError instanceof Error
              ? browserError.message
              : t("aiSpeech.browserUnsupportedError");

          setErrorMessage(`${t("aiSpeech.failedError")} ${browserMessage}`);
        }
      }

      clearAudioUrl();
      shouldAutoplayRef.current = false;
      setSpeechSource(null);
      setStatus("error");
      setCooldownSeconds(parsedError.cooldownSeconds ?? 0);
      setErrorMessage(`${t("aiSpeech.failedError")} ${parsedError.message}`);
    }
  };

  const handleAudioReady = () => {
    const audioPlayer = audioPlayerRef.current;

    if (!audioPlayer || !shouldAutoplayRef.current) {
      return;
    }

    const playPromise = audioPlayer.play();

    if (playPromise) {
      playPromise.catch(() => {
        setStatus("ready");
      });
    }

    shouldAutoplayRef.current = false;
  };

  const handleAudioPlay = () => {
    setStatus("playing");
  };

  const handleAudioPause = () => {
    if (audioUrl) {
      setStatus("ready");
    }
  };

  const handleAudioEnded = () => {
    setStatus("ready");
  };

  const handleStop = () => {
    const audioPlayer = audioPlayerRef.current;

    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.currentTime = 0;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    speechUtteranceRef.current = null;
    shouldAutoplayRef.current = false;

    if (audioUrl || speechSource === "browser") {
      setStatus("ready");
      return;
    }

    setStatus("idle");
  };

  const retryCountdownLabel =
    cooldownSeconds > 0
      ? t("aiSpeech.retryCountdown", { seconds: cooldownSeconds })
      : "";

  return {
    audioPlayerRef,
    audioUrl,
    apiKeyInput,
    canUseSystemQuota,
    browserAudioUnavailableDescription: t(
      "aiSpeech.browserAudioUnavailableDescription"
    ),
    browserAudioUnavailableTitle: t("aiSpeech.browserAudioUnavailableTitle"),
    browserPlaybackDescription: t("aiSpeech.browserPlaybackDescription"),
    browserPlaybackTitle: t("aiSpeech.browserPlaybackTitle"),
    browserVoiceLabel,
    cooldownSeconds,
    handleApiKeyModalClose: handleCloseApiKeyModal,
    handleApiKeyModalOpen: handleOpenApiKeyModal,
    handleApiKeySave: handleSaveApiKey,
    handleApiKeyClear: handleClearApiKey,
    dailyCharsLabel: t("aiSpeech.dailyCharsLabel"),
    dailyCharsNote: t("aiSpeech.dailyCharsNote"),
    dailyCharsUnit: t("aiSpeech.dailyCharsUnit"),
    dailyCharsRemaining,
    hasCustomApiKey,
    currentStyleLabel,
    currentVoiceHint,
    currentVoiceLabel,
    errorMessage,
    generateLabel: t("aiSpeech.generate"),
    handleAudioReady,
    handleAudioEnded,
    handleAudioPause,
    handleAudioPlay,
    handleGenerate,
    handleStop,
    loadingLabel: t("aiSpeech.preparing"),
    isApiKeyModalOpen,
    isApiKeyReady,
    apiKeyLabel: t("aiSpeech.apiKeyLabel"),
    apiKeyGuideTitle: t("aiSpeech.apiKeyGuideTitle"),
    apiKeyGuideDescription: t("aiSpeech.apiKeyGuideDescription"),
    apiKeyModalTitle: t("aiSpeech.apiKeyModalTitle"),
    apiKeyModalDescription: t("aiSpeech.apiKeyModalDescription"),
    apiKeyInputLabel: t("aiSpeech.apiKeyInputLabel"),
    apiKeyInputPlaceholder: t("aiSpeech.apiKeyInputPlaceholder"),
    apiKeySaveLabel: t("aiSpeech.apiKeySaveLabel"),
    apiKeyClearLabel: t("aiSpeech.apiKeyClearLabel"),
    apiKeyCancelLabel: t("aiSpeech.apiKeyCancelLabel"),
    apiKeyStoredLabel: t("aiSpeech.apiKeyStoredLabel"),
    apiKeySystemLabel: t("aiSpeech.apiKeySystemLabel"),
    noticeMessage,
    output: {
      outputHelper: t("aiSpeech.outputHelper"),
      outputSubtitle: t("aiSpeech.outputSubtitle"),
      outputTitle: t("aiSpeech.outputTitle"),
      previewSummaryLabel: t("aiSpeech.previewSummary"),
      selectedStyleLabel: t("aiSpeech.selectedStyle"),
      selectedVoiceLabel: t("aiSpeech.selectedVoice"),
      sourceAi: t("aiSpeech.sourceAi"),
      sourceBrowser: t("aiSpeech.sourceBrowser"),
      sourceLabel: t("aiSpeech.sourceLabel"),
      sourcePending: t("aiSpeech.sourcePending"),
      status,
    },
    panel: {
      panelBadge: t("aiSpeech.panelBadge"),
      panelStatus: t("aiSpeech.panelStatus"),
      panelTitle: t("aiSpeech.panelTitle"),
      textLabel: t("aiSpeech.textLabel"),
      textPlaceholder: t("aiSpeech.textPlaceholder"),
      voiceLabel: t("aiSpeech.voiceLabel"),
      styleLabel: t("aiSpeech.styleLabel"),
      stopLabel: t("aiSpeech.stop"),
      retryCountdownLabel,
    },
    previewSummary,
    prompt: {
      quickFill1: t("aiSpeech.quickFill1"),
      quickFill2: t("aiSpeech.quickFill2"),
      quickFill3: t("aiSpeech.quickFill3"),
      quickFillTitle: t("aiSpeech.quickFillTitle"),
      prompts: samplePrompts,
    },
    selectedStyle,
    selectedVoice,
    isDailyLimitReached,
    setSelectedStyle,
    setSelectedVoice,
    setText,
    sourceLabel,
    speechSource,
    status,
    styleOptions,
    text,
    t,
    voiceOptions,
    setApiKeyInput,
  };
}
