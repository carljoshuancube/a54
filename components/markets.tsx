"use client";

import { ArrowDownUp, Search, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { COUNTRY_BY_SLUG } from "@/lib/data/countries";
import { fmtCompact, fmtNumber, fmtPct, fmtPrice } from "@/lib/format";
import { toFxTable } from "@/lib/fx";
import { SECTORS, type Commodity, type ExchangeView, type FxQuote, type Stock } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Sparkline } from "./charts";
import { Delta, StatusBadge } from "./ui";

/** Re-fetches server data on an interval so tickers stay fresh. */
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds]);
  return null;
}

export function TickerStrip({ exchanges, commodities }: { exchanges: ExchangeView[]; commodities: Commodity[] }) {
  const items = [
    ...exchanges.map((e) => ({ k: e.code, label: e.indexName, v: fmtNumber(e.indexValue), c: e.change24h })),
    ...commodities.map((c) => ({ k: c.symbol, label: c.name, v: fmtPrice(c.price), c: c.change24h })),
  ];
  return (
    <div className="relative mb-5 overflow-hidden rounded-2xl border border-line/50 bg-surface/70 py-2.5 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
      <div className="flex w-max animate-marquee gap-8 whitespace-nowrap px-4 text-sm hover:[animation-play-state:paused]">
        {[...items, ...items].map((it, i) => (
          <span key={i} className="flex items-center gap-2">
            <span className="font-semibold">{it.k}</span>
            <span className="tabular-nums text-muted">{it.v}</span>
            <Delta value={it.c} className="text-xs" />
          </span>
        ))}
      </div>
    </div>
  );
}

type SortDir = "asc" | "desc";
function useSort<T>(rows: T[], initial: keyof T, dir: SortDir = "desc") {
  const [key, setKey] = useState<keyof T>(initial);
  const [d, setD] = useState<SortDir>(dir);
  const sorted = useMemo(() => {
    const s = [...rows].sort((a, b) => {
      const x = a[key];
      const y = b[key];
      if (x == null || y == null) return x == null ? (y == null ? 0 : -1) : 1;
      if (typeof x === "number" && typeof y === "number") return x - y;
      return String(x).localeCompare(String(y));
    });
    return d === "asc" ? s : s.reverse();
  }, [rows, key, d]);
  const toggle = (k: keyof T) => {
    if (k === key) setD(d === "asc" ? "desc" : "asc");
    else {
      setKey(k);
      setD("desc");
    }
  };
  return { sorted, key, d, toggle };
}

function Th<T>({ k, label, s, right }: { k: keyof T; label: string; s: { key: keyof T; d: SortDir; toggle: (k: keyof T) => void }; right?: boolean }) {
  return (
    <th className={cn(right && "text-right")}>
      <button onClick={() => s.toggle(k)} className={cn("inline-flex items-center gap-1 hover:text-ink", s.key === k && "text-ink")}>
        {label}
        <ArrowDownUp className={cn("h-3 w-3", s.key === k ? "opacity-100" : "opacity-30")} />
      </button>
    </th>
  );
}

export function ExchangeTable({ exchanges, compact = false }: { exchanges: ExchangeView[]; compact?: boolean }) {
  const s = useSort(exchanges, "marketCapUsdBn");
  return (
    <div className="-mx-2 overflow-x-auto">
      <table className="table-a54">
        <thead>
          <tr>
            <Th k="code" label="Exchange" s={s} />
            {!compact && <th>Benchmark</th>}
            <Th k="indexValue" label="Level" s={s} right />
            <Th k="change24h" label="24h" s={s} right />
            <Th k="ytdLocal" label="YTD local" s={s} right />
            <Th k="ytdUsd" label="YTD USD" s={s} right />
            {!compact && <Th k="marketCapUsdBn" label="Mkt cap" s={s} right />}
            {!compact && <th>Hours (local)</th>}
            <Th k="status" label="Status" s={s} />
          </tr>
        </thead>
        <tbody>
          {s.sorted.map((e) => {
            const c = COUNTRY_BY_SLUG.get(e.countrySlug);
            return (
              <tr key={e.code}>
                <td>
                  <Link href={`/countries/${e.countrySlug}`} className="flex items-center gap-2.5">
                    <span className="text-lg leading-none">{c?.flag}</span>
                    <span>
                      <span className="block font-semibold">{e.code}</span>
                      {!compact && <span className="block text-xs text-muted">{e.city}</span>}
                    </span>
                  </Link>
                </td>
                {!compact && <td className="text-muted">{e.indexName}</td>}
                <td className="text-right">{fmtNumber(e.indexValue)}</td>
                <td className="text-right"><Delta value={e.change24h} /></td>
                <td className="text-right"><Delta value={e.ytdLocal} digits={1} icon={false} /></td>
                <td className="text-right"><Delta value={e.ytdUsd} digits={1} icon={false} /></td>
                {!compact && <td className="text-right">${fmtNumber(e.marketCapUsdBn, 1)}bn</td>}
                {!compact && <td className="text-muted">{e.open}–{e.close} <span className="text-xs">({e.localTime})</span></td>}
                <td><StatusBadge status={e.status} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const WATCH_KEY = "a54-watchlist";

export function StockScreener({ stocks, exchanges, fx, initialQuery = "", initialExchange = "" }: { stocks: Stock[]; exchanges: ExchangeView[]; fx: FxQuote[]; initialQuery?: string; initialExchange?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [country, setCountry] = useState("");
  const [exchange, setExchange] = useState(initialExchange);
  const [sector, setSector] = useState("");
  const [ccy, setCcy] = useState<"LOCAL" | "USD">("LOCAL");
  const [watch, setWatch] = useState<string[]>([]);
  const [onlyWatch, setOnlyWatch] = useState(false);
  const table = useMemo(() => toFxTable(fx), [fx]);

  useEffect(() => setQ(initialQuery), [initialQuery]);
  useEffect(() => setExchange(initialExchange), [initialExchange]);
  useEffect(() => {
    try {
      setWatch(JSON.parse(localStorage.getItem(WATCH_KEY) ?? "[]"));
    } catch {
      /* ignore */
    }
  }, []);
  const toggleWatch = (t: string) => {
    const next = watch.includes(t) ? watch.filter((x) => x !== t) : [...watch, t];
    setWatch(next);
    try {
      localStorage.setItem(WATCH_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const exByCode = useMemo(() => new Map(exchanges.map((e) => [e.code, e])), [exchanges]);
  const countries = useMemo(() => [...new Set(exchanges.map((e) => e.countrySlug))].map((s) => COUNTRY_BY_SLUG.get(s)!).sort((a, b) => a.name.localeCompare(b.name)), [exchanges]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return stocks
      .filter((s) => !needle || s.ticker.toLowerCase().includes(needle) || s.name.toLowerCase().includes(needle))
      .filter((s) => !exchange || s.exchangeCode === exchange)
      .filter((s) => !country || exByCode.get(s.exchangeCode)?.countrySlug === country)
      .filter((s) => !sector || s.sector === sector)
      .filter((s) => !onlyWatch || watch.includes(s.ticker))
      .map((s) => {
        const rate = table[s.currency]?.perUsd ?? 1;
        return { ...s, priceUsd: s.price / rate, key: `${s.exchangeCode}:${s.ticker}` };
      });
  }, [stocks, q, exchange, country, sector, onlyWatch, watch, table, exByCode]);

  const s = useSort(rows, "marketCapUsdM");

  return (
    <div>
      <div className="mb-4 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
          <input className="input pl-10" placeholder="Ticker or company" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input" value={country} onChange={(e) => { setCountry(e.target.value); setExchange(""); }}>
          <option value="">All countries</option>
          {countries.map((c) => <option key={c.slug} value={c.slug}>{c.flag} {c.name}</option>)}
        </select>
        <select className="input" value={exchange} onChange={(e) => setExchange(e.target.value)}>
          <option value="">All exchanges</option>
          {exchanges.filter((e) => !country || e.countrySlug === country).map((e) => <option key={e.code} value={e.code}>{e.code} — {e.name}</option>)}
        </select>
        <select className="input" value={sector} onChange={(e) => setSector(e.target.value)}>
          <option value="">All sectors</option>
          {SECTORS.map((x) => <option key={x}>{x}</option>)}
        </select>
        <div className="flex gap-2">
          <div className="flex rounded-2xl border border-line/60 bg-canvas/50 p-1">
            {(["LOCAL", "USD"] as const).map((c) => (
              <button key={c} onClick={() => setCcy(c)} className={cn("rounded-xl px-3 text-xs font-semibold", ccy === c ? "bg-accent text-accent-ink" : "text-muted")}>{c === "LOCAL" ? "Local" : "USD"}</button>
            ))}
          </div>
          <button onClick={() => setOnlyWatch((w) => !w)} className={cn("grid w-11 place-items-center rounded-2xl border", onlyWatch ? "border-accent bg-accent/15 text-accent" : "border-line/60 text-muted")} title="Watchlist only" aria-label="Watchlist only">
            <Star className={cn("h-4 w-4", onlyWatch && "fill-current")} />
          </button>
        </div>
      </div>
      <p className="mb-2 text-xs text-muted">{rows.length} securities · {watch.length} on watchlist</p>
      <div className="-mx-2 max-h-[620px] overflow-auto">
        <table className="table-a54">
          <thead className="sticky top-0 z-10 bg-surface">
            <tr>
              <th />
              <Th k="ticker" label="Ticker" s={s} />
              <Th k="exchangeCode" label="Exch." s={s} />
              <Th k="sector" label="Sector" s={s} />
              <Th k={ccy === "USD" ? "priceUsd" : "price"} label={ccy === "USD" ? "Price (USD)" : "Price"} s={s} right />
              <Th k="change24h" label="24h" s={s} right />
              <Th k="ytd" label="YTD" s={s} right />
              <Th k="marketCapUsdM" label="Mkt cap" s={s} right />
              <Th k="dividendYield" label="Yield" s={s} right />
              <Th k="peRatio" label="P/E" s={s} right />
            </tr>
          </thead>
          <tbody>
            {s.sorted.map((r) => (
              <tr key={r.key}>
                <td className="w-8">
                  <button aria-label={`Watch ${r.ticker}`} onClick={() => toggleWatch(r.ticker)} className={cn("text-muted hover:text-accent", watch.includes(r.ticker) && "text-accent")}>
                    <Star className={cn("h-4 w-4", watch.includes(r.ticker) && "fill-current")} />
                  </button>
                </td>
                <td>
                  <span className="block font-semibold">{r.ticker}</span>
                  <span className="block max-w-[220px] truncate text-xs text-muted">{r.name}</span>
                </td>
                <td className="text-muted">{r.exchangeCode}</td>
                <td className="text-muted">{r.sector}</td>
                <td className="text-right">{ccy === "USD" ? `$${fmtPrice(r.priceUsd)}` : `${r.currency} ${fmtPrice(r.price)}`}</td>
                <td className="text-right"><Delta value={r.change24h} /></td>
                <td className="text-right"><Delta value={r.ytd} digits={1} icon={false} /></td>
                <td className="text-right">${fmtCompact(r.marketCapUsdM * 1e6)}</td>
                <td className="text-right">{fmtNumber(r.dividendYield, 1)}%</td>
                <td className="text-right">{r.peRatio === null ? "—" : fmtNumber(r.peRatio, 1)}</td>
              </tr>
            ))}
            {!s.sorted.length && (
              <tr><td colSpan={10} className="py-10 text-center text-muted">No securities match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CommodityBoard({ commodities, stocks, compact = false }: { commodities: Commodity[]; stocks: Stock[]; compact?: boolean }) {
  const byTicker = useMemo(() => new Map(stocks.map((s) => [s.ticker, s])), [stocks]);
  return (
    <div className={cn("grid gap-4", compact ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-4")}>
      {commodities.map((c) => (
        <div key={c.symbol} className="rounded-2xl border border-line/50 bg-canvas/40 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">{c.name}</p>
              <p className="text-xs text-muted">{c.unit}</p>
            </div>
            <Delta value={c.change24h} className="text-xs" />
          </div>
          <p className="mt-2 text-2xl font-light tabular-nums">{fmtPrice(c.price)}</p>
          <p className="text-xs text-muted">30d <span className={c.change30d >= 0 ? "text-up" : "text-down"}>{fmtPct(c.change30d, 1)}</span></p>
          <div className="-mx-1 mt-2"><Sparkline data={c.history} positive={c.change30d >= 0} height={44} /></div>
          {!compact && (
            <>
              <p className="label mt-3">Linked equities</p>
              <div className="flex flex-wrap gap-1.5">
                {c.linkedTickers.map((t) => {
                  const st = byTicker.get(t);
                  return (
                    <span key={t} className="inline-flex items-center gap-1 rounded-full bg-ink/[0.06] px-2 py-0.5 text-[11px]">
                      <span className="font-semibold">{t}</span>
                      {st && <span className={st.change24h >= 0 ? "text-up" : "text-down"}>{fmtPct(st.change24h, 1)}</span>}
                    </span>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">{c.note}</p>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
