import type { GetStaticProps } from "next";
import { useTranslation } from "next-i18next/pages";

import { PortraitIdPhotoStudio } from "@/components/image-tools/portrait-id-photo-studio";
import SiteSeo from "@/components/seo/site-seo";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function PortraitIdPhotoPage() {
  const { i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(
    getLocalizedPathname("/portrait-id-photo", locale),
  );
  const title = isVietnamese
    ? "Anh chan dung sang anh the"
    : "Portrait To ID Photo";
  const description = isVietnamese
    ? "Chuyen anh chan dung thanh anh the 3x4 hoac 4x6, canh lai khung, doi nen va xuat file ngay tren trinh duyet."
    : "Turn portrait photos into 3x4 or 4x6 ID photos, adjust the framing, change the background, and export the file directly in the browser.";

  return (
    <>
      <SiteSeo
        title={title}
        description={description}
        keywords={[
          "portrait to id photo",
          "portrait to passport photo",
          "id photo maker",
          "3x4 photo",
          "4x6 photo",
          "passport photo editor",
          "id photo online",
          "photo crop tool",
          "anh the online",
          "anh chan dung sang anh the",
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
            name: `${SITE_NAME} Portrait ID Photo`,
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
              "3x4 and 4x6 ID photo export",
              "Browser-based portrait cropping",
              "Solid color and background image support",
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
                name: isVietnamese ? "Tai anh chan dung len" : "Upload a portrait photo",
              },
              {
                "@type": "HowToStep",
                name: isVietnamese ? "Can le va chon ty le" : "Adjust the crop and choose the ratio",
              },
              {
                "@type": "HowToStep",
                name: isVietnamese ? "Tai anh the ve may" : "Download the ID photo",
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
      <PortraitIdPhotoStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
