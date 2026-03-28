import { useEffect, useState, useTransition } from "react";
import { useTranslation } from "next-i18next/pages";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";

import {
  type AiDeveloperToolSlug,
  getAiDeveloperDefaultInput,
  getAiDeveloperInputLabel,
  getAiDeveloperOutputLabel,
} from "@/lib/ai-developer-tools";

async function transformJsonToTypescript(value: string) {
  const { run } = await import("json_typegen_wasm");

  return run("Root", value, JSON.stringify({ output_mode: "typescript" }));
}

async function transformValue(slug: AiDeveloperToolSlug, value: string) {
  switch (slug) {
    case "json-to-ts":
      return transformJsonToTypescript(value);
    case "json-to-yaml":
      return stringifyYaml(JSON.parse(value));
    case "yaml-to-json":
      return JSON.stringify(parseYaml(value), null, 2);
    case "format-json":
      return JSON.stringify(JSON.parse(value), null, 2);
    default:
      return value;
  }
}

type AiDeveloperStudioProps = {
  slug: AiDeveloperToolSlug;
};

export function AiDeveloperStudio({ slug }: AiDeveloperStudioProps) {
  const { t } = useTranslation("common");
  const [input, setInput] = useState(getAiDeveloperDefaultInput(slug));
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copyNotice, setCopyNotice] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const trimmedInput = input.trim();
    let isCancelled = false;

    if (!trimmedInput) {
      const resetTimer = window.setTimeout(() => {
        if (isCancelled) {
          return;
        }

        setOutput("");
        setError("");
        setCopyNotice("");
      }, 0);

      return () => {
        isCancelled = true;
        window.clearTimeout(resetTimer);
      };
    }

    const transformTimer = window.setTimeout(() => {
      startTransition(async () => {
        try {
          const nextOutput = await transformValue(slug, input);

          if (isCancelled) {
            return;
          }

          setOutput(nextOutput);
          setError("");
          setCopyNotice("");
        } catch {
          if (isCancelled) {
            return;
          }

          setOutput("");
          setError(t("aiDeveloper.invalidFormatError"));
          setCopyNotice("");
        }
      });
    }, 0);

    return () => {
      isCancelled = true;
      window.clearTimeout(transformTimer);
    };
  }, [input, slug, t]);

  const handleResetInput = () => {
    const nextInput = getAiDeveloperDefaultInput(slug);

    if (nextInput === input) {
      setOutput("");
      setError("");
      setCopyNotice("");
      return;
    }

    setInput(nextInput);
  };

  const handleCopy = async () => {
    if (!output) {
      return;
    }

    try {
      await navigator.clipboard.writeText(output);
      setCopyNotice(t("aiDeveloper.copySuccessLabel"));
      window.setTimeout(() => {
        setCopyNotice("");
      }, 1500);
    } catch {
      setCopyNotice("");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="rounded-[2rem] border border-sky-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-sky-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase text-sky-500">
              {getAiDeveloperInputLabel(slug)}
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
              {t("aiDeveloper.inputTitle")}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetInput}
            className="cursor-pointer rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase text-sky-700 transition-colors hover:bg-sky-100"
          >
            {t("aiDeveloper.resetInputLabel")}
          </button>
        </div>

        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          spellCheck={false}
          className="scrollbar-hidden mt-5 h-[56rem] w-full resize-none overflow-auto rounded-[1.6rem] border border-sky-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-sky-50 outline-none transition-colors focus:border-sky-300"
        />
      </section>

      <section className="relative rounded-[2rem] border border-sky-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-6">
        {copyNotice ? (
          <div className="pointer-events-none absolute right-5 top-5 z-10 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white shadow-[0_12px_30px_rgba(16,185,129,0.28)]">
            {copyNotice}
          </div>
        ) : null}
        <div className="flex items-start justify-between gap-4 border-b border-sky-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase text-sky-500">
              {getAiDeveloperOutputLabel(slug)}
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
              {t("aiDeveloper.outputTitle")}
            </h3>
          </div>
          {output ? (
            <div className="relative group">
              <button
                type="button"
                onClick={handleCopy}
                aria-label={t("aiDeveloper.copyIconLabel")}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-sky-50 p-3 text-sky-700 transition-colors hover:bg-sky-100"
              >
                <span aria-hidden="true" className="text-base leading-none">
                  ⧉
                </span>
              </button>
              <span className="pointer-events-none absolute right-0 top-full z-10 mt-2 whitespace-nowrap rounded-full bg-zinc-950 px-3 py-1 text-xs font-medium text-white opacity-0 shadow-[0_12px_30px_rgba(15,23,42,0.2)] transition-opacity duration-150 group-hover:opacity-100">
                {t("aiDeveloper.copyIconLabel")}
              </span>
            </div>
          ) : null}
        </div>

        <div className="scrollbar-hidden mt-5 h-[56rem] overflow-auto rounded-[1.6rem] border border-sky-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-emerald-100">
          {isPending ? (
            <p className="text-zinc-400">{t("aiDeveloper.transformLoadingLabel")}</p>
          ) : output ? (
            <pre className="whitespace-pre-wrap break-words">{output}</pre>
          ) : error ? (
            <p className="text-rose-300">{error}</p>
          ) : (
            <p className="text-zinc-400">{t("aiDeveloper.outputPlaceholder")}</p>
          )}
        </div>
      </section>
    </div>
  );
}
