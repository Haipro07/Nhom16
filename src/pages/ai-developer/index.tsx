import type { GetStaticProps } from "next";
import { useRef } from "react";
import Link from "next/link";
import { useTranslation } from "next-i18next/pages";

import SiteSeo from "@/components/seo/site-seo";
import {
  AI_DEVELOPER_TOOL_SLUGS,
  type AiDeveloperToolSlug,
  getAiDeveloperInputLabel,
  getAiDeveloperOutputLabel,
} from "@/lib/ai-developer-tools";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function AiDeveloperPage() {
  const { t, i18n } = useTranslation("common");
  const studioSectionRef = useRef<HTMLElement | null>(null);
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(getLocalizedPathname("/ai-developer", locale));

  const handleStart = () => {
    studioSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const toolCards = AI_DEVELOPER_TOOL_SLUGS.map((slug) => {
    const content = getToolContent(slug, t);

    return {
      ...content,
      href: `/ai-developer/${slug}`,
      inputLabel: getAiDeveloperInputLabel(slug),
      outputLabel: getAiDeveloperOutputLabel(slug),
    };
  });

  return (
    <div className="relative overflow-hidden">
      <SiteSeo
        title={t("aiDeveloper.title")}
        description={t("aiDeveloper.description")}
        keywords={[
          "AI developer tools",
          "json to yaml online",
          "yaml to json online",
          "json formatter online",
          "developer tools online",
          "developer converter online",
          "json converter online",
          "yaml converter online",
          "api data formatter",
          "config converter",
          "online coding tools",
          "web developer tools",
          "json pretty print online",
          "JSON to YAML",
          "YAML to JSON",
          "JSON formatter",
          "công cụ developer online",
          "công cụ lập trình online",
          "công cụ json online",
          "chuyển đổi yaml json",
          "json sang yaml",
          "YAML sang JSON",
          "format json online",
          "format json đẹp",
        ]}
        schema={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${SITE_NAME} Developer`,
          description: t("aiDeveloper.description"),
          url: pageUrl,
          applicationCategory: "DeveloperApplication",
          operatingSystem: "Web",
          inLanguage: locale === "vi" ? "vi-VN" : "en",
        }}
      />

      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.16),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.22),_transparent_36%)]" />

      <section
        ref={studioSectionRef}
        className="mx-auto w-full max-w-6xl px-4 pb-6 pt-8 sm:px-6 sm:pb-8 sm:pt-12"
      >
        <div className="rounded-[2rem] border border-sky-100 bg-white/88 p-4 shadow-[0_24px_80px_rgba(14,165,233,0.10)] backdrop-blur sm:p-5">
          <div className="mb-4">
            <p className="inline-flex rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase text-sky-600">
              {t("aiDeveloper.toolsLabel")}
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {toolCards.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group rounded-[1.6rem] border border-sky-100 bg-white p-5 shadow-[0_18px_60px_rgba(14,165,233,0.08)] transition-all hover:-translate-y-1 hover:border-sky-200"
              >
                <p className="text-xs font-semibold uppercase text-sky-500">
                  {`${tool.inputLabel} -> ${tool.outputLabel}`}
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-zinc-950">
                  {tool.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  {tool.description}
                </p>
                <div className="mt-4 inline-flex items-center text-sm font-semibold text-sky-700 transition-transform group-hover:translate-x-1">
                  {t("aiDeveloper.openToolLabel")}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="rounded-[2rem] border border-sky-100 bg-white/88 p-6 shadow-[0_28px_90px_rgba(14,165,233,0.12)] backdrop-blur sm:p-8">
          <div className="max-w-3xl">
            <p className="inline-flex rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase text-sky-600">
              {t("aiDeveloper.badge")}
            </p>
            <h1 className="mt-5 text-4xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
              {t("aiDeveloper.title")}
            </h1>
            <p className="mt-5 text-base leading-8 text-zinc-600 sm:text-lg">
              {t("aiDeveloper.description")}
            </p>
            <div className="mt-6 rounded-[1.5rem] border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm leading-7 text-emerald-950">
              <span className="font-semibold">{t("aiDeveloper.transformNoticeTitle")}</span>{" "}
              {t("aiDeveloper.transformNoticeDescription")}
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600"
              >
                {t("aiDeveloper.startLabel")}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function getToolContent(
  slug: AiDeveloperToolSlug,
  t: (key: string) => string
) {
  switch (slug) {
    case "json-to-yaml":
      return {
        title: t("aiDeveloper.optionJsonToYamlTitle"),
        description: t("aiDeveloper.optionJsonToYamlDescription"),
      };
    case "yaml-to-json":
      return {
        title: t("aiDeveloper.optionYamlToJsonTitle"),
        description: t("aiDeveloper.optionYamlToJsonDescription"),
      };
    case "format-json":
      return {
        title: t("aiDeveloper.optionFormatJsonTitle"),
        description: t("aiDeveloper.optionFormatJsonDescription"),
      };
    default:
      return {
        title: t("aiDeveloper.optionFormatJsonTitle"),
        description: t("aiDeveloper.optionFormatJsonDescription"),
      };
  }
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
