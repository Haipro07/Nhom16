import { NextRequest, NextResponse } from "next/server";

const PUBLIC_FILE = /\.(.*)$/;
const SUPPORTED_LOCALES = new Set(["en", "vi"]);

function getPreferredLocale(request: NextRequest) {
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;

  if (cookieLocale && SUPPORTED_LOCALES.has(cookieLocale)) {
    return cookieLocale;
  }

  const hostname = request.nextUrl.hostname.toLowerCase();
  const isLocalhost =
    hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";

  if (process.env.NODE_ENV === "development" && isLocalhost) {
    return "vi";
  }

  const country =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    request.headers.get("x-country-code");

  if (country?.toUpperCase() === "VN") {
    return "vi";
  }

  const acceptLanguage = request.headers.get("accept-language")?.toLowerCase();

  if (acceptLanguage?.includes("vi")) {
    return "vi";
  }

  return "en";
}

export function proxy(request: NextRequest) {
  const { nextUrl } = request;

  if (
    nextUrl.pathname.startsWith("/_next") ||
    nextUrl.pathname.includes("/api/") ||
    PUBLIC_FILE.test(nextUrl.pathname)
  ) {
    return NextResponse.next();
  }

  if (nextUrl.locale !== "default") {
    return NextResponse.next();
  }

  const locale = getPreferredLocale(request);
  const redirectUrl = new URL(
    `/${locale}${nextUrl.pathname}${nextUrl.search}`,
    request.url
  );

  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
