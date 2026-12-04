import { NextResponse, type NextRequest } from "next/server";
import { authorizeRequest, openAccess, SESSION_COOKIE } from "@/server/auth-guard";

export async function middleware(request: NextRequest) {
  const access = await openAccess(request.cookies.get(SESSION_COOKIE)?.value);
  const decision = authorizeRequest(request.nextUrl.pathname, access);
  if (decision.allow) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = decision.redirect;
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/my-profile",
    "/my-profile/:path*",
    "/create-profile",
    "/create-profile/:path*",
    "/account",
    "/account/:path*",
    "/casting",
    "/casting/:path*",
    "/my-applications",
    "/my-applications/:path*",
  ],
};
