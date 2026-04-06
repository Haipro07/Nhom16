import { useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { useTranslation } from "next-i18next/pages";

import {
  getRemoveBgLabels,
  type RemoveBgBackgroundId,
  useRemoveBg,
} from "@/hooks/use-remove-bg";

const BACKGROUND_PREVIEW_STYLES: Record<RemoveBgBackgroundId, CSSProperties> = {
  transparent: {
    backgroundImage:
      "linear-gradient(45deg, rgba(148,163,184,0.35) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.35) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.35) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.35) 75%)",
    backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
    backgroundSize: "16px 16px",
    backgroundColor: "#ffffff",
  },
  white: {
    background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
  },
  cream: {
    background: "linear-gradient(135deg, #fff7ed 0%, #fde68a 100%)",
  },
  sky: {
    background: "linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)",
  },
  sunset: {
    background:
      "linear-gradient(135deg, #fed7aa 0%, #fbcfe8 50%, #c4b5fd 100%)",
  },
  dark: {
    background: "linear-gradient(135deg, #0f172a 0%, #334155 100%)",
  },
  custom: {
    background:
      "linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.08) 100%)",
  },
};

export function RemoveBgStudio() {
  const { i18n } = useTranslation("common");
  const removeBg = useRemoveBg(getRemoveBgLabels(i18n.language));
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    removeBg.handleFileChange(event.target.files?.[0]);
    event.currentTarget.value = "";
  };

  const handleClearAll = () => {
    removeBg.handleClear();
    setFileInputKey((current) => current + 1);
  };

  const selectedBackgroundLabel =
    removeBg.backgroundOptions.find(
      (option) => option.id === removeBg.selectedBackground,
    )?.label ?? removeBg.labels.backgroundTransparentLabel;

  const selectedBackgroundSummary =
    removeBg.selectedBackground === "custom"
      ? removeBg.labels.backgroundCustomLabel
      : selectedBackgroundLabel;

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.22),_transparent_40%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.18),_transparent_34%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-12 pt-6 sm:px-5 sm:pb-20 sm:pt-14">
        <div className="rounded-[2rem] border border-amber-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(245,158,11,0.12)] backdrop-blur sm:p-8">
          <p className="text-xs font-semibold uppercase text-amber-600 sm:text-sm">
            {removeBg.labels.heroBadge}
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
            {removeBg.labels.heroTitle}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-600 sm:mt-5 sm:text-lg sm:leading-8">
            {removeBg.labels.heroDescription}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {removeBg.labels.heroTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-amber-100 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 sm:px-4 sm:text-sm"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto]">
            <div className="rounded-3xl border border-amber-100 bg-amber-50/70 px-4 py-3">
              <p className="text-xs font-semibold uppercase text-amber-700">
                {removeBg.labels.quotaTitle}
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-900">
                {removeBg.quotaStatus}
              </p>
              {removeBg.quotaRemaining ? (
                <p className="mt-1 text-xs leading-6 text-zinc-600">
                  {removeBg.quotaRemaining}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="rounded-[2rem] border border-sky-100 bg-white p-5 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-7">
            <div className="flex items-center justify-between border-b border-sky-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase text-sky-500">
                  {removeBg.labels.uploadBadge}
                </p>
                <h2 className="mt-2 text-2xl font-semibold uppercase text-zinc-950">
                  {removeBg.labels.uploadTitle}
                </h2>
              </div>
            </div>

            <div className="mt-5 rounded-[1.6rem] border border-dashed border-sky-200 bg-sky-50/50 p-5">
              <input
                key={fileInputKey}
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleFileInputChange}
              />
              <button
                type="button"
                onClick={handleChooseFile}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600"
              >
                {removeBg.labels.uploadAction}
              </button>
              <p className="mt-3 text-sm leading-7 text-zinc-600">
                {removeBg.labels.uploadHint}
              </p>
              <p className="mt-2 text-xs leading-6 text-zinc-500">
                {removeBg.labels.dropZoneHelper}
              </p>
              <p className="mt-4 text-xs uppercase text-sky-500">
                {removeBg.labels.supportedFormats}
              </p>
            </div>

            <div className="mt-5 rounded-[1.5rem] border border-sky-100 bg-white p-4">
              <label className="text-xs font-semibold uppercase text-sky-500">
                {removeBg.labels.outputFormatLabel}
              </label>
              <select
                value={removeBg.outputFormat}
                onChange={(event) =>
                  removeBg.handleOutputFormatChange(
                    event.target.value as "image/png" | "image/webp",
                  )
                }
                className="mt-3 w-full rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm font-medium text-zinc-900 outline-none transition focus:border-sky-300"
              >
                <option value="image/png">
                  {removeBg.labels.outputFormatPngLabel}
                </option>
                <option value="image/webp">
                  {removeBg.labels.outputFormatWebpLabel}
                </option>
              </select>
              <p className="mt-2 text-xs leading-6 text-zinc-500">
                {removeBg.labels.outputFormatHint}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={removeBg.handleRemoveBg}
                disabled={
                  removeBg.isProcessing || removeBg.isSystemLimitReached
                }
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {removeBg.isProcessing
                  ? removeBg.labels.processingLabel
                  : removeBg.labels.processLabel}
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50 sm:w-auto"
              >
                {removeBg.labels.clearLabel}
              </button>
            </div>

            {removeBg.isProcessing ? (
              <div className="mt-4 rounded-[1.4rem] border border-amber-100 bg-amber-50/70 p-4">
                <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase text-amber-700">
                  <span>{removeBg.labels.processingLabel}</span>
                  <span>{removeBg.progressValue}%</span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-sky-500 transition-[width] duration-300 ease-out"
                    style={{ width: `${removeBg.progressValue}%` }}
                  />
                </div>
              </div>
            ) : null}

            {removeBg.noticeMessage ? (
              <p className="mt-5 rounded-2xl border border-emerald-300/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-700">
                {removeBg.noticeMessage}
              </p>
            ) : null}

            {removeBg.errorMessage ? (
              <p className="mt-5 rounded-2xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-700">
                {removeBg.errorMessage}
              </p>
            ) : null}

            <div className="mt-6 rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-4">
              <p className="text-xs font-semibold uppercase text-sky-500">
                {removeBg.labels.originalLabel}
              </p>
              <div className="mt-3 overflow-hidden rounded-2xl border border-sky-100 bg-white">
                {removeBg.imagePreviewUrl ? (
                  <img
                    src={removeBg.imagePreviewUrl}
                    alt={removeBg.labels.originalLabel}
                    className="h-72 w-full object-contain"
                  />
                ) : (
                  <div className="flex h-72 items-center justify-center px-6 text-center text-sm leading-7 text-zinc-500">
                    {removeBg.labels.outputHint}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-zinc-200 bg-zinc-950 p-5 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:p-7">
            <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] uppercase text-amber-300 sm:text-xs">
                  {removeBg.labels.outputBadge}
                </p>
                <h2 className="mt-2 text-xl font-semibold uppercase sm:text-2xl">
                  {removeBg.labels.outputTitle}
                </h2>
              </div>
              <div className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-100">
                {removeBg.labels.remainingLabel}
              </div>
            </div>

            <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
              {removeBg.displayResultUrl ? (
                <div className="relative">
                  <img
                    src={removeBg.displayResultUrl}
                    alt={removeBg.labels.outputTitle}
                    className="h-[24rem] w-full rounded-[1rem] object-contain transition-opacity duration-200"
                  />
                  {removeBg.isApplyingBackground ? (
                    <div className="absolute inset-0 flex items-center justify-center rounded-[1rem] bg-zinc-950/20 backdrop-blur-[1px]">
                      <span className="rounded-full bg-zinc-950/70 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white">
                        {removeBg.labels.processingLabel}
                      </span>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex h-[24rem] items-center justify-center rounded-[1rem] border border-dashed border-white/15 px-6 text-center text-sm leading-7 text-zinc-400">
                  {removeBg.labels.outputHint}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={removeBg.handleDownload}
                disabled={!removeBg.resultUrl}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950 transition-all hover:-translate-y-0.5 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {removeBg.labels.downloadLabel}
              </button>
            </div>

            <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-amber-300">
                    {removeBg.labels.backgroundTitle}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-zinc-300">
                    {removeBg.labels.backgroundHint}
                  </p>
                </div>
                <div className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-100">
                  {selectedBackgroundSummary}
                </div>
              </div>

              {/* {removeBg.isApplyingBackground ? (
                <p className="mt-3 text-xs uppercase tracking-wide text-zinc-400">
                  {removeBg.labels.processingLabel}
                </p>
              ) : null} */}

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {removeBg.backgroundOptions.map((option) => {
                  const isActive = option.id === removeBg.selectedBackground;
                  const previewStyle =
                    option.id === "custom"
                      ? {
                          ...BACKGROUND_PREVIEW_STYLES.custom,
                          backgroundColor: removeBg.selectedBackgroundColor,
                        }
                      : BACKGROUND_PREVIEW_STYLES[option.id];

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => removeBg.handleBackgroundChange(option.id)}
                      disabled={
                        !removeBg.resultUrl ||
                        removeBg.isProcessing ||
                        removeBg.isApplyingBackground
                      }
                      aria-pressed={isActive}
                      className={`group overflow-hidden rounded-[1.15rem] border p-2 text-left transition-all hover:-translate-y-0.5 ${
                        isActive
                          ? "border-amber-300 bg-white/10 shadow-[0_12px_30px_rgba(251,191,36,0.16)]"
                          : "border-white/10 bg-white/5 hover:border-white/20"
                      } disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0`}
                    >
                      <span
                        className="block h-14 rounded-[0.9rem] border border-white/10 shadow-inner"
                        style={previewStyle}
                      />
                      <span className="mt-2 block text-xs font-medium text-white">
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-[1.15rem] border border-white/10 bg-black/15 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-amber-300">
                      {removeBg.labels.backgroundColorLabel}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-zinc-300">
                      {removeBg.labels.backgroundCustomHint}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <label
                      className="h-10 w-14 cursor-pointer overflow-hidden rounded-xl border border-white/15"
                      style={{
                        backgroundColor: removeBg.selectedBackgroundColor,
                      }}
                    >
                      <input
                        type="color"
                        value={removeBg.selectedBackgroundColor}
                        onChange={(event) =>
                          removeBg.handleBackgroundColorChange(
                            event.target.value,
                          )
                        }
                        disabled={
                          !removeBg.resultUrl ||
                          removeBg.isProcessing ||
                          removeBg.isApplyingBackground
                        }
                        className="h-full w-full cursor-pointer opacity-0"
                      />
                    </label>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-100">
                      {removeBg.selectedBackgroundColor.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
