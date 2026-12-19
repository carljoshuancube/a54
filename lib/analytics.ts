/**
 * Story analytics: one StoryEvent row per reader interaction
 * (VIEW, READ, SHARE, LISTEN), with country (Vercel geo header), device and referrer.
 */
import { prisma } from "./prisma";
import { STORY_EVENT_TYPES, type StoryEventType } from "./types";

export interface TrackInput {
  articleId: string;
  type: StoryEventType;
  country?: string | null;
  device?: string | null;
  referrer?: string | null;
  visitor?: string | null;
}

export async function recordEvent(e: TrackInput) {
  if (!prisma) return false;
  try {
    await prisma.storyEvent.create({ data: { articleId: e.articleId, type: e.type, country: e.country?.slice(0, 2) || null, device: e.device?.slice(0, 16) || null, referrer: e.referrer?.slice(0, 120) || null, visitor: e.visitor?.slice(0, 40) || null } });
    return true;
  } catch (err) {
    console.warn("[analytics] could not record event:", (err as Error).message);
    return false;
  }
}

type Counts = Record<StoryEventType, number>;
const zero = (): Counts => ({ VIEW: 0, READ: 0, SHARE: 0, LISTEN: 0 });

export interface StoryStats extends Counts {
  articleId: string;
  headline: string;
  slug: string;
  category: string;
  publishedAt: string | null;
  visitors: number;
}

export interface AnalyticsReport {
  enabled: boolean;
  days: number;
  totals: Counts & { visitors: number };
  previous: Counts;
  daily: ({ date: string } & Counts)[];
  stories: StoryStats[];
  countries: { country: string; views: number }[];
  devices: { device: string; views: number }[];
  referrers: { referrer: string; views: number }[];
}

const emptyReport = (days: number, enabled: boolean): AnalyticsReport => ({ enabled, days, totals: { ...zero(), visitors: 0 }, previous: zero(), daily: [], stories: [], countries: [], devices: [], referrers: [] });

export async function getAnalytics(days = 30): Promise<AnalyticsReport> {
  if (!prisma) return emptyReport(days, false);
  const db = prisma;
  const since = new Date(Date.now() - days * 86400_000);
  const prevSince = new Date(since.getTime() - days * 86400_000);
  try {
    const [byType, prevByType, perStory, perStoryVisitors, visitors, countries, devices, referrers, daily] = await Promise.all([
      db.storyEvent.groupBy({ by: ["type"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
      db.storyEvent.groupBy({ by: ["type"], where: { createdAt: { gte: prevSince, lt: since } }, _count: { _all: true } }),
      db.storyEvent.groupBy({ by: ["articleId", "type"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
      db.$queryRaw<{ articleId: string; n: bigint }[]>`SELECT "articleId", COUNT(DISTINCT visitor) AS n FROM "StoryEvent" WHERE "createdAt" >= ${since} GROUP BY "articleId"`,
      db.$queryRaw<{ n: bigint }[]>`SELECT COUNT(DISTINCT visitor) AS n FROM "StoryEvent" WHERE "createdAt" >= ${since}`,
      db.storyEvent.groupBy({ by: ["country"], where: { createdAt: { gte: since }, type: "VIEW" }, _count: { _all: true } }),
      db.storyEvent.groupBy({ by: ["device"], where: { createdAt: { gte: since }, type: "VIEW" }, _count: { _all: true } }),
      db.storyEvent.groupBy({ by: ["referrer"], where: { createdAt: { gte: since }, type: "VIEW" }, _count: { _all: true } }),
      db.$queryRaw<{ day: Date; type: StoryEventType; n: bigint }[]>`SELECT date_trunc('day', "createdAt") AS day, type::text AS type, COUNT(*) AS n FROM "StoryEvent" WHERE "createdAt" >= ${since} GROUP BY 1, 2 ORDER BY 1`,
    ]);

    const totals = { ...zero(), visitors: Number(visitors[0]?.n ?? 0) };
    byType.forEach((r) => (totals[r.type] = r._count._all));
    const previous = zero();
    prevByType.forEach((r) => (previous[r.type] = r._count._all));

    // daily series with every day present
    const dayMap = new Map<string, { date: string } & Counts>();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
      dayMap.set(d, { date: d, ...zero() });
    }
    daily.forEach((r) => {
      const d = new Date(r.day).toISOString().slice(0, 10);
      const row = dayMap.get(d);
      if (row && STORY_EVENT_TYPES.includes(r.type)) row[r.type] = Number(r.n);
    });

    const ids = [...new Set(perStory.map((r) => r.articleId))];
    const arts = ids.length ? await db.article.findMany({ where: { id: { in: ids } }, select: { id: true, headline: true, slug: true, category: true, publishedAt: true } }) : [];
    const artBy = new Map(arts.map((a) => [a.id, a]));
    const visBy = new Map(perStoryVisitors.map((r) => [r.articleId, Number(r.n)]));
    const storyMap = new Map<string, StoryStats>();
    perStory.forEach((r) => {
      const a = artBy.get(r.articleId);
      if (!a) return;
      const s = storyMap.get(r.articleId) ?? { articleId: a.id, headline: a.headline, slug: a.slug, category: a.category, publishedAt: a.publishedAt?.toISOString() ?? null, visitors: visBy.get(a.id) ?? 0, ...zero() };
      s[r.type] = r._count._all;
      storyMap.set(r.articleId, s);
    });

    const rank = <T extends { views: number }>(list: T[]) => list.sort((x, y) => y.views - x.views).slice(0, 12);

    return {
      enabled: true,
      days,
      totals,
      previous,
      daily: [...dayMap.values()],
      stories: [...storyMap.values()].sort((a, b) => b.VIEW - a.VIEW),
      countries: rank(countries.map((r) => ({ country: r.country || "Unknown", views: r._count._all }))),
      devices: rank(devices.map((r) => ({ device: r.device || "Unknown", views: r._count._all }))),
      referrers: rank(referrers.map((r) => ({ referrer: r.referrer || "Direct", views: r._count._all }))),
    };
  } catch (err) {
    console.warn("[analytics] report failed:", (err as Error).message);
    return emptyReport(days, false);
  }
}

/** Per-story totals for the editorial queue. */
export async function getStoryTotals(): Promise<Record<string, Counts>> {
  if (!prisma) return {};
  try {
    const rows = await prisma.storyEvent.groupBy({ by: ["articleId", "type"], _count: { _all: true } });
    const out: Record<string, Counts> = {};
    rows.forEach((r) => ((out[r.articleId] ??= zero())[r.type] = r._count._all));
    return out;
  } catch {
    return {};
  }
}
