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
  const title = isVietnamese ? "Anh chan dung sang anh the" : "Portrait To ID Photo";
  const description = isVietnamese
    ? "Chuyen anh chan dung thanh anh the 3x4 hoac 4x6, doi nen va xuat file ngay tren trinh duyet."
    : "Turn portrait photos into 3x4 or 4x6 ID photos, change the background color, and export the file directly in the browser.";

  return (
    <>
      <SiteSeo
        title={title}
        description={description}
        keywords={[
          "portrait to id photo",
          "id photo maker",
          "3x4 photo",
          "4x6 photo",
          "passport photo editor",
          "anh the online",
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
        ]}
      />
      <PortraitIdPhotoStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
