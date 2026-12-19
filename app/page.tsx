import { ArrowRight, Calculator, Globe2 } from "lucide-react";
import Link from "next/link";
import { AfricaMap } from "@/components/AfricaMap";
import { CompositeChart, MoversBars } from "@/components/charts";
import { FxWallet } from "@/components/home";
import { AutoRefresh, CommodityBoard, ExchangeTable, TickerStrip } from "@/components/markets";
import { ArticleCard } from "@/components/news";
import { Delta, SectionHeader } from "@/components/ui";
import { fmtPrice } from "@/lib/format";
import { getCommodities, getExchanges, getFx, getMovers, getStocks } from "@/lib/market-data";
import { listArticles } from "@/lib/repo";

export const revalidate = 60;

export default async function HomePage() {
  const [exchanges, commodities, fx, movers, stocks, articles] = await Promise.all([getExchanges(), getCommodities(), getFx(), getMovers(6), getStocks(), listArticles({ status: "PUBLISHED", limit: 4 })]);

  const totalCap = exchanges.reduce((s, e) => s + e.marketCapUsdBn, 0);
  const wYtdUsd = exchanges.reduce((s, e) => s + e.ytdUsd * e.marketCapUsdBn, 0) / totalCap;
  const compositeLevel = 1000 * (1 + wYtdUsd / 100);
  const open = exchanges.filter((e) => e.status === "Open").length;
  const commodityMovers = [...commodities].sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h)).slice(0, 4);

  return (
    <>
      <AutoRefresh seconds={60} />
      <TickerStrip exchanges={exchanges} commodities={commodities} />

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr_minmax(300px,0.9fr)]">
        {/* Hero: composite */}
        <section className="card lg:col-span-2">
          <CompositeChart level={compositeLevel} ytd={wYtdUsd} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line/40 pt-3 text-sm">
            <p className="text-muted">
              Combined market cap <span className="font-semibold text-ink">${(totalCap / 1000).toFixed(2)}tn</span> · {open}/{exchanges.length} exchanges open
            </p>
            <p className="text-muted">
              YTD (USD, cap-weighted) <Delta value={wYtdUsd} />
            </p>
          </div>
        </section>

        {/* FX wallet */}
        <section className="lg:row-span-2">
          <div className="flex h-full flex-col gap-5">
            <FxWallet fx={fx} />
            <div className="card flex-1">
              <SectionHeader title="Biggest movers" action={<Link href="/markets#screener" className="text-sm text-muted hover:text-ink">View all</Link>} className="mb-2" />
              <ul className="space-y-2.5">
                {[...movers.gainers.slice(0, 3), ...movers.losers.slice(0, 2)].map((s) => (
                  <li key={`${s.exchangeCode}${s.ticker}`} className="flex items-center gap-3 rounded-2xl border border-line/40 bg-canvas/40 p-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-raised text-[10px] font-bold">{s.exchangeCode}</div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{s.name}</p>
                      <p className="text-xs text-muted">{s.ticker} · {s.currency} {fmtPrice(s.price)}</p>
                    </div>
                    <Delta value={s.change24h} className="text-sm" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Promo / quick access */}
        <section className="card-accent flex min-h-[300px] flex-col">
          <p className="text-2xl font-semibold leading-tight">
            Compare mortgages <span className="text-white/60">across</span> 4 countries
          </p>
          <p className="mt-2 max-w-xs text-sm text-white/80">Resident, diaspora or foreign — see LTV caps, duties, monthly repayments and the cheapest market to borrow in.</p>
          <div className="mt-4 flex -space-x-2">
            {["🇿🇦", "🇰🇪", "🇳🇬", "🇬🇭"].map((f) => (
              <span key={f} className="grid h-10 w-10 place-items-center rounded-full border-2 border-white/40 bg-neutral-900/60 text-lg">{f}</span>
            ))}
            <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-white/40 bg-accent text-sm font-bold">+8</span>
          </div>
          <div className="mt-auto grid gap-2 pt-6">
            <Link href="/tools/mortgage-calculator" className="btn-light w-full">
              <Calculator className="h-4 w-4" /> Open calculator
            </Link>
            <Link href="/countries" className="btn w-full border border-white/20 bg-white/10 text-white hover:bg-white/20">
              <Globe2 className="h-4 w-4" /> Country investment matrix
            </Link>
          </div>
        </section>

        {/* Movers bars */}
        <section className="card">
          <SectionHeader kicker="Today" title="Top gainers" action={<span className="pill">24h %</span>} />
          <MoversBars items={movers.gainers.map((g) => ({ label: g.ticker, value: g.change24h }))} />
        </section>
      </div>

      <section id="exchange-map" className="card mt-5 flex min-h-[calc(100svh-2rem)] scroll-mt-4 flex-col md:p-7 lg:h-[calc(100svh-2rem)]">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker mb-1">Exchange map</p>
            <h2 className="h-display text-3xl md:text-4xl">Africa&apos;s stock exchanges, live</h2>
          </div>
          <Link href="/markets" className="inline-flex items-center gap-1 text-sm text-accent">League table <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="min-h-0 flex-1">
          <AfricaMap exchanges={exchanges} stocks={stocks} />
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <section className="card">
          <SectionHeader kicker="Continental terminal" title="Exchange league table" action={<Link href="/markets" className="inline-flex items-center gap-1 text-sm text-accent">Full terminal <ArrowRight className="h-4 w-4" /></Link>} />
          <ExchangeTable exchanges={exchanges} compact />
        </section>
        <section className="card">
          <SectionHeader kicker="a54 Newsroom" title="Top stories" action={<Link href="/news" className="inline-flex items-center gap-1 text-sm text-accent">All news <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="space-y-3">
            {articles.map((a, i) => (
              <ArticleCard key={a.id} article={a} variant={i === 0 ? "lead" : "row"} />
            ))}
          </div>
        </section>
      </div>

      <section className="card mt-5">
        <SectionHeader kicker="Commodities" title="Export commodity movers" action={<Link href="/markets#commodities" className="inline-flex items-center gap-1 text-sm text-accent">Correlation board <ArrowRight className="h-4 w-4" /></Link>} />
        <CommodityBoard commodities={commodityMovers} stocks={stocks} />
      </section>
    </>
  );
}
