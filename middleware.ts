import { NextResponse, type NextRequest } from "next/server";
import { adminConfigured, isAdminRequest } from "@/lib/auth";

/**
 * Protects the editorial back end (/admin) and write APIs.
 * Sign in from the "Back end" drawer (session cookie) or with HTTP Basic Auth.
 * Public: live stories, market data, /api/track and the /api/admin sign-in routes.
 */
const WRITE_PATHS = ["/api/articles", "/api/generate-analysis", "/api/gemini-draft", "/api/market", "/api/upload", "/api/videos/refresh"];

export async function middleware(req: NextRequest) {
  if (!adminConfigured()) return NextResponse.next();

  const { pathname } = req.nextUrl;
  const isWrite = req.method !== "GET" && req.method !== "HEAD";
  // Vercel Blob's upload-completed callback is signed and verified inside the route.
  if (pathname === "/api/upload" && req.headers.has("x-vercel-signature")) return NextResponse.next();
  const page = pathname.startsWith("/admin");
  const protectedPath = page || pathname.startsWith("/api/analytics") || (isWrite && WRITE_PATHS.some((p) => pathname.startsWith(p)));
  // The daily video job authenticates itself with CRON_SECRET inside the route.
  if (pathname === "/api/videos/refresh" && req.method === "GET") return NextResponse.next();
  if (!protectedPath || (await isAdminRequest(req.headers))) return NextResponse.next();

  if (page) {
    // Send editors to the sign-in drawer, then back to the page they wanted.
    const url = req.nextUrl.clone();
    url.pathname = "/";
    url.search = `?next=${encodeURIComponent(pathname + req.nextUrl.search)}`;
    url.hash = "admin";
    return NextResponse.redirect(url);
  }
  return NextResponse.json({ error: "Sign in to the a54 back end first" }, { status: 401 });
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
