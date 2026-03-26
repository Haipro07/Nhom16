import type { GetStaticProps } from "next";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "next-i18next/pages";

import { getStaticTranslationProps } from "@/lib/get-static-translation-props";

type VoiceOption = {
  label: string;
  value: string;
  hint: string;
};

const API_KEY = "AIzaSyCT_LK7DIsCReaNQmqtqliCuZft0lSO0p4";

const STYLE_OPTIONS: VoiceOption[] = [
  {
    label: "Bold and cinematic",
    value: "Hào hùng, mạnh mẽ như một bản tuyên ngôn",
    hint: "Strong, declarative delivery",
  },
  {
    label: "Deep and reflective",
    value: "Trầm mặc, sâu lắng, mang hơi thở của thời gian",
    hint: "Calm and thoughtful delivery",
  },
  {
    label: "Warm storytelling",
    value: "Truyền cảm, ấm áp, như đang kể chuyện cổ tích",
    hint: "Soft and expressive delivery",
  },
  {
    label: "Formal and historic",
    value: "Trang trọng, từ tốn, giọng đọc của nhà sử học",
    hint: "Clear and deliberate delivery",
  },
];

const VOICE_OPTIONS: VoiceOption[] = [
  {
    label: "Charon",
    value: "Charon",
    hint: "Male - deep",
  },
  {
    label: "Kore",
    value: "Kore",
    hint: "Female - crisp",
  },
  {
    label: "Zephyr",
    value: "Zephyr",
    hint: "Male - warm",
  },
  {
    label: "Aoede",
    value: "Aoede",
    hint: "Female - expressive",
  },
];

const SAMPLE_PROMPTS = [
  "Welcome to our platform. This is your AI speech preview.",
  "Please convert this product message into a natural spoken voice.",
  "Create a short voice introduction for a video presentation.",
];

function pcmToWav(pcmData: Int16Array, sampleRate: number) {
  const buffer = new ArrayBuffer(44 + pcmData.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, string: string) => {
    for (let index = 0; index < string.length; index++) {
      view.setUint8(offset + index, string.charCodeAt(index));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 32 + pcmData.length * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, pcmData.length * 2, true);

  for (let index = 0; index < pcmData.length; index++) {
    view.setInt16(44 + index * 2, pcmData[index], true);
  }

  return new Blob([buffer], { type: "audio/wav" });
}

async function fetchAudio(
  text: string,
  voice: string,
  style: string,
  retryCount = 0
): Promise<Blob> {
  const fullPrompt = `${style}: ${text}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: fullPrompt }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voice },
              },
            },
          },
        }),
      }
    );

    if (!response.ok) {
      if (retryCount < 5) {
        const delay = Math.pow(2, retryCount) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return fetchAudio(text, voice, style, retryCount + 1);
      }

      throw new Error("Could not connect to the speech server.");
    }

    const result = await response.json();
    const audioData = result.candidates?.[0]?.content?.parts?.[0]?.inlineData;

    if (!audioData) {
      throw new Error("Audio data is empty.");
    }

    const binaryString = atob(audioData.data);
    const bytes = new Uint8Array(binaryString.length);

    for (let index = 0; index < binaryString.length; index++) {
      bytes[index] = binaryString.charCodeAt(index);
    }

    const pcm16 = new Int16Array(bytes.buffer);
    const sampleRate = Number.parseInt(
      audioData.mimeType?.match(/rate=(\d+)/)?.[1] ?? "24000",
      10
    );

    return pcmToWav(pcm16, Number.isNaN(sampleRate) ? 24000 : sampleRate);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export default function AiSpeechPage() {
  const { t } = useTranslation("common");
  const [text, setText] = useState("");
  const [selectedStyle, setSelectedStyle] = useState(STYLE_OPTIONS[0].value);
  const [selectedVoice, setSelectedVoice] = useState(VOICE_OPTIONS[0].value);
  const [status, setStatus] = useState<
    "idle" | "loading" | "ready" | "playing" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const shouldAutoplayRef = useRef(false);

  const currentStyle =
    STYLE_OPTIONS.find((style) => style.value === selectedStyle)?.value ??
    STYLE_OPTIONS[0].value;

  const selectedVoiceMeta = useMemo(
    () =>
      VOICE_OPTIONS.find((voice) => voice.value === selectedVoice) ??
      VOICE_OPTIONS[0],
    [selectedVoice]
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

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const handleGenerate = async () => {
    const trimmedText = text.trim();

    if (!trimmedText) {
      setStatus("error");
      setErrorMessage(t("aiSpeech.emptyError"));
      return;
    }

    setErrorMessage("");
    setStatus("loading");
    shouldAutoplayRef.current = true;

    try {
      const audioBlob = await fetchAudio(
        trimmedText,
        selectedVoice,
        currentStyle
      );
      const nextAudioUrl = URL.createObjectURL(audioBlob);

      setAudioUrl((currentAudioUrl) => {
        if (currentAudioUrl) {
          URL.revokeObjectURL(currentAudioUrl);
        }

        return nextAudioUrl;
      });
      setStatus("ready");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("aiSpeech.failedError");

      setAudioUrl((currentAudioUrl) => {
        if (currentAudioUrl) {
          URL.revokeObjectURL(currentAudioUrl);
        }

        return null;
      });
      shouldAutoplayRef.current = false;
      setStatus("error");
      setErrorMessage(`${t("aiSpeech.failedError")} ${message}`);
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

  const handleStop = () => {
    const audioPlayer = audioPlayerRef.current;

    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.currentTime = 0;
    }

    shouldAutoplayRef.current = false;

    if (audioUrl) {
      setStatus("ready");
      return;
    }

    setStatus("idle");
  };

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[26rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.2),_transparent_40%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.24),_transparent_34%)]" />

      <section className="mx-auto w-full max-w-6xl px-4 pb-8 pt-10 sm:px-6 sm:pb-12 sm:pt-16">
        <div className="space-y-8">
          <div className="rounded-[2rem] border border-sky-100 bg-white p-5 shadow-[0_24px_80px_rgba(14,165,233,0.12)] backdrop-blur sm:p-7">
            <div className="rounded-[1.75rem] border border-sky-100 bg-white p-5 text-zinc-950 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-100 pb-5">
                <div>
                  <p className="text-xs uppercase text-sky-500">
                    {t("aiSpeech.panelBadge")}
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">
                    {t("aiSpeech.panelTitle")}
                  </h2>
                </div>
                <div className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                  {t("aiSpeech.panelStatus")}
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="speech-text"
                    className="mb-2 block text-sm font-medium text-zinc-700"
                  >
                    {t("aiSpeech.textLabel")}
                  </label>
                  <textarea
                    id="speech-text"
                    rows={7}
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    className="w-full rounded-[1.4rem] border border-sky-100 bg-zinc-50 px-4 py-4 text-sm leading-7 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white"
                    placeholder={t("aiSpeech.textPlaceholder")}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="speech-style"
                      className="mb-2 block text-sm font-medium text-zinc-700"
                    >
                      {t("aiSpeech.styleLabel")}
                    </label>
                    <div className="relative">
                      <select
                        id="speech-style"
                        value={selectedStyle}
                        onChange={(event) => setSelectedStyle(event.target.value)}
                        className="w-full appearance-none rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 pr-14 text-sm text-zinc-900 outline-none transition focus:border-sky-400 focus:bg-white cursor-pointer"
                      >
                        {STYLE_OPTIONS.map((style) => (
                          <option
                            key={style.value}
                            value={style.value}
                            className="text-zinc-950"
                          >
                            {style.label}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-base text-sky-500">
                        ▾
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="speech-voice"
                      className="mb-2 block text-sm font-medium text-zinc-700"
                    >
                      {t("aiSpeech.voiceLabel")}
                    </label>
                    <div className="relative">
                      <select
                        id="speech-voice"
                        value={selectedVoice}
                        onChange={(event) => setSelectedVoice(event.target.value)}
                        className="w-full appearance-none rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 pr-14 text-sm text-zinc-900 outline-none transition focus:border-sky-400 focus:bg-white cursor-pointer"
                      >
                        {VOICE_OPTIONS.map((voice) => (
                          <option
                            key={voice.value}
                            value={voice.value}
                            className="text-zinc-950"
                          >
                            {voice.label}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-base text-sky-500">
                        ▾
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={status === "loading"}
                    className="inline-flex items-center justify-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {status === "loading" ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        {t("aiSpeech.preparing")}
                      </span>
                    ) : status === "playing" ? (
                      t("aiSpeech.playing")
                    ) : (
                      t("aiSpeech.generate")
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex items-center justify-center rounded-full border border-sky-100 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
                  >
                    {t("aiSpeech.stop")}
                  </button>
                </div>

                {errorMessage ? (
                  <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {errorMessage}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-sky-200 bg-white px-4 py-2 text-sm font-medium text-sky-700 shadow-sm backdrop-blur">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
              {t("aiSpeech.toolBadge")}
            </div>

            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-zinc-950 sm:text-5xl lg:text-6xl">
                {t("aiSpeech.title")}
              </h1>
              <p className="max-w-2xl text-base leading-8 text-zinc-600 sm:text-lg">
                {t("aiSpeech.description")}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm backdrop-blur">
                <p className="text-2xl font-semibold text-zinc-950">
                  {t("aiSpeech.inputTitle")}
                </p>
                <p className="mt-2 text-sm leading-7 text-zinc-500">
                  {t("aiSpeech.inputDescription")}
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm backdrop-blur">
                <p className="text-2xl font-semibold text-zinc-950">
                  {t("aiSpeech.optionsTitle")}
                </p>
                <p className="mt-2 text-sm leading-7 text-zinc-500">
                  {t("aiSpeech.optionsDescription")}
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-sky-100 bg-white p-5 shadow-sm backdrop-blur">
                <p className="text-2xl font-semibold text-zinc-950">
                  {t("aiSpeech.resultTitle")}
                </p>
                <p className="mt-2 text-sm leading-7 text-zinc-500">
                  {t("aiSpeech.resultDescription")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[2rem] border border-sky-100 bg-white p-6 shadow-[0_18px_60px_rgba(14,165,233,0.10)] backdrop-blur">
            <p className="text-sm font-semibold uppercase text-sky-500">
              {t("aiSpeech.quickFillTitle")}
            </p>
            <div className="mt-5 space-y-3">
              {SAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setText(prompt)}
                  className="w-full rounded-[1.5rem] border border-sky-100 bg-sky-50 px-4 py-4 text-left text-sm leading-7 text-zinc-700 transition-colors hover:bg-sky-100"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-sky-100 bg-white p-6 text-zinc-900 shadow-[0_24px_80px_rgba(14,165,233,0.10)]">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-100 pb-5">
              <div>
                <p className="text-sm font-semibold uppercase text-sky-500">
                  {t("aiSpeech.outputTitle")}
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  {t("aiSpeech.outputSubtitle")}
                </h2>
              </div>
              <div className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                {status}
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-4">
                <p className="text-xs uppercase text-sky-500">
                  {t("aiSpeech.selectedStyle")}
                </p>
                <p className="mt-3 text-sm leading-7 text-zinc-700">
                  {selectedStyle}
                </p>
              </div>

              <div className="rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-4">
                <p className="text-xs uppercase text-sky-500">
                  {t("aiSpeech.selectedVoice")}
                </p>
                <p className="mt-3 text-sm leading-7 text-zinc-700">
                  {selectedVoiceMeta.label}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {selectedVoiceMeta.hint}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-5">
              <p className="text-xs uppercase text-sky-500">
                {t("aiSpeech.previewSummary")}
              </p>
              <p className="mt-3 text-sm leading-8 text-zinc-700">
                {previewSummary}
              </p>
            </div>

            <div className="mt-4 rounded-[1.5rem] border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-5">
              <p className="text-sm leading-8 text-zinc-700">
                {t("aiSpeech.outputHelper")}
              </p>

              {audioUrl ? (
                <div className="mt-4">
                  <audio
                    ref={audioPlayerRef}
                    controls
                    src={audioUrl}
                    className="w-full"
                    key={audioUrl}
                    onLoadedData={handleAudioReady}
                    onPlay={() => setStatus("playing")}
                    onPause={() => {
                      if (audioUrl) {
                        setStatus("ready");
                      }
                    }}
                    onEnded={() => setStatus("ready")}
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
