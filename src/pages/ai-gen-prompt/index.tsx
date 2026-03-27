import type { GetStaticProps } from "next";
import { useTranslation } from "next-i18next/pages";

import SiteSeo from "@/components/seo/site-seo";
import { AiPromptStudio } from "@/components/ai-prompt/ai-prompt-studio";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getAbsoluteUrl } from "@/lib/site-config";

export default function AiGenPromptPage() {
  const { t } = useTranslation("common");

  return (
    <>
      <SiteSeo
        title={t("aiPrompt.title")}
        description={t("aiPrompt.description")}
        keywords={[
          "AI prompt builder",
          "AI prompt generator",
          "prompt generator",
          "prompt engineer",
          "AI Gen Prompt",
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
          url: getAbsoluteUrl("/ai-gen-prompt"),
          applicationCategory: "ProductivityApplication",
          operatingSystem: "Web",
        }}
      />
      <AiPromptStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
