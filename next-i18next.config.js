module.exports = {
  i18n: {
    defaultLocale: "en",
    locales: ["en", "vi"],
  },
  localePath:
    typeof window === "undefined"
      ? `${process.cwd()}\\public\\locales`
      : "/locales",
};
