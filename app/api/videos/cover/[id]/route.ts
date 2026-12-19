import { NextResponse, type NextRequest } from "next/server";
import { getVideo } from "@/lib/tiktok";

export const dynamic = "force-dynamic";

/**
 * GET /api/videos/cover/:id — a frame of the video as its preview image.
 * Uses TikTok's oEmbed thumbnail (always fresh), falling back to the cover saved at pick time.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const v = await getVideo((await params).id);
  if (!v) return new NextResponse(null, { status: 404 });
  const candidates: string[] = [];
  try {
    const o = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(v.url)}`, { signal: AbortSignal.timeout(8000) });
    if (o.ok) {
      const j = (await o.json()) as { thumbnail_url?: string };
      if (j.thumbnail_url) candidates.push(j.thumbnail_url);
    }
  } catch {}
  if (v.coverUrl) candidates.push(v.coverUrl);
  for (const src of candidates) {
    try {
      const r = await fetch(src, { signal: AbortSignal.timeout(10000) });
      const type = r.headers.get("content-type") ?? "";
      if (!r.ok || !type.startsWith("image/")) continue;
      return new NextResponse(await r.arrayBuffer(), { headers: { "content-type": type, "cache-control": "public, max-age=21600, s-maxage=21600, stale-while-revalidate=86400" } });
    } catch {}
  }
  return new NextResponse(null, { status: 404 });
}
