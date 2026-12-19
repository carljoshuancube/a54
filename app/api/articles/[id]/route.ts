import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { isVideoLink } from "@/lib/video";
import { deleteArticle, getArticle, updateArticle, type ArticlePatch } from "@/lib/repo";
import { ARTICLE_CATEGORIES, isLive, type ArticleCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const revalidateNews = (slug?: string) => {
  revalidatePath("/");
  revalidatePath("/news");
  if (slug) revalidatePath(`/news/${slug}`);
};

export async function GET(req: NextRequest, { params }: Ctx) {
  const a = await getArticle((await params).id);
  if (!a || (!isLive(a) && !(await isAdminRequest(req.headers)))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ article: a });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const b = (await req.json().catch(() => null)) as ArticlePatch | null;
  if (!b) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  if (b.status && b.status !== "DRAFT" && b.status !== "PUBLISHED") return NextResponse.json({ error: "status must be DRAFT or PUBLISHED" }, { status: 422 });
  if (b.category && !ARTICLE_CATEGORIES.includes(b.category as ArticleCategory)) return NextResponse.json({ error: "Unknown category" }, { status: 422 });
  if (b.headline !== undefined && !b.headline.trim()) return NextResponse.json({ error: "Headline cannot be empty" }, { status: 422 });
  if (b.publishedAt && Number.isNaN(Date.parse(b.publishedAt))) return NextResponse.json({ error: "publishedAt must be a date" }, { status: 422 });
  for (const k of ["coverImage", "audioUrl", "videoUrl"] as const) {
    const v = b[k];
    if (v && !/^https:\/\//.test(v)) return NextResponse.json({ error: `${k} must be an https link` }, { status: 422 });
  }
  if (b.videoUrl && !isVideoLink(b.videoUrl)) return NextResponse.json({ error: "That video link isn't supported. Use YouTube, TikTok, Vimeo, Facebook, Instagram or an uploaded video." }, { status: 422 });

  const allowed: ArticlePatch = {};
  (["headline", "dek", "body", "category", "countryTags", "sectorTags", "tickers", "takeaways", "status", "author", "coverImage", "audioUrl", "videoUrl", "featured", "publishedAt"] as const).forEach((k) => {
    if (b[k] !== undefined) (allowed as Record<string, unknown>)[k] = b[k];
  });
  const updated = await updateArticle(id, allowed);
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  revalidateNews(updated.slug);
  return NextResponse.json({ article: updated });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const ok = await deleteArticle((await params).id);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  revalidateNews();
  return NextResponse.json({ ok: true });
}
