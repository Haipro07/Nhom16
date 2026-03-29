import { useEffect, useEffectEvent, useMemo, useRef, useState, useTransition } from "react";
import { useTranslation } from "next-i18next/pages";
import { useRouter } from "next/router";

import {
  decodeRsaShareState,
  encodeRsaShareState,
} from "@/lib/rsa-share-state";

type RsaFormat = "pkcs1" | "pkcs5" | "pkcs8";
type CipherAlgorithm =
  | "AES-128-CBC"
  | "AES-192-CBC"
  | "AES-256-CBC"
  | "DES-CBC"
  | "DES-EDE3-CBC";

type RsaResponse = {
  privateKey: string;
  publicKey: string;
};

type RsaGeneratorShareState = {
  bits: number;
  format: RsaFormat;
  cipher: CipherAlgorithm;
  passphrase: string;
  autoUpdate: boolean;
  privateKey: string;
  publicKey: string;
  error: string;
};

const BIT_OPTIONS = [1024, 2048, 3072, 4096] as const;
const FORMAT_OPTIONS: RsaFormat[] = ["pkcs1", "pkcs5", "pkcs8"];
const CIPHER_OPTIONS: CipherAlgorithm[] = [
  "AES-128-CBC",
  "AES-192-CBC",
  "AES-256-CBC",
  "DES-CBC",
  "DES-EDE3-CBC",
];

export function RsaKeyGeneratorStudio() {
  const router = useRouter();
  const { t } = useTranslation("common");
  const [bits, setBits] = useState<number>(2048);
  const [format, setFormat] = useState<RsaFormat>("pkcs8");
  const [cipher, setCipher] = useState<CipherAlgorithm>("AES-256-CBC");
  const [passphrase, setPassphrase] = useState("");
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [privateKey, setPrivateKey] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isPending, startTransition] = useTransition();
  const hasHydratedRef = useRef(false);
  const skipAutoRunRef = useRef(false);

  const needsPassphrase = format === "pkcs5";
  const canGenerate = !needsPassphrase || Boolean(passphrase.trim());
  const settingsKey = useMemo(
    () => JSON.stringify({ bits, format, cipher, passphrase }),
    [bits, cipher, format, passphrase]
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

  const requestGenerateKeys = async () => {
    if (!canGenerate) {
      setError(t("aiDeveloper.rsaPassphraseRequiredError"));
      setPrivateKey("");
      setPublicKey("");
      return;
    }

    setError("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/rsa/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            bits,
            format,
            cipher,
            passphrase,
          }),
        });

        const payload = (await response.json()) as Partial<RsaResponse> & {
          error?: string;
        };

        if (!response.ok || !payload.privateKey || !payload.publicKey) {
          throw new Error(payload.error ?? "Generate failed");
        }

        setPrivateKey(payload.privateKey);
        setPublicKey(payload.publicKey);
        setError("");
      } catch (nextError) {
        setPrivateKey("");
        setPublicKey("");
        setError(
          nextError instanceof Error && nextError.message
            ? nextError.message
            : t("aiDeveloper.rsaGenerateError")
        );
      }
    });
  };
  const generateKeysEffect = useEffectEvent(async () => {
    await requestGenerateKeys();
  });

  useEffect(() => {
    if (!router.isReady || hasHydratedRef.current) {
      return;
    }

    hasHydratedRef.current = true;
    const stateParam = new URLSearchParams(window.location.search).get("state") ?? "";

    if (!stateParam) {
      return;
    }

    const decodedState = decodeRsaShareState<RsaGeneratorShareState>(stateParam);

    if (!decodedState) {
      return;
    }

    setBits(decodedState.bits);
    setFormat(decodedState.format);
    setCipher(decodedState.cipher);
    setPassphrase(decodedState.passphrase);
    setAutoUpdate(
      decodedState.privateKey || decodedState.publicKey ? false : decodedState.autoUpdate
    );
    setPrivateKey(decodedState.privateKey);
    setPublicKey(decodedState.publicKey);
    setError(decodedState.error);
    skipAutoRunRef.current = true;
  }, [router.isReady]);

  useEffect(() => {
    if (!hasHydratedRef.current) {
      return;
    }

    const state = encodeRsaShareState({
      bits,
      format,
      cipher,
      passphrase,
      autoUpdate,
      privateKey,
      publicKey,
      error,
    } satisfies RsaGeneratorShareState);
    const url = new URL(window.location.href);

    if (url.searchParams.get("state") === state) {
      return;
    }

    url.searchParams.set("state", state);
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`
    );
  }, [
    autoUpdate,
    bits,
    cipher,
    error,
    format,
    passphrase,
    privateKey,
    publicKey,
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
      void generateKeysEffect();
    }, 150);

    return () => {
      window.clearTimeout(timer);
    };
  }, [autoUpdate, canGenerate, settingsKey]);

  const downloadKey = (value: string, filename: string) => {
    if (!value) {
      return;
    }

    const blob = new Blob([value], { type: "application/x-pem-file" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const copyValue = async (value: string) => {
    if (!value) {
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      showNotice(t("aiDeveloper.copySuccessLabel"));
    } catch {
      setNotice("");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
      <section className="rounded-[2rem] border border-sky-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-6">
        <div className="border-b border-sky-100 pb-4">
          <p className="text-xs font-semibold uppercase text-sky-500">
            {t("aiDeveloper.rsaSettingsLabel")}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
            {t("aiDeveloper.rsaGeneratorTitle")}
          </h3>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            {t("aiDeveloper.rsaGeneratorDescription")}
          </p>
        </div>

        <div className="mt-5 space-y-5">
          <label className="block">
            <span className="text-sm font-semibold text-zinc-900">
              {t("aiDeveloper.rsaBitsLabel")}
            </span>
            <div className="relative mt-2">
              <select
                value={bits}
                onChange={(event) => setBits(Number(event.target.value))}
                className="w-full cursor-pointer appearance-none rounded-[1.2rem] border border-sky-100 bg-sky-50 px-4 py-3 pr-14 text-sm text-zinc-950 outline-none transition-colors focus:border-sky-300"
              >
                {BIT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-lg leading-none text-sky-500">
                ▾
              </span>
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-zinc-900">
              {t("aiDeveloper.rsaFormatLabel")}
            </span>
            <div className="relative mt-2">
              <select
                value={format}
                onChange={(event) => setFormat(event.target.value as RsaFormat)}
                className="w-full cursor-pointer appearance-none rounded-[1.2rem] border border-sky-100 bg-sky-50 px-4 py-3 pr-14 text-sm text-zinc-950 outline-none transition-colors focus:border-sky-300"
              >
                {FORMAT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option.toUpperCase().replace("PKCS", "PKCS#")}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-lg leading-none text-sky-500">
                ▾
              </span>
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-zinc-900">
              {t("aiDeveloper.rsaCipherLabel")}
            </span>
            <div className="relative mt-2">
              <select
                value={cipher}
                onChange={(event) =>
                  setCipher(event.target.value as CipherAlgorithm)
                }
                className="w-full cursor-pointer appearance-none rounded-[1.2rem] border border-sky-100 bg-sky-50 px-4 py-3 pr-14 text-sm text-zinc-950 outline-none transition-colors focus:border-sky-300"
              >
                {CIPHER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-lg leading-none text-sky-500">
                ▾
              </span>
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-zinc-900">
              {t("aiDeveloper.rsaPassphraseLabel")}
            </span>
            <input
              type="text"
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
              placeholder={t("aiDeveloper.rsaPassphrasePlaceholder")}
              className="mt-2 w-full rounded-[1.2rem] border border-sky-100 bg-sky-50 px-4 py-3 text-sm text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-sky-300"
            />
            {needsPassphrase ? (
              <p className="mt-2 text-xs text-amber-700">
                {t("aiDeveloper.rsaPkcs5Hint")}
              </p>
            ) : null}
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-[1.2rem] border border-sky-100 bg-sky-50 px-4 py-3">
            <input
              type="checkbox"
              checked={autoUpdate}
              onChange={(event) => setAutoUpdate(event.target.checked)}
              className="h-4 w-4 cursor-pointer accent-sky-600"
            />
            <span className="text-sm font-medium text-zinc-900">
              {t("aiDeveloper.rsaAutoUpdateLabel")}
            </span>
          </label>

          <button
            type="button"
            onClick={() => {
              void requestGenerateKeys();
            }}
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!canGenerate || isPending}
          >
            {isPending
              ? t("aiDeveloper.rsaGeneratingLabel")
              : t("aiDeveloper.rsaGenerateLabel")}
          </button>
          <button
            type="button"
            onClick={() => {
              void copyShareLink();
            }}
            className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-sky-50 px-5 py-3 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-100"
          >
            {t("aiDeveloper.copyLinkLabel")}
          </button>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        </div>
      </section>

      <section className="relative space-y-6">
        {notice ? (
          <div className="pointer-events-none absolute right-5 top-5 z-10 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white shadow-[0_12px_30px_rgba(16,185,129,0.28)]">
            {notice}
          </div>
        ) : null}

        <KeyPanel
          title={t("aiDeveloper.rsaPrivateKeyLabel")}
          value={privateKey}
          isPending={isPending}
          pendingLabel={t("aiDeveloper.rsaGeneratingLabel")}
          emptyLabel={t("aiDeveloper.rsaPrivateKeyPlaceholder")}
          copyLabel={t("aiDeveloper.copyIconLabel")}
          onCopy={() => void copyValue(privateKey)}
          onDownload={() => downloadKey(privateKey, "rsa-private-key.pem")}
          downloadLabel={t("aiDeveloper.rsaDownloadLabel")}
        />

        <KeyPanel
          title={t("aiDeveloper.rsaPublicKeyLabel")}
          value={publicKey}
          isPending={isPending}
          pendingLabel={t("aiDeveloper.rsaGeneratingLabel")}
          emptyLabel={t("aiDeveloper.rsaPublicKeyPlaceholder")}
          copyLabel={t("aiDeveloper.copyIconLabel")}
          onCopy={() => void copyValue(publicKey)}
          onDownload={() => downloadKey(publicKey, "rsa-public-key.pem")}
          downloadLabel={t("aiDeveloper.rsaDownloadLabel")}
        />
      </section>
    </div>
  );
}

type KeyPanelProps = {
  title: string;
  value: string;
  isPending: boolean;
  pendingLabel: string;
  emptyLabel: string;
  copyLabel: string;
  downloadLabel: string;
  onCopy: () => void;
  onDownload: () => void;
};

function KeyPanel({
  title,
  value,
  isPending,
  pendingLabel,
  emptyLabel,
  copyLabel,
  downloadLabel,
  onCopy,
  onDownload,
}: KeyPanelProps) {
  return (
    <div className="rounded-[2rem] border border-sky-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-6">
      <div className="flex items-start justify-between gap-4 border-b border-sky-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase text-sky-500">
            PEM
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {value ? (
            <div className="relative group">
              <button
                type="button"
                onClick={onCopy}
                aria-label={copyLabel}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-sky-50 p-3 text-sky-700 transition-colors hover:bg-sky-100"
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
          <button
            type="button"
            onClick={onDownload}
            disabled={!value}
            className="cursor-pointer rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase text-sky-700 transition-colors hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {downloadLabel}
          </button>
        </div>
      </div>

      <div className="scrollbar-hidden mt-5 h-[27rem] overflow-auto rounded-[1.6rem] border border-sky-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-emerald-100">
        {isPending ? (
          <p className="text-zinc-400">{pendingLabel}</p>
        ) : value ? (
          <pre className="whitespace-pre-wrap break-all">{value}</pre>
        ) : (
          <p className="text-zinc-400">{emptyLabel}</p>
        )}
      </div>
    </div>
  );
}
