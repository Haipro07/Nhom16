import type { GetStaticProps } from "next";

import { AiSpeechComposerCard } from "@/components/ai-speech/ai-speech-composer";
import { AiSpeechOverview } from "@/components/ai-speech/ai-speech-overview";
import { AiSpeechOutput } from "@/components/ai-speech/ai-speech-output";
import { AiSpeechQuickFill } from "@/components/ai-speech/ai-speech-quick-fill";
import { useAiSpeech } from "@/hooks/use-ai-speech";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";

export default function AiSpeechPage() {
  const speech = useAiSpeech();

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[26rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.2),_transparent_40%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.24),_transparent_34%)]" />

      <section className="mx-auto w-full max-w-6xl px-4 pb-8 pt-10 sm:px-6 sm:pb-12 sm:pt-16">
        <div className="space-y-8">
          <AiSpeechComposerCard
            audioPlayerRef={speech.audioPlayerRef}
            audioUrl={speech.audioUrl}
            apiKeyCancelLabel={speech.apiKeyCancelLabel}
            apiKeyClearLabel={speech.apiKeyClearLabel}
            apiKeyInput={speech.apiKeyInput}
            apiKeyInputLabel={speech.apiKeyInputLabel}
            apiKeyInputPlaceholder={speech.apiKeyInputPlaceholder}
            apiKeyLabel={speech.apiKeyLabel}
            apiKeyGuideDescription={speech.apiKeyGuideDescription}
            apiKeyGuideTitle={speech.apiKeyGuideTitle}
            apiKeyModalDescription={speech.apiKeyModalDescription}
            apiKeyModalTitle={speech.apiKeyModalTitle}
            apiKeySaveLabel={speech.apiKeySaveLabel}
            apiKeyStoredLabel={speech.apiKeyStoredLabel}
            apiKeySystemLabel={speech.apiKeySystemLabel}
            browserAudioUnavailableDescription={
              speech.browserAudioUnavailableDescription
            }
            browserAudioUnavailableTitle={speech.browserAudioUnavailableTitle}
            browserPlaybackDescription={speech.browserPlaybackDescription}
            browserPlaybackTitle={speech.browserPlaybackTitle}
            browserVoiceLabel={speech.browserVoiceLabel || speech.currentVoiceLabel}
            cooldownSeconds={speech.cooldownSeconds}
            errorMessage={speech.errorMessage}
            dailyCharsLabel={speech.dailyCharsLabel}
            dailyCharsNote={speech.dailyCharsNote}
            dailyCharsUnit={speech.dailyCharsUnit}
            dailyCharsRemaining={speech.dailyCharsRemaining}
            handleApiKeyClear={speech.handleApiKeyClear}
            handleApiKeyModalClose={speech.handleApiKeyModalClose}
            handleApiKeyModalOpen={speech.handleApiKeyModalOpen}
            handleApiKeySave={speech.handleApiKeySave}
            generateLabel={speech.generateLabel}
            handleAudioEnded={speech.handleAudioEnded}
            handleAudioPause={speech.handleAudioPause}
            handleAudioPlay={speech.handleAudioPlay}
            handleAudioReady={speech.handleAudioReady}
            handleGenerate={speech.handleGenerate}
            handleStop={speech.handleStop}
            loadingLabel={speech.loadingLabel}
            noticeMessage={speech.noticeMessage}
            panelBadge={speech.panel.panelBadge}
            panelStatus={speech.panel.panelStatus}
            panelTitle={speech.panel.panelTitle}
            retryCountdownLabel={speech.panel.retryCountdownLabel}
            selectedStyle={speech.selectedStyle}
            selectedVoice={speech.selectedVoice}
            setSelectedStyle={speech.setSelectedStyle}
            setSelectedVoice={speech.setSelectedVoice}
            setText={speech.setText}
            speechSource={speech.speechSource}
            status={speech.status}
            stopLabel={speech.panel.stopLabel}
            styleLabel={speech.panel.styleLabel}
            styleOptions={speech.styleOptions}
            text={speech.text}
            textLabel={speech.panel.textLabel}
            textPlaceholder={speech.panel.textPlaceholder}
            voiceLabel={speech.panel.voiceLabel}
            voiceOptions={speech.voiceOptions}
            isDailyLimitReached={speech.isDailyLimitReached}
            isApiKeyModalOpen={speech.isApiKeyModalOpen}
            isApiKeyReady={speech.isApiKeyReady}
            hasCustomApiKey={speech.hasCustomApiKey}
            canUseSystemQuota={speech.canUseSystemQuota}
            setApiKeyInput={speech.setApiKeyInput}
          />

          <AiSpeechOverview
            description={speech.t("aiSpeech.description")}
            inputDescription={speech.t("aiSpeech.inputDescription")}
            inputTitle={speech.t("aiSpeech.inputTitle")}
            optionsDescription={speech.t("aiSpeech.optionsDescription")}
            optionsTitle={speech.t("aiSpeech.optionsTitle")}
            resultDescription={speech.t("aiSpeech.resultDescription")}
            resultTitle={speech.t("aiSpeech.resultTitle")}
            title={speech.t("aiSpeech.title")}
            toolBadge={speech.t("aiSpeech.toolBadge")}
          />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <AiSpeechQuickFill
            onSelectPrompt={speech.setText}
            prompts={speech.prompt.prompts}
            quickFillTitle={speech.prompt.quickFillTitle}
          />

          <AiSpeechOutput
            currentStyleLabel={speech.currentStyleLabel}
            currentVoiceHint={speech.currentVoiceHint}
            currentVoiceLabel={speech.currentVoiceLabel}
            outputHelper={speech.output.outputHelper}
            outputSubtitle={speech.output.outputSubtitle}
            outputTitle={speech.output.outputTitle}
            previewSummary={speech.previewSummary}
            previewSummaryLabel={speech.output.previewSummaryLabel}
            selectedStyleLabel={speech.output.selectedStyleLabel}
            selectedVoiceLabel={speech.output.selectedVoiceLabel}
            sourceAi={speech.output.sourceAi}
            sourceBrowser={speech.output.sourceBrowser}
            sourceLabel={speech.output.sourceLabel}
            sourcePending={speech.output.sourcePending}
            speechSource={speech.speechSource}
          />
        </div>
      </section>
    </div>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
