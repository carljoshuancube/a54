import { NextResponse } from "next/server";

export const runtime = "nodejs";

/** Receives browser crash reports so they show up in the Vercel runtime logs. */
export async function POST(req: Request) {
  try {
    const body = await req.text();
    const r = JSON.parse(body.slice(0, 8000)) as Record<string, unknown>;
    const clip = (v: unknown, n: number) => String(v ?? "").slice(0, n);
    console.error(
      "[client-error]",
      JSON.stringify({
        where: clip(r.where, 40),
        message: clip(r.message, 500),
        stack: clip(r.stack, 2500),
        url: clip(r.url, 300),
        ua: clip(req.headers.get("user-agent"), 300),
        width: Number(r.width) || 0,
        keys: clip(r.keys, 600),
      }),
    );
  } catch {}
  return NextResponse.json({ ok: true });
}
