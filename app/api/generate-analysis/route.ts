import { NextResponse, type NextRequest } from "next/server";
import { generateAnalysis } from "@/lib/analysis-engine";
import { COMMODITIES } from "@/lib/data/commodities";
import { COUNTRY_BY_SLUG } from "@/lib/data/countries";
import { getSnapshot } from "@/lib/market-data";
import { saveNewArticle } from "@/lib/repo";
import type { MarketSnapshot, SnapshotKind } from "@/lib/types";

const KINDS: SnapshotKind[] = ["MARKET_WRAP", "COMMODITY", "FX", "POLICY", "CROSS_BORDER"];

interface Body {
  kind?: SnapshotKind;
  focusCountry?: string;
  focusCommodity?: string;
  /** Optional structured overrides merged onto the live snapshot (e.g. a custom policy change). */
  snapshot?: Partial<Pick<MarketSnapshot, "policy" | "commodities" | "fx" | "exchanges" | "gainers" | "losers">>;
  /** Persist as DRAFT in the editorial queue (default true). */
  save?: boolean;
}

function validate(b: Body): string | null {
  if (!b.kind || !KINDS.includes(b.kind)) return `kind must be one of ${KINDS.join(", ")}`;
  if (b.focusCountry && !COUNTRY_BY_SLUG.has(b.focusCountry)) return `Unknown country slug: ${b.focusCountry}`;
  if (b.focusCommodity && !COMMODITIES.some((c) => c.symbol === b.focusCommodity || c.name === b.focusCommodity)) return `Unknown commodity: ${b.focusCommodity}`;
  return null;
}

async function run(b: Body) {
  const live = await getSnapshot(b.kind!, { focusCountry: b.focusCountry, focusCommodity: b.focusCommodity });
  const snapshot: MarketSnapshot = { ...live, ...(b.snapshot ?? {}) };
  return generateAnalysis(snapshot);
}

/** POST /api/generate-analysis — build an article from a market snapshot (saved as a draft by default). */
export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const err = validate(body);
  if (err) return NextResponse.json({ error: err }, { status: 422 });

  try {
    const article = await run(body);
    const saved = body.save === false ? article : await saveNewArticle(article);
    return NextResponse.json({ article: saved }, { status: body.save === false ? 200 : 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

/** GET /api/generate-analysis?kind=MARKET_WRAP&country=kenya — preview without saving. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const body: Body = { kind: (sp.get("kind") ?? "MARKET_WRAP") as SnapshotKind, focusCountry: sp.get("country") ?? undefined, focusCommodity: sp.get("commodity") ?? undefined, save: false };
  const err = validate(body);
  if (err) return NextResponse.json({ error: err }, { status: 422 });
  return NextResponse.json({ article: await run(body) });
}
