import type { NextApiRequest, NextApiResponse } from "next";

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

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=86400");
  res.status(200).send(`User-Agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`);
}

