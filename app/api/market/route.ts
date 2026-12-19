import { NextResponse, type NextRequest } from "next/server";
import { createSubAccount, getCommodities, getExchanges, getFx, getMovers, getStocks, placeOrder, type OrderRequest, type SubAccountRequest } from "@/lib/market-data";

export const dynamic = "force-dynamic";

/** GET /api/market?exchange=NGX&sector=Banking — consolidated market snapshot for widgets and integrations. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const [exchanges, commodities, fx, movers, stocks] = await Promise.all([
    getExchanges(),
    getCommodities(),
    getFx(),
    getMovers(5),
    getStocks({ exchange: sp.get("exchange") ?? undefined, sector: sp.get("sector") ?? undefined, country: sp.get("country") ?? undefined, q: sp.get("q") ?? undefined }),
  ]);
  return NextResponse.json({ asOf: new Date().toISOString(), exchanges, commodities, fx, movers, stocks });
}

/**
 * POST /api/market — brokerage actions routed through MyStocks Africa.
 * { "action": "subaccount", ...SubAccountRequest } or { "action": "order", ...OrderRequest }
 */
export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as ({ action?: string } & Partial<SubAccountRequest & OrderRequest>) | null;
  if (!b?.action) return NextResponse.json({ error: "action is required (subaccount | order)" }, { status: 422 });
  try {
    if (b.action === "subaccount") {
      if (!b.externalId || !b.fullName || !b.email || !b.country) return NextResponse.json({ error: "externalId, fullName, email and country are required" }, { status: 422 });
      return NextResponse.json(await createSubAccount(b as SubAccountRequest), { status: 201 });
    }
    if (b.action === "order") {
      if (!b.subAccountId || !b.exchange || !b.ticker || !b.side || !b.type) return NextResponse.json({ error: "subAccountId, exchange, ticker, side, type and quantity are required" }, { status: 422 });
      return NextResponse.json(await placeOrder({ ...(b as OrderRequest), quantity: Number(b.quantity) }), { status: 201 });
    }
    return NextResponse.json({ error: `Unknown action ${b.action}` }, { status: 422 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
