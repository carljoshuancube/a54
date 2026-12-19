/**
 * Data-access layer. Uses PostgreSQL via Prisma when DATABASE_URL is set,
 * otherwise (or on DB error) serves the built-in seed dataset so the app
 * always runs out of the box. Articles fall back to an in-memory store.
 */
import type { Prisma, Article as DbArticle, Country as DbCountry } from "@prisma/client";
import { buildArticle } from "./analysis-engine";
import { BROKERS } from "./data/brokers";
import { COUNTRIES, COUNTRY_BY_SLUG } from "./data/countries";
import { rulesFor } from "./data/investment-rules";
import { MORTGAGE_PROFILES } from "./data/mortgage";
import { POLICY_UPDATES } from "./data/policy";
import { getSnapshot } from "./market-data";
import { prisma } from "./prisma";
import { isLive } from "./types";
import type { Article, ArticleCategory, ArticleTable, Bloc, Broker, Country, DutyBracket, FxRegime, InvestmentRules, MortgageProfile, PolicyCategory, PolicyUpdate, SnapshotKind } from "./types";
import { readingMinutes, slugify, uid } from "./utils";

const n = (v: unknown) => (v === null || v === undefined ? null : Number(v));

async function tryDb<T>(fn: () => Promise<T>, fallback: () => T | Promise<T>): Promise<T> {
  if (!prisma) return fallback();
  try {
    return await fn();
  } catch (err) {
    console.warn("[repo] database unavailable, using seed data:", (err as Error).message);
    return fallback();
  }
}

// ───────────────────────── countries ─────────────────────────
const mapCountry = (c: DbCountry): Country => ({
  slug: c.slug,
  name: c.name,
  iso2: c.iso2,
  flag: c.flag,
  capital: c.capital,
  bloc: c.bloc as Bloc,
  currency: c.currency,
  fxRegime: c.fxRegime as FxRegime,
  policyRate: n(c.policyRate),
  inflation: Number(c.inflation),
  sovereignRating: c.sovereignRating,
  gdpUsdBn: Number(c.gdpUsdBn),
  centralBank: c.centralBank,
  papss: c.papss,
  exchangeCode: c.exchangeCode,
});

export const getCountries = () =>
  tryDb(async () => {
    const rows = await prisma!.country.findMany({ orderBy: { name: "asc" } });
    return rows.length ? rows.map(mapCountry) : [...COUNTRIES].sort((a, b) => a.name.localeCompare(b.name));
  }, () => [...COUNTRIES].sort((a, b) => a.name.localeCompare(b.name)));

export const getCountry = (slug: string) =>
  tryDb(async () => {
    const c = await prisma!.country.findUnique({ where: { slug } });
    return c ? mapCountry(c) : COUNTRY_BY_SLUG.get(slug) ?? null;
  }, () => COUNTRY_BY_SLUG.get(slug) ?? null);

export const getInvestmentRules = (slug: string) =>
  tryDb<InvestmentRules | null>(async () => {
    const c = await prisma!.country.findUnique({ where: { slug } });
    if (!c) {
      const s = COUNTRY_BY_SLUG.get(slug);
      return s ? rulesFor(s) : null;
    }
    return {
      countrySlug: c.slug,
      kycDocuments: c.kycDocuments,
      csdName: c.csdName,
      csdAccountRules: c.csdAccountRules,
      foreignOwnershipCap: c.foreignOwnershipCap,
      repatriation: c.repatriation,
      repatriationDocument: c.repatriationDocument,
      dividendWhtResident: Number(c.dividendWhtResident),
      dividendWhtNonResident: Number(c.dividendWhtNonResident),
      capitalGainsTax: c.capitalGainsTax,
      settlementCycle: c.settlementCycle as InvestmentRules["settlementCycle"],
      papss: c.papss,
      diasporaNotes: c.diasporaNotes,
      verified: c.rulesVerified,
    };
  }, () => {
    const s = COUNTRY_BY_SLUG.get(slug);
    return s ? rulesFor(s) : null;
  });

export const getPolicyUpdates = (slug?: string) =>
  tryDb<PolicyUpdate[]>(async () => {
    const rows = await prisma!.policyUpdate.findMany({ where: slug ? { country: { slug } } : undefined, include: { country: true }, orderBy: { date: "desc" }, take: 40 });
    if (!rows.length) return POLICY_UPDATES.filter((p) => !slug || p.countrySlug === slug).sort((a, b) => b.date.localeCompare(a.date));
    return rows.map((p) => ({ id: p.id, countrySlug: p.country.slug, date: p.date.toISOString().slice(0, 10), category: p.category as PolicyCategory, title: p.title, summary: p.summary, impact: (p.impact.charAt(0) + p.impact.slice(1).toLowerCase()) as PolicyUpdate["impact"] }));
  }, () => POLICY_UPDATES.filter((p) => !slug || p.countrySlug === slug).sort((a, b) => b.date.localeCompare(a.date)));

export const getBrokers = (slug: string) =>
  tryDb<Broker[]>(async () => {
    const rows = await prisma!.broker.findMany({ where: { country: { slug } }, orderBy: { name: "asc" } });
    if (!rows.length) return BROKERS.filter((b) => b.countrySlug === slug);
    return rows.map((b) => ({ id: b.id, countrySlug: slug, name: b.name, type: b.type as Broker["type"], regulator: b.regulator, minDepositUsd: Number(b.minDepositUsd), feeStructure: b.feeStructure, assetClasses: b.assetClasses, diasporaFriendly: b.diasporaFriendly, onboardingUrl: b.onboardingUrl }));
  }, () => BROKERS.filter((b) => b.countrySlug === slug));

export const getMortgageProfiles = () =>
  tryDb<MortgageProfile[]>(async () => {
    const rows = await prisma!.mortgageProfile.findMany({ include: { country: true } });
    if (!rows.length) return MORTGAGE_PROFILES;
    return rows.map((m) => ({
      countrySlug: m.country.slug,
      currency: m.currency,
      localRate: Number(m.localRate),
      usdRate: n(m.usdRate),
      usdOnly: m.usdOnly,
      arrangementFeePct: Number(m.arrangementFeePct),
      legalFeesPct: Number(m.legalFeesPct),
      valuationFeeUsd: Number(m.valuationFeeUsd),
      stampDutyPct: Number(m.stampDutyPct),
      stampDutyBrackets: (m.stampDutyBrackets as unknown as DutyBracket[] | null) ?? null,
      maxLtv: { RESIDENT: m.maxLtvResident, DIASPORA: m.maxLtvDiaspora, FOREIGN: m.maxLtvForeign },
      rateSpread: { RESIDENT: Number(m.spreadResident), DIASPORA: Number(m.spreadDiaspora), FOREIGN: Number(m.spreadForeign) },
      maxTenureYears: m.maxTenureYears,
      notes: m.notes,
    }));
  }, () => MORTGAGE_PROFILES);

// ───────────────────────── articles ─────────────────────────
const SEED_PLAN: { kind: SnapshotKind; focusCountry?: string; focusCommodity?: string; hoursAgo: number }[] = [
  { kind: "MARKET_WRAP", hoursAgo: 3 },
  { kind: "COMMODITY", focusCommodity: "XPT", hoursAgo: 9 },
  { kind: "POLICY", focusCountry: "kenya", hoursAgo: 20 },
  { kind: "CROSS_BORDER", focusCountry: "nigeria", hoursAgo: 30 },
];

/** Four published sample articles produced by the editorial engine from the seed snapshot. */
export async function buildSeedArticles(): Promise<Article[]> {
  const out: Article[] = [];
  for (const p of SEED_PLAN) {
    const snap = await getSnapshot(p.kind, { focusCountry: p.focusCountry, focusCommodity: p.focusCommodity });
    const a = buildArticle(snap);
    const ts = new Date(Date.now() - p.hoursAgo * 3600_000).toISOString();
    out.push({ ...a, status: "PUBLISHED", publishedAt: ts, createdAt: ts, updatedAt: ts });
  }
  return out;
}

const mem = globalThis as unknown as { __a54Articles?: Promise<Article[]> };
const memStore = () => (mem.__a54Articles ??= buildSeedArticles());

const mapArticle = (a: DbArticle): Article => ({
  id: a.id,
  slug: a.slug,
  headline: a.headline,
  dek: a.dek,
  category: a.category as ArticleCategory,
  countryTags: a.countryTags,
  sectorTags: a.sectorTags,
  tickers: a.tickers,
  body: a.body,
  tables: (a.tables as unknown as ArticleTable[]) ?? [],
  takeaways: a.takeaways,
  readingMinutes: a.readingMinutes,
  status: a.status,
  source: a.source,
  author: a.author,
  coverImage: a.coverImage,
  audioUrl: a.audioUrl,
  videoUrl: a.videoUrl,
  featured: a.featured,
  publishedAt: a.publishedAt?.toISOString() ?? null,
  createdAt: a.createdAt.toISOString(),
  updatedAt: a.updatedAt.toISOString(),
});

export interface ArticleQuery {
  status?: Article["status"];
  category?: string;
  country?: string;
  sector?: string;
  limit?: number;
  /** Published stories whose time has come (excludes scheduled). Default true when status is PUBLISHED. */
  liveOnly?: boolean;
}

const sortArticles = (list: Article[]) => [...list].sort((a, b) => (b.publishedAt ?? b.updatedAt).localeCompare(a.publishedAt ?? a.updatedAt));
const liveFilter = (q: ArticleQuery) => q.liveOnly ?? q.status === "PUBLISHED";

/** First run against an empty database: store the four sample articles once. */
let seededArticles = false;
async function ensureSeedArticles() {
  if (seededArticles || !prisma) return;
  seededArticles = true;
  if ((await prisma.article.count()) > 0) return;
  for (const a of await buildSeedArticles()) {
    await prisma.article.create({
      data: { slug: a.slug, headline: a.headline, dek: a.dek, category: a.category, countryTags: a.countryTags, sectorTags: a.sectorTags, tickers: a.tickers, body: a.body, tables: a.tables as unknown as Prisma.InputJsonValue, takeaways: a.takeaways, readingMinutes: a.readingMinutes, status: "PUBLISHED", source: a.source, author: a.author, coverImage: a.coverImage, audioUrl: a.audioUrl, videoUrl: a.videoUrl, featured: a.featured, publishedAt: new Date(a.publishedAt!) },
    });
  }
}

export const listArticles = (q: ArticleQuery = {}) =>
  tryDb(async () => {
    await ensureSeedArticles();
    const rows = await prisma!.article.findMany({
      where: {
        status: q.status,
        category: q.category || undefined,
        countryTags: q.country ? { has: q.country } : undefined,
        sectorTags: q.sector ? { has: q.sector } : undefined,
        ...(liveFilter(q) ? { status: "PUBLISHED" as const, OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }] } : {}),
      },
      orderBy: liveFilter(q) ? [{ featured: "desc" }, { publishedAt: { sort: "desc", nulls: "last" } }] : [{ publishedAt: { sort: "desc", nulls: "last" } }, { updatedAt: "desc" }],
      take: q.limit ?? 100,
    });
    return rows.map(mapArticle);
  }, async () => {
    let list = await memStore();
    if (q.status) list = list.filter((a) => a.status === q.status);
    if (q.category) list = list.filter((a) => a.category === q.category);
    if (q.country) list = list.filter((a) => a.countryTags.includes(q.country!));
    if (q.sector) list = list.filter((a) => a.sectorTags.includes(q.sector!));
    if (liveFilter(q)) list = sortArticles(list.filter((a) => isLive(a))).sort((a, b) => Number(b.featured) - Number(a.featured));
    else list = sortArticles(list);
    return list.slice(0, q.limit ?? 100);
  });

export const getArticle = (idOrSlug: string) =>
  tryDb(async () => {
    const a = await prisma!.article.findFirst({ where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] } });
    return a ? mapArticle(a) : null;
  }, async () => (await memStore()).find((a) => a.id === idOrSlug || a.slug === idOrSlug) ?? null);

export async function saveNewArticle(a: Article): Promise<Article> {
  return tryDb(async () => {
    const row = await prisma!.article.create({
      data: { slug: a.slug, headline: a.headline, dek: a.dek, category: a.category, countryTags: a.countryTags, sectorTags: a.sectorTags, tickers: a.tickers, body: a.body, tables: a.tables as unknown as Prisma.InputJsonValue, takeaways: a.takeaways, readingMinutes: a.readingMinutes, status: a.status, source: a.source, author: a.author, coverImage: a.coverImage, audioUrl: a.audioUrl, videoUrl: a.videoUrl, featured: a.featured, publishedAt: a.publishedAt ? new Date(a.publishedAt) : null },
    });
    return mapArticle(row);
  }, async () => {
    const store = await memStore();
    const fresh = { ...a, id: store.some((x) => x.id === a.id) ? `art_${uid()}` : a.id };
    store.unshift(fresh);
    return fresh;
  });
}

export type ArticlePatch = Partial<Pick<Article, "headline" | "dek" | "body" | "category" | "countryTags" | "sectorTags" | "tickers" | "takeaways" | "status" | "author" | "coverImage" | "audioUrl" | "videoUrl" | "featured" | "publishedAt">>;

export async function updateArticle(id: string, patch: ArticlePatch): Promise<Article | null> {
  const derived: Partial<Article> = { ...patch, updatedAt: new Date().toISOString() };
  if (patch.body !== undefined) derived.readingMinutes = readingMinutes(patch.body);
  if (patch.headline) derived.slug = `${slugify(patch.headline)}-${id.slice(-5)}`;

  return tryDb(async () => {
    const existing = await prisma!.article.findUnique({ where: { id } });
    if (!existing) return null;
    const publishing = patch.status === "PUBLISHED" && existing.status !== "PUBLISHED";
    const publishedAt = patch.status === "DRAFT" ? null : patch.publishedAt ? new Date(patch.publishedAt) : publishing ? new Date() : undefined;
    const row = await prisma!.article.update({
      where: { id },
      data: {
        headline: patch.headline,
        dek: patch.dek,
        body: patch.body,
        category: patch.category,
        countryTags: patch.countryTags,
        sectorTags: patch.sectorTags,
        tickers: patch.tickers,
        takeaways: patch.takeaways,
        status: patch.status,
        author: patch.author,
        coverImage: patch.coverImage,
        audioUrl: patch.audioUrl,
        videoUrl: patch.videoUrl,
        featured: patch.featured,
        slug: derived.slug,
        readingMinutes: derived.readingMinutes,
        publishedAt,
      },
    });
    return mapArticle(row);
  }, async () => {
    const store = await memStore();
    const i = store.findIndex((a) => a.id === id);
    if (i < 0) return null;
    const prev = store[i];
    const publishing = patch.status === "PUBLISHED" && prev.status !== "PUBLISHED";
    store[i] = { ...prev, ...derived, publishedAt: patch.status === "DRAFT" ? null : patch.publishedAt ? patch.publishedAt : publishing ? new Date().toISOString() : prev.publishedAt };
    return store[i];
  });
}

export async function deleteArticle(id: string): Promise<boolean> {
  return tryDb(async () => {
    await prisma!.article.delete({ where: { id } });
    return true;
  }, async () => {
    const store = await memStore();
    const i = store.findIndex((a) => a.id === id);
    if (i < 0) return false;
    store.splice(i, 1);
    return true;
  });
}
