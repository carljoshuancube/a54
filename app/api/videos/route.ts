import { NextResponse } from "next/server";
import { getVideos } from "@/lib/tiktok";

export const dynamic = "force-dynamic";

/** GET /api/videos — today's 10 TikTok business-news videos. */
export async function GET() {
  return NextResponse.json(await getVideos(), { headers: { "cache-control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600" } });
}
