import type { GetStaticProps } from "next";
import { useTranslation } from "next-i18next/pages";

import { ImageConvertStudio } from "@/components/image-convert/image-convert-studio";
import SiteSeo from "@/components/seo/site-seo";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function ConvertImagePage() {
  const { i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(getLocalizedPathname("/convert-image", locale));
  const title = isVietnamese ? "Doi duoi anh" : "Convert Image";
  const description = isVietnamese
    ? "Doi dinh dang file anh giua PNG, JPG, va WEBP ngay tren trinh duyet."
    : "Convert image files between PNG, JPG, and WEBP directly in the browser.";

  return (
    <>
      <SiteSeo
        title={title}
        description={description}
        keywords={[
          "convert image",
          "image converter",
          "png to jpg",
          "jpg to png",
          "webp converter",
          "doi duoi anh",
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
            name: `${SITE_NAME} Convert Image`,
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
              "Convert PNG, JPG, and WEBP",
              "Browser-based image conversion",
              "Download converted image files",
            ],
          },
        ]}
      />
      <ImageConvertStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
