import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useTranslation } from "next-i18next/pages";
import { useRouter } from "next/router";

export default function SiteHeader() {
  const router = useRouter();
  const { t } = useTranslation("common");
  const [activeHref, setActiveHref] = useState("/");
  const [languageOpen, setLanguageOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const languageRef = useRef<HTMLLIElement | null>(null);
  const localeSyncedRef = useRef(false);

  const navItems = useMemo(
    () => [
      { href: "/", label: t("header.nav.home") },
      { href: "/ai-speech", label: t("header.nav.speech") },
      { href: "/ai-gen-promt", label: t("header.nav.prompt") },
    ],
    [t]
  );

  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const supportedLocales = ["en", "vi"];

    const normalizeHref = (url: string) => {
      const [rawPathname] = url.split("#");
      const parts = rawPathname.split("/").filter(Boolean);

      if (parts.length > 0 && supportedLocales.includes(parts[0])) {
        return `/${parts.slice(1).join("/")}` || "/";
      }

      return rawPathname || "/";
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
  }, [router]);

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
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!router.isReady || localeSyncedRef.current) {
      return;
    }

    const savedLocale =
      typeof window !== "undefined"
        ? window.localStorage.getItem("ai_agent_locale")
        : null;

    const nextLocale = savedLocale === "en" || savedLocale === "vi" ? savedLocale : null;

    localeSyncedRef.current = true;

    if (nextLocale && nextLocale !== router.locale) {
      void router.replace(router.asPath, router.asPath, { locale: nextLocale });
      return;
    }

    if (router.locale && typeof window !== "undefined") {
      window.localStorage.setItem("ai_agent_locale", router.locale);
    }
  }, [router]);

  const changeLanguage = (locale: "en" | "vi") => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("ai_agent_locale", locale);
    }

    setLanguageOpen(false);
    setMobileMenuOpen(false);
    void router.push(router.asPath, router.asPath, { locale });
  };

  const currentLocaleLabel =
    router.locale === "vi" ? t("header.language.vi") : t("header.language.en");

  return (
    <header className="sticky top-0 z-50 border-b border-sky-100/70 bg-white/80 backdrop-blur-2xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-3 py-3 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="inline-flex min-w-0 items-center gap-3 rounded-full border border-sky-100 bg-white px-3 py-2 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:px-4"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500 text-xs font-semibold text-white shadow-md shadow-sky-200 sm:h-10 sm:w-10 sm:text-sm">
            AI
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-[10px] font-semibold uppercase text-sky-500 sm:text-xs">
              {t("header.brandTop")}
            </span>
            <span className="truncate text-sm font-semibold text-zinc-950 sm:text-base">
              {t("header.brandBottom")}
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

        <div className="hidden w-auto flex-row items-center gap-3 lg:flex">
          <nav aria-label="Main navigation" className="w-auto">
            <ul className="flex w-auto flex-wrap items-center gap-2 rounded-full border border-sky-100 bg-white/90 p-2 shadow-sm">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={activeHref === item.href ? "page" : undefined}
                    className={`inline-flex items-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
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

              <li ref={languageRef} className="relative">
                <button
                  type="button"
                  onClick={() => setLanguageOpen((open) => !open)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-sky-100 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm transition-colors hover:bg-sky-50 hover:text-sky-700"
                  aria-haspopup="menu"
                  aria-expanded={languageOpen}
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-[10px] font-semibold text-white">
                    {router.locale === "vi" ? "VI" : "EN"}
                  </span>
                  <span>{currentLocaleLabel}</span>
                  <span className="text-sm leading-none text-sky-500">▾</span>
                </button>

                {languageOpen ? (
                  <div className="absolute right-0 z-50 mt-3 min-w-40 overflow-hidden rounded-2xl border border-sky-100 bg-white p-1 shadow-[0_18px_50px_rgba(14,165,233,0.12)]">
                    <button
                      type="button"
                      onClick={() => changeLanguage("en")}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        router.locale === "en"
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
                        router.locale === "vi"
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
              </ul>

              <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-sky-500">
                  {t("header.language.label")}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => changeLanguage("en")}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                      router.locale === "en"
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
                      router.locale === "vi"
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
            </nav>
          </div>
        </>
      ) : null}
    </header>
  );
}
