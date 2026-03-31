import type { GetStaticProps } from "next";
import { useTranslation } from "next-i18next/pages";

import { RemoveBgStudio } from "@/components/remove-bg/remove-bg-studio";
import SiteSeo from "@/components/seo/site-seo";
import { getRemoveBgLabels } from "@/hooks/use-remove-bg";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function RemoveBgPage() {
  const { i18n } = useTranslation("common");
  const labels = getRemoveBgLabels(i18n.language);
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(getLocalizedPathname("/remove-bg", locale));

  return (
    <>
      <SiteSeo
        title={labels.seoTitle}
        description={labels.seoDescription}
        keywords={labels.seoKeywords}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `${labels.seoTitle} | ${SITE_NAME}`,
            description: labels.seoDescription,
            url: pageUrl,
            inLanguage: locale === "vi" ? "vi-VN" : "en",
          },
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: `${SITE_NAME} RemoveBG`,
            description: labels.seoDescription,
            url: pageUrl,
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Web",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: [
              "Remove image background online",
              "Download transparent PNG or WEBP",
              "Support PNG, JPG, and WEBP uploads",
              "No API key required for remove background",
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: labels.seoTitle,
            description: labels.seoDescription,
            totalTime: "PT1M",
            step: [
              {
                "@type": "HowToStep",
                name: i18n.language.startsWith("vi")
                  ? "T\u1ea3i \u1ea3nh l\u00ean"
                  : "Upload an image",
              },
              {
                "@type": "HowToStep",
                name: i18n.language.startsWith("vi")
                  ? "Ch\u1ecdn \u0111\u1ecbnh d\u1ea1ng xu\u1ea5t PNG ho\u1eb7c WEBP"
                  : "Choose PNG or WEBP output",
              },
              {
                "@type": "HowToStep",
                name: i18n.language.startsWith("vi")
                  ? "X\u00f3a n\u1ec1n v\u00e0 t\u1ea3i xu\u1ed1ng"
                  : "Remove the background and download",
              },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: getAbsoluteUrl(getLocalizedPathname("/", locale)),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: labels.seoTitle,
                item: pageUrl,
              },
            ],
          },
        ]}
      />
      <RemoveBgStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
