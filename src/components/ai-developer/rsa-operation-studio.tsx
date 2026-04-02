import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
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
  | "oaep-sha224"
  | "oaep-sha256"
  | "oaep-sha384"
  | "oaep-sha512";

type OperationResponse = {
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
      <section className="rounded-[2rem] border border-emerald-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(34,197,94,0.08)] sm:p-6">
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
            className="inline-flex ml-2 cursor-pointer items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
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
    <section className="rounded-[2rem] border border-emerald-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(34,197,94,0.08)] sm:p-6">
      <div className="border-b border-emerald-100 pb-4">
        <h3 className="text-2xl font-semibold text-zinc-950">{title}</h3>
      </div>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        spellCheck={false}
        className="scrollbar-hidden mt-5 h-[18rem] w-full resize-none overflow-auto rounded-[1.6rem] border border-emerald-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-emerald-100 outline-none transition-colors placeholder:text-zinc-500 focus:border-emerald-300"
      />
    </section>
  );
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
    <section className="rounded-[2rem] border border-emerald-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(34,197,94,0.08)] sm:p-6">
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

      <div className="scrollbar-hidden mt-5 h-[18rem] overflow-auto rounded-[1.6rem] border border-emerald-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-emerald-100">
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
