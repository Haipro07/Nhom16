export const SITE_NAME = "AI Unest";

export function getSiteUrl() {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (rawUrl) {
    return rawUrl.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}

export function getAbsoluteUrl(pathname = "/") {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;

  return `${getSiteUrl()}${normalizedPath === "/" ? "" : normalizedPath}`;
}
