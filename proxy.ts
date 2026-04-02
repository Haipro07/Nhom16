import { NextRequest, NextResponse } from "next/server";

const PUBLIC_FILE = /\.(.*)$/;
const SUPPORTED_LOCALES = new Set(["en", "vi"]);

export function proxy(request: NextRequest) {
  const { nextUrl } = request;
  const segments = nextUrl.pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  if (
    nextUrl.pathname.startsWith("/_next") ||
    nextUrl.pathname.includes("/api/") ||
    PUBLIC_FILE.test(nextUrl.pathname)
  ) {
    return NextResponse.next();
  }

  if (firstSegment && SUPPORTED_LOCALES.has(firstSegment)) {
    const strippedPathname =
      segments.length > 1 ? `/${segments.slice(1).join("/")}` : "/";
    const redirectUrl = new URL(
      `${strippedPathname}${nextUrl.search}`,
      request.url
    );

    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
