import type { RefObject } from "react";

import type {
  SpeechStatus,
  SpeechSource,
  StyleOptionId,
  StyleOption,
  VoiceOption,
} from "@/hooks/use-ai-speech";
import { isStyleOptionId } from "@/hooks/use-ai-speech";

type AiSpeechComposerProps = {
  audioPlayerRef: RefObject<HTMLAudioElement | null>;
  audioUrl: string | null;
  apiKeyCancelLabel: string;
  apiKeyClearLabel: string;
  apiKeyInput: string;
  apiKeyInputLabel: string;
  apiKeyInputPlaceholder: string;
  apiKeyLabel: string;
  apiKeyGuideDescription: string;
  apiKeyGuideTitle: string;
  apiKeyModalDescription: string;
  apiKeyModalTitle: string;
  apiKeySaveLabel: string;
  apiKeyStoredLabel: string;
  apiKeySystemLabel: string;
  browserAudioUnavailableDescription: string;
  browserAudioUnavailableTitle: string;
  browserPlaybackDescription: string;
  browserPlaybackTitle: string;
  browserVoiceLabel: string;
  cooldownSeconds: number;
  errorMessage: string;
  dailyCharsLabel: string;
  dailyCharsNote: string;
  dailyCharsUnit: string;
  dailyCharsRemaining: number;
  handleApiKeyClear: () => void;
  handleApiKeyModalClose: () => void;
  handleApiKeyModalOpen: () => void;
  handleApiKeySave: () => void;
  handleAudioReady: () => void;
  handleAudioEnded: () => void;
  handleAudioPause: () => void;
  handleAudioPlay: () => void;
  handleGenerate: () => void;
  handleStop: () => void;
  loadingLabel: string;
  noticeMessage: string;
  panelBadge: string;
  panelStatus: string;
  panelTitle: string;
  retryCountdownLabel: string;
  selectedStyle: StyleOptionId;
  selectedVoice: string;
  setSelectedStyle: (value: StyleOptionId) => void;
  setSelectedVoice: (value: string) => void;
  setText: (value: string) => void;
  speechSource: SpeechSource;
  status: SpeechStatus;
  stopLabel: string;
  styleLabel: string;
  styleOptions: StyleOption[];
  text: string;
  textLabel: string;
  textPlaceholder: string;
  voiceLabel: string;
  voiceOptions: VoiceOption[];
  generateLabel: string;
  isDailyLimitReached: boolean;
  isApiKeyModalOpen: boolean;
  isApiKeyReady: boolean;
  hasCustomApiKey: boolean;
  canUseSystemQuota: boolean;
  setApiKeyInput: (value: string) => void;
};

export function AiSpeechComposerCard({
  audioPlayerRef,
  audioUrl,
  apiKeyCancelLabel,
  apiKeyClearLabel,
  apiKeyInput,
  apiKeyInputLabel,
  apiKeyInputPlaceholder,
  apiKeyLabel,
  apiKeyGuideDescription,
  apiKeyGuideTitle,
  apiKeyModalDescription,
  apiKeyModalTitle,
  apiKeySaveLabel,
  apiKeyStoredLabel,
  apiKeySystemLabel,
  browserAudioUnavailableDescription,
  browserAudioUnavailableTitle,
  browserPlaybackDescription,
  browserPlaybackTitle,
  browserVoiceLabel,
  cooldownSeconds,
  errorMessage,
  dailyCharsLabel,
  dailyCharsNote,
  dailyCharsUnit,
  dailyCharsRemaining,
  handleApiKeyClear,
  handleApiKeyModalClose,
  handleApiKeyModalOpen,
  handleApiKeySave,
  handleAudioReady,
  handleAudioEnded,
  handleAudioPause,
  handleAudioPlay,
  handleGenerate,
  handleStop,
  loadingLabel,
  noticeMessage,
  panelBadge,
  panelStatus,
  panelTitle,
  retryCountdownLabel,
  selectedStyle,
  selectedVoice,
  setSelectedStyle,
  setSelectedVoice,
  setText,
  speechSource,
  status,
  stopLabel,
  styleLabel,
  styleOptions,
  text,
  textLabel,
  textPlaceholder,
  voiceLabel,
  voiceOptions,
  generateLabel,
  isDailyLimitReached,
  isApiKeyModalOpen,
  isApiKeyReady,
  hasCustomApiKey,
  canUseSystemQuota,
  setApiKeyInput,
}: AiSpeechComposerProps) {
  return (
    <div className="rounded-[2rem] border border-sky-100 bg-white p-5 shadow-[0_24px_80px_rgba(14,165,233,0.12)] backdrop-blur sm:p-7">
      <div className="rounded-[1.75rem] border border-sky-100 bg-white p-5 text-zinc-950 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-100 pb-5">
          <div>
            <p className="text-xs uppercase text-sky-500">{panelBadge}</p>
            <h2 className="mt-2 text-2xl font-semibold">{panelTitle}</h2>
          </div>
          <div className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
            {panelStatus}
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleApiKeyModalOpen}
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
            >
              {apiKeyLabel}
            </button>
            <div className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
              {isApiKeyReady
                ? hasCustomApiKey
                  ? apiKeyStoredLabel
                  : apiKeySystemLabel
                : apiKeySystemLabel}
            </div>
          </div>

          <div>
            <label
              htmlFor="speech-text"
              className="mb-2 block text-sm font-medium text-zinc-700"
            >
              {textLabel}
            </label>
            <textarea
              id="speech-text"
              rows={7}
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="w-full rounded-[1.4rem] border border-sky-100 bg-zinc-50 px-4 py-4 text-sm leading-7 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sky-400 focus:bg-white"
              placeholder={textPlaceholder}
            />
            <div className="mt-3 rounded-2xl border border-sky-100 bg-sky-50/60 px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-sky-600">
                {canUseSystemQuota ? dailyCharsLabel : apiKeyStoredLabel}
              </p>
              {canUseSystemQuota ? (
                <>
                  <p className="mt-1 text-sm font-medium text-zinc-900">
                    {dailyCharsRemaining.toLocaleString()} {dailyCharsUnit}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-zinc-600">
                    {dailyCharsNote}
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-1 text-sm font-medium text-zinc-900">
                    {apiKeyStoredLabel}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-zinc-600">
                    {apiKeySystemLabel}
                  </p>
                </>
              )}
            </div>

            <div className="mt-3 rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-sky-600">
                {apiKeyGuideTitle}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-700">
                {apiKeyGuideDescription}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="speech-style"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                {styleLabel}
              </label>
              <div className="relative">
                <select
                  id="speech-style"
                  value={selectedStyle}
                  onChange={(event) => {
                    const { value } = event.target;

                    if (isStyleOptionId(value)) {
                      setSelectedStyle(value);
                    }
                  }}
                  className="w-full cursor-pointer appearance-none rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 pr-14 text-sm text-zinc-900 outline-none transition focus:border-sky-400 focus:bg-white"
                >
                  {styleOptions.map((style) => (
                    <option key={style.id} value={style.id} className="text-zinc-950">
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
                {voiceLabel}
              </label>
              <div className="relative">
                <select
                  id="speech-voice"
                  value={selectedVoice}
                  onChange={(event) => setSelectedVoice(event.target.value)}
                  className="w-full cursor-pointer appearance-none rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 pr-14 text-sm text-zinc-900 outline-none transition focus:border-sky-400 focus:bg-white"
                >
                  {voiceOptions.map((voice) => (
                    <option key={voice.value} value={voice.value} className="text-zinc-950">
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
              disabled={
                status === "loading" || cooldownSeconds > 0 || isDailyLimitReached
              }
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === "loading" ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {loadingLabel}
                </span>
              ) : cooldownSeconds > 0 ? (
                retryCountdownLabel
              ) : (
                generateLabel
              )}
            </button>

            <button
              type="button"
              onClick={handleStop}
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
            >
              {stopLabel}
            </button>
          </div>

          {speechSource === "browser" ? (
            <div className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-4 text-amber-900">
              <p className="text-sm font-semibold">{browserPlaybackTitle}</p>
              <p className="mt-1 text-sm leading-7">{browserVoiceLabel}</p>
              <div className="mt-3 rounded-xl border border-amber-300 bg-white/70 px-4 py-3">
                <p className="text-sm font-medium text-amber-900">
                  {browserAudioUnavailableTitle}
                </p>
                <p className="mt-1 text-xs leading-6 text-amber-800">
                  {browserAudioUnavailableDescription}
                </p>
              </div>
              <p className="mt-2 text-xs leading-6 text-amber-800">
                {browserPlaybackDescription}
              </p>
            </div>
          ) : null}

          {audioUrl ? (
            <div className="rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-4">
              <audio
                ref={audioPlayerRef}
                controls
                src={audioUrl}
                className="w-full"
                key={audioUrl}
                onLoadedData={handleAudioReady}
                onPlay={handleAudioPlay}
                onPause={handleAudioPause}
                onEnded={handleAudioEnded}
              />
            </div>
          ) : null}

          {noticeMessage ? (
            <p className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              {noticeMessage}
            </p>
          ) : null}

          {errorMessage ? (
            <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </p>
          ) : null}
        </div>
      </div>

      {isApiKeyModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 px-4">
          <div className="w-full max-w-lg rounded-[2rem] border border-sky-100 bg-white p-6 shadow-[0_30px_120px_rgba(0,0,0,0.35)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-sky-500">
                  {apiKeyLabel}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
                  {apiKeyModalTitle}
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {apiKeyModalDescription}
                </p>
              </div>
              <button
                type="button"
                onClick={handleApiKeyModalClose}
                className="rounded-full border border-sky-100 px-3 py-1 text-sm text-zinc-700 hover:bg-sky-50"
              >
                ×
              </button>
            </div>

            <div className="mt-5">
              <label
                htmlFor="api-key-input"
                className="mb-2 block text-sm font-medium text-zinc-700"
              >
                {apiKeyInputLabel}
              </label>
              <input
                id="api-key-input"
                type="password"
                value={apiKeyInput}
                onChange={(event) => setApiKeyInput(event.target.value)}
                placeholder={apiKeyInputPlaceholder}
                className="w-full rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-400 focus:bg-white"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleApiKeyClear}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
              >
                {apiKeyClearLabel}
              </button>
              <button
                type="button"
                onClick={handleApiKeyModalClose}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
              >
                {apiKeyCancelLabel}
              </button>
              <button
                type="button"
                onClick={handleApiKeySave}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-600"
              >
                {apiKeySaveLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
