/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  i18n: {
    locales: ["en", "vi"],
    defaultLocale: "en",
  },
  turbopack: {
    // Đặt thư mục gốc của dự án Next.js của bạn
    root: __dirname,
  },
};

module.exports = nextConfig;