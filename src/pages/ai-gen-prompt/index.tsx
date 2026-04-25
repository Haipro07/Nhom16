import type { GetStaticProps } from "next";
import { useTranslation } from "next-i18next/pages";

import SiteSeo from "@/components/seo/site-seo";
import { AiPromptStudio } from "@/components/ai-prompt/ai-prompt-studio";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { getAbsoluteUrl } from "@/lib/site-config";

export default function AiGenPromptPage() {
  const { t, i18n } = useTranslation("common");
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(getLocalizedPathname("/ai-gen-prompt", locale));

  return (
    <>
      <SiteSeo
        title={t("aiPrompt.title")}
        description={t("aiPrompt.description")}
        keywords={[
          "free AI prompt builder",
          "AI prompt builder",
          "AI prompt generator",
          "free prompt generator",
          "prompt generator",
          "prompt engineer",
          "AI Gen Prompt",
          "2 feature groups",
          "3 main features",
          "100% free",
          "tạo prompt AI",
          "viết prompt cho ChatGPT",
          "prompt SEO",
          "prompt writing tool",
        ]}
        schema={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "AI Gen Prompt",
          description: t("aiPrompt.description"),
          url: pageUrl,
          applicationCategory: "ProductivityApplication",
          operatingSystem: "Web",
          inLanguage: locale === "vi" ? "vi-VN" : "en",
        }}
      />
      <AiPromptStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
