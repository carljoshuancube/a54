import { NextResponse, type NextRequest } from "next/server";
import { recordEvent } from "@/lib/analytics";
import { getArticle } from "@/lib/repo";
import { STORY_EVENT_TYPES, isLive, type StoryEventType } from "@/lib/types";

export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|headless|lighthouse/i;

/** POST /api/track — public beacon: {slug, type, visitor, referrer}. */
export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? "";
  if (BOT.test(ua)) return new NextResponse(null, { status: 204 });
  const b = (await req.json().catch(() => null)) as { slug?: string; type?: string; visitor?: string; referrer?: string } | null;
  if (!b?.slug || !STORY_EVENT_TYPES.includes(b.type as StoryEventType)) return NextResponse.json({ error: "slug and a valid type are required" }, { status: 422 });
  const a = await getArticle(b.slug);
  if (!a || !isLive(a)) return new NextResponse(null, { status: 204 });

  let referrer: string | null = null;
  try {
    const host = b.referrer ? new URL(b.referrer).hostname.replace(/^www\./, "") : "";
    referrer = host && host !== req.nextUrl.hostname ? host : null;
  } catch {}
  const device = /ipad|tablet/i.test(ua) ? "Tablet" : /mobi|android|iphone/i.test(ua) ? "Mobile" : "Desktop";

  await recordEvent({ articleId: a.id, type: b.type as StoryEventType, country: req.headers.get("x-vercel-ip-country"), device, referrer, visitor: b.visitor ?? null });
  return new NextResponse(null, { status: 204 });
}
