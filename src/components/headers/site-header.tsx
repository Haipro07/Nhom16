import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useTranslation } from "next-i18next/pages";
import { useRouter } from "next/router";

import { useSiteApiKey } from "@/components/site-api-key/site-api-key-provider";
import { normalizePromptLabel } from "@/lib/normalize-prompt-label";

export default function SiteHeader() {
  const router = useRouter();
  const { t, i18n } = useTranslation("common");
  const convertImageLabel = i18n.language.startsWith("vi")
    ? "Doi duoi anh"
    : "Convert Image";
  const portraitIdPhotoLabel = i18n.language.startsWith("vi")
    ? "Anh the"
    : "ID Photo";
  const imageWatermarkLabel = i18n.language.startsWith("vi")
    ? "Dong dau logo"
    : "Watermark";
  const blurBackgroundLabel = i18n.language.startsWith("vi")
    ? "Lam mo nen"
    : "Blur Background";
  const {
    apiKeyInput,
    hasCustomApiKey,
    isApiKeyModalOpen,
    isApiKeyReady,
    handleApiKeyClear,
    handleApiKeyModalClose,
    handleApiKeyModalOpen,
    handleApiKeySave,
    setApiKeyInput,
  } = useSiteApiKey();
  const [activeHref, setActiveHref] = useState("/");
  const [languageOpen, setLanguageOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isApiKeyGuideModalOpen, setIsApiKeyGuideModalOpen] = useState(false);
  const languageRef = useRef<HTMLLIElement | null>(null);
  const aiToolItems = useMemo(
    () => [
      { href: "/ai-speech", label: t("header.nav.speech") },
      {
        href: "/ai-gen-prompt",
        label: normalizePromptLabel(t("header.nav.prompt")),
      },
    ],
    [t]
  );
  const imageToolItems = useMemo(
    () => [
      { href: "/remove-bg", label: t("header.nav.removeBg") },
      { href: "/convert-image", label: convertImageLabel },
      { href: "/portrait-id-photo", label: portraitIdPhotoLabel },
      { href: "/image-watermark", label: imageWatermarkLabel },
      { href: "/blur-background", label: blurBackgroundLabel },
    ],
    [
      blurBackgroundLabel,
      convertImageLabel,
      imageWatermarkLabel,
      portraitIdPhotoLabel,
      t,
    ]
  );
  const developerToolItems = useMemo(
    () => [
      { href: "/tool-developer/tool-transform", label: t("aiDeveloper.toolsLabel") },
      { href: "/tool-developer/rsa-tools", label: t("aiDeveloper.rsaToolsLabel") },
    ],
    [t]
  );
  const aiToolsHref = "/ai-tools";
  const imageToolsHref = "/image-tools";
  const developerHref = "/tool-developer";
  const navItems = useMemo(
    () => [{ href: "/", label: t("header.nav.home") }],
    [t]
  );
  const isAiToolsActive = aiToolItems.some(
    (item) => activeHref === item.href || activeHref.startsWith(`${item.href}/`)
  );
  const isImageToolsActive = imageToolItems.some(
    (item) => activeHref === item.href || activeHref.startsWith(`${item.href}/`)
  );
  const isDeveloperToolsActive = developerToolItems.some((item) =>
    activeHref === item.href ||
    activeHref.startsWith(`${item.href}/`)
  );

  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const normalizeHref = (url: string) => {
      const [rawPathname] = url.split("#");
      const pathname = rawPathname || "/";

      if (pathname === "/") {
        return pathname;
      }

      const matchedNavItem = [...navItems, ...aiToolItems, ...imageToolItems, ...developerToolItems].find(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
      );

      if (matchedNavItem) {
        return matchedNavItem.href;
      }

      return pathname;
    };

    const syncActiveHref = (url: string) => {
      setActiveHref(normalizeHref(url));
      setMobileMenuOpen(false);
      setLanguageOpen(false);
    };

    syncActiveHref(router.asPath);

    router.events.on("routeChangeComplete", syncActiveHref);
    router.events.on("hashChangeComplete", syncActiveHref);

    return () => {
      router.events.off("routeChangeComplete", syncActiveHref);
      router.events.off("hashChangeComplete", syncActiveHref);
    };
  }, [aiToolItems, developerHref, developerToolItems, imageToolItems, navItems, router]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        languageRef.current &&
        !languageRef.current.contains(event.target as Node)
      ) {
        setLanguageOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLanguageOpen(false);
        setMobileMenuOpen(false);
        setIsApiKeyGuideModalOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const changeLanguage = (locale: "en" | "vi") => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("ai_agent_locale", locale);
      document.documentElement.lang = locale;
    }

    setLanguageOpen(false);
    setMobileMenuOpen(false);
    void i18n.changeLanguage(locale);
  };

  const currentLocaleLabel =
    i18n.language === "vi" ? t("header.language.vi") : t("header.language.en");

  const handleApiKeyGuideModalOpen = () => {
    setIsApiKeyGuideModalOpen(true);
  };

  const handleApiKeyGuideModalClose = () => {
    setIsApiKeyGuideModalOpen(false);
  };

  const apiKeyModal =
    isApiKeyModalOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-950/55 px-4 py-6"
            onClick={handleApiKeyModalClose}
          >
            <div
              className="max-h-[calc(100vh-3rem)] w-full max-w-xl overflow-y-auto rounded-[2rem] border border-sky-100 bg-white p-6 shadow-[0_30px_120px_rgba(0,0,0,0.35)]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase text-sky-500">
                    {t("aiSpeech.apiKeyLabel")}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
                    {t("aiSpeech.apiKeyModalTitle")}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    {t("aiSpeech.apiKeyModalDescription")}{" "}
                    {t("aiSpeech.apiKeyGuideDescription")}
                  </p>
                  <button
                    type="button"
                    onClick={handleApiKeyGuideModalOpen}
                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-100 hover:text-sky-800"
                  >
                    <span>{t("aiSpeech.apiKeyGuideLinkLabel")}</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleApiKeyModalClose}
                  className="cursor-pointer rounded-full border border-sky-100 px-3 py-1 text-sm text-zinc-700 hover:bg-sky-50"
                >
                  ×
                </button>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="global-api-key-input"
                  className="mb-2 block text-sm font-medium text-zinc-700"
                >
                  {t("aiSpeech.apiKeyInputLabel")}
                </label>
                <input
                  id="global-api-key-input"
                  type="password"
                  value={apiKeyInput}
                  onChange={(event) => setApiKeyInput(event.target.value)}
                  placeholder={t("aiSpeech.apiKeyInputPlaceholder")}
                  className="w-full rounded-2xl border border-sky-100 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-400 focus:bg-white"
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleApiKeyClear}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
                >
                  {t("aiSpeech.apiKeyClearLabel")}
                </button>
                <button
                  type="button"
                  onClick={handleApiKeyModalClose}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
                >
                  {t("aiSpeech.apiKeyCancelLabel")}
                </button>
                <button
                  type="button"
                  onClick={handleApiKeySave}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-600"
                >
                  {t("aiSpeech.apiKeySaveLabel")}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  const apiKeyGuideModal =
    isApiKeyGuideModalOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-zinc-950/65 px-4 py-6"
            onClick={handleApiKeyGuideModalClose}
          >
            <div
              className="w-full max-w-4xl overflow-hidden rounded-[2rem] border border-sky-100 bg-white shadow-[0_30px_120px_rgba(0,0,0,0.38)]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-sky-100 px-6 py-5">
                <div>
                  <p className="text-xs uppercase text-sky-500">
                    {t("aiSpeech.apiKeyGuideLinkLabel")}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
                    {t("aiSpeech.apiKeyGuideModalTitle")}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    {t("aiSpeech.apiKeyGuideDescription")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleApiKeyGuideModalClose}
                  className="cursor-pointer rounded-full border border-sky-100 px-3 py-1 text-sm text-zinc-700 hover:bg-sky-50"
                >
                  ×
                </button>
              </div>
              <div className="bg-zinc-950">
                <div className="aspect-video w-full">
                  <iframe
                    className="h-full w-full"
                    src="https://www.youtube.com/embed/6BRyynZkvf0"
                    title="How to get Gemini API key"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-3 px-6 py-5">
                <button
                  type="button"
                  onClick={handleApiKeyGuideModalClose}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
                >
                  {t("aiSpeech.apiKeyCancelLabel")}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <header className="sticky top-0 z-50 border-b border-sky-100/70 bg-white/80 backdrop-blur-2xl">
      <div className="mx-auto flex w-full max-w-[88rem] items-center justify-between gap-2 px-2 py-2.5 sm:px-4 sm:py-3 lg:px-5">
        <Link
          href="/"
          className="inline-flex min-w-0 items-center gap-2 rounded-full border border-sky-100 bg-white px-2.5 py-1.5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:px-3"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-500 text-[11px] font-semibold text-white shadow-md shadow-sky-200 sm:h-9 sm:w-9 sm:text-xs">
            AI
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-[10px] font-semibold uppercase text-sky-500 sm:text-xs">
              {t("header.brandTop")}
            </span>
            <span className="truncate text-sm font-semibold text-zinc-950 sm:text-base">
              {normalizePromptLabel(t("header.brandBottom"))}
            </span>
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-sky-100 bg-white text-zinc-800 shadow-sm transition-colors hover:bg-sky-50 hover:text-sky-700 lg:hidden"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
        >
          <span className="sr-only">{mobileMenuOpen ? "Close menu" : "Open menu"}</span>
          <span className="flex flex-col gap-1.5">
            <span
              className={`block h-0.5 w-5 rounded-full bg-current transition-transform ${
                mobileMenuOpen ? "translate-y-2 rotate-45" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-5 rounded-full bg-current transition-opacity ${
                mobileMenuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-5 rounded-full bg-current transition-transform ${
                mobileMenuOpen ? "-translate-y-2 -rotate-45" : ""
              }`}
            />
          </span>
        </button>

        <div className="hidden min-w-0 flex-1 flex-row items-center justify-end gap-2 lg:flex">
          <nav aria-label="Main navigation" className="min-w-0">
            <ul className="flex w-auto flex-nowrap items-center gap-1.5 rounded-full border border-sky-100 bg-white/90 p-1.5 shadow-sm">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={activeHref === item.href ? "page" : undefined}
                    className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-all duration-200 xl:px-3.5 ${
                      activeHref === item.href
                        ? "bg-sky-500 text-white shadow-sm shadow-sky-200"
                        : "text-zinc-600 hover:bg-sky-50 hover:text-sky-700"
                    }`}
                    onClick={() => setActiveHref(item.href)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}

              <li className="group relative">
                <Link
                  href={developerHref}
                  aria-current={activeHref === developerHref ? "page" : undefined}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-all duration-200 xl:px-3.5 ${
                    isDeveloperToolsActive || activeHref === developerHref
                      ? "bg-sky-500 text-white shadow-sm shadow-sky-200"
                      : "text-zinc-600 hover:bg-sky-50 hover:text-sky-700"
                  }`}
                  onClick={() => setActiveHref(developerHref)}
                >
                  <span>{t("header.nav.developer")}</span>
                  <span
                    className={`text-[10px] leading-none ${
                      isDeveloperToolsActive || activeHref === developerHref
                        ? "text-white/80"
                        : "text-sky-500"
                    }`}
                  >
                    ▼
                  </span>
                </Link>

                <div className="pointer-events-none absolute left-0 top-full z-50 h-3 w-full group-hover:pointer-events-auto" />
                <div className="pointer-events-none absolute left-0 top-[calc(100%+0.75rem)] z-50 min-w-52 rounded-2xl border border-sky-100 bg-white p-1 opacity-0 shadow-[0_18px_50px_rgba(14,165,233,0.12)] transition-all duration-200 group-hover:pointer-events-auto group-hover:opacity-100">
                  {developerToolItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={activeHref === item.href ? "page" : undefined}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                        activeHref === item.href
                          ? "bg-sky-50 text-sky-700"
                          : "text-zinc-600 hover:bg-sky-50 hover:text-sky-700"
                      }`}
                      onClick={() => setActiveHref(item.href)}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs uppercase opacity-60">Go</span>
                    </Link>
                  ))}
                </div>
              </li>

              <li className="group relative">
                <Link
                  href={imageToolsHref}
                  aria-current={activeHref === imageToolsHref ? "page" : undefined}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-all duration-200 xl:px-3.5 ${
                    isImageToolsActive || activeHref === imageToolsHref
                      ? "bg-sky-500 text-white shadow-sm shadow-sky-200"
                      : "text-zinc-600 hover:bg-sky-50 hover:text-sky-700"
                  }`}
                  onClick={() => setActiveHref(imageToolsHref)}
                >
                  <span>{t("header.nav.imageTools")}</span>
                  <span
                    className={`text-[10px] leading-none ${
                      isImageToolsActive || activeHref === imageToolsHref
                        ? "text-white/80"
                        : "text-sky-500"
                    }`}
                  >
                    ▼
                  </span>
                </Link>

                <div className="pointer-events-none absolute left-0 top-full z-50 h-3 w-full group-hover:pointer-events-auto" />
                <div className="pointer-events-none absolute left-0 top-[calc(100%+0.75rem)] z-50 min-w-52 rounded-2xl border border-sky-100 bg-white p-1 opacity-0 shadow-[0_18px_50px_rgba(14,165,233,0.12)] transition-all duration-200 group-hover:pointer-events-auto group-hover:opacity-100">
                  {imageToolItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={activeHref === item.href ? "page" : undefined}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                        activeHref === item.href
                          ? "bg-sky-50 text-sky-700"
                          : "text-zinc-600 hover:bg-sky-50 hover:text-sky-700"
                      }`}
                      onClick={() => setActiveHref(item.href)}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs uppercase opacity-60">Go</span>
                    </Link>
                  ))}
                </div>
              </li>

              <li className="group relative">
                <Link
                  href={aiToolsHref}
                  aria-current={activeHref === aiToolsHref ? "page" : undefined}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-all duration-200 xl:px-3.5 ${
                    isAiToolsActive || activeHref === aiToolsHref
                      ? "bg-sky-500 text-white shadow-sm shadow-sky-200"
                      : "text-zinc-600 hover:bg-sky-50 hover:text-sky-700"
                  }`}
                  onClick={() => setActiveHref(aiToolsHref)}
                >
                  <span>{t("header.nav.aiTools")}</span>
                  <span
                    className={`text-[10px] leading-none ${
                      isAiToolsActive || activeHref === aiToolsHref
                        ? "text-white/80"
                        : "text-sky-500"
                    }`}
                  >
                    ▼
                  </span>
                </Link>

                <div className="pointer-events-none absolute left-0 top-full z-50 h-3 w-full group-hover:pointer-events-auto" />
                <div className="pointer-events-none absolute left-0 top-[calc(100%+0.75rem)] z-50 min-w-52 rounded-2xl border border-sky-100 bg-white p-1 opacity-0 shadow-[0_18px_50px_rgba(14,165,233,0.12)] transition-all duration-200 group-hover:pointer-events-auto group-hover:opacity-100">
                  {aiToolItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={activeHref === item.href ? "page" : undefined}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                        activeHref === item.href
                          ? "bg-sky-50 text-sky-700"
                          : "text-zinc-600 hover:bg-sky-50 hover:text-sky-700"
                      }`}
                      onClick={() => setActiveHref(item.href)}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs uppercase opacity-60">Go</span>
                    </Link>
                  ))}
                </div>
              </li>

              <li>
                <button
                  type="button"
                  onClick={handleApiKeyModalOpen}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-sky-100 bg-white px-3 py-2 text-[13px] font-medium text-zinc-700 shadow-sm transition-colors hover:bg-sky-50 hover:text-sky-700"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-[10px] font-semibold text-white">
                    AI
                  </span>
                  <span className="hidden xl:inline">{t("aiSpeech.apiKeyLabel")}</span>
                  {isApiKeyReady && hasCustomApiKey ? (
                    <span className="hidden 2xl:inline text-xs text-sky-500">
                      {t("aiSpeech.apiKeyStoredLabel")}
                    </span>
                  ) : null}
                </button>
              </li>

              <li ref={languageRef} className="relative">
                <button
                  type="button"
                  onClick={() => setLanguageOpen((open) => !open)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-sky-100 bg-white px-3 py-2 text-[13px] font-medium text-zinc-700 shadow-sm transition-colors hover:bg-sky-50 hover:text-sky-700"
                  aria-haspopup="menu"
                  aria-expanded={languageOpen}
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-[10px] font-semibold text-white">
                    {i18n.language === "vi" ? "VI" : "EN"}
                  </span>
                  <span className="hidden xl:inline">{currentLocaleLabel}</span>
                  <span className="text-sm leading-none text-sky-500">▾</span>
                </button>

                {languageOpen ? (
                  <div className="absolute right-0 z-50 mt-3 min-w-40 overflow-hidden rounded-2xl border border-sky-100 bg-white p-1 shadow-[0_18px_50px_rgba(14,165,233,0.12)]">
                    <button
                      type="button"
                      onClick={() => changeLanguage("en")}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        i18n.language === "en"
                          ? "bg-sky-50 text-sky-700"
                          : "text-zinc-600 hover:bg-sky-50 hover:text-sky-700"
                      }`}
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-[10px] font-semibold text-white">
                        EN
                      </span>
                      <span>English</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => changeLanguage("vi")}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        i18n.language === "vi"
                          ? "bg-sky-50 text-sky-700"
                          : "text-zinc-600 hover:bg-sky-50 hover:text-sky-700"
                      }`}
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-[10px] font-semibold text-white">
                        VI
                      </span>
                      <span>Tiếng Việt</span>
                    </button>
                  </div>
                ) : null}
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {mobileMenuOpen ? (
        <>
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="fixed inset-0 z-40 bg-zinc-950/35 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            id="mobile-nav-drawer"
            className="absolute right-0 top-full z-50 w-[min(22rem,100vw)] border-l border-sky-100 bg-white p-4 shadow-[0_28px_80px_rgba(15,23,42,0.18)] lg:hidden"
          >
            <nav aria-label="Mobile navigation">
              <ul className="space-y-2">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={activeHref === item.href ? "page" : undefined}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                        activeHref === item.href
                          ? "bg-sky-500 text-white"
                          : "bg-sky-50 text-zinc-700 hover:bg-sky-100 hover:text-sky-700"
                      }`}
                      onClick={() => {
                        setActiveHref(item.href);
                        setMobileMenuOpen(false);
                      }}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs uppercase opacity-70">Go</span>
                    </Link>
                  </li>
                ))}
                <li className="rounded-2xl border border-sky-100 bg-sky-50 p-3">
                  <Link
                    href={developerHref}
                    className="inline-flex text-xs font-semibold uppercase text-sky-500 hover:text-sky-700"
                    onClick={() => {
                      setActiveHref(developerHref);
                      setMobileMenuOpen(false);
                    }}
                  >
                    {t("header.nav.developer")}
                  </Link>
                  <div className="mt-3 space-y-2">
                    {developerToolItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={
                          activeHref === item.href ? "page" : undefined
                        }
                        className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                          activeHref === item.href
                            ? "bg-sky-500 text-white"
                            : "bg-white text-zinc-700 hover:bg-sky-100 hover:text-sky-700"
                        }`}
                        onClick={() => {
                          setActiveHref(item.href);
                          setMobileMenuOpen(false);
                        }}
                      >
                        <span>{item.label}</span>
                        <span className="text-xs uppercase opacity-70">Go</span>
                      </Link>
                    ))}
                  </div>
                </li>
                <li className="rounded-2xl border border-sky-100 bg-sky-50 p-3">
                  <Link
                    href={imageToolsHref}
                    className="inline-flex text-xs font-semibold uppercase text-sky-500 hover:text-sky-700"
                    onClick={() => {
                      setActiveHref(imageToolsHref);
                      setMobileMenuOpen(false);
                    }}
                  >
                    {t("header.nav.imageTools")}
                  </Link>
                  <div className="mt-3 space-y-2">
                    {imageToolItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={
                          activeHref === item.href ? "page" : undefined
                        }
                        className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                          activeHref === item.href
                            ? "bg-sky-500 text-white"
                            : "bg-white text-zinc-700 hover:bg-sky-100 hover:text-sky-700"
                        }`}
                        onClick={() => {
                          setActiveHref(item.href);
                          setMobileMenuOpen(false);
                        }}
                      >
                        <span>{item.label}</span>
                        <span className="text-xs uppercase opacity-70">Go</span>
                      </Link>
                    ))}
                  </div>
                </li>
                <li className="rounded-2xl border border-sky-100 bg-sky-50 p-3">
                  <Link
                    href={aiToolsHref}
                    className="inline-flex text-xs font-semibold uppercase text-sky-500 hover:text-sky-700"
                    onClick={() => {
                      setActiveHref(aiToolsHref);
                      setMobileMenuOpen(false);
                    }}
                  >
                    {t("header.nav.aiTools")}
                  </Link>
                  <div className="mt-3 space-y-2">
                    {aiToolItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={
                          activeHref === item.href ? "page" : undefined
                        }
                        className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                          activeHref === item.href
                            ? "bg-sky-500 text-white"
                            : "bg-white text-zinc-700 hover:bg-sky-100 hover:text-sky-700"
                        }`}
                        onClick={() => {
                          setActiveHref(item.href);
                          setMobileMenuOpen(false);
                        }}
                      >
                        <span>{item.label}</span>
                        <span className="text-xs uppercase opacity-70">Go</span>
                      </Link>
                    ))}
                  </div>
                </li>
              </ul>

              <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50 p-3">
                <p className="text-xs font-semibold uppercase text-sky-500">
                  {t("header.language.label")}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => changeLanguage("en")}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                      i18n.language === "en"
                        ? "bg-sky-500 text-white"
                        : "bg-white text-zinc-700 hover:bg-sky-50 hover:text-sky-700"
                    }`}
                  >
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-[10px] font-semibold text-white">
                      EN
                    </span>
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => changeLanguage("vi")}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                      i18n.language === "vi"
                        ? "bg-sky-500 text-white"
                        : "bg-white text-zinc-700 hover:bg-sky-50 hover:text-sky-700"
                    }`}
                  >
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-[10px] font-semibold text-white">
                      VI
                    </span>
                    Tiếng Việt
                  </button>
                </div>
              </div>

              <div className="mt-3 rounded-2xl border border-sky-100 bg-white p-3">
                <p className="text-xs font-semibold uppercase text-sky-500">
                  {t("aiSpeech.apiKeyLabel")}
                </p>
                {isApiKeyReady && hasCustomApiKey ? (
                  <p className="mt-1 text-sm text-zinc-600">
                    {t("aiSpeech.apiKeyStoredLabel")}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={handleApiKeyModalOpen}
                  className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-600"
                >
                  {t("aiSpeech.apiKeyLabel")}
                </button>
              </div>
            </nav>
          </div>
        </>
      ) : null}

      {apiKeyModal}
      {apiKeyGuideModal}
    </header>
  );
}
