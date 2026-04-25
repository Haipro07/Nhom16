import type { GetStaticProps } from "next";
import { useTranslation } from "next-i18next/pages";

import { AiSpeechComposerCard } from "@/components/ai-speech/ai-speech-composer";
import SiteSeo from "@/components/seo/site-seo";
import { useAiSpeech } from "@/hooks/use-ai-speech";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function AiSpeechPage() {
  const speech = useAiSpeech();
  const { i18n } = useTranslation("common");
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(getLocalizedPathname("/ai-speech", locale));

  return (
    <div className="relative overflow-hidden">
      <SiteSeo
        title={speech.t("aiSpeech.title")}
        description={speech.t("aiSpeech.description")}
        keywords={[
          "free AI speech",
          "AI speech",
          "text to speech",
          "free text to speech",
          "AI voice generator",
          "free voice generator",
          "speech generator",
          "Gemini TTS",
          "convert text to speech",
          "chuyển văn bản thành giọng nói",
          "tạo giọng nói AI",
          "AI Speech tool",
        ]}
        schema={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: SITE_NAME,
          description: speech.t("aiSpeech.description"),
          url: pageUrl,
          applicationCategory: "MultimediaApplication",
          operatingSystem: "Web",
          inLanguage: locale === "vi" ? "vi-VN" : "en",
        }}
      />
      <div className="absolute inset-x-0 top-0 -z-10 h-[26rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.2),_transparent_40%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.24),_transparent_34%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-12 pt-8 sm:px-5 sm:pb-20 sm:pt-14">
        <div className="space-y-8">
          <AiSpeechComposerCard
            audioPlayerRef={speech.audioPlayerRef}
            audioUrl={speech.audioUrl}
            apiKeyLabel={speech.apiKeyLabel}
            apiKeyUsageHint={speech.apiKeyUsageHint}
            apiKeyUsageStoredHint={speech.apiKeyUsageStoredHint}
            apiKeyStoredLabel={speech.apiKeyStoredLabel}
            browserAudioUnavailableDescription={
              speech.browserAudioUnavailableDescription
            }
            browserAudioUnavailableTitle={speech.browserAudioUnavailableTitle}
            browserPlaybackDescription={speech.browserPlaybackDescription}
            browserPlaybackTitle={speech.browserPlaybackTitle}
            browserVoiceLabel={speech.browserVoiceLabel || speech.currentVoiceLabel}
            cooldownSeconds={speech.cooldownSeconds}
            errorMessage={speech.errorMessage}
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
            hasCustomApiKey={speech.hasCustomApiKey}
          />
        </div>
      </section>
    </div>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
