import { NextResponse, type NextRequest } from "next/server";
import { COUNTRY_BY_SLUG } from "@/lib/data/countries";
import { geminiDraft, type GeminiBrief } from "@/lib/gemini";
import { saveNewArticle } from "@/lib/repo";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** POST /api/gemini-draft — Gemini writes a story from a brief; saved as a draft. */
export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as GeminiBrief | null;
  if (!b?.topic?.trim()) return NextResponse.json({ error: "Give Gemini a topic or brief" }, { status: 422 });
  if (b.topic.length > 4000) return NextResponse.json({ error: "Brief is too long (4,000 characters max)" }, { status: 422 });
  const countryTags = (b.countryTags ?? []).filter((c) => COUNTRY_BY_SLUG.has(c)).slice(0, 6);
  try {
    const draft = await geminiDraft({ ...b, topic: b.topic.trim(), countryTags });
    return NextResponse.json({ article: await saveNewArticle(draft) }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
