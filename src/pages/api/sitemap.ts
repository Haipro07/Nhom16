import type { NextApiRequest, NextApiResponse } from "next";

import { INDEXABLE_ROUTE_PATHS } from "@/lib/locale-routing";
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

  const urls = INDEXABLE_ROUTE_PATHS.map((pathname) => ({
    loc: `${origin}${pathname}`,
    priority: getPriority(pathname),
    changefreq: "weekly",
  }));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${url.loc}</loc>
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
