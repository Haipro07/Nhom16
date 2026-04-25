import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "next-i18next/pages";
import { useRouter } from "next/router";

import {
  decodeRsaShareState,
  encodeRsaShareState,
} from "@/lib/rsa-share-state";

type RsaOperationMode =
  | "rsa-sign"
  | "rsa-verify"
  | "rsa-encrypt"
  | "rsa-decrypt";
type DataEncoding = "utf8" | "hex" | "base64";
type SignatureEncoding = "hex" | "base64";
type SignatureAlgorithm =
  | "md5"
  | "sha1"
  | "sha224"
  | "sha256"
  | "sha384"
  | "sha512"
  | "ripemd160";
type EncryptionAlgorithm =
  | "pkcs1"
  | "oaep-sha1"
  | "oaep-sha224" | "oaep-sha256" | "oaep-sha384" | "oaep-sha512";

type OperationResponse = {
  output?: string;
  valid?: boolean;
  error?: string;
};

type SavedRsaDecryptPreset = {
  id: string;
  name: string;
  input: string;
  key: string;
  passphrase: string;
  inputEncoding: DataEncoding;
  outputEncoding: DataEncoding;
  encryptionAlgorithm: EncryptionAlgorithm;
  savedAt: string;
  output?: string;
  valid?: boolean;
  error?: string;
};

const DATA_ENCODINGS: DataEncoding[] = ["utf8", "hex", "base64"];
const SIGNATURE_ENCODINGS: SignatureEncoding[] = ["base64", "hex"];
const SIGNATURE_ALGORITHMS: SignatureAlgorithm[] = [
  "sha256",
  "sha384",
  "sha512",
  "sha224",
  "sha1",
  "md5",
  "ripemd160",
];
const ENCRYPTION_ALGORITHMS: EncryptionAlgorithm[] = [
  "pkcs1",
  "oaep-sha1",
  "oaep-sha224",
  "oaep-sha256",
  "oaep-sha384",
  "oaep-sha512",
];

const RSA_DECRYPT_PRESETS_STORAGE_KEY = "rsa-decrypt-presets";

type Props = {
  mode: RsaOperationMode;
};

type RsaOperationShareState = {
  input: string;
  key: string;
  signature: string;
  passphrase: string;
  inputEncoding: DataEncoding;
  outputEncoding: DataEncoding;
  signatureEncoding: SignatureEncoding;
  signatureAlgorithm: SignatureAlgorithm;
  encryptionAlgorithm: EncryptionAlgorithm;
  autoUpdate: boolean;
  output: string;
  verifyResult: boolean | null;
  error: string;
};

export function RsaOperationStudio({ mode }: Props) {
  const router = useRouter();
  const { t } = useTranslation("common");
  const [input, setInput] = useState(getDefaultInput(mode));
  const [key, setKey] = useState(getDefaultKey(mode));
  const [signature, setSignature] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [inputEncoding, setInputEncoding] = useState<DataEncoding>(
    mode === "rsa-decrypt" ? "base64" : "utf8",
  );
  const [outputEncoding, setOutputEncoding] = useState<DataEncoding>(
    mode === "rsa-decrypt" ? "utf8" : "base64",
  );
  const [signatureEncoding, setSignatureEncoding] =
    useState<SignatureEncoding>("base64");
  const [signatureAlgorithm, setSignatureAlgorithm] =
    useState<SignatureAlgorithm>("sha256");
  const [encryptionAlgorithm, setEncryptionAlgorithm] =
    useState<EncryptionAlgorithm>("oaep-sha256");
  const [autoUpdate, setAutoUpdate] = useState(false);
  const [output, setOutput] = useState("");
  const [verifyResult, setVerifyResult] = useState<null | boolean>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savedPresets, setSavedPresets] = useState<SavedRsaDecryptPreset[]>([]);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [selectedPresetId, setSelectedPresetId] = useState("");
  const [saveModalError, setSaveModalError] = useState("");
  const [isPending, startTransition] = useTransition();
  const hasHydratedRef = useRef(false);
  const skipAutoRunRef = useRef(false);

  const isVerifyMode = mode === "rsa-verify";
  const isSignMode = mode === "rsa-sign";
  const isEncryptMode = mode === "rsa-encrypt";
  const isDecryptMode = mode === "rsa-decrypt";
  const settingsKey = useMemo(
    () =>
      JSON.stringify({
        input,
        key,
        signature,
        passphrase,
        inputEncoding,
        outputEncoding,
        signatureEncoding,
        signatureAlgorithm,
        encryptionAlgorithm,
      }),
    [
      encryptionAlgorithm,
      input,
      inputEncoding,
      key,
      outputEncoding,
      passphrase,
      signature,
      signatureAlgorithm,
      signatureEncoding,
    ],
  );
  const canRun =
    Boolean(input.trim()) &&
    Boolean(key.trim()) &&
    (!isVerifyMode || Boolean(signature.trim()));
  const outputEncodingOptions =
    isSignMode || isEncryptMode ? SIGNATURE_ENCODINGS : DATA_ENCODINGS;
  const currentDecryptPreset = useMemo(
    () => savedPresets.find((preset) => preset.id === selectedPresetId) ?? null,
    [savedPresets, selectedPresetId],
  );

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice("");
    }, 1500);
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showNotice(t("aiDeveloper.copyLinkSuccessLabel"));
    } catch {
      setNotice("");
    }
  };

  const persistSavedPresets = (nextPresets: SavedRsaDecryptPreset[]) => {
    setSavedPresets(nextPresets);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        RSA_DECRYPT_PRESETS_STORAGE_KEY,
        JSON.stringify(nextPresets),
      );
    }
  };

  const applySavedPreset = (preset: SavedRsaDecryptPreset) => {
    setInput(preset.input);
    setKey(preset.key);
    setPassphrase(preset.passphrase);
    setInputEncoding(preset.inputEncoding);
    setOutputEncoding(preset.outputEncoding);
    setEncryptionAlgorithm(preset.encryptionAlgorithm);
    setPresetName(preset.name);
    setSelectedPresetId(preset.id);
    setSaveModalError("");
  };

  const handleOpenSaveModal = () => {
    if (!isDecryptMode) {
      return;
    }

    setPresetName(currentDecryptPreset?.name ?? "");
    setSelectedPresetId("");
    setSaveModalError("");
    setIsSaveModalOpen(true);
  };

  const handleCloseSaveModal = () => {
    setIsSaveModalOpen(false);
    setSaveModalError("");
  };

  const handlePresetSelection = (presetId: string) => {
    setSelectedPresetId(presetId);

    if (!presetId) {
      setPresetName("");
      setSaveModalError("");
      return;
    }

    const preset = savedPresets.find((item) => item.id === presetId);

    if (preset) {
      applySavedPreset(preset);
    }
  };

  const handleDeletePreset = () => {
    if (!selectedPresetId) {
      return;
    }

    const nextPresets = savedPresets.filter(
      (preset) => preset.id !== selectedPresetId,
    );
    persistSavedPresets(nextPresets);

    const nextPreset = nextPresets[0] ?? null;

    if (nextPreset) {
      applySavedPreset(nextPreset);
      setSelectedPresetId(nextPreset.id);
    } else {
      setSelectedPresetId("");
      setPresetName("");
    }

    setSaveModalError("");
    showNotice(t("aiDeveloper.rsaDecryptDeleteSuccessLabel"));
  };

  const handleSavePreset = () => {
    if (!isDecryptMode) {
      return;
    }

    const name = presetName.trim();

    if (!name) {
      setSaveModalError(t("aiDeveloper.rsaDecryptSaveNameRequiredError"));
      return;
    }

    const existingPreset = savedPresets.find((preset) => preset.name === name);
    const nextPreset: SavedRsaDecryptPreset = {
      id: existingPreset?.id ?? createPresetId(),
      name,
      input,
      key,
      passphrase,
      inputEncoding,
      outputEncoding,
      encryptionAlgorithm,
      savedAt: new Date().toISOString(),
    };

    const nextPresets = upsertPreset(savedPresets, nextPreset);
    persistSavedPresets(nextPresets);
    setSelectedPresetId(nextPreset.id);
    setPresetName(name);
    setSaveModalError("");
    setIsSaveModalOpen(false);
    showNotice(t("aiDeveloper.rsaDecryptSaveSuccessLabel"));
  };

  const requestRun = async () => {
    if (!canRun) {
      setError(t("aiDeveloper.rsaOperationRequiredError"));
      setOutput("");
      setVerifyResult(null);
      return;
    }

    setError("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/rsa/operate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            operation: getOperationName(mode),
            input,
            inputEncoding,
            outputEncoding,
            key,
            signature,
            signatureEncoding,
            signatureAlgorithm,
            encryptionAlgorithm,
            passphrase,
          }),
        });

        const payload = (await response.json()) as OperationResponse;

        if (!response.ok) {
          throw new Error(payload.error ?? "RSA operation failed");
        }

        setError("");

        if (isVerifyMode) {
          setVerifyResult(Boolean(payload.valid));
          setOutput("");
        } else {
          setOutput(payload.output ?? "");
          setVerifyResult(null);
        }
      } catch (nextError) {
        setOutput("");
        setVerifyResult(null);
        setError(
          nextError instanceof Error && nextError.message
            ? nextError.message
            : t("aiDeveloper.rsaOperationError"),
        );
      }
    });
  };

  const runEffect = useEffectEvent(async () => {
    await requestRun();
  });

  useEffect(() => {
    if (!router.isReady || hasHydratedRef.current) {
      return;
    }

    hasHydratedRef.current = true;
    const stateParam =
      new URLSearchParams(window.location.search).get("state") ?? "";

    if (!stateParam) {
      return;
    }

    const decodedState =
      decodeRsaShareState<RsaOperationShareState>(stateParam);

    if (!decodedState) {
      return;
    }

    setInput(decodedState.input);
    setKey(decodedState.key);
    setSignature(decodedState.signature);
    setPassphrase(decodedState.passphrase);
    setInputEncoding(decodedState.inputEncoding);
    setOutputEncoding(decodedState.outputEncoding);
    setSignatureEncoding(decodedState.signatureEncoding);
    setSignatureAlgorithm(decodedState.signatureAlgorithm);
    setEncryptionAlgorithm(decodedState.encryptionAlgorithm);
    setAutoUpdate(
      decodedState.output || decodedState.verifyResult !== null
        ? false
        : decodedState.autoUpdate,
    );
    setOutput(decodedState.output);
    setVerifyResult(decodedState.verifyResult);
    setError(decodedState.error);
    skipAutoRunRef.current = true;
  }, [router.isReady]);

  useEffect(() => {
    if (!isDecryptMode) {
      return;
    }

    try {
      const rawValue =
        window.localStorage.getItem(RSA_DECRYPT_PRESETS_STORAGE_KEY) ?? "[]";
      const parsedValue = JSON.parse(rawValue) as unknown;

      if (!Array.isArray(parsedValue)) {
        return;
      }

      const nextPresets = parsedValue.filter(isSavedPreset);
      setSavedPresets(nextPresets);
      setSelectedPresetId("");
    } catch {
      // Handle parsing errors or corrupted data in localStorage
      setSavedPresets([]);
    }
  }, [isDecryptMode]);

  useEffect(() => {
    if (!hasHydratedRef.current) {
      return;
    }

    const state = encodeRsaShareState({
      input,
      key,
      signature,
      passphrase,
      inputEncoding,
      outputEncoding,
      signatureEncoding,
      signatureAlgorithm,
      encryptionAlgorithm,
      autoUpdate,
      output,
      verifyResult,
      error,
    } satisfies RsaOperationShareState);
    const url = new URL(window.location.href);

    if (url.searchParams.get("state") === state) {
      return;
    }

    url.searchParams.set("state", state);
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [
    autoUpdate,
    encryptionAlgorithm,
    error,
    input,
    inputEncoding,
    key,
    output,
    outputEncoding,
    passphrase,
    signature,
    signatureAlgorithm,
    signatureEncoding,
    verifyResult,
  ]);

  useEffect(() => {
    if (!autoUpdate) {
      return;
    }

    if (skipAutoRunRef.current) {
      skipAutoRunRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      void runEffect();
    }, 150);

    return () => {
      window.clearTimeout(timer);
    };
  }, [autoUpdate, settingsKey]);

  const handleCopy = async () => {
    if (!output) {
      return;
    }

    try {
      await navigator.clipboard.writeText(output);
      showNotice(t("aiDeveloper.copySuccessLabel"));
    } catch {
      setNotice("");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
      <section className="rounded-4xl border border-emerald-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(34,197,94,0.08)] sm:p-6">
        <div className="border-b border-emerald-100 pb-4">
          <p className="text-xs font-semibold uppercase text-emerald-600">
            {t("aiDeveloper.rsaSettingsLabel")}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
            {getModeTitle(mode, t)}
          </h3>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            {getModeDescription(mode, t)}
          </p>
        </div>

        <div className="mt-5 space-y-5">
          {isDecryptMode ? (
            <label className="block">
              <span className="text-sm font-semibold text-zinc-900">
                {t("aiDeveloper.rsaDecryptSavedListLabel")}
              </span>
              <div className="mt-2 flex gap-2 items-center">
                <div className="relative min-w-0 flex-1">
                  <select
                    value={selectedPresetId}
                    onChange={(event) =>
                      handlePresetSelection(event.target.value)
                    }
                    disabled={savedPresets.length === 0}
                    className="w-full cursor-pointer appearance-none rounded-[1.2rem] border border-sky-100 bg-sky-50 px-4 py-3 pr-14 text-sm text-zinc-950 outline-none transition-colors focus:border-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      {savedPresets.length > 0
                        ? t("aiDeveloper.rsaDecryptSavedListPlaceholder")
                        : t("aiDeveloper.rsaDecryptSavedListEmpty")}
                    </option>
                    {savedPresets.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleDeletePreset}
                  disabled={!selectedPresetId}
                  title={t("aiDeveloper.rsaDecryptDeleteLabel")}
                  aria-label={t("aiDeveloper.rsaDecryptDeleteLabel")}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[1.2rem] border border-rose-100 bg-rose-50 text-lg font-semibold text-rose-600 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  X
                </button>
              </div>
            </label>
          ) : null}

          <label className="block">
            <span className="text-sm font-semibold text-zinc-900">
              {t("aiDeveloper.rsaInputEncodingLabel")}
            </span>
            <div className="relative mt-2">
              <select
                value={inputEncoding}
                onChange={(event) =>
                  setInputEncoding(event.target.value as DataEncoding)
                }
                className="w-full cursor-pointer appearance-none rounded-[1.2rem] border border-emerald-100 bg-emerald-50 px-4 py-3 pr-14 text-sm text-zinc-950 outline-none transition-colors focus:border-emerald-300"
              >
                {DATA_ENCODINGS.map((option) => (
                  <option key={option} value={option}>
                    {option.toUpperCase()}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-lg leading-none text-emerald-600">
                ▾
              </span>
            </div>
          </label>

          {!isVerifyMode ? (
            <label className="block">
              <span className="text-sm font-semibold text-zinc-900">
                {isDecryptMode
                  ? t("aiDeveloper.rsaOutputEncodingLabel")
                  : t("aiDeveloper.rsaOutputEncodingLabel")}
              </span>
              <div className="relative mt-2">
                <select
                  value={outputEncoding}
                  onChange={(event) =>
                    setOutputEncoding(event.target.value as DataEncoding)
                  }
                  className="w-full cursor-pointer appearance-none rounded-[1.2rem] border border-emerald-100 bg-emerald-50 px-4 py-3 pr-14 text-sm text-zinc-950 outline-none transition-colors focus:border-emerald-300"
                >
                  {outputEncodingOptions.map((option) => (
                    <option key={option} value={option}>
                      {option.toUpperCase()}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-lg leading-none text-emerald-600">
                  ▾
                </span>
              </div>
            </label>
          ) : null}

          {isSignMode || isVerifyMode ? (
            <label className="block">
              <span className="text-sm font-semibold text-zinc-900">
                {t("aiDeveloper.rsaSignatureAlgorithmLabel")}
              </span>
              <div className="relative mt-2">
                <select
                  value={signatureAlgorithm}
                  onChange={(event) =>
                    setSignatureAlgorithm(
                      event.target.value as SignatureAlgorithm,
                    )
                  }
                  className="w-full cursor-pointer appearance-none rounded-[1.2rem] border border-emerald-100 bg-emerald-50 px-4 py-3 pr-14 text-sm text-zinc-950 outline-none transition-colors focus:border-emerald-300"
                >
                  {SIGNATURE_ALGORITHMS.map((option) => (
                    <option key={option} value={option}>
                      {option.toUpperCase()}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-lg leading-none text-emerald-600">
                  ▾
                </span>
              </div>
            </label>
          ) : null}

          {isEncryptMode || isDecryptMode ? (
            <label className="block">
              <span className="text-sm font-semibold text-zinc-900">
                {t("aiDeveloper.rsaAlgorithmLabel")}
              </span>
              <div className="relative mt-2">
                <select
                  value={encryptionAlgorithm}
                  onChange={(event) =>
                    setEncryptionAlgorithm(
                      event.target.value as EncryptionAlgorithm,
                    )
                  }
                  className="w-full cursor-pointer appearance-none rounded-[1.2rem] border border-emerald-100 bg-emerald-50 px-4 py-3 pr-14 text-sm text-zinc-950 outline-none transition-colors focus:border-emerald-300"
                >
                  {ENCRYPTION_ALGORITHMS.map((option) => (
                    <option key={option} value={option}>
                      {getEncryptionLabel(option)}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-lg leading-none text-emerald-600">
                  ▾
                </span>
              </div>
            </label>
          ) : null}

          {isVerifyMode ? (
            <label className="block">
              <span className="text-sm font-semibold text-zinc-900">
                {t("aiDeveloper.rsaSignatureEncodingLabel")}
              </span>
              <div className="relative mt-2">
                <select
                  value={signatureEncoding}
                  onChange={(event) =>
                    setSignatureEncoding(
                      event.target.value as SignatureEncoding,
                    )
                  }
                  className="w-full cursor-pointer appearance-none rounded-[1.2rem] border border-emerald-100 bg-emerald-50 px-4 py-3 pr-14 text-sm text-zinc-950 outline-none transition-colors focus:border-emerald-300"
                >
                  {SIGNATURE_ENCODINGS.map((option) => (
                    <option key={option} value={option}>
                      {option.toUpperCase()}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-lg leading-none text-emerald-600">
                  ▾
                </span>
              </div>
            </label>
          ) : null}

          {isSignMode || isDecryptMode ? (
            <label className="block">
              <span className="text-sm font-semibold text-zinc-900">
                {t("aiDeveloper.rsaPassphraseLabel")}
              </span>
              <input
                type="text"
                value={passphrase}
                onChange={(event) => setPassphrase(event.target.value)}
                placeholder={t("aiDeveloper.rsaPassphrasePlaceholder")}
                className="mt-2 w-full rounded-[1.2rem] border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-emerald-300"
              />
            </label>
          ) : null}

          <label className="block">
            <span className="text-sm font-semibold text-zinc-900">
              {getKeyLabel(mode, t)}
            </span>
            <textarea
              value={key}
              onChange={(event) => setKey(event.target.value)}
              spellCheck={false}
              className="scrollbar-hidden mt-2 h-52 w-full resize-none overflow-auto rounded-[1.2rem] border border-emerald-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-emerald-100 outline-none transition-colors focus:border-emerald-300"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-[1.2rem] border border-emerald-100 bg-emerald-50 px-4 py-3">
            <input
              type="checkbox"
              checked={autoUpdate}
              onChange={(event) => setAutoUpdate(event.target.checked)}
              className="h-4 w-4 cursor-pointer accent-emerald-600"
            />
            <span className="text-sm font-medium text-zinc-900">
              {t("aiDeveloper.rsaAutoUpdateLabel")}
            </span>
          </label>

          <button
            type="button"
            onClick={() => {
              void requestRun();
            }}
            disabled={!canRun || isPending}
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending
              ? t("aiDeveloper.rsaRunningLabel")
              : getActionLabel(mode, t)}
          </button>
          <button
            type="button"
            onClick={() => {
              void copyShareLink();
            }}
            className="ml-2 inline-flex cursor-pointer items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
          >
            {t("aiDeveloper.copyLinkLabel")}
          </button>

          {isDecryptMode ? (
            <button
              type="button"
              onClick={handleOpenSaveModal}
              className="inline-flex ml-2 cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-sky-50 px-5 py-3 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-100"
            >
              {t("aiDeveloper.rsaDecryptSaveLabel")}
            </button>
          ) : null}

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        </div>
      </section>

      <section className="relative space-y-6">
        {notice ? (
          <div className="pointer-events-none absolute right-5 top-5 z-10 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white shadow-[0_12px_30px_rgba(16,185,129,0.28)]">
            {notice}
          </div>
        ) : null}

        <Panel
          title={getInputLabel(mode, t)}
          value={input}
          onChange={setInput}
          placeholder={getInputPlaceholder(mode, t)}
        />

        {isVerifyMode ? (
          <Panel
            title={t("aiDeveloper.rsaSignatureLabel")}
            value={signature}
            onChange={setSignature}
            placeholder={t("aiDeveloper.rsaSignaturePlaceholder")}
          />
        ) : null}

        <OutputPanel
          mode={mode}
          output={output}
          verifyResult={verifyResult}
          error={error}
          isPending={isPending}
          copyLabel={t("aiDeveloper.copyIconLabel")}
          pendingLabel={t("aiDeveloper.rsaRunningLabel")}
          emptyLabel={getOutputPlaceholder(mode, t)}
          validLabel={t("aiDeveloper.rsaVerifyValid")}
          invalidLabel={t("aiDeveloper.rsaVerifyInvalid")}
          title={
            isVerifyMode
              ? t("aiDeveloper.rsaVerificationTitle")
              : t("aiDeveloper.rsaOutputTitle")
          }
          onCopy={() => void handleCopy()}
        />
      </section>

      {isDecryptMode && isSaveModalOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              className="fixed inset-0 z-60 flex items-center justify-center bg-zinc-950/60 px-4 py-6"
              onClick={handleCloseSaveModal}
            >
              <div 
                className="max-h-[calc(100vh-3rem)] w-full max-w-xl overflow-y-auto rounded-[2rem] border border-sky-100 bg-white p-6 shadow-[0_30px_120px_rgba(0,0,0,0.35)]"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase text-sky-500">
                      {t("aiDeveloper.rsaDecryptSaveBadge")}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
                      {t("aiDeveloper.rsaDecryptSaveTitle")}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">
                      {t("aiDeveloper.rsaDecryptSaveDescription")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseSaveModal}
                    className="cursor-pointer rounded-full border border-sky-100 px-3 py-1 text-sm text-zinc-700 hover:bg-sky-50"
                  >
                    ×
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-zinc-700">
                      {t("aiDeveloper.rsaDecryptSavedListLabel")}
                    </span>
                    <div className="relative">
                      <select
                        value={selectedPresetId}
                        onChange={(event) =>
                          handlePresetSelection(event.target.value)
                        }
                        className="w-full cursor-pointer appearance-none rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 pr-12 text-sm text-zinc-900 outline-none focus:border-sky-300"
                      >
                        <option value="">
                          {t("aiDeveloper.rsaDecryptSavedListPlaceholder")}
                        </option>
                        {savedPresets.map((preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.name}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg leading-none text-sky-600">
                        ▾
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleDeletePreset}
                      disabled={!selectedPresetId}
                      title={t("aiDeveloper.rsaDecryptDeleteLabel")}
                      aria-label={t("aiDeveloper.rsaDecryptDeleteLabel")}
                      className="mt-2 inline-flex items-center justify-center rounded-full border border-rose-100 bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      ×
                    </button>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-zinc-700">
                      {t("aiDeveloper.rsaDecryptSaveNameLabel")}
                    </span>
                    <input
                      type="text"
                      value={presetName}
                      onChange={(event) => setPresetName(event.target.value)}
                      placeholder={t(
                        "aiDeveloper.rsaDecryptSaveNamePlaceholder",
                      )}
                      className="w-full rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-400 focus:bg-white"
                    />
                  </label>

                  {saveModalError ? (
                    <p className="text-sm text-rose-600">{saveModalError}</p>
                  ) : null}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCloseSaveModal}
                    className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
                  >
                    {t("aiDeveloper.rsaDecryptSaveCancelLabel")}
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePreset}
                    className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-600"
                  >
                    {t("aiDeveloper.rsaDecryptSaveConfirmLabel")}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

function getOperationName(mode: RsaOperationMode) {
  switch (mode) {
    case "rsa-sign":
      return "sign";
    case "rsa-verify":
      return "verify";
    case "rsa-encrypt":
      return "encrypt";
    case "rsa-decrypt":
      return "decrypt";
  }
}

function getModeTitle(mode: RsaOperationMode, t: (key: string) => string) {
  switch (mode) {
    case "rsa-sign":
      return t("aiDeveloper.optionRsaSignTitle");
    case "rsa-verify":
      return t("aiDeveloper.optionRsaVerifyTitle");
    case "rsa-encrypt":
      return t("aiDeveloper.optionRsaEncryptTitle");
    case "rsa-decrypt":
      return t("aiDeveloper.optionRsaDecryptTitle");
  }
}

function getModeDescription(
  mode: RsaOperationMode,
  t: (key: string) => string,
) {
  switch (mode) {
    case "rsa-sign":
      return t("aiDeveloper.optionRsaSignDescription");
    case "rsa-verify":
      return t("aiDeveloper.optionRsaVerifyDescription");
    case "rsa-encrypt":
      return t("aiDeveloper.optionRsaEncryptDescription");
    case "rsa-decrypt":
      return t("aiDeveloper.optionRsaDecryptDescription");
  }
}

function getActionLabel(mode: RsaOperationMode, t: (key: string) => string) {
  switch (mode) {
    case "rsa-sign":
      return t("aiDeveloper.rsaSignAction");
    case "rsa-verify":
      return t("aiDeveloper.rsaVerifyAction");
    case "rsa-encrypt":
      return t("aiDeveloper.rsaEncryptAction");
    case "rsa-decrypt":
      return t("aiDeveloper.rsaDecryptAction");
  }
}

function getInputLabel(mode: RsaOperationMode, t: (key: string) => string) {
  switch (mode) {
    case "rsa-sign":
      return t("aiDeveloper.rsaMessageLabel");
    case "rsa-verify":
      return t("aiDeveloper.rsaMessageLabel");
    case "rsa-encrypt":
      return t("aiDeveloper.rsaInputLabel");
    case "rsa-decrypt":
      return t("aiDeveloper.rsaInputLabel");
  }
}

function getKeyLabel(mode: RsaOperationMode, t: (key: string) => string) {
  switch (mode) {
    case "rsa-sign":
      return t("aiDeveloper.rsaPrivateKeyLabel");
    case "rsa-verify":
      return t("aiDeveloper.rsaPublicKeyLabel");
    case "rsa-encrypt":
      return t("aiDeveloper.rsaPublicKeyLabel");
    case "rsa-decrypt":
      return t("aiDeveloper.rsaPrivateKeyLabel");
  }
}

function getInputPlaceholder(
  mode: RsaOperationMode,
  t: (key: string) => string,
) {
  switch (mode) {
    case "rsa-sign":
      return t("aiDeveloper.rsaMessagePlaceholder");
    case "rsa-verify":
      return t("aiDeveloper.rsaMessagePlaceholder");
    case "rsa-encrypt":
      return t("aiDeveloper.rsaInputPlaceholder");
    case "rsa-decrypt":
      return t("aiDeveloper.rsaEncryptedInputPlaceholder");
  }
}

function getOutputPlaceholder(
  mode: RsaOperationMode,
  t: (key: string) => string,
) {
  switch (mode) {
    case "rsa-sign":
      return t("aiDeveloper.rsaSignatureOutputPlaceholder");
    case "rsa-verify":
      return t("aiDeveloper.rsaVerifyPlaceholder");
    case "rsa-encrypt":
      return t("aiDeveloper.rsaEncryptOutputPlaceholder");
    case "rsa-decrypt":
      return t("aiDeveloper.rsaDecryptOutputPlaceholder");
  }
}

function getDefaultInput(mode: RsaOperationMode) {
  if (mode === "rsa-encrypt") {
    return "Hello RSA";
  }

  if (mode === "rsa-decrypt") {
    return "";
  }

  return "Sign this message";
}

function getDefaultKey(mode: RsaOperationMode) {
  if (mode === "rsa-verify" || mode === "rsa-encrypt") {
    return `-----BEGIN PUBLIC KEY-----
PASTE_PUBLIC_KEY_HERE
-----END PUBLIC KEY-----`;
  }

  return `-----BEGIN PRIVATE KEY-----
PASTE_PRIVATE_KEY_HERE
-----END PRIVATE KEY-----`;
}

function getEncryptionLabel(value: EncryptionAlgorithm) {
  if (value === "pkcs1") {
    return "ECB / PKCS#1";
  }

  return `ECB / OAEP / ${value.replace("oaep-", "").toUpperCase()}`;
}

type PanelProps = {
  title: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
};

function Panel({ title, value, placeholder, onChange }: PanelProps) {
  return (
    <section className="rounded-4xl border border-emerald-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(34,197,94,0.08)] sm:p-6">
      <div className="border-b border-emerald-100 pb-4"> 
        <h3 className="text-2xl font-semibold text-zinc-950">{title}</h3>
      </div>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        spellCheck={false}
        className="scrollbar-hidden mt-5 h-72 w-full resize-none overflow-auto rounded-[1.6rem] border border-emerald-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-emerald-100 outline-none transition-colors placeholder:text-zinc-500 focus:border-emerald-300"
      /> 
    </section>
  );
}

function isSavedPreset(value: unknown): value is SavedRsaDecryptPreset {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<SavedRsaDecryptPreset>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.input === "string" &&
    typeof candidate.key === "string" &&
    typeof candidate.passphrase === "string" &&
    typeof candidate.savedAt === "string" &&
    // Ensure these are strings before checking against enum lists
    typeof candidate.inputEncoding === "string" &&
    typeof candidate.outputEncoding === "string" &&
    typeof candidate.encryptionAlgorithm === "string" &&
    // Validate enum values against predefined lists
    DATA_ENCODINGS.includes(candidate.inputEncoding as DataEncoding) &&
    DATA_ENCODINGS.includes(candidate.outputEncoding as DataEncoding) &&
    ENCRYPTION_ALGORITHMS.includes(candidate.encryptionAlgorithm as EncryptionAlgorithm)
  );
}

function upsertPreset(
  presets: SavedRsaDecryptPreset[],
  nextPreset: SavedRsaDecryptPreset,
) {
  const nextPresets = presets.filter((preset) => preset.id !== nextPreset.id);
  nextPresets.unshift(nextPreset);
  return nextPresets;
}

function createPresetId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `preset_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

type OutputPanelProps = {
  mode: RsaOperationMode;
  title: string;
  output: string;
  verifyResult: boolean | null;
  error: string;
  isPending: boolean;
  pendingLabel: string;
  emptyLabel: string;
  copyLabel: string;
  validLabel: string;
  invalidLabel: string;
  onCopy: () => void;
};

function OutputPanel({
  mode,
  title,
  output,
  verifyResult,
  error,
  isPending,
  pendingLabel,
  emptyLabel,
  copyLabel,
  validLabel,
  invalidLabel,
  onCopy,
}: OutputPanelProps) {
  const isVerifyMode = mode === "rsa-verify";
  const canCopy = !isVerifyMode && Boolean(output); 

  return (
    <section className="rounded-4xl border border-emerald-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(34,197,94,0.08)] sm:p-6">
      <div className="flex items-start justify-between gap-4 border-b border-emerald-100 pb-4">
        <h3 className="text-2xl font-semibold text-zinc-950">{title}</h3>
        {canCopy ? (
          <div className="relative group">
            <button
              type="button"
              onClick={onCopy}
              aria-label={copyLabel}
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 p-3 text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              <span aria-hidden="true" className="text-base leading-none">
                ⧉
              </span>
            </button>
            <span className="pointer-events-none absolute right-0 top-full z-10 mt-2 whitespace-nowrap rounded-full bg-zinc-950 px-3 py-1 text-xs font-medium text-white opacity-0 shadow-[0_12px_30px_rgba(15,23,42,0.2)] transition-opacity duration-150 group-hover:opacity-100">
              {copyLabel}
            </span>
          </div>
        ) : null}
      </div>

      <div className="scrollbar-hidden mt-5 h-72 overflow-auto rounded-[1.6rem] border border-emerald-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-emerald-100"> 
        {isPending ? (
          <p className="text-zinc-400">{pendingLabel}</p>
        ) : error ? (
          <p className="text-rose-300">{error}</p>
        ) : isVerifyMode ? (
          verifyResult === null ? (
            <p className="text-zinc-400">{emptyLabel}</p>
          ) : (
            <p className={verifyResult ? "text-emerald-300" : "text-rose-300"}>
              {verifyResult ? validLabel : invalidLabel}
            </p>
          )
        ) : output ? (
          <pre className="whitespace-pre-wrap break-all">{output}</pre>
        ) : (
          <p className="text-zinc-400">{emptyLabel}</p>
        )}
      </div>
    </section>
  );
}
