import type { GetStaticProps } from "next";
import { useTranslation } from "next-i18next/pages";

import { BlurBackgroundStudio } from "@/components/image-tools/blur-background-studio";
import SiteSeo from "@/components/seo/site-seo";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function BlurBackgroundPage() {
  const { i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(getLocalizedPathname("/blur-background", locale));
  const title = isVietnamese ? "Lam mo nen anh" : "Blur Background";
  const description = isVietnamese
    ? "Lam mo background cua anh chan dung bang vung focus co the dieu chinh ngay tren trinh duyet."
    : "Blur the background of portrait photos with an adjustable focus area directly in the browser.";

  return (
    <>
      <SiteSeo
        title={title}
        description={description}
        keywords={[
          "blur background",
          "portrait blur",
          "background blur photo",
          "focus blur tool",
          "blur image online",
          "photo background blur",
          "lam mo nen anh",
          "lam mo background online",
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `${title} | ${SITE_NAME}`,
            description,
            url: pageUrl,
            inLanguage: locale === "vi" ? "vi-VN" : "en",
          },
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: `${SITE_NAME} Blur Background`,
            description,
            url: pageUrl,
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Web",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: [
              "Adjustable blur focus area",
              "Portrait background blur",
              "Browser-based image editing",
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: title,
            description,
            totalTime: "PT2M",
            step: [
              {
                "@type": "HowToStep",
                name: isVietnamese ? "Tai anh chan dung len" : "Upload a portrait image",
              },
              {
                "@type": "HowToStep",
                name: isVietnamese ? "Dieu chinh vung focus" : "Adjust the focus area",
              },
              {
                "@type": "HowToStep",
                name: isVietnamese ? "Tai ket qua ve may" : "Download the blurred result",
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
                name: title,
                item: pageUrl,
              },
            ],
          },
        ]}
      />
      <BlurBackgroundStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
