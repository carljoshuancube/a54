"use client";

import { ArrowUpRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { COUNTRY_BY_SLUG } from "@/lib/data/countries";
import { fmtNumber, fmtPrice } from "@/lib/format";
import type { ExchangeView, Stock } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Delta, StatusBadge } from "./ui";

// ── Equirectangular projection: lon −20…60, lat 38…−37 → 800 × 750 viewBox ──
const K = 10;
const px = (lon: number) => (lon + 20) * K;
const py = (lat: number) => (38 - lat) * K;
const path = (pts: [number, number][]) => "M" + pts.map(([lo, la]) => `${px(lo).toFixed(1)},${py(la).toFixed(1)}`).join("L") + "Z";

// Simplified continental coastline (lon, lat), clockwise from Tangier.
const MAINLAND: [number, number][] = [
  [-5.9, 35.8], [-2, 35.1], [1, 36.5], [3, 36.8], [8.6, 36.9], [10.3, 37.3], [11.1, 36.8], [10.6, 35.8], [10.1, 33.9], [11.5, 33.1], [13.2, 32.9],
  [15.3, 32.3], [18, 30.8], [19.6, 30.5], [20.1, 32.1], [21.7, 32.9], [23.1, 32.6], [25.1, 31.6], [29.9, 31.2], [32.3, 31.3], [34.2, 31.3],
  [34.9, 29.5], [34.3, 27.9], [32.6, 29.9], [33.6, 27.2], [35.5, 24], [37.2, 21], [37.4, 18.9], [38.5, 18], [39.7, 15.6], [41.7, 13.4],
  [43.3, 12.5], [43.2, 11.6], [44.5, 10.4], [47, 11.1], [49, 11.3], [51.2, 11.8], [51.1, 10.4], [50.8, 8.5], [49.8, 6.5], [47.9, 4.5],
  [46, 2.2], [43.5, 0], [41.6, -1.7], [40.1, -3.3], [39.7, -4.1], [39.2, -6.8], [39.6, -10], [40.5, -11], [40.6, -14.5], [39.1, -17],
  [36.2, -18.8], [34.8, -19.8], [35.5, -22.1], [35.5, -24], [32.6, -25.9], [32.9, -26.8], [32.4, -28.7], [31, -29.9], [28, -32.9],
  [25.6, -34], [22.1, -34.1], [20, -34.8], [18.4, -34.3], [18.1, -32.9], [16.5, -28.6], [15.2, -27], [14.5, -22.9], [13.2, -20],
  [11.8, -17.3], [12.2, -14], [13.5, -11], [13.2, -8.8], [12.3, -6.1], [11.8, -4.8], [9.6, -2.3], [9.3, 0.4], [9.7, 4], [8.5, 4.5],
  [6.1, 4.3], [4.3, 6.4], [1.2, 6.1], [-1, 5.1], [-2.2, 4.8], [-4, 5.2], [-7.5, 4.4], [-9.3, 5.4], [-11.4, 6.9], [-13.2, 8.4],
  [-14.7, 10.6], [-16.7, 12.3], [-17.5, 14.7], [-16.5, 16.2], [-16, 18.5], [-17.1, 21], [-15.9, 23.7], [-14.5, 26], [-13.2, 27.7],
  [-11.5, 28.3], [-9.8, 30.4], [-9.6, 32.5], [-7.6, 33.6], [-6.8, 34], [-5.9, 35.8],
];
const MADAGASCAR: [number, number][] = [[49.3, -12], [50.4, -15.5], [49.6, -17.5], [47.5, -24.9], [45.2, -25.5], [43.7, -23.5], [44.4, -20], [44.2, -16.5], [46.4, -15.8], [48.3, -13.6]];

// Exchange locations and label placement (dx, dy in viewBox units).
const SITES: Record<string, { lon: number; lat: number; dx: number; dy: number; anchor?: "start" | "end" | "middle" }> = {
  JSE: { lon: 28.05, lat: -26.2, dx: 14, dy: 4 },
  NGX: { lon: 3.4, lat: 6.45, dx: 0, dy: -16, anchor: "middle" },
  NSE: { lon: 36.8, lat: -1.29, dx: 14, dy: 4 },
  GSE: { lon: -0.2, lat: 5.6, dx: 0, dy: 26, anchor: "middle" },
  BRVM: { lon: -4.0, lat: 5.35, dx: -14, dy: 4, anchor: "end" },
  EGX: { lon: 31.24, lat: 30.04, dx: 14, dy: 4 },
  CSE: { lon: -7.6, lat: 33.57, dx: 14, dy: 4 },
  ZSE: { lon: 31.05, lat: -17.83, dx: 14, dy: 4 },
  VFEX: { lon: 25.84, lat: -17.93, dx: -14, dy: 4, anchor: "end" },
  BSE: { lon: 25.9, lat: -24.65, dx: -14, dy: 4, anchor: "end" },
  LuSE: { lon: 28.3, lat: -15.4, dx: -14, dy: -4, anchor: "end" },
  DSE: { lon: 39.28, lat: -6.8, dx: 14, dy: 4 },
  USE: { lon: 32.58, lat: 0.35, dx: 0, dy: -16, anchor: "middle" },
  SEM: { lon: 57.5, lat: -20.16, dx: 0, dy: -16, anchor: "middle" },
  RSE: { lon: 30.06, lat: -1.95, dx: -14, dy: 6, anchor: "end" },
};

function StockRow({ s }: { s: Stock }) {
  return (
    <li className="flex items-center justify-between gap-3 py-1.5">
      <div className="min-w-0">
        <p className="text-sm font-semibold">{s.ticker}</p>
        <p className="truncate text-[11px] text-muted">{s.name}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-xs tabular-nums">{s.currency} {fmtPrice(s.price)}</p>
        <Delta value={s.change24h} className="text-xs" />
      </div>
    </li>
  );
}

function ExchangePopup({ ex, stocks, onClose }: { ex: ExchangeView; stocks: Stock[]; onClose: () => void }) {
  const country = COUNTRY_BY_SLUG.get(ex.countrySlug);
  const sorted = [...stocks].sort((a, b) => b.change24h - a.change24h);
  const nTop = Math.min(5, Math.ceil(sorted.length / 2));
  const top = sorted.slice(0, nTop);
  const bottom = sorted.slice(nTop).reverse().slice(0, 5);
  return (
    <div role="dialog" aria-label={`${ex.code} top and bottom stocks`} className="w-full rounded-3xl border border-line/70 bg-surface/95 p-4 shadow-2xl backdrop-blur-xl">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs text-muted">{country?.flag} {country?.name} · {ex.city}</p>
          <p className="text-lg font-semibold">{ex.code} <span className="text-sm font-normal text-muted">{ex.indexName}</span></p>
        </div>
        <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-ink/10 hover:text-ink">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="tabular-nums">{fmtNumber(ex.indexValue)}</span>
        <Delta value={ex.change24h} />
        <StatusBadge status={ex.status} />
      </div>

      {sorted.length === 0 ? (
        <p className="mt-4 text-sm text-muted">No tracked securities on this exchange yet.</p>
      ) : (
        <div className="mt-3 grid gap-3">
          <div>
            <p className="label mb-0 text-up">Top {top.length} today</p>
            <ul className="divide-y divide-line/40">{top.map((s) => <StockRow key={s.ticker} s={s} />)}</ul>
          </div>
          {bottom.length > 0 && (
            <div>
              <p className="label mb-0 text-down">Bottom {bottom.length} today</p>
              <ul className="divide-y divide-line/40">{bottom.map((s) => <StockRow key={s.ticker} s={s} />)}</ul>
            </div>
          )}
        </div>
      )}
      <p className="mt-2 text-[11px] text-muted">Ranked by 24h change across {sorted.length} tracked securities.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link href={`/markets?exchange=${ex.code}#screener`} className="btn-ghost py-2 text-xs">Screener</Link>
        <Link href={`/countries/${ex.countrySlug}`} className="btn-accent py-2 text-xs">Country <ArrowUpRight className="h-3.5 w-3.5" /></Link>
      </div>
    </div>
  );
}

export function AfricaMap({ exchanges, stocks }: { exchanges: ExchangeView[]; stocks: Stock[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const byExchange = useMemo(() => {
    const m = new Map<string, Stock[]>();
    stocks.forEach((s) => m.set(s.exchangeCode, [...(m.get(s.exchangeCode) ?? []), s]));
    return m;
  }, [stocks]);
  const maxCap = Math.max(...exchanges.map((e) => e.marketCapUsdBn));
  const ex = exchanges.find((e) => e.code === selected) ?? null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const up = exchanges.filter((e) => e.change24h > 0).length;

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-up" /> Up today</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-down" /> Down today</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full ring-2 ring-accent ring-offset-2 ring-offset-surface" /> Open now</span>
        <span>Dot size = market cap</span>
        <span className="ml-auto">{up}/{exchanges.length} exchanges higher · tap a dot</span>
      </div>

      <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="relative min-h-[60svh] lg:min-h-0">
        <svg viewBox="-20 -6 860 760" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" role="img" aria-label="Map of Africa showing stock exchanges">
          <defs>
            <linearGradient id="landGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(var(--raised))" />
              <stop offset="100%" stopColor="rgb(var(--surface))" />
            </linearGradient>
            <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="rgb(var(--muted))" opacity="0.25" />
            </pattern>
          </defs>
          <g>
            <path d={path(MAINLAND)} fill="url(#landGrad)" stroke="rgb(var(--line))" strokeWidth="2" strokeLinejoin="round" />
            <path d={path(MAINLAND)} fill="url(#dots)" />
            <path d={path(MADAGASCAR)} fill="url(#landGrad)" stroke="rgb(var(--line))" strokeWidth="2" strokeLinejoin="round" />
            <circle cx={px(57.55)} cy={py(-20.25)} r="4" fill="rgb(var(--raised))" stroke="rgb(var(--line))" strokeWidth="1.5" />
          </g>

          {[...exchanges]
            .sort((a, b) => b.marketCapUsdBn - a.marketCapUsdBn)
            .map((e) => {
              const s = SITES[e.code];
              if (!s) return null;
              const x = px(s.lon);
              const y = py(s.lat);
              const r = 6 + Math.sqrt(e.marketCapUsdBn / maxCap) * 16;
              const color = e.change24h > 0 ? "rgb(var(--up))" : e.change24h < 0 ? "rgb(var(--down))" : "rgb(var(--muted))";
              const active = selected === e.code || hover === e.code;
              const mid = (s.anchor ?? "start") === "middle";
              const lx = mid ? x : x + Math.sign(s.dx) * (r + 6);
              const ly = mid ? (s.dy < 0 ? y - r - 7 : y + r + 15) : y + s.dy;
              return (
                <g
                  key={e.code}
                  role="button"
                  tabIndex={0}
                  aria-label={`${e.name}, ${e.change24h >= 0 ? "up" : "down"} ${Math.abs(e.change24h).toFixed(2)} percent`}
                  className="cursor-pointer outline-none focus-visible:[&>circle:nth-child(2)]:stroke-ink"
                  onClick={() => setSelected(selected === e.code ? null : e.code)}
                  onKeyDown={(ev) => (ev.key === "Enter" || ev.key === " ") && (ev.preventDefault(), setSelected(e.code))}
                  onMouseEnter={() => setHover(e.code)}
                  onMouseLeave={() => setHover(null)}
                >
                  {e.change24h > 0 ? (
                    // rising exchange: radiating green beacon
                    <>
                      <circle cx={x} cy={y} r={r * 1.25} fill="rgb(var(--up))" opacity="0.18">
                        <animate attributeName="opacity" values="0.1;0.3;0.1" dur="1.9s" repeatCount="indefinite" />
                      </circle>
                      {[0, 0.63, 1.26].map((delay) => (
                        <circle key={delay} cx={x} cy={y} r={r} fill="none" stroke="rgb(var(--up))" strokeWidth="2.5" opacity="0">
                          <animate attributeName="r" from={r} to={r + 26} dur="1.9s" begin={`${delay}s`} repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.9;0" dur="1.9s" begin={`${delay}s`} repeatCount="indefinite" />
                          <animate attributeName="stroke-width" values="3;0.5" dur="1.9s" begin={`${delay}s`} repeatCount="indefinite" />
                        </circle>
                      ))}
                    </>
                  ) : (
                    e.status === "Open" && (
                      <circle cx={x} cy={y} r={r} fill="none" stroke="rgb(var(--accent))" strokeWidth="2" opacity="0.8">
                        <animate attributeName="r" from={r} to={r + 14} dur="2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="0.8" to="0" dur="2s" repeatCount="indefinite" />
                      </circle>
                    )
                  )}
                  <circle cx={x} cy={y} r={r} fill={color} fillOpacity={active ? 0.95 : 0.75} stroke={active ? "rgb(var(--ink))" : "rgb(var(--canvas))"} strokeWidth={active ? 3 : 2} />
                  <circle cx={x} cy={y} r={Math.max(2.5, r * 0.22)} fill="rgb(var(--canvas))" opacity="0.7" />
                  <text x={lx} y={ly} textAnchor={s.anchor ?? "start"} fontSize="15" fontWeight={700} fill="rgb(var(--ink))" stroke="rgb(var(--canvas))" strokeWidth="4" paintOrder="stroke">
                    {e.code}
                  </text>
                  {active && (
                    <text x={lx} y={ly + 16} textAnchor={s.anchor ?? "start"} fontSize="12" fontWeight={600} fill={color} stroke="rgb(var(--canvas))" strokeWidth="4" paintOrder="stroke">
                      {e.change24h >= 0 ? "+" : "−"}{Math.abs(e.change24h).toFixed(2)}%
                    </text>
                  )}
                </g>
              );
            })}
        </svg>
        </div>

        <aside className="min-h-0 lg:overflow-y-auto">
          {ex ? (
            <ExchangePopup ex={ex} stocks={byExchange.get(ex.code) ?? []} onClose={() => setSelected(null)} />
          ) : (
            <div className="rounded-3xl border border-line/60 bg-canvas/40 p-4">
              <p className="font-semibold">All exchanges today</p>
              <p className="mb-2 text-xs text-muted">Pick one here or tap a dot on the map.</p>
              <ul className="divide-y divide-line/40">
                {[...exchanges].sort((a, b) => b.change24h - a.change24h).map((e) => (
                  <li key={e.code}>
                    <button
                      onClick={() => setSelected(e.code)}
                      onMouseEnter={() => setHover(e.code)}
                      onMouseLeave={() => setHover(null)}
                      className={cn("flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-ink/[0.04]", hover === e.code && "bg-ink/[0.04]")}
                    >
                      <span className="text-lg leading-none">{COUNTRY_BY_SLUG.get(e.countrySlug)?.flag}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{e.code}</span>
                        <span className="block truncate text-[11px] text-muted">{e.name}</span>
                      </span>
                      <span className={cn("h-1.5 w-1.5 rounded-full", e.status === "Open" ? "bg-up" : "bg-muted/50")} title={e.status} />
                      <Delta value={e.change24h} className="w-16 justify-end text-xs" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
