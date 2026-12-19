/**
 * One-time load of the "21-Day African Investor Series" articles (as drafts).
 * Runs during the build after the schema sync. Recorded in SeedLog, so it never
 * runs again — articles deleted or edited later in the back end stay that way.
 */
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const KEY = "investor-series-21-day-v1";
const prisma = new PrismaClient();

try {
  if (await prisma.seedLog.findUnique({ where: { key: KEY } })) {
    console.log("[seed-series] already loaded — skipping");
  } else {
    const data = JSON.parse(readFileSync(new URL("../data/investor-series.json", import.meta.url), "utf8"));
    const base = Date.now();
    const rows = data.articles.map((a) => {
      // Day 1 shows at the top of the editor's list
      const at = new Date(base - a.day * 60_000);
      return {
        id: a.id,
        slug: a.slug,
        headline: a.headline,
        dek: a.dek,
        category: data.category,
        countryTags: [],
        sectorTags: [],
        tickers: [],
        body: a.body,
        tables: [],
        takeaways: [],
        readingMinutes: a.readingMinutes,
        status: "DRAFT",
        source: "EDITOR",
        author: data.author,
        coverImage: a.coverImage,
        createdAt: at,
        updatedAt: at,
      };
    });
    const r = await prisma.article.createMany({ data: rows, skipDuplicates: true });
    await prisma.seedLog.create({ data: { key: KEY } });
    console.log(`[seed-series] added ${r.count} of ${rows.length} articles as drafts`);
  }
} catch (e) {
  console.warn("[seed-series] skipped:", e.message);
} finally {
  await prisma.$disconnect();
}
