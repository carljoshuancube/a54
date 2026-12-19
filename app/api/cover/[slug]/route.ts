import { NextResponse, type NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { getArticle } from "@/lib/repo";
import { isLive } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * GET /api/cover/:slug — the story's cover photo served from this site, so the
 * browser can draw it into the downloadable story image (no cross-origin taint).
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a?.coverImage || (!isLive(a) && !(await isAdminRequest(req.headers)))) return new NextResponse(null, { status: 404 });
  try {
    const res = await fetch(a.coverImage, { signal: AbortSignal.timeout(15000) });
    const type = res.headers.get("content-type") ?? "";
    const len = Number(res.headers.get("content-length") ?? 0);
    if (!res.ok || !type.startsWith("image/") || len > 15 * 1024 * 1024) return new NextResponse(null, { status: 502 });
    const buf = await res.arrayBuffer();
    if (buf.byteLength > 15 * 1024 * 1024) return new NextResponse(null, { status: 502 });
    return new NextResponse(buf, { headers: { "content-type": type, "cache-control": "public, max-age=3600, s-maxage=86400" } });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
