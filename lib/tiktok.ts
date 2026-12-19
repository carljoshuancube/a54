/**
 * Daily TikTok business-news videos for the Library carousel.
 * Once a day the refresh job searches TikTok (via the Apify TikTok Scraper, APIFY_TOKEN)
 * for African business news from the past week and keeps the 10 newest videos that
 * have not been shown before. The carousel always shows the latest day's 10.
 * Videos play in TikTok's own embedded player; covers come from TikTok's oEmbed.
 */
import { prisma } from "./prisma";

export interface Video {
  id: string;
  url: string;
  author: string;
  authorName: string;
  caption: string;
  durationSec: number | null;
  plays: number;
  postedAt: string;
  day: string;
  rank: number;
}

export const VIDEOS_PER_DAY = 10;
export const TIKTOK_QUERIES = ["Africa business news", "African economy", "Nigeria business news", "Kenya business news", "South Africa business news", "Zimbabwe business news"];

/** Today's date in Lusaka (yyyy-mm-dd). */
export const dayKey = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lusaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

export const tiktokEnabled = () => Boolean(process.env.APIFY_TOKEN);

interface ApifyItem {
  id?: string;
  text?: string;
  createTimeISO?: string;
  webVideoUrl?: string;
  playCount?: number;
  isAd?: boolean;
  isSlideshow?: boolean;
  isSponsored?: boolean;
  searchQuery?: string;
  authorMeta?: { name?: string; nickName?: string };
  videoMeta?: { duration?: number; coverUrl?: string };
}

const toVideo = (v: { id: string; url: string; author: string; authorName: string; caption: string; durationSec: number | null; plays: number; postedAt: Date; day: string; rank: number }): Video => ({ ...v, postedAt: v.postedAt.toISOString() });

/** The newest day's videos (the carousel). */
export async function getVideos(): Promise<{ day: string | null; videos: Video[] }> {
  if (!prisma) return { day: null, videos: [] };
  try {
    const last = await prisma.tikTokVideo.findFirst({ orderBy: { day: "desc" }, select: { day: true } });
    if (!last) return { day: null, videos: [] };
    const rows = await prisma.tikTokVideo.findMany({ where: { day: last.day }, orderBy: { rank: "asc" } });
    return { day: last.day, videos: rows.map(toVideo) };
  } catch (e) {
    console.warn("[tiktok] read failed:", (e as Error).message);
    return { day: null, videos: [] };
  }
}

export async function getVideo(id: string) {
  if (!prisma) return null;
  return prisma.tikTokVideo.findUnique({ where: { id } }).catch(() => null);
}

async function searchTikTok(token: string): Promise<ApifyItem[]> {
  const res = await fetch(`https://api.apify.com/v2/acts/clockworks~tiktok-scraper/run-sync-get-dataset-items?timeout=240&maxTotalChargeUsd=0.4`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    signal: AbortSignal.timeout(280_000),
    body: JSON.stringify({ searchQueries: TIKTOK_QUERIES, searchSection: "/video", resultsPerPage: 5, videoSearchDateFilter: "PAST_WEEK", shouldDownloadCovers: false, shouldDownloadVideos: false }),
  });
  if (!res.ok) throw new Error(`Apify ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as ApifyItem[];
}

/** Pick up to 10 new videos: newest first, no ads or slideshows, at most 2 per account. */
export function pickVideos(items: ApifyItem[], alreadyShown: Set<string>) {
  const perAuthor = new Map<string, number>();
  const seen = new Set<string>();
  return items
    .filter((i) => i.id && i.webVideoUrl && i.createTimeISO && !i.isAd && !i.isSponsored && !i.isSlideshow && !alreadyShown.has(i.id))
    .sort((a, b) => b.createTimeISO!.localeCompare(a.createTimeISO!))
    .filter((i) => {
      if (seen.has(i.id!)) return false;
      seen.add(i.id!);
      const a = i.authorMeta?.name ?? "";
      const n = perAuthor.get(a) ?? 0;
      if (n >= 2) return false;
      perAuthor.set(a, n + 1);
      return true;
    })
    .slice(0, VIDEOS_PER_DAY);
}

/** Store today's set. Safe to run more than once a day: without force it keeps the existing set. */
export async function refreshDaily({ force = false }: { force?: boolean } = {}) {
  if (!prisma) throw new Error("No database connected");
  const token = process.env.APIFY_TOKEN;
  if (!token) throw new Error("APIFY_TOKEN is not set");
  const day = dayKey();
  const existing = await prisma.tikTokVideo.count({ where: { day } });
  if (existing && !force) return { day, added: 0, skipped: true };

  const items = await searchTikTok(token);
  const shown = new Set((await prisma.tikTokVideo.findMany({ where: { NOT: { day } }, select: { id: true } })).map((r) => r.id));
  const picks = pickVideos(items, shown);
  if (!picks.length) return { day, added: 0, skipped: false };

  await prisma.$transaction([
    prisma.tikTokVideo.deleteMany({ where: { day } }),
    ...picks.map((i, rank) =>
      prisma!.tikTokVideo.upsert({
        where: { id: i.id! },
        update: { day, rank },
        create: {
          id: i.id!,
          url: i.webVideoUrl!,
          author: i.authorMeta?.name ?? "",
          authorName: i.authorMeta?.nickName ?? i.authorMeta?.name ?? "",
          caption: (i.text ?? "").slice(0, 600),
          coverUrl: i.videoMeta?.coverUrl ?? null,
          durationSec: i.videoMeta?.duration ?? null,
          plays: i.playCount ?? 0,
          postedAt: new Date(i.createTimeISO!),
          day,
          rank,
          query: i.searchQuery ?? null,
        },
      }),
    ),
  ]);
  return { day, added: picks.length, skipped: false };
}
