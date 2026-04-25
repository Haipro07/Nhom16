import type { GetStaticProps } from "next";
import Link from "next/link";
import { useTranslation } from "next-i18next/pages";
import SiteSeo from "@/components/seo/site-seo";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

type SuiteCard = {
  action: string;
  accent: string;
  badge: string;
  bullets: string[];
  description: string;
  href: string;
  tone: string;
  title: string;
};

export default function Home() {
  const { t, i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const locale = normalizeLocale(i18n.language);
  const homeUrl = getAbsoluteUrl(getLocalizedPathname("/", locale));
  const copy = {
    badge: t("home.badge"),
    title: t("home.title"),
    description: t("home.description"),
    subtitle: t("home.sectionDescription"),
    ctaDeveloper: t("home.developerAction"),
    ctaAi: t("aiTools.startLabel"),
    featureBadge: t("home.sectionBadge"),
    featureTitle: t("home.sectionTitle"),
    featureDescription: t("home.featureDescription"),
    stats: [
      { value: "2", label: t("home.statsGroups") },
      { value: "3", label: t("home.statsMainFeatures") },
      { value: "100%", label: t("home.statsFree") },
    ],
    workflowTitle: t("home.workflowTitle"),
    workflowItems: [t("home.workflowStep1"), t("home.workflowStep2"), t("home.workflowStep3")],
    suitesTitle: t("home.suitesTitle"),
    suitesDescription: t("home.suitesDescription"),
  };

  const suiteCards: SuiteCard[] = isVietnamese
    ? [
        {
          href: "/tool-developer",
          badge: "Developer",
          title: "Tools Developer",
          description:
            "Xử lý JSON, YAML, TypeScript, và RSA workflow trong một bộ công cụ.",
          bullets: ["JSON / YAML", "TypeScript", "RSA"],
          accent:
            "border-emerald-100 bg-gradient-to-br from-emerald-500/20 via-teal-300/10 to-white shadow-[0_18px_60px_rgba(16,185,129,0.10)] hover:border-emerald-200",
          tone: "text-emerald-700",
          action: "Mở Developer Tools",
        },
        {
          href: "/ai-speech",
          badge: "AI",
          title: "AI Tools",
          description: "AI Speech và AI Gen Prompt trong một trang thu gọn.",
          bullets: ["Speech", "Prompt"],
          accent:
            "border-sky-100 bg-gradient-to-br from-sky-500/20 via-cyan-300/10 to-white shadow-[0_18px_60px_rgba(14,165,233,0.10)] hover:border-sky-200",
          tone: "text-sky-700",
          action: "Mở AI Tools",
        },
      ]
    : [
        {
          href: "/tool-developer",
          badge: "Developer",
          title: "Tools Developer",
          description:
            "JSON, YAML, TypeScript, and RSA workflows in one focused suite.",
          bullets: ["JSON / YAML", "TypeScript", "RSA"],
          accent:
            "border-emerald-100 bg-gradient-to-br from-emerald-500/20 via-teal-300/10 to-white shadow-[0_18px_60px_rgba(16,185,129,0.10)] hover:border-emerald-200",
          tone: "text-emerald-700",
          action: "Open Developer Tools",
        },
        {
          href: "/ai-speech",
          badge: "AI",
          title: "AI Tools",
          description: "AI Speech and AI Gen Prompt in one compact page.",
          bullets: ["Speech", "Prompt"],
          accent:
            "border-sky-100 bg-gradient-to-br from-sky-500/20 via-cyan-300/10 to-white shadow-[0_18px_60px_rgba(14,165,233,0.10)] hover:border-sky-200",
          tone: "text-sky-700",
          action: "Open AI Tools",
        },
      ];

  const toolSchemaItems = [
    { name: "Developer Tools", path: "/tool-developer" },
    { name: "AI Speech", path: "/ai-speech" },
    { name: "AI Gen Prompt", path: "/ai-gen-prompt" },
  ];

  return (
    <div className="overflow-hidden">
      <SiteSeo
        title={copy.title}
        description={copy.description}
        keywords={[
          "developer tools online",
          "developer utilities",
          "ai developer tools online",
          "ai tools online",
          "AI speech",
          "text to speech",
          "text to speech online",
          "AI gen prompt",
          "AI prompt builder",
          "prompt generator online",
          "JSON formatter online",
          "JSON formatter",
          "JSON to YAML online",
          "RSA tools online",
          "rsa tools",
          "RSA key generator online",
          "RSA sign online",
          "RSA verify online",
          "RSA encrypt online",
          "RSA decrypt online",
          "TypeScript generator online",
          "TypeScript default value generator",
          "công cụ AI miễn phí",
          "công cụ developer online",
          "chuyển văn bản thành giọng nói",
          "tạo prompt AI"
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: homeUrl,
            description: copy.description,
            inLanguage: locale === "vi" ? "vi-VN" : "en",
          },
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: copy.title,
            description: copy.description,
            url: homeUrl,
            inLanguage: locale === "vi" ? "vi-VN" : "en",
            hasPart: toolSchemaItems.map((item, index) => ({
              "@type": "WebPage",
              name: item.name,
              url: getAbsoluteUrl(getLocalizedPathname(item.path, locale)),
              position: index + 1,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Available tools",
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            numberOfItems: toolSchemaItems.length,
            itemListElement: toolSchemaItems.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              item: getAbsoluteUrl(getLocalizedPathname(item.path, locale)),
            })),
          },
        ]}
      />

      <section className="relative">
        <div className="mx-auto flex w-full max-w-352 flex-col justify-center px-3 py-10 sm:px-5 sm:py-14">
          <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 rounded-full border border-sky-200/80 bg-white/80 px-4 py-2 text-sm font-medium text-sky-700 shadow-sm backdrop-blur">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                {copy.badge}
              </div>

              <div className="space-y-5">
                <div className="max-w-2xl rounded-[1.8rem] border border-emerald-200 bg-emerald-50/90 p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase text-emerald-700">
                    {copy.featureBadge}
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold uppercase text-zinc-950 sm:text-3xl">
                    {copy.featureTitle}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-zinc-700 sm:text-base">
                    {copy.featureDescription}
                  </p>
                </div>

                <h1 className="max-w-4xl text-4xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
                  {copy.title}
                </h1>
                <p className="max-w-2xl text-base leading-8 text-zinc-600 sm:text-lg">
                  {copy.description}
                </p>
                <p className="max-w-2xl text-sm leading-7 text-zinc-500">
                  {copy.subtitle}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/tool-developer"
                  className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-200 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-emerald-600"
                >
                  {copy.ctaDeveloper}
                </Link>
                <Link
                  href="/ai-speech"
                  className="inline-flex items-center justify-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-200 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-600"
                >
                  {copy.ctaAi}
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {copy.stats.map((item) => (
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
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-4xl border border-white/70 bg-white/80 p-5 shadow-[0_30px_90px_rgba(14,165,233,0.18)] backdrop-blur">
                <div className="rounded-3xl bg-zinc-950 p-5 text-white sm:p-7">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs uppercase text-sky-300">
                        {isVietnamese ? "Quy trình" : "Workflow"}
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold uppercase">
                        {isVietnamese
                          ? "Mở công cụ, nhập dữ liệu, lấy kết quả."
                          : "Open a tool, add input, get the result."}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {copy.workflowItems.map((step, index) => (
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

      <section className="mx-auto w-full max-w-352 px-3 pb-12 pt-6 sm:px-5 sm:pb-20">
        <div className="rounded-4xl border border-sky-100 bg-white/80 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.06)] backdrop-blur sm:p-8">
          <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-sky-500">
                {copy.suitesTitle}
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold uppercase text-zinc-950 sm:text-4xl">
                {copy.suitesTitle}
              </h2>
            </div>
            <p className="max-w-xl text-base leading-7 text-zinc-600">
              {copy.suitesDescription}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {suiteCards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className={`group rounded-3xl border p-5 transition-all hover:-translate-y-1 ${card.accent}`}
              >
                <p className={`text-xs font-semibold uppercase ${card.tone}`}>
                  {card.badge}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  {card.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {card.bullets.map((bullet) => (
                    <span
                      key={bullet}
                      className="rounded-full border border-white/70 bg-white/80 px-3 py-1 text-xs font-semibold text-zinc-700"
                    >
                      {bullet}
                    </span>
                  ))}
                </div>
                <div
                  className={`mt-5 inline-flex items-center text-sm font-semibold transition-transform group-hover:translate-x-1 ${card.tone}`}
                >
                  {card.action}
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
