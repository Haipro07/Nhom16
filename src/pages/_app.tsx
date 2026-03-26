import "@/styles/globals.css";
import SiteShell from "@/components/layout/site-shell";
import type { AppProps } from "next/app";
import { appWithTranslation } from "next-i18next/pages";

import nextI18NextConfig from "../../next-i18next.config.js";

function App({ Component, pageProps }: AppProps) {
  return (
    <SiteShell>
      <Component {...pageProps} />
    </SiteShell>
  );
}

export default appWithTranslation(App, nextI18NextConfig);
