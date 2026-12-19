# a54 — Pan-African Financial Intelligence Terminal

a54 covers all 54 African countries. It has a markets terminal, a commodity correlation board, an automated newsroom, a cross-border investment matrix for every country and a mortgage comparison calculator for up to four countries at once.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Recharts · Lucide · PostgreSQL + Prisma

The app **runs without any setup**. If `DATABASE_URL` is unset, it reads from the built-in seed dataset and keeps new articles in memory. Live providers (Mansa API, MyStocks Africa, Claude) switch on when you add their keys.

---

## 1. Quick start

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env          # fill in what you have — every key is optional

# 3a. Run immediately on seed data (no database)
npm run dev                   # → http://localhost:3000

# 3b. …or with PostgreSQL
docker run -d --name a54-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=a54 -p 5432:5432 postgres:16
npx prisma migrate dev --name init   # creates tables + generates client
npx prisma db seed                   # 54 countries, 15 exchanges, ~90 stocks, 8 commodities,
                                     # policy feed, 33 brokers, 12 mortgage profiles, 4 articles
npm run dev
```

Production: `npm run build && npm start`. On Vercel, set the env vars in the dashboard and run `npx prisma migrate deploy` during the build.

## 2. Connecting live data

| Variable | What it switches on |
|---|---|
| `MANSA_API_KEY`, `MANSA_API_BASE_URL` | Live index levels and stock quotes. Default base: `https://www.mansaapi.com/api/v1`; uses `/markets/exchanges` and `/markets/exchanges/{code}/stocks` |
| `MYSTOCKS_API_KEY`, `MYSTOCKS_API_BASE_URL` | Real sub-accounts and order routing through `POST /api/market`. Without a key it runs as a sandbox simulation |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | Claude writes the newsroom narrative. The engine's data tables are always kept as the ground truth |
| `ADMIN_USER`, `ADMIN_PASSWORD` | HTTP Basic Auth on `/admin/*` and on the write APIs |
| `MARKET_CACHE_SECONDS` | How long provider responses are cached |

Check the request paths and response field names in `lib/market-data.ts` (`MANSA` / `MYSTOCKS` config objects) against your provider account docs. The mappers accept the common field-name variants. If a provider call fails, that dataset falls back to seed data.

## 3. Project structure

```
a54/
├── app/
│   ├── layout.tsx                    # fonts, theme boot script, app shell
│   ├── globals.css                   # theme tokens (accent × surface × light/dark)
│   ├── page.tsx                      # Home terminal: composite chart, FX wallet, movers, news, commodities
│   ├── markets/page.tsx              # Module A: league table, screener + watchlist, commodity board, FX desk
│   ├── news/page.tsx                 # Module B: editorial front page + live ticker sidebar
│   ├── news/[slug]/page.tsx          # Article page with tables, takeaways, mentioned stocks
│   ├── admin/editorial/page.tsx      # Module B CMS: generate, edit, publish/unpublish
│   ├── countries/page.tsx            # Module C: 54-country directory by bloc
│   ├── countries/[slug]/page.tsx     # Macro scorecard, policy timeline, cross-border checklist, brokers
│   ├── tools/mortgage-calculator/    # Module D: 4-country mortgage comparator
│   ├── api/generate-analysis/route.ts# POST/GET — snapshot → article
│   ├── api/articles/route.ts         # GET list · POST create
│   ├── api/articles/[id]/route.ts    # GET · PATCH (edit/publish) · DELETE
│   └── api/market/route.ts           # GET market snapshot · POST sub-account / order
├── components/
│   ├── Shell.tsx                     # sidebar, top bar, mobile nav
│   ├── ThemeProvider.tsx / ThemeCustomizer.tsx
│   ├── charts.tsx                    # Sparkline, CompositeChart, MoversBars
│   ├── markets.tsx                   # TickerStrip, ExchangeTable, StockScreener, CommodityBoard
│   ├── home.tsx                      # FxWallet
│   ├── news.tsx / LiveTickerSidebar.tsx
│   ├── CountryDirectory.tsx
│   ├── MortgageCalculator.tsx
│   ├── EditorialDesk.tsx
│   └── ui.tsx                        # Delta, StatusBadge, Stat, Tag, headers
├── lib/
│   ├── types.ts                      # domain model
│   ├── market-data.ts                # service layer: Mansa + MyStocks adapters, fallbacks, exchange clocks
│   ├── analysis-engine.ts            # deterministic editorial engine + Claude narrative
│   ├── mortgage.ts                   # amortization, LTV caps, progressive duty, DTI
│   ├── fx.ts / format.ts / utils.ts
│   ├── repo.ts                       # Prisma data access with seed/in-memory fallback
│   ├── prisma.ts
│   └── data/                         # seed datasets (countries, exchanges, stocks, commodities,
│                                     # fx, policy, investment rules, brokers, mortgage profiles)
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── middleware.ts                     # optional Basic Auth for the CMS
└── tailwind.config.ts                # colours wired to CSS variables
```

## 4. Theming

The design takes its cues from a dark, warm fintech dashboard: glassy rounded cards, an accent-gradient feature card, pill toggles and a green highlight bar. Click the **palette button** in the top bar to change:

- **Accent:** Copper (default), Emerald, Gold, Ocean, Rose, Violet, Kente
- **Dark surface:** Espresso (default), Graphite, Midnight
- **Mode:** dark or light (paper)

Your choice is saved in `localStorage` and applied before the first paint. To add a palette, add a `[data-accent="…"]` block in `globals.css` and an entry in `ACCENTS` in `ThemeProvider.tsx`.

## 5. API examples

```bash
# Draft a commodity story about platinum (saved to the review queue)
curl -X POST localhost:3000/api/generate-analysis -H 'content-type: application/json' \
  -d '{"kind":"COMMODITY","focusCommodity":"XPT"}'

# Preview a cross-border guide without saving
curl 'localhost:3000/api/generate-analysis?kind=CROSS_BORDER&country=ghana'

# Inject a custom policy change into the snapshot
curl -X POST localhost:3000/api/generate-analysis -H 'content-type: application/json' -d '{
  "kind":"POLICY","focusCountry":"zambia",
  "snapshot":{"policy":[{"id":"x","countrySlug":"zambia","date":"2026-12-10","category":"Mining",
  "title":"Copper royalty cut by 1pp","summary":"…","impact":"Positive"}]}}'

# Publish
curl -X PATCH localhost:3000/api/articles/<id> -H 'content-type: application/json' -d '{"status":"PUBLISHED"}'

# Sandbox order through MyStocks
curl -X POST localhost:3000/api/market -H 'content-type: application/json' \
  -d '{"action":"order","subAccountId":"sim_sa_1","exchange":"NSE","ticker":"SCOM","side":"BUY","quantity":100,"type":"MARKET"}'
```

## 6. Data notes

The seed figures are **indicative baselines**: policy rates, inflation, FX, index levels, prices, broker fees, mortgage rates and duties. They are there so every screen works out of the box. The policy feed is illustrative. Investment rules marked *Country-verified* cover 14 major markets. The other 40 countries use regional-bloc defaults and say so on their page. Before using any of it for real decisions, check it against the regulator, the central bank or a lender. Nothing in a54 is investment advice.

If you deploy without a database on serverless hosting, articles are kept in memory, so each instance holds its own copy. Connect PostgreSQL for a persistent newsroom.

## Newsroom back end

`/admin/editorial` — sign in from the **Back end** drawer in the dock (or You → Back end sign-in on phones) with `ADMIN_USER` / `ADMIN_PASSWORD`. Sessions last 14 days (signed cookie); HTTP Basic Auth still works for scripts.

- **Write with Gemini** — describe a story; Gemini drafts it (optionally checking facts with Google Search and/or using a54 market data). Needs `GEMINI_API_KEY`.
- **Market data engine** — data-led drafts with tables (Claude narrative when `ANTHROPIC_API_KEY` is set).
- **Story editor** — cover image, inline images, audio version, byline, category, featured flag, publish now or schedule.
- **Media uploads** — straight to Vercel Blob (`BLOB_READ_WRITE_TOKEN`), images and audio up to 60 MB.

`/admin/analytics` — views, unique readers, full reads, shares and listens per story; daily chart; countries (Vercel geo), devices and referrers. Events are recorded by `/api/track` into the `StoryEvent` table; bots are ignored and views/reads count once per reader per visit.
