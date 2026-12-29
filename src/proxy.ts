import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const CANONICAL_HOST = "kaptions.in";

/**
 * Enforces single canonical origin (`https://kaptions.in`) in production
 * with single-hop 301 redirects and ensures preview deployments never get indexed.
 */
export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV !== "production") {
    return NextResponse.next();
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const rawHost = (forwardedHost ?? request.headers.get("host") ?? "").toLowerCase();
  const hostname = rawHost.split(":")[0] ?? "";
  const proto = (request.headers.get("x-forwarded-proto") ?? "").toLowerCase();

  // Keep localhost & internal Docker/smoke checks untouched
  if (
    !hostname ||
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.startsWith("192.168.")
  ) {
    return NextResponse.next();
  }

  // Prevent indexing of Vercel preview deployments
  if (
    hostname.endsWith(".vercel.app") ||
    request.headers.get("x-vercel-env") === "preview"
  ) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  // Redirect www.kaptions.in or http://kaptions.in cleanly in a single 301 hop
  if (hostname === `www.${CANONICAL_HOST}` || (hostname === CANONICAL_HOST && proto === "http")) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = CANONICAL_HOST;
    url.port = "";
    return NextResponse.redirect(url, 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|ffmpeg/|asserts/|.*\\.(?:png|jpg|jpeg|svg|webp|wasm|js|txt)$).*)",
  ],
};
