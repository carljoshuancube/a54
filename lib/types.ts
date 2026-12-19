// ─────────────────────────────────────────────────────────────
// a54 domain types — shared by seed data, services, API and UI.
// ─────────────────────────────────────────────────────────────

export type Bloc = "SADC" | "ECOWAS" | "EAC" | "NORTH_AFRICA" | "CEMAC" | "HORN" | "AES";

export const BLOC_LABELS: Record<Bloc, string> = {
  SADC: "SADC — Southern Africa",
  ECOWAS: "ECOWAS — West Africa",
  EAC: "EAC — East Africa",
  NORTH_AFRICA: "North Africa",
  CEMAC: "CEMAC / ECCAS — Central Africa",
  HORN: "Horn of Africa (IGAD)",
  AES: "AES — Alliance of Sahel States",
};

export type FxRegime =
  | "Free float"
  | "Managed float"
  | "Crawling peg"
  | "Conventional peg"
  | "Currency board"
  | "Multi-currency";

export type Sector = "Banking" | "Telecoms" | "Mining" | "Agriculture" | "Energy" | "Consumer Goods";
export const SECTORS: Sector[] = ["Banking", "Telecoms", "Mining", "Agriculture", "Energy", "Consumer Goods"];

export interface Country {
  slug: string;
  name: string;
  iso2: string;
  flag: string;
  capital: string;
  bloc: Bloc;
  currency: string;
  fxRegime: FxRegime;
  /** Central bank benchmark rate, % (null where no policy rate is set, e.g. currency boards). */
  policyRate: number | null;
  /** Headline CPI inflation, % y/y. */
  inflation: number;
  sovereignRating: string;
  gdpUsdBn: number;
  centralBank: string;
  papss: boolean;
  /** Primary exchange code (if any). */
  exchangeCode: string | null;
}

export interface FxQuote {
  code: string;
  /** Units of local currency per 1 USD. */
  perUsd: number;
  /** % change of the local currency vs USD since 1 January (positive = local appreciated). */
  ytdChange: number;
  /** % change over the last 24h (positive = local appreciated). */
  change24h: number;
}

export interface Exchange {
  code: string;
  name: string;
  countrySlug: string;
  city: string;
  currency: string;
  indexName: string;
  indexValue: number;
  change24h: number;
  ytdLocal: number;
  marketCapUsdBn: number;
  listings: number;
  /** Trading session in local time, "HH:MM". */
  open: string;
  close: string;
  /** Hours offset from UTC (no DST across these markets except Egypt/Morocco seasonal; handled as fixed). */
  utcOffset: number;
  settlement: "T+2" | "T+3";
  website: string;
}

export interface ExchangeView extends Exchange {
  ytdUsd: number;
  status: "Open" | "Closed" | "Pre-open";
  localTime: string;
}

export interface Stock {
  ticker: string;
  name: string;
  exchangeCode: string;
  sector: Sector;
  currency: string;
  price: number;
  change24h: number;
  ytd: number;
  marketCapUsdM: number;
  dividendYield: number;
  peRatio: number | null;
  volume: number;
}

export interface Commodity {
  symbol: string;
  name: string;
  unit: string;
  price: number;
  change24h: number;
  change30d: number;
  /** 30 closing prices, oldest first. */
  history: number[];
  /** African export significance. */
  topProducers: string[];
  linkedTickers: string[];
  note: string;
}

export type PolicyCategory = "Monetary" | "Tax" | "Mining" | "FX Controls" | "Capital Markets" | "Fiscal";

export interface PolicyUpdate {
  id: string;
  countrySlug: string;
  date: string;
  category: PolicyCategory;
  title: string;
  summary: string;
  impact: "Positive" | "Neutral" | "Negative";
}

export interface InvestmentRules {
  countrySlug: string;
  kycDocuments: string[];
  csdName: string;
  csdAccountRules: string;
  foreignOwnershipCap: string;
  repatriation: string;
  repatriationDocument: string;
  dividendWhtResident: number;
  dividendWhtNonResident: number;
  capitalGainsTax: string;
  settlementCycle: "T+2" | "T+3" | "T+5" | "N/A";
  papss: boolean;
  diasporaNotes: string;
  verified: boolean;
}

export interface Broker {
  id: string;
  countrySlug: string;
  name: string;
  type: "Stockbroker" | "Digital app" | "Bank-owned broker";
  regulator: string;
  minDepositUsd: number;
  feeStructure: string;
  assetClasses: string[];
  diasporaFriendly: boolean;
  onboardingUrl: string;
}

export type Residency = "RESIDENT" | "DIASPORA" | "FOREIGN";
export const RESIDENCY_LABELS: Record<Residency, string> = {
  RESIDENT: "Resident Citizen",
  DIASPORA: "Diaspora Citizen",
  FOREIGN: "Foreign Non-Resident",
};

export interface DutyBracket {
  /** Lower bound in local currency (inclusive). */
  from: number;
  /** Fixed amount payable at `from`. */
  base: number;
  /** Marginal rate (%) on the excess above `from`. */
  rate: number;
}

export interface MortgageProfile {
  countrySlug: string;
  currency: string;
  /** Typical variable/fixed local-currency mortgage rate (%). */
  localRate: number;
  /** USD-denominated diaspora/foreign mortgage rate (%), if offered. */
  usdRate: number | null;
  /** Mortgages are only written in USD (e.g. Zimbabwe). */
  usdOnly: boolean;
  arrangementFeePct: number;
  legalFeesPct: number;
  valuationFeeUsd: number;
  /** Flat transfer/stamp duty % — ignored when brackets are supplied. */
  stampDutyPct: number;
  stampDutyBrackets: DutyBracket[] | null;
  maxLtv: Record<Residency, number>;
  /** Spread over the base rate in percentage points by residency. */
  rateSpread: Record<Residency, number>;
  maxTenureYears: number;
  notes: string;
}

export type ArticleCategory = "Market Wrap" | "Commodities" | "Policy & Macro" | "Cross-Border Guide" | "Company News" | "Features" | "Investor Series";
export const ARTICLE_CATEGORIES: ArticleCategory[] = ["Market Wrap", "Commodities", "Policy & Macro", "Cross-Border Guide", "Company News", "Features", "Investor Series"];

export interface ArticleTable {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}

export interface Article {
  id: string;
  slug: string;
  headline: string;
  dek: string;
  category: ArticleCategory;
  countryTags: string[];
  sectorTags: string[];
  tickers: string[];
  body: string; // markdown
  tables: ArticleTable[];
  takeaways: string[];
  readingMinutes: number;
  status: "DRAFT" | "PUBLISHED";
  source: "AI" | "GEMINI" | "ENGINE" | "EDITOR";
  author: string;
  coverImage: string | null;
  audioUrl: string | null;
  videoUrl: string | null;
  featured: boolean;
  /** A future date with status PUBLISHED means the story is scheduled. */
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type SnapshotKind = "MARKET_WRAP" | "COMMODITY" | "FX" | "POLICY" | "CROSS_BORDER";

export interface MarketSnapshot {
  kind: SnapshotKind;
  focusCountry?: string;
  focusCommodity?: string;
  asOf: string;
  exchanges: ExchangeView[];
  gainers: Stock[];
  losers: Stock[];
  commodities: Commodity[];
  fx: FxQuote[];
  policy: PolicyUpdate[];
}

export type StoryEventType = "VIEW" | "READ" | "SHARE" | "LISTEN";
export const STORY_EVENT_TYPES: StoryEventType[] = ["VIEW", "READ", "SHARE", "LISTEN"];

/** True when a published story's time has come. */
export const isLive = (a: Pick<Article, "status" | "publishedAt">, now = Date.now()) => a.status === "PUBLISHED" && (!a.publishedAt || Date.parse(a.publishedAt) <= now);
