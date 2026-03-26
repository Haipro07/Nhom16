type AiSpeechOutputProps = {
  currentStyleLabel: string;
  currentVoiceHint: string;
  currentVoiceLabel: string;
  outputHelper: string;
  outputSubtitle: string;
  outputTitle: string;
  previewSummary: string;
  previewSummaryLabel: string;
  selectedStyleLabel: string;
  selectedVoiceLabel: string;
  sourceAi: string;
  sourceBrowser: string;
  sourceLabel: string;
  sourcePending: string;
  speechSource: "ai" | "browser" | null;
};

export function AiSpeechOutput({
  currentStyleLabel,
  currentVoiceHint,
  currentVoiceLabel,
  outputHelper,
  outputSubtitle,
  outputTitle,
  previewSummary,
  previewSummaryLabel,
  selectedStyleLabel,
  selectedVoiceLabel,
  sourceAi,
  sourceBrowser,
  sourceLabel,
  sourcePending,
  speechSource,
}: AiSpeechOutputProps) {
  const sourceValue =
    speechSource === "browser"
      ? sourceBrowser
      : speechSource === "ai"
        ? sourceAi
        : sourcePending;

  return (
    <div className="rounded-[2rem] border border-sky-100 bg-white p-6 text-zinc-900 shadow-[0_24px_80px_rgba(14,165,233,0.10)]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-100 pb-5">
        <div>
          <p className="text-sm font-semibold uppercase text-sky-500">
            {outputTitle}
          </p>
          <h2 className="mt-2 text-2xl font-semibold">{outputSubtitle}</h2>
        </div>
        <div className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
          {sourceValue}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-4">
          <p className="text-xs uppercase text-sky-500">{selectedStyleLabel}</p>
          <p className="mt-3 text-sm leading-7 text-zinc-700">
            {currentStyleLabel}
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-4">
          <p className="text-xs uppercase text-sky-500">{selectedVoiceLabel}</p>
          <p className="mt-3 text-sm leading-7 text-zinc-700">
            {currentVoiceLabel}
          </p>
          <p className="mt-1 text-xs text-zinc-500">{currentVoiceHint}</p>
        </div>
      </div>

      <div className="mt-4 rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-4">
        <p className="text-xs uppercase text-sky-500">{sourceLabel}</p>
        <p className="mt-3 text-sm leading-7 text-zinc-700">{sourceValue}</p>
        <p className="mt-1 text-xs text-zinc-500">{sourceValue}</p>
      </div>

      <div className="mt-4 rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-5">
        <p className="text-xs uppercase text-sky-500">{previewSummaryLabel}</p>
        <p className="mt-3 text-sm leading-8 text-zinc-700">{previewSummary}</p>
      </div>

      <div className="mt-4 rounded-[1.5rem] border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-5">
        <p className="text-sm leading-8 text-zinc-700">{outputHelper}</p>
      </div>
    </div>
  );
}
