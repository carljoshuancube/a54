import { NextResponse, type NextRequest } from "next/server";
import { adminConfigured, isAdminRequest } from "@/lib/auth";

/**
 * HTTP Basic Auth for the editorial back end (/admin) and write APIs.
 * Active only when ADMIN_USER and ADMIN_PASSWORD are both set.
 * Public: GET of live stories, market data and the /api/track analytics beacon.
 */
const WRITE_PATHS = ["/api/articles", "/api/generate-analysis", "/api/gemini-draft", "/api/market", "/api/upload"];

export function middleware(req: NextRequest) {
  if (!adminConfigured()) return NextResponse.next();

  const { pathname } = req.nextUrl;
  const isWrite = req.method !== "GET" && req.method !== "HEAD";
  // Vercel Blob's upload-completed callback is signed and verified inside the route.
  if (pathname === "/api/upload" && req.headers.has("x-vercel-signature")) return NextResponse.next();
  const protectedPath = pathname.startsWith("/admin") || pathname.startsWith("/api/analytics") || (isWrite && WRITE_PATHS.some((p) => pathname.startsWith(p)));
  if (!protectedPath || isAdminRequest(req.headers)) return NextResponse.next();

  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="a54 editorial"' } });
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
