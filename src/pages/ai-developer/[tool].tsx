import type { GetStaticPaths, GetStaticProps } from "next";
import Link from "next/link";
import { useTranslation } from "next-i18next/pages";

import { AiDeveloperStudio } from "@/components/ai-developer/ai-developer-studio";
import { RsaKeyGeneratorStudio } from "@/components/ai-developer/rsa-key-generator-studio";
import { RsaOperationStudio } from "@/components/ai-developer/rsa-operation-studio";
import SiteSeo from "@/components/seo/site-seo";
import {
  AI_DEVELOPER_TOOL_SLUGS,
  type AiDeveloperToolSlug,
  getAiDeveloperInputLabel,
  getAiDeveloperOutputLabel,
  isAiDeveloperToolSlug,
} from "@/lib/ai-developer-tools";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

type AiDeveloperToolPageProps = {
  tool: AiDeveloperToolSlug;
};

export default function AiDeveloperToolPage({
  tool,
}: AiDeveloperToolPageProps) {
  const { t, i18n } = useTranslation("common");
  const locale = normalizeLocale(i18n.language);
  const pagePath = `/ai-developer/${tool}`;
  const pageUrl = getAbsoluteUrl(getLocalizedPathname(pagePath, locale));
  const seoTitle = getToolTitle(tool, t);
  const seoDescription = getToolDescription(tool, t);
  const isRsaTool = tool.startsWith("rsa-");
  const schema = isRsaTool
    ? [
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: `${seoTitle} | ${SITE_NAME}`,
          description: seoDescription,
          url: pageUrl,
          inLanguage: locale === "vi" ? "vi-VN" : "en",
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: t("header.nav.developer"),
              item: getAbsoluteUrl(getLocalizedPathname("/ai-developer", locale)),
            },
            {
              "@type": "ListItem",
              position: 2,
              name: seoTitle,
              item: pageUrl,
            },
          ],
        },
        {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: seoTitle,
          description: seoDescription,
          url: pageUrl,
          applicationCategory: "DeveloperApplication",
          operatingSystem: "Web",
          inLanguage: locale === "vi" ? "vi-VN" : "en",
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
          },
          featureList: getRsaFeatureList(tool, t),
        },
      ]
    : {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: `${SITE_NAME} ${seoTitle}`,
        description: seoDescription,
        url: pageUrl,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web",
        inLanguage: locale === "vi" ? "vi-VN" : "en",
      };

  return (
    <div className="relative overflow-hidden">
      <SiteSeo
        title={seoTitle}
        description={seoDescription}
        keywords={[
          seoTitle,
          "AI developer tools",
          "developer tools online",
          "converter online",
          "formatter online",
          "api formatter",
          "config formatter",
          getAiDeveloperInputLabel(tool),
          getAiDeveloperOutputLabel(tool),
          ...getToolKeywords(tool),
        ]}
        schema={schema}
      />

      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.16),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.22),_transparent_36%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-4 pt-6 sm:px-5 sm:pb-5 sm:pt-8">
        <div className="rounded-full border border-sky-100 bg-white/88 px-4 py-3 shadow-[0_18px_50px_rgba(14,165,233,0.10)] backdrop-blur">
          <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-600">
            <Link
              href="/ai-developer"
              className="inline-flex items-center font-semibold text-sky-700 transition-colors hover:text-sky-800"
            >
              {t("header.nav.developer")}
            </Link>
            <span className="text-zinc-400">/</span>
            <span className="font-medium text-zinc-950">{seoTitle}</span>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-12 sm:px-5 sm:pb-20">
        {tool === "rsa-key-generator" ? (
          <RsaKeyGeneratorStudio />
        ) : tool === "rsa-sign" ||
          tool === "rsa-verify" ||
          tool === "rsa-encrypt" ||
          tool === "rsa-decrypt" ? (
          <RsaOperationStudio mode={tool} />
        ) : (
          <AiDeveloperStudio key={tool} slug={tool} />
        )}
      </section>
    </div>
  );
}

function getRsaFeatureList(
  slug: AiDeveloperToolSlug,
  t: (key: string) => string
) {
  switch (slug) {
    case "rsa-key-generator":
      return [
        t("aiDeveloper.rsaFeatureBits"),
        t("aiDeveloper.rsaFeaturePem"),
        t("aiDeveloper.rsaFeaturePassphrase"),
      ];
    case "rsa-sign":
      return [
        t("aiDeveloper.rsaFeatureHash"),
        t("aiDeveloper.rsaFeaturePrivateKey"),
        t("aiDeveloper.rsaFeatureSignatureEncoding"),
      ];
    case "rsa-verify":
      return [
        t("aiDeveloper.rsaFeatureHash"),
        t("aiDeveloper.rsaFeaturePublicKey"),
        t("aiDeveloper.rsaFeatureSignatureEncoding"),
      ];
    case "rsa-encrypt":
      return [
        t("aiDeveloper.rsaFeaturePadding"),
        t("aiDeveloper.rsaFeaturePublicKey"),
        t("aiDeveloper.rsaFeatureInputOutputEncoding"),
      ];
    case "rsa-decrypt":
      return [
        t("aiDeveloper.rsaFeaturePadding"),
        t("aiDeveloper.rsaFeaturePrivateKey"),
        t("aiDeveloper.rsaFeatureInputOutputEncoding"),
      ];
    default:
      return [];
  }
}

export const getStaticPaths: GetStaticPaths = async ({ locales = [] }) => {
  const paths = locales.flatMap((locale) =>
    AI_DEVELOPER_TOOL_SLUGS.map((tool) => ({
      params: { tool },
      locale,
    }))
  );

  return {
    paths,
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<AiDeveloperToolPageProps> = async (
  context
) => {
  const tool = context.params?.tool;

  if (typeof tool !== "string" || !isAiDeveloperToolSlug(tool)) {
    return {
      notFound: true,
    };
  }

  const translationProps = await getStaticTranslationProps(context);

  return {
    ...translationProps,
    props: {
      ...translationProps.props,
      tool,
    },
  };
};

function getToolTitle(slug: AiDeveloperToolSlug, t: (key: string) => string) {
  switch (slug) {
    case "json-to-ts":
      return t("aiDeveloper.optionJsonToTsTitle");
    case "rsa-key-generator":
      return t("aiDeveloper.optionRsaKeyGeneratorTitle");
    case "rsa-sign":
      return t("aiDeveloper.optionRsaSignTitle");
    case "rsa-verify":
      return t("aiDeveloper.optionRsaVerifyTitle");
    case "rsa-encrypt":
      return t("aiDeveloper.optionRsaEncryptTitle");
    case "rsa-decrypt":
      return t("aiDeveloper.optionRsaDecryptTitle");
    case "ts-to-default-value":
      return t("aiDeveloper.optionTsToDefaultValueTitle");
    case "json-to-default-value":
      return t("aiDeveloper.optionJsonToDefaultValueTitle");
    case "json-to-yaml":
      return t("aiDeveloper.optionJsonToYamlTitle");
    case "yaml-to-json":
      return t("aiDeveloper.optionYamlToJsonTitle");
    case "format-json":
      return t("aiDeveloper.optionFormatJsonTitle");
    default:
      return t("aiDeveloper.title");
  }
}

function getToolDescription(
  slug: AiDeveloperToolSlug,
  t: (key: string) => string
) {
  switch (slug) {
    case "json-to-ts":
      return t("aiDeveloper.optionJsonToTsDescription");
    case "rsa-key-generator":
      return t("aiDeveloper.optionRsaKeyGeneratorDescription");
    case "rsa-sign":
      return t("aiDeveloper.optionRsaSignDescription");
    case "rsa-verify":
      return t("aiDeveloper.optionRsaVerifyDescription");
    case "rsa-encrypt":
      return t("aiDeveloper.optionRsaEncryptDescription");
    case "rsa-decrypt":
      return t("aiDeveloper.optionRsaDecryptDescription");
    case "ts-to-default-value":
      return t("aiDeveloper.optionTsToDefaultValueDescription");
    case "json-to-default-value":
      return t("aiDeveloper.optionJsonToDefaultValueDescription");
    case "json-to-yaml":
      return t("aiDeveloper.optionJsonToYamlDescription");
    case "yaml-to-json":
      return t("aiDeveloper.optionYamlToJsonDescription");
    case "format-json":
      return t("aiDeveloper.optionFormatJsonDescription");
    default:
      return t("aiDeveloper.description");
  }
}

function getToolKeywords(slug: AiDeveloperToolSlug) {
  switch (slug) {
    case "json-to-ts":
      return [
        "json to typescript",
        "json to ts",
        "json to typescript online",
        "generate typescript from json",
        "json sang typescript",
        "tao typescript tu json",
      ];
    case "rsa-key-generator":
      return [
        "rsa key generator",
        "rsa key generator online",
        "generate rsa key pair",
        "rsa private key generator",
        "rsa public key generator",
        "pem key generator",
        "tao rsa key",
        "tao cap khoa rsa",
      ];
    case "rsa-sign":
      return [
        "rsa sign message",
        "rsa signature generator",
        "rsa sign online",
        "sign message with rsa",
        "ky chu ky rsa",
      ];
    case "rsa-verify":
      return [
        "rsa verify signature",
        "rsa verify online",
        "verify rsa signature",
        "rsa signature checker",
        "xac minh chu ky rsa",
      ];
    case "rsa-encrypt":
      return [
        "rsa encrypt",
        "rsa encrypt online",
        "rsa encryption tool",
        "encrypt message with rsa",
        "ma hoa rsa",
      ];
    case "rsa-decrypt":
      return [
        "rsa decrypt",
        "rsa decrypt online",
        "rsa decryption tool",
        "decrypt message with rsa",
        "giai ma rsa",
      ];
    case "ts-to-default-value":
      return [
        "typescript to default value",
        "typescript to default value online",
        "default value generator from typescript",
        "typescript default value generator",
        "typescript default object",
        "typescript sang gia tri mac dinh",
        "typescript sang giá trị mặc định",
        "tao default value tu typescript",
      ];
    case "json-to-default-value":
      return [
        "json to default value",
        "json to default value online",
        "default value generator from json",
        "json default value generator",
        "json default object",
        "json sang gia tri mac dinh",
        "json sang giá trị mặc định",
        "tao default value tu json",
      ];
    case "json-to-yaml":
      return [
        "json to yaml converter",
        "json to yaml converter online",
        "convert json to yaml",
        "json sang yaml",
        "chuyển json sang yaml",
        "yaml config converter",
        "json config to yaml",
      ];
    case "yaml-to-json":
      return [
        "yaml to json converter",
        "yaml to json converter online",
        "convert yaml to json",
        "yaml sang json",
        "chuyển yaml sang json",
        "yaml parser online",
        "yaml api to json",
      ];
    case "format-json":
      return [
        "json formatter",
        "json formatter online",
        "json beautifier",
        "json beautifier online",
        "json pretty print",
        "format json",
        "format json online",
        "làm đẹp json",
      ];
    default:
      return [];
  }
}
