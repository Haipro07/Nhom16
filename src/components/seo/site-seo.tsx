import Head from "next/head";
import { useRouter } from "next/router";

import {
  getLocaleAlternates,
  getLocalizedPathname,
  normalizeLocale,
} from "@/lib/locale-routing";
import { getAbsoluteUrl, SITE_NAME } from "@/lib/site-config";

type SchemaObject = Record<string, unknown> | Array<Record<string, unknown>>;

type SiteSeoProps = {
  title: string;
  description: string;
  keywords?: string[];
  schema?: SchemaObject;
  imagePath?: string;
};

function normalizePath(pathname: string) {
  const [pathWithoutHash] = pathname.split("#");
  const [pathWithoutQuery] = pathWithoutHash.split("?");

  return pathWithoutQuery || "/";
}

function getLocaleCode(locale?: string) {
  if (locale === "vi") {
    return "vi_VN";
  }

  return "en_US";
}

function getHrefLang(locale: "en" | "vi") {
  if (locale === "vi") {
    return "vi-VN";
  }

  return "en";
}

export default function SiteSeo({
  title,
  description,
  keywords,
  schema,
  imagePath = "/og-image.svg",
}: SiteSeoProps) {
  const router = useRouter();
  const normalizedLocale = normalizeLocale(router.locale);
  const pathname = normalizePath(router.asPath || "/");
  const canonicalPath = getLocalizedPathname(pathname, normalizedLocale);
  const canonicalUrl = getAbsoluteUrl(canonicalPath);
  const imageUrl = getAbsoluteUrl(imagePath);
  const alternatePaths = getLocaleAlternates(pathname);
  const keywordContent = keywords
    ?.map((keyword) => keyword.trim())
    .filter(Boolean)
    .join(", ");
  const safeSchema = schema
    ? JSON.stringify(schema).replace(/</g, "\\u003c")
    : null;

  return (
    <Head>
      <title>{`${title} | ${SITE_NAME}`}</title>
      <meta name="description" content={description} />
      {keywordContent ? (
        <meta name="keywords" content={keywordContent} />
      ) : null}
      <meta
        name="robots"
        content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
      />
      <link rel="canonical" href={canonicalUrl} />
      <link
        rel="alternate"
        hrefLang={getHrefLang("en")}
        href={getAbsoluteUrl(alternatePaths.en)}
      />
      <link
        rel="alternate"
        hrefLang={getHrefLang("vi")}
        href={getAbsoluteUrl(alternatePaths.vi)}
      />
      <link
        rel="alternate"
        hrefLang="x-default"
        href={getAbsoluteUrl(alternatePaths.xDefault)}
      />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={`${title} | ${SITE_NAME}`} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:locale" content={getLocaleCode(router.locale)} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={SITE_NAME} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={`${title} | ${SITE_NAME}`} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      {safeSchema ? (
        <script type="application/ld+json">{safeSchema}</script>
      ) : null}
    </Head>
  );
}
