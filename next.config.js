/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  i18n: {
    locales: ["en", "vi"],
    defaultLocale: "en",
  },
  turbopack: {
    root: __dirname,
  },
};

module.exports = nextConfig;