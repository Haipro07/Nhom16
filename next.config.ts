import type { NextConfig } from "next";
import nextI18NextConfig from "./next-i18next.config.js";

const nextConfig: NextConfig = {
  i18n: {
    ...nextI18NextConfig.i18n,
    localeDetection: false,
  },
  output: "standalone",
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/robots.txt",
        destination: "/api/robots",
      },
      {
        source: "/sitemap.xml",
        destination: "/api/sitemap",
      },
    ];
  },
};

export default nextConfig;
