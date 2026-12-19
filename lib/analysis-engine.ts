/**
 * a54 automated editorial engine.
 *
 * buildArticle()   — deterministic, data-backed article writer (always available).
 * generateAnalysis() — asks Claude to write the narrative when ANTHROPIC_API_KEY is set,
 *                      keeping the engine's data tables, tags and tickers as ground truth;
 *                      falls back to buildArticle() on any failure.
 */
import { BROKERS } from "./data/brokers";
import { COUNTRY_BY_SLUG } from "./data/countries";
import { EXCHANGE_BY_CODE } from "./data/exchanges";
import { rulesFor } from "./data/investment-rules";
import { fmtNumber, fmtPct, fmtPrice } from "./format";
import type { Article, ArticleCategory, ArticleTable, MarketSnapshot, SnapshotKind } from "./types";
import { hashString, readingMinutes, slugify } from "./utils";

const CATEGORY: Record<SnapshotKind, ArticleCategory> = {
  MARKET_WRAP: "Market Wrap",
  COMMODITY: "Commodities",
  FX: "Policy & Macro",
  POLICY: "Policy & Macro",
  CROSS_BORDER: "Cross-Border Guide",
};

interface Draft {
  headline: string;
  dek: string;
  body: string;
  tables: ArticleTable[];
  takeaways: string[];
  countryTags: string[];
  sectorTags: string[];
  tickers: string[];
}

const countryName = (slug: string) => COUNTRY_BY_SLUG.get(slug)?.name ?? slug;
const exCountry = (code: string) => countryName(EXCHANGE_BY_CODE.get(code)?.countrySlug ?? "");
const absPct = (n: number) => `${fmtNumber(Math.abs(n))}%`;
const verb = (n: number, up = "rose", down = "fell", flat = "was flat") => (n > 0.05 ? up : n < -0.05 ? down : flat);
const pick = <T,>(arr: T[], seed: string) => arr[hashString(seed) % arr.length];

// ───────────────────────── writers ─────────────────────────
function marketWrap(s: MarketSnapshot): Draft {
  const exs = s.focusCountry ? s.exchanges.filter((e) => e.countrySlug === s.focusCountry) : s.exchanges;
  const pool = exs.length ? exs : s.exchanges;
  const sorted = [...pool].sort((a, b) => b.change24h - a.change24h);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];
  const up = s.exchanges.filter((e) => e.change24h > 0).length;
  const down = s.exchanges.filter((e) => e.change24h < 0).length;
  const g = s.gainers[0];
  const l = s.losers[0];
  const usdLeader = [...s.exchanges].sort((a, b) => b.ytdUsd - a.ytdUsd)[0];
  const mood = up > down ? pick(["risk appetite returned", "buyers held the upper hand", "bulls stayed in control"], s.asOf.slice(0, 10)) : pick(["sellers pressed", "profit-taking dominated", "caution set the tone"], s.asOf.slice(0, 10));

  const headline = s.focusCountry && pool.length
    ? `${best.code} ${verb(best.change24h, "gains", "slips", "steadies")} ${absPct(best.change24h)} as ${g.name} leads continental movers`
    : `${up} of ${s.exchanges.length} African bourses close higher; ${best.code} leads, ${g.ticker} jumps ${absPct(g.change24h)}`;

  const body = [
    `African equities had a mixed-to-${up > down ? "positive" : "soft"} session as ${mood}. Across the ${s.exchanges.length} exchanges tracked by a54, **${up} advanced** and **${down} declined**.`,
    `## Leaders and laggards`,
    `The **${best.indexName}** on the ${best.name} (${exCountry(best.code)}) ${verb(best.change24h)} ${absPct(best.change24h)} to ${fmtNumber(best.indexValue)}, the best showing on the continent. At the other end, the **${worst.indexName}** ${verb(worst.change24h)} ${absPct(worst.change24h)}.`,
    `Among individual names, **${g.name} (${g.exchangeCode}: ${g.ticker})** was the top gainer, up ${absPct(g.change24h)} to ${g.currency} ${fmtPrice(g.price)}, while **${l.name} (${l.exchangeCode}: ${l.ticker})** led decliners at ${fmtPct(l.change24h)}.`,
    `## The dollar view`,
    `For offshore investors, currency remains half the story. The **${usdLeader.code}** is the year's best performer in USD terms at ${fmtPct(usdLeader.ytdUsd)}, versus ${fmtPct(usdLeader.ytdLocal)} in ${usdLeader.currency}. Markets whose currencies weakened this year show a wide gap between local and USD returns — check both columns before comparing.`,
  ].join("\n\n");

  return {
    headline,
    dek: `${best.code} leads, ${worst.code} lags; ${g.ticker} tops pan-African gainers as breadth ${up >= down ? "favours bulls" : "tilts negative"}.`,
    body,
    tables: [
      {
        caption: "Exchange scoreboard",
        columns: ["Exchange", "Index", "Level", "24h", "YTD (local)", "YTD (USD)"],
        rows: [...s.exchanges].sort((a, b) => b.change24h - a.change24h).map((e) => [e.code, e.indexName, fmtNumber(e.indexValue), fmtPct(e.change24h), fmtPct(e.ytdLocal, 1), fmtPct(e.ytdUsd, 1)]),
      },
      {
        caption: "Top movers",
        columns: ["Ticker", "Company", "Exchange", "Price", "24h"],
        rows: [...s.gainers.slice(0, 4), ...s.losers.slice(0, 4)].map((x) => [x.ticker, x.name, x.exchangeCode, `${x.currency} ${fmtPrice(x.price)}`, fmtPct(x.change24h)]),
      },
    ],
    takeaways: [
      `Breadth: ${up} up / ${down} down across ${s.exchanges.length} exchanges.`,
      `${best.code} was the strongest index today (${fmtPct(best.change24h)}).`,
      `${usdLeader.code} leads year-to-date in USD terms (${fmtPct(usdLeader.ytdUsd, 1)}).`,
      `Watch ${g.ticker} and ${l.ticker} for follow-through next session.`,
    ],
    countryTags: [...new Set([best.countrySlug, worst.countrySlug, EXCHANGE_BY_CODE.get(g.exchangeCode)?.countrySlug ?? ""].filter(Boolean))],
    sectorTags: [...new Set([g.sector, l.sector])],
    tickers: [g.ticker, l.ticker, ...s.gainers.slice(1, 3).map((x) => x.ticker)],
  };
}

function commodity(s: MarketSnapshot): Draft {
  const c = s.focusCommodity ? s.commodities.find((x) => x.symbol === s.focusCommodity || x.name === s.focusCommodity) ?? s.commodities[0] : [...s.commodities].sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h))[0];
  const all = s.commodities;
  const stocks = [...s.gainers, ...s.losers];
  const linked = c.linkedTickers.map((t) => stocks.find((x) => x.ticker === t)).filter(Boolean);
  const dir = c.change24h >= 0;
  const headline = `${c.name} ${dir ? "rallies" : "slides"} ${absPct(c.change24h)} to ${fmtPrice(c.price)} ${c.unit.replace("USD/", "$/")}; ${c.topProducers.slice(0, 2).join(" and ")} in focus`;
  const body = [
    `**${c.name}** ${verb(c.change24h, "climbed", "dropped")} ${absPct(c.change24h)} in the latest session to **${fmtPrice(c.price)} ${c.unit}**, taking its 30-day move to ${fmtPct(c.change30d)}.`,
    c.note,
    `## Who is exposed`,
    `Price moves feed directly into the export earnings and FX reserves of ${c.topProducers.join(", ")}. On African exchanges the most direct equity plays are ${c.linkedTickers.map((t) => `**${t}**`).join(", ")}.`,
    linked.length ? `Of these, ${linked.map((x) => `${x!.ticker} (${fmtPct(x!.change24h)})`).join(", ")} were among today's notable movers.` : `None of the linked equities were among today's top movers, suggesting the move has not yet been priced into local equities.`,
    `## Across the complex`,
    `Elsewhere, ${all.filter((x) => x.symbol !== c.symbol).slice(0, 4).map((x) => `${x.name.toLowerCase()} ${verb(x.change24h)} ${absPct(x.change24h)}`).join("; ")}.`,
  ].join("\n\n");
  return {
    headline,
    dek: `${c.name} is ${fmtPct(c.change30d)} over 30 days — what it means for ${c.topProducers[0]} and listed producers.`,
    body,
    tables: [
      { caption: "African export commodities", columns: ["Commodity", "Price", "Unit", "24h", "30d"], rows: all.map((x) => [x.name, fmtPrice(x.price), x.unit, fmtPct(x.change24h), fmtPct(x.change30d, 1)]) },
    ],
    takeaways: [
      `${c.name}: ${fmtPct(c.change24h)} today, ${fmtPct(c.change30d, 1)} over 30 days.`,
      `Top African producers: ${c.topProducers.slice(0, 3).join(", ")}.`,
      `Listed exposure: ${c.linkedTickers.join(", ")}.`,
    ],
    countryTags: c.topProducers.map((n) => [...COUNTRY_BY_SLUG.values()].find((x) => x.name === n)?.slug).filter((x): x is string => Boolean(x)),
    sectorTags: [c.symbol === "BRN" ? "Energy" : ["CC", "KC", "TEA"].includes(c.symbol) ? "Agriculture" : "Mining"],
    tickers: c.linkedTickers,
  };
}

function fxDesk(s: MarketSnapshot): Draft {
  const list = s.fx.filter((q) => q.code !== "USD" && q.ytdChange !== 0);
  const sorted = [...list].sort((a, b) => b.ytdChange - a.ytdChange);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];
  const today = [...list].sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h))[0];
  const ccyCountry = (code: string) => [...COUNTRY_BY_SLUG.values()].filter((c) => c.currency === code);
  const headline = `${best.code} tops African FX league at ${fmtPct(best.ytdChange, 1)} YTD; ${worst.code} weakest`;
  const body = [
    `The **${best.code}** (${ccyCountry(best.code).map((c) => c.name).join(", ")}) is the continent's strongest currency against the dollar so far this year, up ${absPct(best.ytdChange)} at ${fmtNumber(best.perUsd)} per USD.`,
    `The **${worst.code}** sits at the bottom of the table, down ${absPct(worst.ytdChange)} year-to-date at ${fmtNumber(worst.perUsd)} per USD.`,
    `## Today's session`,
    `The biggest daily move came from the **${today.code}**, which ${verb(today.change24h, "firmed", "weakened")} ${absPct(today.change24h)}.`,
    `## Why it matters for investors`,
    `Currency moves can add to — or wipe out — local equity gains. a54 reports every exchange's YTD return in both local currency and USD; use the USD column when comparing markets from an offshore base.`,
  ].join("\n\n");
  return {
    headline,
    dek: `Currency scorecard: who's winning against the dollar and what it means for USD returns.`,
    body,
    tables: [{ caption: "African FX vs USD", columns: ["Currency", "Per USD", "24h", "YTD"], rows: sorted.map((q) => [q.code, fmtNumber(q.perUsd), fmtPct(q.change24h), fmtPct(q.ytdChange, 1)]) }],
    takeaways: [`${best.code} strongest YTD (${fmtPct(best.ytdChange, 1)}).`, `${worst.code} weakest YTD (${fmtPct(worst.ytdChange, 1)}).`, `Compare equity returns in USD to account for FX.`],
    countryTags: [...ccyCountry(best.code), ...ccyCountry(worst.code)].map((c) => c.slug).slice(0, 6),
    sectorTags: [],
    tickers: [],
  };
}

function policy(s: MarketSnapshot): Draft {
  const items = s.policy.length ? s.policy : [];
  const lead = items[0];
  const focus = s.focusCountry ? COUNTRY_BY_SLUG.get(s.focusCountry) : lead ? COUNTRY_BY_SLUG.get(lead.countrySlug) : undefined;
  const headline = lead ? `${lead.title}: what it means for ${focus?.name ?? countryName(lead.countrySlug)} investors` : `Africa policy watch: rates on hold across the continent`;
  const body = [
    lead ? `**${lead.title}.** ${lead.summary}` : `No major policy changes were recorded in this period.`,
    focus
      ? `## ${focus.name} at a glance\n\n${focus.centralBank} policy rate: **${focus.policyRate !== null ? `${focus.policyRate}%` : "n/a"}**. Inflation: **${focus.inflation}%**, giving a real policy rate of ${focus.policyRate !== null ? fmtPct(focus.policyRate - focus.inflation, 2) : "n/a"}. The ${focus.currency} operates under a ${focus.fxRegime.toLowerCase()} regime; sovereign rating ${focus.sovereignRating}.`
      : "",
    items.length > 1 ? `## Elsewhere on the policy desk\n\n${items.slice(1, 6).map((p) => `- **${countryName(p.countrySlug)} — ${p.title}** (${p.category}, ${p.impact.toLowerCase()} for investors)`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n");
  return {
    headline,
    dek: lead ? lead.summary.split(". ")[0] + "." : "Monetary and fiscal policy roundup.",
    body,
    tables: [{ caption: "Recent policy actions", columns: ["Date", "Country", "Category", "Action", "Impact"], rows: items.map((p) => [p.date, countryName(p.countrySlug), p.category, p.title, p.impact]) }],
    takeaways: items.slice(0, 3).map((p) => `${countryName(p.countrySlug)}: ${p.title} (${p.impact.toLowerCase()}).`),
    countryTags: [...new Set(items.map((p) => p.countrySlug))].slice(0, 6),
    sectorTags: [],
    tickers: [],
  };
}

function crossBorder(s: MarketSnapshot): Draft {
  const country = COUNTRY_BY_SLUG.get(s.focusCountry ?? "kenya")!;
  const r = rulesFor(country);
  const brokers = BROKERS.filter((b) => b.countrySlug === country.slug);
  const ex = s.exchanges.find((e) => e.countrySlug === country.slug);
  const headline = `How to invest in ${country.name} from abroad: accounts, taxes and getting your money home`;
  const body = [
    `${country.name}${ex ? `'s ${ex.name} (${ex.code})` : ""} is ${ex ? `${verb(ex.ytdUsd, "up", "down", "flat")} ${absPct(ex.ytdUsd)} this year in USD terms` : "not home to a domestic stock exchange"}. Here is what a foreign or diaspora investor needs to know before buying.`,
    `## 1. Open the right accounts`,
    `Shares settle in the **${r.csdName}**. ${r.csdAccountRules}`,
    `**KYC checklist:**\n\n${r.kycDocuments.map((d) => `- ${d}`).join("\n")}`,
    `## 2. Ownership limits`,
    r.foreignOwnershipCap,
    `## 3. Bringing money in — and out`,
    `${r.repatriation} Key document: **${r.repatriationDocument}**.${r.papss ? " Cross-border payments can also route over PAPSS for intra-African transfers." : ""}`,
    `## 4. Tax`,
    `Dividend withholding tax is **${r.dividendWhtResident}%** for residents and **${r.dividendWhtNonResident}%** for non-residents (treaty rates may be lower). ${r.capitalGainsTax}`,
    `## 5. Settlement`,
    `Trades settle on a **${r.settlementCycle}** cycle. ${r.diasporaNotes}`,
    brokers.length ? `## Brokers to consider\n\n${brokers.map((b) => `- **${b.name}** (${b.type}, ${b.regulator}) — min. $${b.minDepositUsd}; ${b.feeStructure}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n");
  return {
    headline,
    dek: `KYC, CSD accounts, ownership caps, repatriation and withholding tax — the ${country.name} checklist.`,
    body,
    tables: [
      {
        caption: `${country.name} cross-border checklist`,
        columns: ["Item", "Requirement"],
        rows: [
          ["Depository", r.csdName],
          ["Foreign ownership", r.foreignOwnershipCap],
          ["Repatriation document", r.repatriationDocument],
          ["Dividend WHT (non-resident)", `${r.dividendWhtNonResident}%`],
          ["Settlement", r.settlementCycle],
          ["PAPSS", r.papss ? "Available" : "Not yet"],
        ],
      },
    ],
    takeaways: [`Repatriation hinges on: ${r.repatriationDocument}.`, `Non-resident dividend WHT: ${r.dividendWhtNonResident}%.`, `Settlement cycle: ${r.settlementCycle}.`],
    countryTags: [country.slug],
    sectorTags: [],
    tickers: [],
  };
}

const WRITERS: Record<SnapshotKind, (s: MarketSnapshot) => Draft> = {
  MARKET_WRAP: marketWrap,
  COMMODITY: commodity,
  FX: fxDesk,
  POLICY: policy,
  CROSS_BORDER: crossBorder,
};

function toArticle(s: MarketSnapshot, d: Draft, source: Article["source"]): Article {
  const now = new Date().toISOString();
  const id = `art_${hashString(d.headline + s.asOf).toString(36)}`;
  const text = [d.body, ...d.takeaways].join(" ");
  return {
    id,
    slug: `${slugify(d.headline)}-${id.slice(-5)}`,
    headline: d.headline,
    dek: d.dek,
    category: CATEGORY[s.kind],
    countryTags: d.countryTags,
    sectorTags: d.sectorTags,
    tickers: d.tickers,
    body: d.body,
    tables: d.tables,
    takeaways: d.takeaways,
    readingMinutes: readingMinutes(text) + d.tables.length,
    status: "DRAFT",
    source,
    author: source === "AI" ? "a54 AI Desk" : "a54 Markets Engine",
    coverImage: null,
    audioUrl: null,
    videoUrl: null,
    featured: false,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function buildArticle(s: MarketSnapshot): Article {
  return toArticle(s, WRITERS[s.kind](s), "ENGINE");
}

// ───────────────────────── Claude-assisted narrative ─────────────────────────
async function claudeNarrative(s: MarketSnapshot, draft: Draft): Promise<Pick<Draft, "headline" | "dek" | "body" | "takeaways"> | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const facts = {
    kind: s.kind,
    asOf: s.asOf,
    focusCountry: s.focusCountry,
    focusCommodity: s.focusCommodity,
    tables: draft.tables,
    engineHeadline: draft.headline,
    engineTakeaways: draft.takeaways,
  };
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    signal: AbortSignal.timeout(45000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5",
      max_tokens: 2000,
      system:
        "You are the senior markets editor of a54, a pan-African financial newsroom (FT/Bloomberg house style). Write only from the data supplied — never invent figures, quotes or events. Use British spelling, short paragraphs and markdown ## subheads. Do not give personalised investment advice.",
      messages: [
        {
          role: "user",
          content: `Write a publication-ready article from this market snapshot. Respond with JSON only: {"headline": string (max 110 chars), "dek": string (one sentence), "body": markdown string (350-600 words, no tables), "takeaways": string[3-5]}.\n\nDATA:\n${JSON.stringify(facts)}`,
        },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}`);
  const json = (await res.json()) as { content?: { type: string; text?: string }[] };
  const text = json.content?.find((c) => c.type === "text")?.text ?? "";
  const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as Partial<Draft>;
  if (!parsed.headline || !parsed.body) return null;
  return { headline: parsed.headline, dek: parsed.dek ?? draft.dek, body: parsed.body, takeaways: parsed.takeaways?.length ? parsed.takeaways : draft.takeaways };
}

export async function generateAnalysis(s: MarketSnapshot): Promise<Article> {
  const draft = WRITERS[s.kind](s);
  try {
    const ai = await claudeNarrative(s, draft);
    if (ai) return toArticle(s, { ...draft, ...ai }, "AI");
  } catch (err) {
    console.warn("[analysis-engine] Claude narrative failed, using engine copy:", (err as Error).message);
  }
  return toArticle(s, draft, "ENGINE");
}
