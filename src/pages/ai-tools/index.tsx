import type { GetStaticProps } from "next";
import Link from "next/link";
import { useRef } from "react";
import { useTranslation } from "next-i18next/pages";

import SiteSeo from "@/components/seo/site-seo";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { normalizePromptLabel } from "@/lib/normalize-prompt-label";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function AiToolsPage() {
  const { t, i18n } = useTranslation("common");
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(getLocalizedPathname("/ai-tools", locale));
  const toolsSectionRef = useRef<HTMLElement | null>(null);

  const handleStart = () => {
    toolsSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const aiToolCards = [
    {
      href: "/ai-speech",
      badge: t("home.speechBadge"),
      title: t("header.nav.speech"),
      description: t("home.speechDescription"),
      accent:
        "border-sky-100 bg-gradient-to-br from-cyan-500/20 via-sky-300/10 to-white shadow-[0_18px_60px_rgba(14,165,233,0.10)] hover:border-sky-200",
      action: t("home.speechAction"),
      tone: "text-sky-700",
    },
    {
      href: "/ai-gen-prompt",
      badge: t("home.promptBadge"),
      title: normalizePromptLabel(t("header.nav.prompt")),
      description: t("home.promptDescription"),
      accent:
        "border-blue-100 bg-gradient-to-br from-blue-500/20 via-sky-300/10 to-white shadow-[0_18px_60px_rgba(59,130,246,0.10)] hover:border-blue-200",
      action: normalizePromptLabel(t("home.promptAction")),
      tone: "text-blue-700",
    },
    {
      href: "/remove-bg",
      badge: t("home.removeBgBadge"),
      title: t("header.nav.removeBg"),
      description: t("home.removeBgDescription"),
      accent:
        "border-amber-100 bg-gradient-to-br from-amber-500/20 via-orange-300/10 to-white shadow-[0_18px_60px_rgba(245,158,11,0.10)] hover:border-amber-200",
      action: t("home.removeBgAction"),
      tone: "text-amber-700",
    },
  ];

  return (
    <div className="relative overflow-hidden">
      <SiteSeo
        title={t("aiTools.title")}
        description={t("aiTools.description")}
        keywords={[
          "free AI tools",
          "AI tools",
          "AI tool hub",
          "AI speech",
          "free AI speech",
          "AI prompt generator",
          "free AI prompt generator",
          "AI remove background",
          "free remove background",
          "text to speech",
          "remove background online",
          "prompt builder",
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: `${SITE_NAME} AI Tools`,
            description: t("aiTools.description"),
            url: pageUrl,
            applicationCategory: "UtilitiesApplication",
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

      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(245,158,11,0.16),_transparent_36%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-5 pt-6 sm:px-5 sm:pb-7 sm:pt-10">
        <div className="rounded-[2rem] border border-sky-100 bg-white/88 p-6 shadow-[0_28px_90px_rgba(14,165,233,0.12)] backdrop-blur sm:p-8">
          <div className="max-w-3xl">
            <p className="inline-flex rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase text-sky-600">
              {t("aiTools.badge")}
            </p>
            <h1 className="mt-5 text-4xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
              {t("aiTools.title")}
            </h1>
            <p className="mt-5 text-base leading-8 text-zinc-600 sm:text-lg">
              {t("aiTools.description")}
            </p>
            <div className="mt-6 rounded-[1.5rem] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-950">
              <span className="font-semibold">{t("aiTools.noticeTitle")}</span>{" "}
              {t("aiTools.noticeDescription")}
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600"
              >
                {t("aiTools.startLabel")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={toolsSectionRef}
        className="mx-auto w-full max-w-[88rem] px-3 pb-12 sm:px-5 sm:pb-20"
      >
        <div className="rounded-[2rem] border border-sky-100 bg-white/88 p-4 shadow-[0_24px_80px_rgba(14,165,233,0.10)] backdrop-blur sm:p-5">
          <div className="mb-4">
            <p className="inline-flex rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase text-sky-600">
              {t("aiTools.toolsLabel")}
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {aiToolCards.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className={`group rounded-[1.6rem] border p-5 transition-all hover:-translate-y-1 ${tool.accent}`}
              >
                <p className={`text-xs font-semibold uppercase ${tool.tone}`}>
                  {tool.badge}
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-zinc-950">
                  {tool.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  {tool.description}
                </p>
                <div
                  className={`mt-4 inline-flex items-center text-sm font-semibold transition-transform group-hover:translate-x-1 ${tool.tone}`}
                >
                  {tool.action}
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
