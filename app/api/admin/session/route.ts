import { NextResponse, type NextRequest } from "next/server";
import { adminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** GET /api/admin/session — who is signed in, plus a newsroom summary for the drawer. */
export async function GET(req: NextRequest) {
  const user = await adminUser(req.headers);
  if (!user) return NextResponse.json({ signedIn: false }, { headers: { "cache-control": "no-store" } });

  let summary: { drafts: number; scheduled: number; live: number; views7d: number; reads7d: number } | null = null;
  if (prisma) {
    try {
      const now = new Date();
      const week = new Date(Date.now() - 7 * 86400_000);
      const [drafts, scheduled, live, views7d, reads7d] = await Promise.all([
        prisma.article.count({ where: { status: "DRAFT" } }),
        prisma.article.count({ where: { status: "PUBLISHED", publishedAt: { gt: now } } }),
        prisma.article.count({ where: { status: "PUBLISHED", OR: [{ publishedAt: null }, { publishedAt: { lte: now } }] } }),
        prisma.storyEvent.count({ where: { type: "VIEW", createdAt: { gte: week } } }),
        prisma.storyEvent.count({ where: { type: "READ", createdAt: { gte: week } } }),
      ]);
      summary = { drafts, scheduled, live, views7d, reads7d };
    } catch {}
  }
  return NextResponse.json({ signedIn: true, user, summary }, { headers: { "cache-control": "no-store" } });
}
