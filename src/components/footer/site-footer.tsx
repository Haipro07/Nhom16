import Link from "next/link";
import { useTranslation } from "next-i18next/pages";

import { normalizePromptLabel } from "@/lib/normalize-prompt-label";

export default function SiteFooter() {
  const { t } = useTranslation("common");

  const quickLinks = [
    { href: "/", label: t("footer.home") },
    { href: "/ai-speech", label: t("footer.speech") },
    { href: "/ai-gen-prompt", label: normalizePromptLabel(t("footer.prompt")) },
    { href: "/tool-developer", label: t("footer.developer") },
    { href: "/remove-bg", label: t("footer.removeBg") },
    { href: "/portrait-id-photo", label: "ID Photo" },
    { href: "/image-watermark", label: "Watermark" },
    { href: "/blur-background", label: "Blur Background" },
  ];

  return (
    <footer className="mt-12 border-t border-sky-100/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-[88rem] px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-[2rem] border border-sky-100 bg-white/90 p-6 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr_0.7fr]">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase text-sky-600">
                {t("footer.tag")}
              </div>
              <h2 className="max-w-xl text-2xl font-semibold text-zinc-950 sm:text-3xl">
                {t("footer.title")}
              </h2>
              <p className="max-w-xl text-sm leading-7 text-zinc-600 sm:text-base">
                {t("footer.description")}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-zinc-950">
                {t("footer.linksTitle")}
              </p>
              <ul className="mt-4 space-y-3 text-sm text-zinc-600">
                {quickLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center rounded-full px-1 py-1 transition-colors hover:text-sky-700"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-zinc-950">
                {t("footer.toolsTitle")}
              </p>
              <ul className="mt-4 space-y-3 text-sm text-zinc-600">
                <li>AI Speech</li>
                <li>AI Gen Prompt</li>
                <li>{t("footer.developer")}</li>
                <li>{t("footer.removeBg")}</li>
                <li>ID Photo</li>
                <li>Watermark</li>
                <li>Blur Background</li>
                <li>{t("footer.home")}</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-sky-100 pt-5 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
            <p>{t("footer.copyright")}</p>
            <div className="flex flex-col gap-1 text-zinc-400 sm:items-end">
              <p>{t("footer.builtBy")}</p>
              <p>Copyright {new Date().getFullYear()} AI Agent</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
