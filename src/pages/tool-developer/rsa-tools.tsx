import type { GetStaticProps } from "next";
import Link from "next/link";
import { useRef } from "react";
import { useTranslation } from "next-i18next/pages";

import SiteSeo from "@/components/seo/site-seo";
import { getRsaToolCards } from "@/lib/developer-tool-groups";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function RsaToolsPage() {
  const { t, i18n } = useTranslation("common");
  const toolsSectionRef = useRef<HTMLElement | null>(null);
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(
    getLocalizedPathname("/tool-developer/rsa-tools", locale)
  );
  const rsaToolCards = getRsaToolCards(t);
  const rsaItemList = rsaToolCards.map((tool, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: tool.title,
    item: getAbsoluteUrl(getLocalizedPathname(tool.href, locale)),
  }));

  const handleStart = () => {
    toolsSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="relative overflow-hidden">
      <SiteSeo
        title={t("aiDeveloper.rsaPageTitle")}
        description={t("aiDeveloper.rsaPageDescription")}
        keywords={[
          "rsa tools",
          "rsa tools online",
          "rsa key generator online",
          "rsa encrypt online",
          "generate rsa key pair online",
          "rsa private public key generator",
          "rsa key generator",
          "ma hoa rsa",
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: `${SITE_NAME} ${t("aiDeveloper.rsaToolsLabel")}`,
            description: t("aiDeveloper.rsaPageDescription"),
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
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: t("aiDeveloper.rsaToolsSchemaTitle"),
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            numberOfItems: rsaItemList.length,
            url: pageUrl,
            itemListElement: rsaItemList,
          },
        ]}
      />

      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.18),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(139,92,246,0.18),_transparent_36%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-5 pt-6 sm:px-5 sm:pb-7 sm:pt-10">
        <div className="rounded-[2rem] border border-violet-100 bg-white/88 p-6 shadow-[0_28px_90px_rgba(139,92,246,0.12)] backdrop-blur sm:p-8">
          <div className="max-w-3xl">
            <p className="inline-flex rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase text-violet-700">
              {t("aiDeveloper.rsaToolsLabel")}
            </p>
            <h1 className="mt-5 text-4xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
              {t("aiDeveloper.rsaPageTitle")}
            </h1>
            <p className="mt-5 text-base leading-8 text-zinc-600 sm:text-lg">
              {t("aiDeveloper.rsaPageDescription")}
            </p>
            <div className="mt-6 rounded-[1.5rem] border border-violet-200 bg-violet-50 px-5 py-4 text-sm leading-7 text-violet-950">
              <span className="font-semibold">
                {t("aiDeveloper.rsaToolsLabel")}:
              </span>{" "}
              {t("aiDeveloper.rsaToolsDescription")}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-violet-700"
              >
                {t("aiDeveloper.startLabel")}
              </button>
              <Link
                href="/tool-developer/tool-transform"
                className="inline-flex items-center justify-center rounded-full border border-violet-100 bg-white px-5 py-3 text-sm font-semibold text-violet-700 transition-colors hover:bg-violet-50"
              >
                {t("aiDeveloper.toolsLabel")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={toolsSectionRef}
        className="mx-auto w-full max-w-[88rem] px-3 pb-5 sm:px-5 sm:pb-7"
      >
        <div className="rounded-[2rem] border border-violet-100 bg-white/88 p-4 shadow-[0_24px_80px_rgba(139,92,246,0.10)] backdrop-blur sm:p-5">
          <div className="mb-4">
            <p className="inline-flex rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase text-violet-700">
              {t("aiDeveloper.rsaToolsLabel")}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-600">
              {t("aiDeveloper.rsaToolsDescription")}
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {rsaToolCards.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group rounded-[1.6rem] border border-violet-100 bg-white p-5 shadow-[0_18px_60px_rgba(139,92,246,0.08)] transition-all hover:-translate-y-1 hover:border-violet-200"
              >
                <p className="text-xs font-semibold uppercase text-violet-600">
                  RSA
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-zinc-950">
                  {tool.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  {tool.description}
                </p>
                <div className="mt-4 inline-flex items-center text-sm font-semibold text-violet-700 transition-transform group-hover:translate-x-1">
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
