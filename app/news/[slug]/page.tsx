import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LiveTickerSidebar } from "@/components/LiveTickerSidebar";
import { ArticleBody, ArticleCard, ArticleMeta } from "@/components/news";
import { SaveStoryImage } from "@/components/SaveStoryImage";
import { StoryTracker } from "@/components/StoryTracker";
import { VideoEmbed } from "@/components/VideoEmbed";
import { Tag } from "@/components/ui";
import { COUNTRY_BY_SLUG } from "@/lib/data/countries";
import { getStocks } from "@/lib/market-data";
import { getArticle, listArticles } from "@/lib/repo";
import { isLive } from "@/lib/types";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a && isLive(a) ? { title: a.headline, description: a.dek, openGraph: a.coverImage ? { images: [a.coverImage] } : undefined } : { title: "Story not found" };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article || !isLive(article)) notFound();

  const [stocks, more] = await Promise.all([getStocks(), listArticles({ status: "PUBLISHED", limit: 6 })]);
  const mentioned = article.tickers.map((t) => stocks.find((s) => s.ticker === t)).filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <article className="card md:p-10">
        <StoryTracker slug={article.slug} />
        <Link href="/news" className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Newsroom</Link>
        <ArticleMeta article={article} />
        <h1 className="h-display mt-3 text-3xl leading-tight md:text-[44px]">{article.headline}</h1>
        <p className="mt-4 text-lg text-muted">{article.dek}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {article.countryTags.map((c) => {
            const k = COUNTRY_BY_SLUG.get(c);
            return k ? <Link key={c} href={`/countries/${c}`}><Tag tone="accent">{k.flag} {k.name}</Tag></Link> : null;
          })}
          {article.sectorTags.map((s) => <Tag key={s}>{s}</Tag>)}
        </div>
        <p className="mt-4 text-xs text-muted">By {article.author}</p>
        <SaveStoryImage article={{ id: article.id, slug: article.slug, headline: article.headline, dek: article.dek, coverImage: article.coverImage }} />
        {article.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.coverImage} alt="" className="mt-6 aspect-[16/9] w-full rounded-3xl object-cover" />
        )}
        {article.videoUrl && <VideoEmbed url={article.videoUrl} title={article.headline} />}
        {article.audioUrl && <audio controls preload="none" src={article.audioUrl} className="mt-5 w-full" />}
        <hr className="my-8 border-line/50" />
        <ArticleBody article={article} />
        <p className="mt-10 border-t border-line/40 pt-4 text-xs text-muted">{article.source === "EDITOR" ? "Written by a54 editors." : "Drafted with AI from market data and reviewed by a54 editors."} It is not investment advice.</p>
      </article>
      <div className="space-y-5 lg:sticky lg:top-6 lg:self-start">
        <LiveTickerSidebar stocks={mentioned} title="Mentioned in this story" />
        <aside className="card">
          <p className="mb-2 font-semibold">More from a54</p>
          <div className="-mx-2 space-y-1">
            {more.filter((m) => m.id !== article.id).slice(0, 4).map((m) => <ArticleCard key={m.id} article={m} />)}
          </div>
        </aside>
      </div>
    </div>
  );
}
