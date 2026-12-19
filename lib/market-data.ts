/**
 * a54 market-data service layer.
 *
 * Resolution order for every dataset:
 *   1. Live provider (Mansa API for exchanges/stocks, when MANSA_API_KEY is set)
 *   2. Built-in seed dataset with a deterministic intraday "tick" so the terminal feels live
 *
 * Order routing / sub-accounts go through the MyStocks Africa Partner API adapter
 * (sandbox simulation when MYSTOCKS_API_KEY is absent).
 */
import { unstable_cache } from "next/cache";
import { COMMODITIES } from "./data/commodities";
import { EXCHANGES } from "./data/exchanges";
import { FX_SEED } from "./data/fx";
import { POLICY_UPDATES } from "./data/policy";
import { STOCKS } from "./data/stocks";
import { toFxTable, usdReturn } from "./fx";
import type { Commodity, Exchange, ExchangeView, FxQuote, MarketSnapshot, SnapshotKind, Stock } from "./types";
import { hashString, seededRandom } from "./utils";


// ───────────────────────── intraday tick ─────────────────────────
/** Small deterministic move that changes every minute (same for every user in that minute). */
function tick(key: string, value: number, changePct: number, amplitude = 0.0015) {
  const minute = Math.floor(Date.now() / 60000);
  const r = seededRandom(hashString(`${key}:${minute}`))() - 0.5;
  const factor = 1 + r * 2 * amplitude;
  const prevClose = value / (1 + changePct / 100);
  const next = value * factor;
  return { value: next, change: ((next - prevClose) / prevClose) * 100 };
}

// ───────────────────────── exchange status ─────────────────────────
const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export function exchangeStatus(ex: Pick<Exchange, "open" | "close" | "utcOffset">, now = new Date()) {
  const local = new Date(now.getTime() + ex.utcOffset * 3600_000);
  const day = local.getUTCDay();
  const mins = local.getUTCHours() * 60 + local.getUTCMinutes();
  const localTime = `${String(local.getUTCHours()).padStart(2, "0")}:${String(local.getUTCMinutes()).padStart(2, "0")}`;
  const weekday = day >= 1 && day <= 5;
  const open = toMinutes(ex.open);
  const close = toMinutes(ex.close);
  let status: ExchangeView["status"] = "Closed";
  if (weekday && mins >= open && mins < close) status = "Open";
  else if (weekday && mins >= open - 30 && mins < open) status = "Pre-open";
  return { status, localTime };
}

// ───────────────────────── Mansa API adapter ─────────────────────────
const MANSA = {
  base: process.env.MANSA_API_BASE_URL ?? "https://www.mansaapi.com/api/v1",
  key: process.env.MANSA_API_KEY,
  paths: {
    exchanges: "/markets/exchanges",
    stocks: (code: string) => `/markets/exchanges/${encodeURIComponent(code)}/stocks?limit=500`,
    forex: "/markets/forex",
    commodities: "/markets/commodities",
  },
  /** a54 exchange code → Mansa exchange code (Mansa keys most exchanges by country). */
  codes: {
    JSE: "SOUTHAFRICA", NGX: "NIGERIA", NSE: "KENYA", GSE: "GHANA", BRVM: "IVORYCOAST", EGX: "EGYPT", CSE: "MOROCCO",
    ZSE: "ZIMBABWE", VFEX: "VFEX", BSE: "BOTSWANA", LuSE: "ZAMBIA", DSE: "TANZANIA", USE: "UGANDA", SEM: "MAURITIUS", RSE: "RWANDA",
  } as Record<string, string>,
};

/**
 * Mansa plans have small daily quotas (free: 100 requests/day), so every Mansa response is cached
 * for MANSA_REFRESH_MINUTES (default 60) across all requests, failures are never cached, and a
 * 429 pauses calls for 15 minutes. Per-exchange stock lists cost one request each and are only
 * fetched when MANSA_STOCK_LISTS=1 (use it on Starter or higher).
 */
const MANSA_REFRESH_SECONDS = Math.max(5, Number(process.env.MANSA_REFRESH_MINUTES ?? 60)) * 60;
const MANSA_STOCK_LISTS = process.env.MANSA_STOCK_LISTS === "1";
const mansaState = globalThis as unknown as { __mansaPauseUntil?: number };

const cachedMansa = unstable_cache(
  async (path: string): Promise<unknown> => {
    const res = await fetch(`${MANSA.base}${path}`, {
      headers: { "x-api-key": MANSA.key!, Authorization: `Bearer ${MANSA.key}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 429) mansaState.__mansaPauseUntil = Date.now() + 15 * 60_000;
    if (!res.ok) throw new Error(`Mansa ${res.status}`);
    const json = (await res.json()) as { data?: unknown } | unknown;
    return json && typeof json === "object" && "data" in (json as object) ? (json as { data: unknown }).data : json;
  },
  ["mansa-v1"],
  { revalidate: MANSA_REFRESH_SECONDS, tags: ["mansa"] },
);

async function mansaGet<T>(path: string): Promise<T | null> {
  if (!MANSA.key) return null;
  if ((mansaState.__mansaPauseUntil ?? 0) > Date.now()) return null;
  try {
    return ((await cachedMansa(path)) as T) ?? null;
  } catch (err) {
    console.warn(`[market-data] Mansa API ${path} failed — using seed data.`, (err as Error).message);
    return null;
  }
}

type MansaExchange = { code?: string; exchange_code?: string; index_value?: number | null; index_change_pct?: number | null; index?: { value?: number; change_percent?: number }; change_percent?: number; market_cap_usd?: number };
type MansaStock = { ticker?: string; symbol?: string; price?: number | null; last_price?: number; change_pct?: number | null; change_percent?: number; market_cap?: number; volume?: number | null };

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);

// ───────────────────────── public API ─────────────────────────
type MansaFx = { pair?: string; base?: string; quote?: string; rate?: number | null };
type MansaCommodity = { symbol?: string; name?: string; price?: number | null; unit?: string; change_pct?: number | null };

export async function getFx(): Promise<FxQuote[]> {
  const live = await mansaGet<MansaFx[]>(MANSA.paths.forex);
  if (live?.length) {
    const perUsd = new Map<string, number>();
    for (const r of live) {
      const rate = num(r.rate);
      if (!rate || rate <= 0) continue;
      if (r.base === "USD" && r.quote) perUsd.set(r.quote.toUpperCase(), rate);
      else if (r.quote === "USD" && r.base) perUsd.set(r.base.toUpperCase(), 1 / rate);
    }
    if (perUsd.size) {
      const xof = perUsd.get("XOF");
      if (xof && !perUsd.has("XAF")) perUsd.set("XAF", xof);
      const zar = perUsd.get("ZAR");
      if (zar) for (const c of ["NAD", "LSL", "SZL"]) if (!perUsd.has(c)) perUsd.set(c, zar);
      return FX_SEED.map((q) => (perUsd.has(q.code) ? { ...q, perUsd: +perUsd.get(q.code)!.toPrecision(6) } : q));
    }
  }
  return FX_SEED.map((q) => {
    if (q.code === "USD" || q.code === "ZWG" || q.ytdChange === 0) return q;
    const t = tick(`fx:${q.code}`, q.perUsd, -q.change24h, 0.0006);
    return { ...q, perUsd: +t.value.toPrecision(6), change24h: +(-t.change).toFixed(2) };
  });
}

export async function getExchanges(): Promise<ExchangeView[]> {
  const fx = toFxTable(await getFx());
  const live = await mansaGet<MansaExchange[]>(MANSA.paths.exchanges);
  const liveByCode = new Map((live ?? []).map((e) => [(e.code ?? e.exchange_code ?? "").toUpperCase(), e]));

  return EXCHANGES.map((ex) => {
    const l = liveByCode.get((MANSA.codes[ex.code] ?? ex.code).toUpperCase()) ?? liveByCode.get(ex.code.toUpperCase());
    let indexValue = ex.indexValue;
    let change24h = ex.change24h;
    if (l && num(l.index_value) !== undefined) {
      indexValue = num(l.index_value) ?? num(l.index?.value) ?? indexValue;
      change24h = num(l.index_change_pct) ?? num(l.index?.change_percent) ?? num(l.change_percent) ?? change24h;
    } else {
      const t = tick(`ex:${ex.code}`, ex.indexValue, ex.change24h, 0.001);
      indexValue = t.value;
      change24h = t.change;
    }
    const fxChange = ex.currency === "USD" ? 0 : fx[ex.currency]?.ytdChange ?? 0;
    const { status, localTime } = exchangeStatus(ex);
    return {
      ...ex,
      indexValue: +indexValue.toFixed(2),
      change24h: +change24h.toFixed(2),
      marketCapUsdBn: num(l?.market_cap_usd) ? (l!.market_cap_usd as number) / 1e9 : ex.marketCapUsdBn,
      ytdUsd: +usdReturn(ex.ytdLocal, fxChange).toFixed(2),
      status,
      localTime,
    };
  });
}

export async function getStocks(filter: { exchange?: string; sector?: string; country?: string; q?: string } = {}): Promise<Stock[]> {
  let stocks = STOCKS.map((s) => {
    const t = tick(`st:${s.ticker}`, s.price, s.change24h, 0.002);
    return { ...s, price: +t.value.toPrecision(6), change24h: +t.change.toFixed(2) };
  });

  // Overlay live quotes per exchange when Mansa is configured.
  if (MANSA.key && MANSA_STOCK_LISTS) {
    const codes = [...new Set(stocks.map((s) => s.exchangeCode))];
    const results = await Promise.all(codes.map((c) => mansaGet<MansaStock[]>(MANSA.paths.stocks(MANSA.codes[c] ?? c))));
    const live = new Map<string, MansaStock>();
    results.forEach((list) => (list ?? []).forEach((q) => live.set((q.ticker ?? q.symbol ?? "").toUpperCase(), q)));
    stocks = stocks.map((s) => {
      const q = live.get(s.ticker.toUpperCase());
      if (!q) return s;
      const price = num(q.price) ?? num(q.last_price);
      if (price === undefined || price <= 0) return s;
      return { ...s, price, change24h: num(q.change_pct) ?? num(q.change_percent) ?? s.change24h, volume: num(q.volume) ?? s.volume };
    });
  }

  const { exchange, sector, country, q } = filter;
  if (exchange) stocks = stocks.filter((s) => s.exchangeCode === exchange);
  if (sector) stocks = stocks.filter((s) => s.sector === sector);
  if (country) {
    const codes = new Set(EXCHANGES.filter((e) => e.countrySlug === country).map((e) => e.code));
    stocks = stocks.filter((s) => codes.has(s.exchangeCode));
  }
  if (q) {
    const needle = q.toLowerCase();
    stocks = stocks.filter((s) => s.ticker.toLowerCase().includes(needle) || s.name.toLowerCase().includes(needle));
  }
  return stocks;
}

const COMMODITY_MATCH: Record<string, RegExp> = { XAU: /gold/i, XPT: /platinum/i, HG: /copper/i, CC: /cocoa/i, KC: /coffee/i, BRN: /brent|crude/i, LI: /lithium/i, TEA: /\btea\b/i };

export async function getCommodities(): Promise<Commodity[]> {
  const live = await mansaGet<MansaCommodity[]>(MANSA.paths.commodities);
  if (live?.length) {
    return COMMODITIES.map((c) => {
      const m = live.find((x) => COMMODITY_MATCH[c.symbol]?.test(`${x.name ?? ""} ${x.symbol ?? ""}`));
      const price = num(m?.price);
      if (!m || !price || price <= 0) return c;
      const k = price / c.history[c.history.length - 1];
      return { ...c, price, unit: m.unit || c.unit, change24h: num(m.change_pct) ?? c.change24h, history: c.history.map((v) => +(v * k).toPrecision(6)) };
    });
  }
  return COMMODITIES.map((c) => {
    const t = tick(`cm:${c.symbol}`, c.price, c.change24h, 0.0025);
    const history = [...c.history.slice(0, -1), +t.value.toPrecision(6)];
    return { ...c, price: +t.value.toPrecision(6), change24h: +t.change.toFixed(2), history };
  });
}

export async function getMovers(n = 5) {
  const stocks = await getStocks();
  const sorted = [...stocks].sort((a, b) => b.change24h - a.change24h);
  return { gainers: sorted.slice(0, n), losers: sorted.slice(-n).reverse() };
}

export async function getSnapshot(kind: SnapshotKind, opts: { focusCountry?: string; focusCommodity?: string } = {}): Promise<MarketSnapshot> {
  const [exchanges, movers, commodities, fx] = await Promise.all([getExchanges(), getMovers(6), getCommodities(), getFx()]);
  const policy = POLICY_UPDATES.filter((p) => !opts.focusCountry || p.countrySlug === opts.focusCountry)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  return { kind, ...opts, asOf: new Date().toISOString(), exchanges, gainers: movers.gainers, losers: movers.losers, commodities, fx, policy };
}

// ───────────────────────── MyStocks Africa adapter ─────────────────────────
const MYSTOCKS = {
  base: process.env.MYSTOCKS_API_BASE_URL ?? "https://api.mystocks.africa/partners/v1",
  key: process.env.MYSTOCKS_API_KEY,
};

export interface SubAccountRequest {
  externalId: string;
  fullName: string;
  email: string;
  country: string;
}
export interface OrderRequest {
  subAccountId: string;
  exchange: string;
  ticker: string;
  side: "BUY" | "SELL";
  quantity: number;
  type: "MARKET" | "LIMIT";
  limitPrice?: number;
}

async function mystocksPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${MYSTOCKS.base}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${MYSTOCKS.key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`MyStocks ${path} → ${res.status}: ${await res.text()}`);
  return (await res.json()) as T;
}

export async function createSubAccount(req: SubAccountRequest) {
  if (!MYSTOCKS.key) {
    return { mode: "sandbox" as const, id: `sim_sa_${hashString(req.externalId).toString(36)}`, status: "PENDING_KYC", ...req };
  }
  return { mode: "live" as const, ...(await mystocksPost<Record<string, unknown>>("/sub-accounts", req)) };
}

export async function placeOrder(req: OrderRequest) {
  if (!Number.isFinite(req.quantity) || req.quantity <= 0) throw new Error("Quantity must be positive");
  if (req.type === "LIMIT" && !(req.limitPrice && req.limitPrice > 0)) throw new Error("Limit orders need a positive limitPrice");
  if (!MYSTOCKS.key) {
    const quote = (await getStocks()).find((s) => s.ticker === req.ticker && s.exchangeCode === req.exchange);
    if (!quote) throw new Error(`Unknown instrument ${req.exchange}:${req.ticker}`);
    const px = req.type === "LIMIT" ? req.limitPrice! : quote.price;
    return { mode: "sandbox" as const, orderId: `sim_ord_${Date.now().toString(36)}`, status: "ACCEPTED", estimatedValue: +(px * req.quantity).toFixed(2), currency: quote.currency, ...req };
  }
  return { mode: "live" as const, ...(await mystocksPost<Record<string, unknown>>("/orders", req)) };
}
