import type { Metadata } from "next";
import { AutoRefresh, CommodityBoard, ExchangeTable, StockScreener, TickerStrip } from "@/components/markets";
import { Delta, PageHeader, SectionHeader } from "@/components/ui";
import { COUNTRIES } from "@/lib/data/countries";
import { fmtNumber } from "@/lib/format";
import { getCommodities, getExchanges, getFx, getStocks } from "@/lib/market-data";

export const metadata: Metadata = { title: "Markets" };
export const revalidate = 60;

export default async function MarketsPage({ searchParams }: { searchParams: Promise<{ q?: string; exchange?: string }> }) {
  const { q = "", exchange = "" } = await searchParams;
  const [exchanges, stocks, commodities, fx] = await Promise.all([getExchanges(), getStocks(), getCommodities(), getFx()]);
  const fxRows = fx
    .filter((f) => f.code !== "USD")
    .map((f) => ({ ...f, countries: COUNTRIES.filter((c) => c.currency === f.code) }))
    .sort((a, b) => b.ytdChange - a.ytdChange);

  return (
    <>
      <AutoRefresh seconds={60} />
      <TickerStrip exchanges={exchanges} commodities={commodities} />
      <PageHeader kicker="Module A" title="Pan-African exchanges & commodity terminal">
        {exchanges.length} exchanges, {stocks.length} securities and {commodities.length} export commodities. YTD returns shown in local currency and USD. Data refreshes every minute.
      </PageHeader>

      <section className="card">
        <SectionHeader kicker="Continental overview" title="Exchange league table" />
        <ExchangeTable exchanges={exchanges} />
      </section>

      <section id="screener" className="card mt-5 scroll-mt-6">
        <SectionHeader kicker="Screener & watchlist" title="African equities" />
        <StockScreener stocks={stocks} exchanges={exchanges} fx={fx} initialQuery={q} initialExchange={exchange} />
      </section>

      <section id="commodities" className="card mt-5 scroll-mt-6">
        <SectionHeader kicker="Correlation board" title="Export commodities & linked equities" />
        <CommodityBoard commodities={commodities} stocks={stocks} />
      </section>

      <section id="fx" className="card mt-5 scroll-mt-6">
        <SectionHeader kicker="FX desk" title="African currencies vs USD" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {fxRows.map((f) => (
            <div key={f.code} className="flex items-center justify-between rounded-2xl border border-line/40 bg-canvas/40 px-4 py-3">
              <div className="min-w-0">
                <p className="font-semibold">{f.code} <span className="ml-1 text-sm">{f.countries.slice(0, 4).map((c) => c.flag).join("")}</span></p>
                <p className="truncate text-xs text-muted">{f.countries.map((c) => c.name).join(", ") || "—"}</p>
              </div>
              <div className="text-right">
                <p className="tabular-nums">{fmtNumber(f.perUsd)}</p>
                <p className="text-xs">YTD <Delta value={f.ytdChange} digits={1} icon={false} /></p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
