export const INDEXABLE_LOCALES = ["en", "vi"] as const;

export type IndexableLocale = (typeof INDEXABLE_LOCALES)[number];

const ALL_LOCALE_PREFIXES = [...INDEXABLE_LOCALES];

export const DEFAULT_INDEXABLE_LOCALE: IndexableLocale = "en";

export function normalizeLocale(locale?: string): IndexableLocale {
  return locale === "vi" ? "vi" : "en";
}

export function normalizePathname(pathname = "/") {
  const [pathWithoutHash] = pathname.split("#");
  const [pathWithoutQuery] = pathWithoutHash.split("?");

  return pathWithoutQuery || "/";
}

export function stripLocaleFromPathname(pathname = "/") {
  const normalizedPathname = normalizePathname(pathname);
  const segments = normalizedPathname.split("/").filter(Boolean);
  const firstSegment = segments[0] as string | undefined;

  if (firstSegment && ALL_LOCALE_PREFIXES.includes(firstSegment as IndexableLocale)) {
    return `/${segments.slice(1).join("/")}` || "/";
  }

  return normalizedPathname;
}

export function getLocalizedPathname(pathname = "/", _locale?: string) {
  const basePath = stripLocaleFromPathname(pathname);

  return basePath || "/";
}

export function getLocaleAlternates(pathname = "/") {
  const basePath = stripLocaleFromPathname(pathname);

  return {
    en: getLocalizedPathname(basePath, "en"),
    vi: getLocalizedPathname(basePath, "vi"),
    xDefault: getLocalizedPathname(basePath, DEFAULT_INDEXABLE_LOCALE),
  };
}

export const INDEXABLE_ROUTE_PATHS = [
  "/",
  "/ai-tools",
  "/ai-speech",
  "/ai-gen-prompt",
  "/ai-developer",
  "/ai-developer/json-to-ts",
  "/ai-developer/ts-to-default-value",
  "/ai-developer/json-to-default-value",
  "/ai-developer/json-to-yaml",
  "/ai-developer/yaml-to-json",
  "/ai-developer/format-json",
  "/ai-developer/rsa-key-generator",
  "/ai-developer/rsa-sign",
  "/ai-developer/rsa-verify",
  "/ai-developer/rsa-encrypt",
  "/ai-developer/rsa-decrypt",
  "/remove-bg",
] as const;
