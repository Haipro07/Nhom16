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
  const title = isVietnamese
    ? "Dong dau logo va watermark"
    : "Watermark / Logo Stamp";
  const description = isVietnamese
    ? "Dong dau logo hoac watermark text len anh, chinh vi tri, kich thuoc va do trong suot ngay tren web."
    : "Stamp a logo or text watermark onto images, adjust position, size, and opacity, and export the result directly in the browser.";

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
          "text watermark",
          "watermark maker",
          "watermark editor",
          "dong dau anh",
          "dong dau logo online",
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
            name: `${SITE_NAME} Watermark`,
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
              "Text watermark and logo watermark",
              "Adjustable opacity and position",
              "Browser-based export",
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
                name: isVietnamese ? "Tai anh len" : "Upload an image",
              },
              {
                "@type": "HowToStep",
                name: isVietnamese ? "Them text hoac logo" : "Add text or a logo",
              },
              {
                "@type": "HowToStep",
                name: isVietnamese ? "Tai file da dong dau" : "Download the stamped image",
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
      <ImageWatermarkStudio />
    </>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
