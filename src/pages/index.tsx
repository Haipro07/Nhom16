import type { GetStaticProps } from "next";
import Link from "next/link";
import { useTranslation } from "next-i18next/pages";

import SiteSeo from "@/components/seo/site-seo";
import { normalizePromptLabel } from "@/lib/normalize-prompt-label";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function Home() {
  const { t, i18n } = useTranslation("common");
  const locale = normalizeLocale(i18n.language);
  const localizedHomeUrl = getAbsoluteUrl(getLocalizedPathname("/", locale));

  const toolCards = [
    {
      href: "/tool-developer",
      badge: t("home.developerBadge"),
      title: t("header.nav.developer"),
      description: t("home.developerDescription"),
      accent: "from-emerald-500/20 via-teal-300/10 to-white",
      action: t("home.developerAction"),
    },
    {
      href: "/ai-tools",
      badge: t("aiTools.badge"),
      title: t("header.nav.aiTools"),
      description: t("aiTools.description"),
      accent: "from-sky-500/20 via-cyan-300/10 to-white",
      action: t("aiTools.startLabel"),
    },
  ];

  const steps = [
    t("home.appFlowStep1"),
    t("home.appFlowStep2"),
    t("home.appFlowStep3"),
  ];

  const quickInfo = [
    { value: "11", label: t("home.quickInfoTools") },
    { value: "1", label: t("home.quickInfoHome") },
    { value: "100%", label: t("home.quickInfoResponsive") },
  ];

  return (
    <div className="overflow-hidden">
      <SiteSeo
        title={t("home.title")}
        description={t("home.description")}
        keywords={[
          "free AI tools",
          "AI tool hub",
          "AI tools online",
          "online AI tools",
          "tools developer",
          "developer tools online",
          "verify signature online",
          "json to yaml online",
          "yaml to json online",
          "json formatter online",
          "json to typescript online",
          "typescript to default value online",
          "json to default value online",
          "rsa key generator online",
          "rsa sign online",
          "rsa verify online",
          "rsa encrypt online",
          "rsa decrypt online",
          "AI speech",
          "AI speech online",
          "free AI speech",
          "AI prompt generator",
          "AI prompt generator online",
          "AI Gen Prompt",
          "text to speech",
          "text to speech online",
          "prompt builder",
          "prompt builder online",
          "remove background online",
          "free remove background",
          "remove bg online",
          "AI remove background",
          "background remover",
          "transparent PNG",
          "transparent webp",
          "công cụ developer online",
          "công cụ json online",
          "công cụ rsa online",
          "công cụ AI",
          "chuyển văn bản thành giọng nói",
          "tạo prompt AI",
          "xóa nền online",
          "tách nền ảnh",
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: localizedHomeUrl,
            description: t("home.description"),
            inLanguage: locale === "vi" ? "vi-VN" : "en",
          },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: t("header.nav.developer"),
            description: t("home.developerSeoDescription"),
            url: getAbsoluteUrl(
              getLocalizedPathname("/tool-developer", locale),
            ),
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Web",
            inLanguage: locale === "vi" ? "vi-VN" : "en",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: [
              t("home.developerFeatureJson"),
              t("home.developerFeatureTypescript"),
              t("home.developerFeatureRsa"),
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: t("header.nav.aiTools"),
            description: t("aiTools.description"),
            url: getAbsoluteUrl(getLocalizedPathname("/ai-tools", locale)),
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Web",
            inLanguage: locale === "vi" ? "vi-VN" : "en",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: [
              t("header.nav.speech"),
              normalizePromptLabel(t("header.nav.prompt")),
              t("header.nav.removeBg"),
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: t("header.nav.speech"),
            description: t("home.speechDescription"),
            url: getAbsoluteUrl(getLocalizedPathname("/ai-speech", locale)),
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Web",
            inLanguage: locale === "vi" ? "vi-VN" : "en",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: [
              "Text to speech",
              "Voice selection",
              "Reading style selection",
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: normalizePromptLabel(t("header.nav.prompt")),
            description: t("home.promptDescription"),
            url: getAbsoluteUrl(getLocalizedPathname("/ai-gen-prompt", locale)),
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            inLanguage: locale === "vi" ? "vi-VN" : "en",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: [
              "AI prompt builder",
              "Prompt presets",
              "Prompt review workflow",
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: t("header.nav.removeBg"),
            description: t("home.removeBgDescription"),
            url: getAbsoluteUrl(getLocalizedPathname("/remove-bg", locale)),
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Web",
            inLanguage: locale === "vi" ? "vi-VN" : "en",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: [
              "Remove image background online",
              "Transparent PNG export",
              "Transparent WEBP export",
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Website feature list",
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            numberOfItems: 5,
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: t("header.nav.developer"),
                item: getAbsoluteUrl(
                  getLocalizedPathname("/tool-developer", locale),
                ),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: t("header.nav.aiTools"),
                item: getAbsoluteUrl(getLocalizedPathname("/ai-tools", locale)),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: t("header.nav.speech"),
                item: getAbsoluteUrl(
                  getLocalizedPathname("/ai-speech", locale),
                ),
              },
              {
                "@type": "ListItem",
                position: 4,
                name: normalizePromptLabel(t("header.nav.prompt")),
                item: getAbsoluteUrl(
                  getLocalizedPathname("/ai-gen-prompt", locale),
                ),
              },
              {
                "@type": "ListItem",
                position: 5,
                name: t("header.nav.removeBg"),
                item: getAbsoluteUrl(
                  getLocalizedPathname("/remove-bg", locale),
                ),
              },
            ],
          },
        ]}
      />
      <section className="relative">
        <div className="absolute inset-x-0 top-0 -z-10 h-[30rem] bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.28),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.18),_transparent_34%)]" />
        <div className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-[88rem] flex-col justify-center px-3 py-10 sm:px-5 sm:py-14">
          <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 rounded-full border border-sky-200/80 bg-white/80 px-4 py-2 text-sm font-medium text-sky-700 shadow-sm backdrop-blur">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                {t("home.badge")}
              </div>

              <div className="space-y-5">
                <div className="max-w-2xl rounded-[1.8rem] border border-emerald-200 bg-emerald-50/90 p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase text-emerald-700">
                    {t("home.developerHeroBadge")}
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold uppercase text-zinc-950 sm:text-3xl">
                    {t("home.developerHeroTitle")}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-zinc-700 sm:text-base">
                    {t("home.developerHeroDescription")}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-emerald-800">
                    <span className="rounded-full border border-emerald-200 bg-white px-3 py-1">
                      JSON
                    </span>
                    <span className="rounded-full border border-emerald-200 bg-white px-3 py-1">
                      TypeScript
                    </span>
                    <span className="rounded-full border border-emerald-200 bg-white px-3 py-1">
                      YAML
                    </span>
                    <span className="rounded-full border border-emerald-200 bg-white px-3 py-1">
                      RSA
                    </span>
                  </div>
                </div>
                <h1 className="max-w-4xl text-4xl font-semibold uppercase leading-tight text-zinc-950 sm:text-3xl lg:text-4xl">
                  {t("home.heroH1")}
                </h1>
                <p className="max-w-2xl text-base leading-8 text-zinc-600 sm:text-lg">
                  {t("home.description")}
                </p>
                <div className="inline-flex max-w-2xl rounded-3xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm leading-7 text-amber-900 shadow-sm">
                  <span className="font-semibold">
                    {t("home.apiKeyNotice")}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/tool-developer"
                  className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-200 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-emerald-600"
                >
                  {t("home.developerAction")}
                </Link>
                <Link
                  href="/ai-tools"
                  className="inline-flex items-center justify-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-200 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-600"
                >
                  {t("header.nav.aiTools")}
                </Link>
              </div>

              {/* <div className="grid gap-3 sm:grid-cols-3">
                {quickInfo.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-3xl border border-white/60 bg-white/75 px-5 py-4 shadow-sm backdrop-blur"
                  >
                    <p className="text-2xl font-semibold text-zinc-950">
                      {item.value}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">{item.label}</p>
                  </div>
                ))}
              </div> */}
            </div>

            <div className="relative">
              <div className="absolute -left-8 top-8 hidden h-28 w-28 rounded-full bg-sky-200/60 blur-3xl sm:block" />
              <div className="absolute -right-6 bottom-6 hidden h-36 w-36 rounded-full bg-blue-200/60 blur-3xl sm:block" />
              <div className="relative rounded-[2rem] border border-white/70 bg-white/80 p-5 shadow-[0_30px_90px_rgba(14,165,233,0.18)] backdrop-blur">
                <div className="rounded-[1.6rem] bg-zinc-950 p-5 text-white sm:p-7">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs uppercase text-sky-300">
                        {t("home.appFlowBadge")}
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold uppercase">
                        {t("home.appFlowTitle")}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {steps.map((step, index) => (
                      <div
                        key={step}
                        className="rounded-3xl border border-white/10 bg-white/5 p-4"
                      >
                        <p className="text-xs uppercase text-sky-300">
                          Step 0{index + 1}
                        </p>
                        <p className="mt-3 text-sm leading-7 text-zinc-300">
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[88rem] px-3 py-6 sm:px-5 sm:py-10">
        <div className="rounded-[2rem] border border-sky-100 bg-white/80 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.06)] backdrop-blur sm:p-8">
          <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-sky-500">
                {t("home.sectionBadge")}
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold uppercase text-zinc-950 sm:text-4xl">
                {t("home.sectionTitle")}
              </h2>
            </div>
            {/* <p className="max-w-xl text-base leading-7 text-zinc-600">
              {t("home.sectionDescription")}
            </p> */}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {toolCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className={`group relative overflow-hidden rounded-[2rem] border border-sky-100 bg-gradient-to-br ${card.accent} p-6 shadow-[0_18px_60px_rgba(14,165,233,0.10)] transition-transform duration-200 hover:-translate-y-1`}
              >
                <div className="absolute right-5 top-5 rounded-full border border-sky-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase text-sky-600">
                  {card.badge}
                </div>
                <div className="flex min-h-[16rem] flex-col justify-between">
                  <div>
                    <h3 className="max-w-[13rem] text-3xl font-semibold uppercase text-zinc-950">
                      {card.title}
                    </h3>
                    <p className="mt-5 max-w-md text-base leading-8 text-zinc-600">
                      {card.description}
                    </p>
                  </div>
                  <div className="mt-8 inline-flex items-center text-sm font-semibold text-sky-700 transition-transform duration-200 group-hover:translate-x-1">
                    {card.action}
                  </div>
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
