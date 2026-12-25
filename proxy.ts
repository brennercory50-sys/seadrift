import { NextResponse, type NextRequest } from "next/server";
import { readToken } from "@/lib/server/crypto";
import { sessionSecret } from "@/lib/server/secret";

/*
 * First check on the dashboard: no valid login cookie, no page. Every
 * dashboard page and action checks again on the server (requireUser),
 * so this is a fast front door, not the only lock.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (process.env.SEADRIFT_PREVIEW_ONLY !== "0") {
    return new NextResponse("Owner administration is disabled in the public demonstration.", { status: 403, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  }
  if (pathname === "/admin/login") return NextResponse.next();

  const claims = readToken(request.cookies.get("sd_admin")?.value, sessionSecret());
  if (!claims) {
    const login = new URL("/admin/login", request.url);
    return NextResponse.redirect(login);
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
