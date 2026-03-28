import type { NextApiRequest, NextApiResponse } from "next";

import {
  INDEXABLE_LOCALES,
  INDEXABLE_ROUTE_PATHS,
  getLocalizedPathname,
} from "@/lib/locale-routing";
import { getSiteUrl } from "@/lib/site-config";

function getRequestOrigin(req: NextApiRequest) {
  const forwardedHost = req.headers["x-forwarded-host"];
  const forwardedProto = req.headers["x-forwarded-proto"];
  const host = Array.isArray(forwardedHost)
    ? forwardedHost[0]
    : forwardedHost || req.headers.host;
  const proto = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : forwardedProto || "http";

  if (host) {
    return `${proto}://${host}`;
  }

  return getSiteUrl();
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const origin = getRequestOrigin(req);
  const lastMod = new Date().toISOString();
  const getPriority = (pathname: string) => (pathname === "/" ? "1.0" : "0.9");
  const getHrefLang = (locale: "en" | "vi") => (locale === "vi" ? "vi-VN" : "en");

  const urls = INDEXABLE_ROUTE_PATHS.flatMap((pathname) =>
    INDEXABLE_LOCALES.map((locale) => ({
      loc: `${origin}${getLocalizedPathname(pathname, locale)}`,
      priority: getPriority(pathname),
      changefreq: "weekly",
      alternates: INDEXABLE_LOCALES.map((alternateLocale) => ({
        href: `${origin}${getLocalizedPathname(pathname, alternateLocale)}`,
        hrefLang: getHrefLang(alternateLocale),
      })),
      xDefault: `${origin}${getLocalizedPathname(pathname, "en")}`,
    }))
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map(
    (url) => `  <url>
    <loc>${url.loc}</loc>
${url.alternates
  .map(
    (alternate) =>
      `    <xhtml:link rel="alternate" hreflang="${alternate.hrefLang}" href="${alternate.href}" />`
  )
  .join("\n")}
    <xhtml:link rel="alternate" hreflang="x-default" href="${url.xDefault}" />
    <lastmod>${lastMod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=86400");
  res.status(200).send(xml);
}
