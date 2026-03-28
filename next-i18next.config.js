/* eslint-disable @typescript-eslint/no-require-imports */
const path = require("node:path");

const nextI18NextConfig = {
  i18n: {
    defaultLocale: "vi",
    locales: ["en", "vi"],
  },
  defaultNS: "common",
  localePath:
    typeof window === "undefined"
      ? path.resolve(process.cwd(), "public", "locales")
      : "/locales",
};

module.exports = nextI18NextConfig;
