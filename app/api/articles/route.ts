import { NextResponse, type NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { isVideoLink } from "@/lib/video";
import { listArticles, saveNewArticle } from "@/lib/repo";
import { ARTICLE_CATEGORIES, type Article, type ArticleCategory } from "@/lib/types";
import { readingMinutes, slugify, uid } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const status = sp.get("status");
  // Visitors only ever see live stories; drafts and scheduled stories need an editor sign-in.
  const editor = sp.get("status") !== "PUBLISHED" && (await isAdminRequest(req.headers));
  const articles = await listArticles({
    status: editor ? (status === "DRAFT" || status === "PUBLISHED" ? status : undefined) : "PUBLISHED",
    liveOnly: !editor,
    category: sp.get("category") ?? undefined,
    country: sp.get("country") ?? undefined,
    sector: sp.get("sector") ?? undefined,
    limit: Number(sp.get("limit") ?? 100),
  });
  return NextResponse.json({ articles });
}

/** Create a hand-written article (editor). */
export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as Partial<Article> | null;
  if (!b?.headline?.trim() || !b.body?.trim()) return NextResponse.json({ error: "headline and body are required" }, { status: 422 });
  const category: ArticleCategory = ARTICLE_CATEGORIES.includes(b.category as ArticleCategory) ? (b.category as ArticleCategory) : "Market Wrap";
  const id = `art_${uid()}`;
  const now = new Date().toISOString();
  const article: Article = {
    id,
    slug: `${slugify(b.headline)}-${id.slice(-5)}`,
    headline: b.headline.trim(),
    dek: b.dek?.trim() ?? "",
    category,
    countryTags: b.countryTags ?? [],
    sectorTags: b.sectorTags ?? [],
    tickers: b.tickers ?? [],
    body: b.body,
    tables: [],
    takeaways: b.takeaways ?? [],
    readingMinutes: readingMinutes(b.body),
    status: "DRAFT",
    source: "EDITOR",
    author: b.author?.trim() || "a54 Editorial",
    coverImage: b.coverImage ?? null,
    audioUrl: b.audioUrl ?? null,
    videoUrl: b.videoUrl && isVideoLink(b.videoUrl) ? b.videoUrl : null,
    featured: Boolean(b.featured),
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  return NextResponse.json({ article: await saveNewArticle(article) }, { status: 201 });
}
