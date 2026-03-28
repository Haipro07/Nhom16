import type { GetStaticPaths, GetStaticProps } from "next";
import Link from "next/link";
import { useTranslation } from "next-i18next/pages";

import { AiDeveloperStudio } from "@/components/ai-developer/ai-developer-studio";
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
        schema={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${SITE_NAME} ${seoTitle}`,
          description: seoDescription,
          url: pageUrl,
          applicationCategory: "DeveloperApplication",
          operatingSystem: "Web",
          inLanguage: locale === "vi" ? "vi-VN" : "en",
        }}
      />

      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.16),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.22),_transparent_36%)]" />

      <section className="mx-auto w-full max-w-6xl px-4 pb-4 pt-8 sm:px-6 sm:pb-6 sm:pt-10">
        <div className="rounded-full border border-sky-100 bg-white/88 px-4 py-3 shadow-[0_18px_50px_rgba(14,165,233,0.10)] backdrop-blur">
          <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-600">
            <Link
              href="/ai-developer"
              className="inline-flex items-center font-semibold text-sky-700 transition-colors hover:text-sky-800"
            >
              AI Developer
            </Link>
            <span className="text-zinc-400">/</span>
            <span className="font-medium text-zinc-950">{seoTitle}</span>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <AiDeveloperStudio key={tool} slug={tool} />
      </section>
    </div>
  );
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
