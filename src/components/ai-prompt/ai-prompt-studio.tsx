import { useRef } from "react";

import { useAiPrompt } from "@/hooks/use-ai-prompt";

export function AiPromptStudio() {
  const prompt = useAiPrompt();
  const formSectionRef = useRef<HTMLDivElement | null>(null);
  const outputSectionRef = useRef<HTMLDivElement | null>(null);

  const handleStart = () => {
    formSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleGenerateAndScroll = () => {
    const hasTask = prompt.promptFields.task.trim().length > 0;

    prompt.handleGenerate();

    if (!hasTask) {
      return;
    }

    outputSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.24),_transparent_38%),radial-gradient(circle_at_top_right,_rgba(37,99,235,0.18),_transparent_34%)]" />

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pb-24 sm:pt-16">
        <div className="rounded-[2rem] border border-sky-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(14,165,233,0.12)] backdrop-blur sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-500 sm:text-sm">
            {prompt.builderBadge}
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
            {prompt.builderTitle}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-600 sm:mt-5 sm:text-lg sm:leading-8">
            {prompt.builderDescription}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-full border border-sky-100 bg-sky-50 px-3 py-2 text-xs font-medium text-sky-700 sm:px-4 sm:text-sm">
              {prompt.languageLabel}
            </div>
            <div className="rounded-full border border-sky-100 bg-white px-3 py-2 text-xs font-medium text-zinc-700 sm:px-4 sm:text-sm">
              {prompt.inputHint}
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600"
            >
              {prompt.startLabel}
            </button>
          </div>
        </div>

        <div
          ref={outputSectionRef}
          className="mt-8 rounded-[2rem] border border-zinc-200 bg-zinc-950 p-5 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:p-8"
        >
          <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] uppercase text-sky-300 sm:text-xs">
                {prompt.outputBadge}
              </p>
              <h2 className="mt-2 text-xl font-semibold uppercase sm:text-2xl">
                {prompt.outputTitle}
              </h2>
            </div>
            <div className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-sky-100">
              {prompt.languageLabel}
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-zinc-300 sm:leading-7">
            {prompt.outputDescription}
          </p>

          <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-white/5 p-3 sm:p-4">
            <textarea
              readOnly
              value={prompt.currentOutput}
              className="h-[14rem] w-full resize-none border-0 bg-transparent text-sm leading-7 text-zinc-100 outline-none placeholder:text-zinc-500 sm:h-[18rem] lg:h-[23rem]"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={prompt.handleCopy}
              disabled={!prompt.hasGeneratedPrompt}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {prompt.copyLabel}
            </button>
            <button
              type="button"
              onClick={prompt.handleClear}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
            >
              {prompt.clearLabel}
            </button>
          </div>

          <div className="mt-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase text-sky-300">
                  {prompt.reviewBadge}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {prompt.reviewTitle}
                </p>
                <p className="mt-1 text-sm leading-6 text-zinc-300">
                  {prompt.reviewDescription}
                </p>
                <p
                  className={`mt-2 text-xs leading-5 ${
                    prompt.isSystemReviewLimitReached
                      ? "text-amber-200"
                      : "text-sky-200"
                  }`}
                >
                  {prompt.reviewApiKeyStatus}
                </p>
                {prompt.reviewApiKeyRemaining ? (
                  <p
                    className={`mt-1 text-xs leading-5 ${
                      prompt.isSystemReviewLimitReached
                        ? "text-rose-200"
                        : "text-sky-100"
                    }`}
                  >
                    {prompt.reviewApiKeyRemaining}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={prompt.handleReviewByAi}
                disabled={
                  !prompt.hasGeneratedPrompt ||
                  prompt.isReviewing ||
                  prompt.isSystemReviewLimitReached
                }
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950 transition-all hover:-translate-y-0.5 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {prompt.isReviewing ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-sky-500" />
                    {prompt.reviewingButtonLabel}
                  </span>
                ) : (
                  prompt.reviewButtonLabel
                )}
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-zinc-950/60 p-4">
              {prompt.reviewText ? (
                <p className="whitespace-pre-line text-sm leading-7 text-zinc-100">
                  {prompt.reviewText}
                </p>
              ) : (
                <p className="text-sm leading-7 text-zinc-400">
                  {prompt.reviewPlaceholder}
                </p>
              )}
            </div>

            {prompt.reviewError ? (
              <p className="mt-3 rounded-2xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
                {prompt.reviewError}
              </p>
            ) : null}
          </div>

          {prompt.noticeMessage ? (
            <p className="mt-4 rounded-2xl border border-emerald-300/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
              {prompt.noticeMessage}
            </p>
          ) : null}

          {prompt.errorMessage ? (
            <p className="mt-4 rounded-2xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
              {prompt.errorMessage}
            </p>
          ) : null}
        </div>

        <div
          ref={formSectionRef}
          className="mt-8 rounded-[2rem] border border-sky-100 bg-white p-5 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sky-100 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase text-sky-500 sm:text-sm">
                {prompt.presetBadge}
              </p>
              <h2 className="mt-2 text-2xl font-semibold uppercase text-zinc-950 sm:text-3xl">
                {prompt.presetTitle}
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-6 text-zinc-600 sm:leading-7">
              {prompt.presetDescription}
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {prompt.presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => prompt.handleUsePreset(preset)}
                className="group cursor-pointer rounded-[1.6rem] border border-sky-100 bg-sky-50/70 p-4 text-left transition-all hover:-translate-y-1 hover:border-sky-200 hover:bg-sky-50"
              >
                <p className="text-sm font-semibold uppercase text-sky-700">
                  {preset.title}
                </p>
                <p className="mt-2 text-sm leading-7 text-zinc-700">
                  {preset.description}
                </p>
              </button>
            ))}
          </div>

          <div className="mt-8 grid items-stretch gap-4 md:grid-cols-2">
            <div className="flex h-full flex-col">
              <label
                htmlFor="prompt-role"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                {prompt.roleLabel}
              </label>
              <textarea
                id="prompt-role"
                rows={3}
                value={prompt.role}
                onChange={(event) => prompt.setRole(event.target.value)}
                placeholder={prompt.rolePlaceholder}
                className="min-h-[6rem] w-full flex-1 rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white"
              />
            </div>

            <div className="flex h-full flex-col">
              <label
                htmlFor="prompt-task"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                {prompt.taskLabel}
              </label>
              <textarea
                id="prompt-task"
                rows={3}
                value={prompt.task}
                onChange={(event) => prompt.setTask(event.target.value)}
                placeholder={prompt.taskPlaceholder}
                className="min-h-[6rem] w-full flex-1 rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white"
              />
            </div>

            <div className="flex h-full flex-col">
              <label
                htmlFor="prompt-audience"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                {prompt.audienceLabel}
              </label>
              <textarea
                id="prompt-audience"
                rows={3}
                value={prompt.audience}
                onChange={(event) => prompt.setAudience(event.target.value)}
                placeholder={prompt.audiencePlaceholder}
                className="min-h-[6rem] w-full flex-1 rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white"
              />
            </div>

            <div className="flex h-full flex-col">
              <label
                htmlFor="prompt-tone"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                {prompt.toneLabel}
              </label>
              <textarea
                id="prompt-tone"
                rows={3}
                value={prompt.tone}
                onChange={(event) => prompt.setTone(event.target.value)}
                placeholder={prompt.tonePlaceholder}
                className="min-h-[6rem] w-full flex-1 rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white"
              />
            </div>

            <div className="flex h-full flex-col md:col-span-2">
              <label
                htmlFor="prompt-format"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                {prompt.formatLabel}
              </label>
              <textarea
                id="prompt-format"
                rows={3}
                value={prompt.format}
                onChange={(event) => prompt.setFormat(event.target.value)}
                placeholder={prompt.formatPlaceholder}
                className="min-h-[6rem] w-full flex-1 rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-4 grid items-stretch gap-4 md:grid-cols-2">
            <div className="flex h-full flex-col">
              <label
                htmlFor="prompt-context"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                {prompt.contextLabel}
              </label>
              <textarea
                id="prompt-context"
                rows={5}
                value={prompt.context}
                onChange={(event) => prompt.setContext(event.target.value)}
                placeholder={prompt.contextPlaceholder}
                className="min-h-[9rem] w-full flex-1 rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm leading-7 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white"
              />
            </div>

            <div className="flex h-full flex-col">
              <label
                htmlFor="prompt-constraints"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                {prompt.constraintsLabel}
              </label>
              <textarea
                id="prompt-constraints"
                rows={5}
                value={prompt.constraints}
                onChange={(event) => prompt.setConstraints(event.target.value)}
                placeholder={prompt.constraintsPlaceholder}
                className="min-h-[9rem] w-full flex-1 rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm leading-7 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleGenerateAndScroll}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600 sm:w-auto"
            >
              {prompt.generateLabel}
            </button>
            <button
              type="button"
              onClick={prompt.handleClear}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50 sm:w-auto"
            >
              {prompt.clearLabel}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
