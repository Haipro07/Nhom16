const path = require("path");

module.exports = {
  i18n: {
    defaultLocale: "en",
    locales: ["en", "vi"],
  },
  defaultNS: "common",
  localePath:
    typeof window === "undefined"
      ? path.resolve(process.cwd(), "public", "locales")
      : "/locales",
};
