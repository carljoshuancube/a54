/**
 * a54 seed — populates PostgreSQL with 54 countries (macro + cross-border rules),
 * 15 exchanges, ~90 listed stocks, 8 commodities, policy feed, broker directory,
 * 12 mortgage profiles and 4 published market-analysis articles.
 *
 *   npx prisma db seed
 */
import { PrismaClient, type Prisma, type Sector as DbSector } from "@prisma/client";
import { BROKERS } from "../lib/data/brokers";
import { COMMODITIES } from "../lib/data/commodities";
import { COUNTRIES } from "../lib/data/countries";
import { EXCHANGES } from "../lib/data/exchanges";
import { rulesFor } from "../lib/data/investment-rules";
import { MORTGAGE_PROFILES } from "../lib/data/mortgage";
import { POLICY_UPDATES } from "../lib/data/policy";
import { STOCKS } from "../lib/data/stocks";
import { buildSeedArticles } from "../lib/repo";
import type { Sector } from "../lib/types";

const prisma = new PrismaClient();

const SECTOR: Record<Sector, DbSector> = {
  Banking: "BANKING",
  Telecoms: "TELECOMS",
  Mining: "MINING",
  Agriculture: "AGRICULTURE",
  Energy: "ENERGY",
  "Consumer Goods": "CONSUMER_GOODS",
};

async function main() {
  console.log("🌍  Seeding a54…");

  // Clean slate (children first)
  await prisma.$transaction([
    prisma.article.deleteMany(),
    prisma.stock.deleteMany(),
    prisma.exchange.deleteMany(),
    prisma.policyUpdate.deleteMany(),
    prisma.broker.deleteMany(),
    prisma.mortgageProfile.deleteMany(),
    prisma.commodity.deleteMany(),
    prisma.country.deleteMany(),
  ]);

  // Countries + investment rules
  const countryId = new Map<string, string>();
  for (const c of COUNTRIES) {
    const r = rulesFor(c);
    const row = await prisma.country.create({
      data: {
        slug: c.slug, name: c.name, iso2: c.iso2, flag: c.flag, capital: c.capital, bloc: c.bloc, currency: c.currency,
        fxRegime: c.fxRegime, policyRate: c.policyRate, inflation: c.inflation, sovereignRating: c.sovereignRating,
        gdpUsdBn: c.gdpUsdBn, centralBank: c.centralBank, papss: c.papss, exchangeCode: c.exchangeCode,
        kycDocuments: r.kycDocuments, csdName: r.csdName, csdAccountRules: r.csdAccountRules, foreignOwnershipCap: r.foreignOwnershipCap,
        repatriation: r.repatriation, repatriationDocument: r.repatriationDocument, dividendWhtResident: r.dividendWhtResident,
        dividendWhtNonResident: r.dividendWhtNonResident, capitalGainsTax: r.capitalGainsTax, settlementCycle: r.settlementCycle,
        diasporaNotes: r.diasporaNotes, rulesVerified: r.verified,
      },
    });
    countryId.set(c.slug, row.id);
  }
  console.log(`   ✓ ${COUNTRIES.length} countries`);

  // Exchanges + stocks
  const exchangeId = new Map<string, string>();
  for (const e of EXCHANGES) {
    const row = await prisma.exchange.create({
      data: {
        code: e.code, name: e.name, city: e.city, currency: e.currency, indexName: e.indexName, indexValue: e.indexValue,
        change24h: e.change24h, ytdLocal: e.ytdLocal, marketCapUsdBn: e.marketCapUsdBn, listings: e.listings,
        openTime: e.open, closeTime: e.close, utcOffset: e.utcOffset, settlement: e.settlement, website: e.website,
        countryId: countryId.get(e.countrySlug)!,
      },
    });
    exchangeId.set(e.code, row.id);
  }
  await prisma.stock.createMany({
    data: STOCKS.map((s) => ({
      ticker: s.ticker, name: s.name, sector: SECTOR[s.sector], currency: s.currency, price: s.price, change24h: s.change24h,
      ytd: s.ytd, marketCapUsdM: s.marketCapUsdM, dividendYield: s.dividendYield, peRatio: s.peRatio, volume: BigInt(s.volume),
      exchangeId: exchangeId.get(s.exchangeCode)!,
    })),
  });
  console.log(`   ✓ ${EXCHANGES.length} exchanges, ${STOCKS.length} stocks`);

  await prisma.commodity.createMany({
    data: COMMODITIES.map((c) => ({ symbol: c.symbol, name: c.name, unit: c.unit, price: c.price, change24h: c.change24h, change30d: c.change30d, history: c.history, topProducers: c.topProducers, linkedTickers: c.linkedTickers, note: c.note })),
  });
  console.log(`   ✓ ${COMMODITIES.length} commodities`);

  await prisma.policyUpdate.createMany({
    data: POLICY_UPDATES.map((p) => ({ date: new Date(p.date), category: p.category, title: p.title, summary: p.summary, impact: p.impact.toUpperCase() as "POSITIVE" | "NEUTRAL" | "NEGATIVE", countryId: countryId.get(p.countrySlug)! })),
  });
  console.log(`   ✓ ${POLICY_UPDATES.length} policy updates`);

  await prisma.broker.createMany({
    data: BROKERS.map((b) => ({ name: b.name, type: b.type, regulator: b.regulator, minDepositUsd: b.minDepositUsd, feeStructure: b.feeStructure, assetClasses: b.assetClasses, diasporaFriendly: b.diasporaFriendly, onboardingUrl: b.onboardingUrl, countryId: countryId.get(b.countrySlug)! })),
  });
  console.log(`   ✓ ${BROKERS.length} brokers`);

  for (const m of MORTGAGE_PROFILES) {
    await prisma.mortgageProfile.create({
      data: {
        currency: m.currency, localRate: m.localRate, usdRate: m.usdRate, usdOnly: m.usdOnly, arrangementFeePct: m.arrangementFeePct,
        legalFeesPct: m.legalFeesPct, valuationFeeUsd: m.valuationFeeUsd, stampDutyPct: m.stampDutyPct,
        stampDutyBrackets: (m.stampDutyBrackets as unknown as Prisma.InputJsonValue) ?? undefined,
        maxLtvResident: m.maxLtv.RESIDENT, maxLtvDiaspora: m.maxLtv.DIASPORA, maxLtvForeign: m.maxLtv.FOREIGN,
        spreadResident: m.rateSpread.RESIDENT, spreadDiaspora: m.rateSpread.DIASPORA, spreadForeign: m.rateSpread.FOREIGN,
        maxTenureYears: m.maxTenureYears, notes: m.notes, countryId: countryId.get(m.countrySlug)!,
      },
    });
  }
  console.log(`   ✓ ${MORTGAGE_PROFILES.length} mortgage profiles`);

  const articles = await buildSeedArticles();
  for (const a of articles) {
    await prisma.article.create({
      data: {
        slug: a.slug, headline: a.headline, dek: a.dek, category: a.category, countryTags: a.countryTags, sectorTags: a.sectorTags,
        tickers: a.tickers, body: a.body, tables: a.tables as unknown as Prisma.InputJsonValue, takeaways: a.takeaways,
        readingMinutes: a.readingMinutes, status: "PUBLISHED", source: a.source, author: a.author, publishedAt: new Date(a.publishedAt!),
      },
    });
  }
  console.log(`   ✓ ${articles.length} published articles`);
  console.log("✅  Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
