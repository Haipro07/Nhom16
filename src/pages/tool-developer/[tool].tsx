import type { GetServerSideProps } from "next";
import Link from "next/link";
import { useTranslation } from "next-i18next/pages";

import { AiDeveloperStudio } from "@/components/ai-developer/ai-developer-studio";
import { RsaKeyGeneratorStudio } from "@/components/ai-developer/rsa-key-generator-studio";
import { RsaOperationStudio } from "@/components/ai-developer/rsa-operation-studio";
import SiteSeo from "@/components/seo/site-seo";
import {
  type AiDeveloperToolSlug,
  getAiDeveloperInputLabel,
  getAiDeveloperOutputLabel,
  isAiDeveloperToolSlug,
} from "@/lib/ai-developer-tools";
import { serverSideTranslations } from "next-i18next/pages/serverSideTranslations";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

type ToolDeveloperToolPageProps = {
  tool: AiDeveloperToolSlug;
};

export default function ToolDeveloperToolPage({
  tool,
}: ToolDeveloperToolPageProps) {
  const { t, i18n } = useTranslation("common");
  const locale = normalizeLocale(i18n.language);
  const pagePath = `/tool-developer/${tool}`;
  const pageUrl = getAbsoluteUrl(getLocalizedPathname(pagePath, locale)); // This line was duplicated
  const seoTitle = getToolTitle(tool, t); // This line was duplicated
  const seoDescription = getToolDescription(tool, t);
  const isRsaTool = tool.startsWith("rsa-");
  const parentPath = isRsaTool
    ? "/tool-developer/rsa-tools"
    : "/tool-developer/tool-transform";
  const parentLabel = isRsaTool
    ? t("aiDeveloper.rsaToolsLabel")
    : t("aiDeveloper.toolsLabel");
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
              name: parentLabel,
              item: getAbsoluteUrl(getLocalizedPathname(parentPath, locale)),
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
          "free developer tools",
          seoTitle,
          "AI developer tools",
          "free online developer tools",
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

      <div className="absolute inset-x-0 top-0 -z-10 h-112 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.16),transparent_42%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.18),transparent_36%)]" />

      <section className="mx-auto w-full max-w-352 px-3 pb-4 pt-6 sm:px-5 sm:pb-5 sm:pt-8">
        <div className="rounded-full border border-violet-100 bg-white/88 px-4 py-3 shadow-[0_18px_50px_rgba(139,92,246,0.10)] backdrop-blur">
          <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-600">
            <Link
              href={parentPath}
              className="inline-flex items-center font-semibold text-violet-700 transition-colors hover:text-violet-800"
            >
              {parentLabel}
            </Link>
            <span className="text-zinc-400">/</span>
            <span className="font-medium text-zinc-950">{seoTitle}</span>
          </div>
        </div>
      </section>
      
      <section className="mx-auto w-full max-w-352 px-3 pb-6 sm:px-5 sm:pb-8">
        <div className="max-w-3xl">
          <p className="inline-flex rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase text-violet-600">
            {parentLabel}
          </p>
          <h1 className="mt-5 text-4xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
            {seoTitle}
          </h1>
          <p className="mt-5 text-base leading-8 text-zinc-600 sm:text-lg">
            {seoDescription}
          </p>
        </div>
      </section>
      
      <section className="mx-auto w-full max-w-352 px-3 pb-12 sm:px-5 sm:pb-20">
        {tool === "rsa-key-generator" ? (
          <RsaKeyGeneratorStudio />
        ) : // All other RSA tools use RsaOperationStudio
        (tool === "rsa-sign" ||
          tool === "rsa-verify" ||
          tool === "rsa-encrypt" ||
          tool === "rsa-decrypt") ? (
          <RsaOperationStudio mode={tool} />
        ) : (
          <AiDeveloperStudio key={tool} slug={tool} />
        )}
      </section>
    </div>
  );
}

// Helper functions moved outside the component to resolve "Cannot find name" errors
// and improve readability/separation of concerns.


function getRsaFeatureList(
  slug: string, // Temporarily changed from AiDeveloperToolSlug to string to resolve type errors.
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
    case "rsa-decrypt":
      return [
        t("aiDeveloper.rsaFeaturePrivateKey"),
        t("aiDeveloper.rsaFeatureCiphertextEncoding"),
      ];
    default:
      return [];
  }
}

export const getServerSideProps: GetServerSideProps<
  ToolDeveloperToolPageProps
> = async (context) => {
  const tool = context.params?.tool;
  
  if (typeof tool !== "string" || !isAiDeveloperToolSlug(tool)) {
    return {
      notFound: true,
    };
  }
  
  const locale = context.locale === "vi" ? "vi" : "en";
  
  return {
    props: {
      ...(await serverSideTranslations(locale, ["common"])),
      tool,
    },
  };
};

function getToolTitle(slug: string, t: (key: string) => string) { // Temporarily changed from AiDeveloperToolSlug to string to resolve type errors.
  switch (slug) {
    case "json-to-ts":
      return t("aiDeveloper.optionJsonToTsTitle");
    case "rsa-key-generator":
      return t("aiDeveloper.optionRsaKeyGeneratorTitle");
    case "rsa-sign":
      return t("aiDeveloper.optionRsaSignTitle");
    case "rsa-verify":
      return t("aiDeveloper.optionRsaVerifyTitle");
    case "rsa-decrypt":
      return t("aiDeveloper.optionRsaDecryptTitle");
    case "ts-to-default-value":
      return t("aiDeveloper.optionTsToDefaultValueTitle");
    case "json-to-string":
      return t("aiDeveloper.optionJsonToStringTitle");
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

function getToolDescription( // Temporarily changed from AiDeveloperToolSlug to string to resolve type errors.
  slug: string,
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
    case "rsa-decrypt":
      return t("aiDeveloper.optionRsaDecryptDescription");
    case "ts-to-default-value":
      return t("aiDeveloper.optionTsToDefaultValueDescription");
    case "json-to-string":
      return t("aiDeveloper.optionJsonToStringDescription");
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

function getToolKeywords(slug: string) { // Temporarily changed from AiDeveloperToolSlug to string to resolve type errors.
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
        "typescript sang giÃ¡ trá»‹ máº·c Ä‘á»‹nh",
        "tao default value tu typescript",
      ];
    case "json-to-string":
      return [
        "json to string",
        "json to string online",
        "json stringify",
        "json stringify online",
        "convert json to string",
        "json sang string",
        "chuyÃ¡Â»Æ’n json sang string",
      ];
    case "json-to-yaml":
      return [
        "json to yaml converter",
        "json to yaml converter online",
        "convert json to yaml",
        "json sang yaml",
        "chuyá»ƒn json sang yaml",
        "yaml config converter",
        "json config to yaml",
      ];
    case "yaml-to-json":
      return [
        "yaml to json converter",
        "yaml to json converter online",
        "convert yaml to json",
        "yaml sang json",
        "chuyá»ƒn yaml sang json",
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
        "lÃ m Ä‘áº¹p json",
      ];
    default:
      return [];
  }
}
