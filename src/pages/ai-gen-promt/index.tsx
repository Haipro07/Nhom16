import type { GetStaticProps } from "next";
import { useTranslation } from "next-i18next/pages";

import { getStaticTranslationProps } from "@/lib/get-static-translation-props";

export default function AiGenPromtPage() {
  const { t } = useTranslation("common");

  return (
    <section className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-5xl items-center px-6 py-16">
      <div className="w-full rounded-[2rem] border border-sky-100 bg-white px-8 py-14 shadow-[0_24px_80px_rgba(14,165,233,0.12)] sm:px-16">
        <p className="text-sm font-semibold uppercase text-sky-500">
          {t("aiPrompt.badge")}
        </p>
        <h1 className="mt-6 max-w-2xl text-4xl font-semibold text-zinc-950">
          {t("aiPrompt.title")}
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-zinc-600">
          {t("aiPrompt.description")}
        </p>
      </div>
    </section>
  );
}

export const getStaticProps: GetStaticProps = getStaticTranslationProps;
