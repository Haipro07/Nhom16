import Head from "next/head";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next/pages";

import { getLocalizedPathname, normalizeLocale } from "@/lib/locale-routing";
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

export default function SiteSeo({
  title,
  description,
  keywords,
  schema,
  imagePath = "/og-image.svg",
}: SiteSeoProps) {
  const router = useRouter();
  const { i18n } = useTranslation("common");
  const normalizedLocale = normalizeLocale(i18n.language);
  const pathname = normalizePath(router.asPath || "/");
  const canonicalPath = getLocalizedPathname(pathname, normalizedLocale);
  const canonicalUrl = getAbsoluteUrl(canonicalPath);
  const imageUrl = getAbsoluteUrl(imagePath);
  const pageTitle = /\bfree\b/i.test(title) ? title : `${title} - Free`;
  const keywordContent = keywords
    ?.map((keyword) => keyword.trim())
    .filter(Boolean)
    .join(", ");
  const safeSchema = schema
    ? JSON.stringify(schema).replace(/</g, "\\u003c")
    : null;

  return (
    <Head>
      <title>{`${pageTitle} | ${SITE_NAME}`}</title>
      <meta name="description" content={description} />
      {keywordContent ? <meta name="keywords" content={keywordContent} /> : null}
      <meta
        name="robots"
        content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
      />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={`${pageTitle} | ${SITE_NAME}`} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:locale" content={getLocaleCode(i18n.language)} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={SITE_NAME} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={`${pageTitle} | ${SITE_NAME}`} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      {safeSchema ? (
        <script type="application/ld+json">{safeSchema}</script>
      ) : null}
    </Head>
  );
}
