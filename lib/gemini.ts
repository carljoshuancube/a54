/**
 * Gemini story writer. Uses Google's Gemini API (generateContent) with an optional
 * Google Search tool so drafts can cite current events. Needs GEMINI_API_KEY
 * (Google AI Studio → Get API key). Model can be changed with GEMINI_MODEL.
 */
import { getSnapshot } from "./market-data";
import { ARTICLE_CATEGORIES, type Article, type ArticleCategory } from "./types";
import { readingMinutes, slugify, uid } from "./utils";

export const geminiEnabled = () => Boolean(process.env.GEMINI_API_KEY);

export interface GeminiBrief {
  topic: string;
  category?: ArticleCategory;
  countryTags?: string[];
  length?: "short" | "standard" | "long";
  webSearch?: boolean;
  marketData?: boolean;
  notes?: string;
}

const WORDS = { short: "250-350", standard: "450-650", long: "800-1100" } as const;

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] }; groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] } }[];
  error?: { message?: string };
}

export async function geminiDraft(b: GeminiBrief): Promise<Article> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("Gemini is not connected. Add GEMINI_API_KEY in Vercel.");
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const category: ArticleCategory = b.category && ARTICLE_CATEGORIES.includes(b.category) ? b.category : "Features";

  let facts = "";
  if (b.marketData) {
    const snap = await getSnapshot("MARKET_WRAP", { focusCountry: b.countryTags?.[0] });
    facts = `\n\na54 MARKET DATA (as of ${snap.asOf}; use only if relevant, quote figures exactly):\n${JSON.stringify({ exchanges: snap.exchanges.slice(0, 15).map((e) => ({ code: e.code, country: e.countrySlug, index: e.indexName, value: e.indexValue, change: e.change24h, ytdUsd: e.ytdUsd })), gainers: snap.gainers.slice(0, 5).map((s) => ({ t: s.ticker, n: s.name, c: s.change24h })), losers: snap.losers.slice(0, 5).map((s) => ({ t: s.ticker, n: s.name, c: s.change24h })), commodities: snap.commodities.map((c) => ({ n: c.name, p: c.price, u: c.unit, c: c.change24h })) })}`;
  }

  const prompt = `Write a ${category} story for a54, a pan-African financial news app.
TOPIC / BRIEF: ${b.topic}
${b.countryTags?.length ? `COUNTRIES: ${b.countryTags.join(", ")}` : ""}
${b.notes ? `EDITOR NOTES: ${b.notes}` : ""}
LENGTH: ${WORDS[b.length ?? "standard"]} words.
${b.webSearch ? "Use Google Search to check current facts and dates; do not invent anything you cannot verify." : "Write only from the brief and data supplied; do not invent figures, quotes or events."}${facts}

Respond with JSON only, no code fences:
{"headline": string (max 110 chars), "dek": string (one sentence standfirst), "body": markdown string (short paragraphs, ## subheads, no tables, no H1), "takeaways": string[3-5], "tickers": string[] (exchange tickers mentioned, may be empty)}`;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: "You are the senior editor of a54, a pan-African financial newsroom. House style: clear, factual, British spelling, short paragraphs, markdown ## subheads. Never give personalised investment advice." }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      ...(b.webSearch ? { tools: [{ google_search: {} }] } : {}),
      generationConfig: { maxOutputTokens: 8192 },
    }),
  });
  const json = (await res.json().catch(() => ({}))) as GeminiResponse;
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${json.error?.message ?? "request failed"}`);

  const cand = json.candidates?.[0];
  const text = (cand?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  let parsed: { headline?: string; dek?: string; body?: string; takeaways?: string[]; tickers?: string[] };
  try {
    parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  } catch {
    throw new Error("Gemini returned text that was not a story. Try again or shorten the brief.");
  }
  if (!parsed.headline || !parsed.body) throw new Error("Gemini's draft had no headline or body. Try again.");

  const sources = (cand?.groundingMetadata?.groundingChunks ?? []).map((c) => c.web).filter((w): w is { uri: string; title?: string } => Boolean(w?.uri));
  const seen = new Set<string>();
  const srcMd = sources.filter((w) => (seen.has(w.uri) ? false : (seen.add(w.uri), true))).slice(0, 8).map((w) => `- [${(w.title ?? w.uri).replace(/[[\]]/g, "")}](${w.uri})`).join("\n");
  const body = parsed.body.trim() + (srcMd ? `\n\n## Sources\n${srcMd}` : "");

  const id = `art_${uid()}`;
  const now = new Date().toISOString();
  return {
    id,
    slug: `${slugify(parsed.headline)}-${id.slice(-5)}`,
    headline: parsed.headline.trim().slice(0, 160),
    dek: (parsed.dek ?? "").trim(),
    category,
    countryTags: b.countryTags ?? [],
    sectorTags: [],
    tickers: (parsed.tickers ?? []).map((t) => String(t).toUpperCase()).slice(0, 12),
    body,
    tables: [],
    takeaways: (parsed.takeaways ?? []).slice(0, 6),
    readingMinutes: readingMinutes(body),
    status: "DRAFT",
    source: "GEMINI",
    author: "a54 AI Desk (Gemini)",
    coverImage: null,
    audioUrl: null,
    videoUrl: null,
    featured: false,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}
