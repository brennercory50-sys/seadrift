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
  const preview = process.env.SEADRIFT_PREVIEW_ONLY;
  // Fail closed: the owner dashboard only opens when preview mode is explicitly off.
  if (preview !== "0" && (pathname === "/admin" || pathname.startsWith("/admin/"))) {
    return new NextResponse("Owner administration is disabled in the public demonstration.", { status: 403, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  }
  if (preview === "1") {
    if (pathname === "/shop" || pathname.startsWith("/shop/") || pathname === "/order" || pathname.startsWith("/order/") || pathname === "/careers-demo.html") return new NextResponse("This feature is not available in the owner demonstration.", { status: 404, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  }
  // Outside the demo the old careers mock-up is retired: send visitors to Contact.
  // (In demo mode it is a 404 above.)
  if (pathname === "/careers-demo.html") return NextResponse.redirect(new URL("/contact", request.url));
  if (!pathname.startsWith("/admin")) return NextResponse.next();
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
  matcher: ["/admin", "/admin/:path*", "/shop/:path*", "/order/:path*", "/careers-demo.html"],
};
