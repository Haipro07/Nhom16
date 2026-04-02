import "@/styles/globals.css";
import SiteShell from "@/components/layout/site-shell";
import type { AppProps } from "next/app";
import { appWithTranslation, useTranslation } from "next-i18next/pages";
import { useEffect } from "react";

import commonEn from "../../public/locales/en/common.json";
import commonVi from "../../public/locales/vi/common.json";
import nextI18NextConfig from "../../next-i18next.config.js";

const appI18nConfig = {
  ...nextI18NextConfig,
  i18n: {
    ...nextI18NextConfig.i18n,
    localeDetection: false as const,
  },
};

function App({ Component, pageProps }: AppProps) {
  const { i18n } = useTranslation("common");

  useEffect(() => {
    if (!i18n.hasResourceBundle("en", "common")) {
      i18n.addResourceBundle("en", "common", commonEn, true, true);
    }

    if (!i18n.hasResourceBundle("vi", "common")) {
      i18n.addResourceBundle("vi", "common", commonVi, true, true);
    }
  }, [i18n]);

  useEffect(() => {
    const adsenseSrc =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8941795822542636";
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${adsenseSrc}"]`
    );

    if (existingScript) {
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = adsenseSrc;

    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storedLocale = window.localStorage.getItem("ai_agent_locale");
    const resolvedLocale = storedLocale === "vi" ? "vi" : "en";

    document.documentElement.lang = resolvedLocale;
    window.localStorage.setItem("ai_agent_locale", resolvedLocale);

    if (i18n.language !== resolvedLocale) {
      void i18n.changeLanguage(resolvedLocale);
    }
  }, [i18n]);

  return (
    <SiteShell>
      <Component {...pageProps} />
    </SiteShell>
  );
}

export default appWithTranslation(App, appI18nConfig);
