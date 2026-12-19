import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Connection check for the Mansa feed. Reports only whether a key is set, the HTTP status
 * and the *shape* of the response (field names), never the key or the data itself.
 */
export async function GET() {
  const key = process.env.MANSA_API_KEY;
  const base = process.env.MANSA_API_BASE_URL ?? "https://www.mansaapi.com/api/v1";
  if (!key) return NextResponse.json({ keySet: false });
  const shape = (v: unknown, depth = 0): unknown => {
    if (Array.isArray(v)) return { array: v.length, first: v.length ? shape(v[0], depth + 1) : null };
    if (v && typeof v === "object") return depth > 2 ? "object" : Object.fromEntries(Object.entries(v as Record<string, unknown>).slice(0, 30).map(([k, x]) => [k, shape(x, depth + 1)]));
    return typeof v;
  };
  const probe = async (path: string) => {
    try {
      const res = await fetch(`${base}${path}`, { headers: { "x-api-key": key, Authorization: `Bearer ${key}`, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(8000) });
      const text = await res.text();
      let body: unknown = null;
      try { body = shape(JSON.parse(text)); } catch { body = `non-JSON (${text.length} chars)`; }
      let sample: unknown = null;
      try { const j = JSON.parse(text); const d = Array.isArray(j?.data) ? j.data : null; if (d && path === "/markets/exchanges") sample = d.map((e: Record<string, unknown>) => [e.code, e.index_value, e.index_change_pct, e.status]); } catch { /* ignore */ }
      return { path, status: res.status, body, sample };
    } catch (e) {
      return { path, error: (e as Error).message };
    }
  };
  const results = await Promise.all(["/markets/exchanges", "/markets/forex", "/markets/commodities", "/forex/rates", "/commodities/prices", "/market/forex", "/fx", "/markets/fx"].map(probe));
  return NextResponse.json({ keySet: true, base, results });
}
