import type { Metadata } from "next";
import Link from "next/link";
import { LiveTickerSidebar } from "@/components/LiveTickerSidebar";
import { AutoRefresh } from "@/components/markets";
import { ArticleCard, ArticleMeta } from "@/components/news";
import { PageHeader } from "@/components/ui";
import { COUNTRY_BY_SLUG } from "@/lib/data/countries";
import { getStocks } from "@/lib/market-data";
import { listArticles } from "@/lib/repo";
import { ARTICLE_CATEGORIES, SECTORS } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Newsroom" };
export const revalidate = 60;

type SP = { category?: string; country?: string; sector?: string };

function href(current: SP, patch: Partial<SP>) {
  const next = { ...current, ...patch };
  const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/news?${qs}` : "/news";
}

export default async function NewsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [articles, all, stocks] = await Promise.all([
    listArticles({ status: "PUBLISHED", category: sp.category, country: sp.country, sector: sp.sector }),
    listArticles({ status: "PUBLISHED" }),
    getStocks(),
  ]);

  const countryOptions = [...new Set(all.flatMap((a) => a.countryTags))].map((s) => COUNTRY_BY_SLUG.get(s)).filter((c): c is NonNullable<typeof c> => Boolean(c)).sort((a, b) => a.name.localeCompare(b.name));
  const mentioned = [...new Set(articles.flatMap((a) => a.tickers))];
  const sidebarStocks = mentioned.map((t) => stocks.find((s) => s.ticker === t)).filter((s): s is NonNullable<typeof s> => Boolean(s));
  const [lead, ...rest] = articles;
  const wraps = all.filter((a) => a.category === "Market Wrap").slice(0, 5);

  return (
    <>
      <AutoRefresh seconds={120} />
      <PageHeader kicker="Module B" title="The a54 Newsroom">
        Automated, data-backed market analysis across 54 African economies — reviewed by editors before publication.
      </PageHeader>

      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap gap-2">
          <Link href={href(sp, { category: undefined })} className={cn("pill", !sp.category && "pill-active")}>All</Link>
          {ARTICLE_CATEGORIES.map((c) => (
            <Link key={c} href={href(sp, { category: c })} className={cn("pill", sp.category === c && "pill-active")}>{c}</Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {SECTORS.map((s) => (
            <Link key={s} href={href(sp, { sector: sp.sector === s ? undefined : s })} className={cn("pill", sp.sector === s && "pill-active")}>{s}</Link>
          ))}
          {countryOptions.map((c) => (
            <Link key={c.slug} href={href(sp, { country: sp.country === c.slug ? undefined : c.slug })} className={cn("pill", sp.country === c.slug && "pill-active")}>{c.flag} {c.name}</Link>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div>
          {!lead ? (
            <div className="card py-16 text-center text-muted">No published stories match these filters yet.</div>
          ) : (
            <>
              <Link href={`/news/${lead.slug}`} className="card group block overflow-hidden">
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
                <ArticleMeta article={lead} />
                <h2 className="h-display mt-3 max-w-3xl text-3xl leading-tight group-hover:text-accent md:text-[40px]">{lead.headline}</h2>
                <p className="mt-3 max-w-2xl text-muted">{lead.dek}</p>
                <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
                  {lead.takeaways.slice(0, 4).map((t, i) => <li key={i} className="flex gap-2"><span className="text-accent">▸</span>{t}</li>)}
                </ul>
              </Link>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {rest.map((a) => <ArticleCard key={a.id} article={a} variant="grid" />)}
              </div>
            </>
          )}
        </div>
        <div className="space-y-5">
          <LiveTickerSidebar stocks={sidebarStocks} />
          <aside className="card">
            <p className="mb-2 font-semibold">Daily exchange wraps</p>
            <div className="-mx-2 space-y-1">
              {wraps.length ? wraps.map((a) => <ArticleCard key={a.id} article={a} />) : <p className="px-2 text-sm text-muted">No wraps yet.</p>}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
