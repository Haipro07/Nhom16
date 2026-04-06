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
          "lam mo nen anh",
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
      <BlurBackgroundStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
