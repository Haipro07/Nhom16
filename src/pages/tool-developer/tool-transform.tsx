import type { GetStaticProps } from "next";
import Link from "next/link";
import { useRef } from "react";
import { useTranslation } from "next-i18next/pages";

import SiteSeo from "@/components/seo/site-seo";
import { getTransformToolCards } from "@/lib/developer-tool-groups";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function ToolTransformPage() {
  const { t, i18n } = useTranslation("common");
  const studioSectionRef = useRef<HTMLElement | null>(null);
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(
    getLocalizedPathname("/tool-developer/tool-transform", locale)
  );

  const handleStart = () => {
    studioSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const developerToolCards = getTransformToolCards(t);

  return (
    <div className="relative overflow-hidden">
      <SiteSeo
        title={t("aiDeveloper.transformPageTitle")}
        description={t("aiDeveloper.transformPageDescription")}
        keywords={[
          "tool transform",
          "transform tools",
          "typescript to default value online",
          "default value generator from typescript",
          "typescript default value generator",
          "json to string online",
          "json stringify online",
          "convert json to string",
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
          "typescript sang gia tri mac dinh",
          "json sang gia tri mac dinh",
          "chuyen doi yaml json",
          "json sang yaml",
          "YAML sang JSON",
          "format json online",
          "format json dep",
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: `${SITE_NAME} ${t("aiDeveloper.toolsLabel")}`,
            description: t("aiDeveloper.transformPageDescription"),
            url: pageUrl,
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Web",
            inLanguage: locale === "vi" ? "vi-VN" : "en",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
          },
        ]}
      />

      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.16),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.22),_transparent_36%)]" />

      <section
        ref={studioSectionRef}
        className="mx-auto w-full max-w-[88rem] px-3 pb-5 pt-6 sm:px-5 sm:pb-7 sm:pt-10"
      >
        <div className="mb-5 rounded-[2rem] border border-sky-100 bg-white/88 p-6 shadow-[0_28px_90px_rgba(14,165,233,0.12)] backdrop-blur sm:p-8">
          <div className="max-w-3xl">
            <p className="inline-flex rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase text-sky-600">
              {t("aiDeveloper.toolsLabel")}
            </p>
            <h1 className="mt-5 text-4xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
              {t("aiDeveloper.transformPageTitle")}
            </h1>
            <p className="mt-5 text-base leading-8 text-zinc-600 sm:text-lg">
              {t("aiDeveloper.transformPageDescription")}
            </p>
            <div className="mt-6 rounded-[1.5rem] border border-sky-200 bg-sky-50 px-5 py-4 text-sm leading-7 text-sky-950">
              <span className="font-semibold">
                {t("aiDeveloper.transformNoticeTitle")}
              </span>{" "}
              {t("aiDeveloper.transformNoticeDescription")}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600"
              >
                {t("aiDeveloper.startLabel")}
              </button>
              <Link
                href="/tool-developer"
                className="inline-flex items-center justify-center rounded-full border border-sky-100 bg-white px-5 py-3 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-50"
              >
                {t("header.nav.developer")}
              </Link>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-sky-100 bg-white/88 p-4 shadow-[0_24px_80px_rgba(14,165,233,0.10)] backdrop-blur sm:p-5">
          <div className="mb-4">
            <p className="inline-flex rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase text-sky-600">
              {t("aiDeveloper.toolsLabel")}
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {developerToolCards.map((tool) => (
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
    </div>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
