import type { GetStaticProps } from "next";
import Link from "next/link";
import { useRef } from "react";
import { useTranslation } from "next-i18next/pages";

import SiteSeo from "@/components/seo/site-seo";
import { getStaticTranslationProps } from "@/lib/get-static-translation-props";
import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
import { SITE_NAME, getAbsoluteUrl } from "@/lib/site-config";

export default function ImageToolsPage() {
  const { t, i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const locale = normalizeLocale(i18n.language);
  const pageUrl = getAbsoluteUrl(getLocalizedPathname("/image-tools", locale));
  const toolsSectionRef = useRef<HTMLElement | null>(null);
  const title = t("header.nav.imageTools");
  const convertImageLabel = isVietnamese ? "Doi duoi anh" : "Convert Image";
  const portraitIdPhotoLabel = isVietnamese
    ? "Anh chan dung sang anh the"
    : "Portrait To ID Photo";
  const imageWatermarkLabel = isVietnamese
    ? "Dong dau logo"
    : "Watermark / Logo Stamp";
  const blurBackgroundLabel = isVietnamese
    ? "Lam mo nen"
    : "Blur Background";
  const convertImageDescription = isVietnamese
    ? "Tai anh len va doi giua PNG, JPG, va WEBP ngay tren trinh duyet."
    : "Upload an image and convert it between PNG, JPG, and WEBP directly in the browser.";
  const portraitIdPhotoDescription = isVietnamese
    ? "Canh anh chan dung thanh anh the 3x4 hoac 4x6, doi mau nen, va tai file ngay tren web."
    : "Frame portrait photos into 3x4 or 4x6 ID images with a clean solid background.";
  const imageWatermarkDescription = isVietnamese
    ? "Chen watermark text hoac logo len anh, chinh vi tri, do dam, va tai xuong file da dong dau."
    : "Add a logo or text watermark to images with adjustable size, opacity, and position.";
  const blurBackgroundDescription = isVietnamese
    ? "Lam mo hau canh bang vung focus co the dieu chinh de giu chu the ro hon."
    : "Blur the background with an adjustable focus region to keep the subject sharper.";
  const convertImageAction = isVietnamese
    ? "Mo Doi duoi anh"
    : "Open Convert Image";
  const portraitIdPhotoAction = isVietnamese ? "Mo Anh the" : "Open ID Photo";
  const imageWatermarkAction = isVietnamese
    ? "Mo Dong dau logo"
    : "Open Watermark";
  const blurBackgroundAction = isVietnamese
    ? "Mo Lam mo nen"
    : "Open Blur Background";
  const description = isVietnamese
    ? "Trang nay gom cac cong cu xu ly anh de ban chon nhanh va dung ngay."
    : "This page groups image tools so you can quickly choose the feature you need and use it right away.";
  const noticeTitle = isVietnamese ? "Luu y:" : "Note:";
  const noticeDescription = isVietnamese
    ? "Nhom Tool Image hien co Remove BG, Doi duoi anh, Anh the, Dong dau logo, va Lam mo nen de chinh sua anh nhanh ngay tren web."
    : "The Image Tools group currently includes Remove BG, Convert Image, ID Photo, Watermark, and Blur Background for quick browser-based workflows.";
  const startLabel = isVietnamese ? "Mo cong cu" : "Open tools";
  const toolsLabel = isVietnamese ? "Cong cu anh" : "Image tools";

  const handleStart = () => {
    toolsSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const imageToolCards = [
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
    {
      href: "/convert-image",
      badge: isVietnamese ? "Doi dinh dang" : "Convert Format",
      title: convertImageLabel,
      description: convertImageDescription,
      accent:
        "border-orange-100 bg-gradient-to-br from-orange-500/20 via-amber-300/10 to-white shadow-[0_18px_60px_rgba(249,115,22,0.10)] hover:border-orange-200",
      action: convertImageAction,
      tone: "text-orange-700",
    },
    {
      href: "/portrait-id-photo",
      badge: isVietnamese ? "Anh the" : "ID Photo",
      title: portraitIdPhotoLabel,
      description: portraitIdPhotoDescription,
      accent:
        "border-blue-100 bg-gradient-to-br from-blue-500/20 via-sky-300/10 to-white shadow-[0_18px_60px_rgba(37,99,235,0.10)] hover:border-blue-200",
      action: portraitIdPhotoAction,
      tone: "text-blue-700",
    },
    {
      href: "/image-watermark",
      badge: isVietnamese ? "Dong dau" : "Watermark",
      title: imageWatermarkLabel,
      description: imageWatermarkDescription,
      accent:
        "border-pink-100 bg-gradient-to-br from-pink-500/20 via-rose-300/10 to-white shadow-[0_18px_60px_rgba(244,114,182,0.10)] hover:border-pink-200",
      action: imageWatermarkAction,
      tone: "text-pink-700",
    },
    {
      href: "/blur-background",
      badge: isVietnamese ? "Lam mo nen" : "Blur Background",
      title: blurBackgroundLabel,
      description: blurBackgroundDescription,
      accent:
        "border-emerald-100 bg-gradient-to-br from-emerald-500/20 via-cyan-300/10 to-white shadow-[0_18px_60px_rgba(16,185,129,0.10)] hover:border-emerald-200",
      action: blurBackgroundAction,
      tone: "text-emerald-700",
    },
  ];

  return (
    <div className="relative overflow-hidden">
      <SiteSeo
        title={title}
        description={description}
        keywords={[
          "image tools",
          "remove background online",
          "image background remover",
          "convert image",
          "png to jpg",
          "jpg to png",
          "webp converter",
          "id photo maker",
          "image watermark",
          "blur background",
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: `${SITE_NAME} Image Tools`,
            description,
            url: pageUrl,
            applicationCategory: "MultimediaApplication",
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

      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.20),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(249,115,22,0.14),_transparent_36%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-5 pt-6 sm:px-5 sm:pb-7 sm:pt-10">
        <div className="rounded-[2rem] border border-amber-100 bg-white/88 p-6 shadow-[0_28px_90px_rgba(245,158,11,0.12)] backdrop-blur sm:p-8">
          <div className="max-w-3xl">
            <p className="inline-flex rounded-full border border-amber-100 bg-amber-50 px-4 py-2 text-xs font-semibold uppercase text-amber-700">
              {toolsLabel}
            </p>
            <h1 className="mt-5 text-4xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
              {title}
            </h1>
            <p className="mt-5 text-base leading-8 text-zinc-600 sm:text-lg">
              {description}
            </p>
            <div className="mt-6 rounded-[1.5rem] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-950">
              <span className="font-semibold">{noticeTitle}</span>{" "}
              {noticeDescription}
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-amber-600"
              >
                {startLabel}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={toolsSectionRef}
        className="mx-auto w-full max-w-[88rem] px-3 pb-12 sm:px-5 sm:pb-20"
      >
        <div className="rounded-[2rem] border border-amber-100 bg-white/88 p-4 shadow-[0_24px_80px_rgba(245,158,11,0.10)] backdrop-blur sm:p-5">
          <div className="mb-4">
            <p className="inline-flex rounded-full border border-amber-100 bg-amber-50 px-4 py-2 text-xs font-semibold uppercase text-amber-700">
              {toolsLabel}
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {imageToolCards.map((tool) => (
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
