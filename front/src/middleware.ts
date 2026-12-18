import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasToken = req.cookies.has("azc_token");

  if (pathname.startsWith("/portal") && !hasToken) {
    return NextResponse.redirect(new URL("/member-portal", req.url));
  }

  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !hasToken) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/portal/:path*", "/admin/:path*"],
};
