/* eslint-disable @typescript-eslint/no-require-imports */
const path = require("node:path");

const nextI18NextConfig = {
  i18n: {
    defaultLocale: "default",
    locales: ["default", "en", "vi"],
    localeDetection: false,
  },
  defaultNS: "common",
  localePath:
    typeof window === "undefined"
      ? path.resolve(process.cwd(), "public", "locales")
      : "/locales",
};

module.exports = nextI18NextConfig;
