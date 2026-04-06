import type { GetStaticProps } from "next";
import { useTranslation } from "next-i18next/pages";

import { ImageWatermarkStudio } from "@/components/image-tools/image-watermark-studio";
import SiteSeo from "@/components/seo/site-seo";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function ImageWatermarkPage() {
  const { i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(getLocalizedPathname("/image-watermark", locale));
  const title = isVietnamese ? "Dong dau logo va watermark" : "Watermark / Logo Stamp";
  const description = isVietnamese
    ? "Dong dau logo hoac watermark text len anh, chinh vi tri va do trong suot ngay tren web."
    : "Stamp a logo or text watermark onto images, adjust position and opacity, and export the result directly in the browser.";

  return (
    <>
      <SiteSeo
        title={title}
        description={description}
        keywords={[
          "image watermark",
          "logo watermark",
          "watermark image online",
          "add logo to photo",
          "dong dau anh",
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
      <ImageWatermarkStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
