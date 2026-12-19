import { NextResponse, type NextRequest } from "next/server";

/**
 * Optional HTTP Basic Auth for the editorial CMS and write APIs.
 * Active only when ADMIN_USER and ADMIN_PASSWORD are both set.
 */
export function middleware(req: NextRequest) {
  const user = process.env.ADMIN_USER;
  const pass = process.env.ADMIN_PASSWORD;
  if (!user || !pass) return NextResponse.next();

  const { pathname } = req.nextUrl;
  const isWrite = req.method !== "GET" && req.method !== "HEAD";
  const protectedPath = pathname.startsWith("/admin") || (isWrite && (pathname.startsWith("/api/articles") || pathname.startsWith("/api/generate-analysis") || pathname.startsWith("/api/market")));
  if (!protectedPath) return NextResponse.next();

  const header = req.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const [u, p] = atob(encoded).split(":");
    if (u === user && p === pass) return NextResponse.next();
  }
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="a54 editorial"' } });
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
