import "@/styles/globals.css";
import SiteShell from "@/components/layout/site-shell";
import type { AppProps } from "next/app";
import { appWithTranslation } from "next-i18next/pages";
import { useEffect } from "react";

import nextI18NextConfig from "../../next-i18next.config.js";

const appI18nConfig = {
  ...nextI18NextConfig,
  i18n: {
    ...nextI18NextConfig.i18n,
    localeDetection: false as const,
  },
};

function App({ Component, pageProps }: AppProps) {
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

  return (
    <SiteShell>
      <Component {...pageProps} />
    </SiteShell>
  );
}

export default appWithTranslation(App, appI18nConfig);
