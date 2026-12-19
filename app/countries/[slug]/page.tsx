import { ArrowLeft, ArrowUpRight, BadgeCheck, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/news";
import { Delta, SectionHeader, Stat, StatusBadge, Tag } from "@/components/ui";
import { COUNTRIES } from "@/lib/data/countries";
import { fmtDate, fmtNumber, fmtPct, fmtPrice } from "@/lib/format";
import { getExchanges, getFx, getStocks } from "@/lib/market-data";
import { getBrokers, getCountry, getInvestmentRules, getMortgageProfiles, getPolicyUpdates, listArticles } from "@/lib/repo";
import { BLOC_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";

export const revalidate = 300;

export function generateStaticParams() {
  return COUNTRIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getCountry((await params).slug);
  return { title: c ? `${c.name} — investment profile` : "Country" };
}

export default async function CountryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const country = await getCountry(slug);
  if (!country) notFound();

  const [rules, policy, brokers, exchanges, stocks, fx, profiles, news] = await Promise.all([
    getInvestmentRules(slug),
    getPolicyUpdates(slug),
    getBrokers(slug),
    getExchanges(),
    getStocks({ country: slug }),
    getFx(),
    getMortgageProfiles(),
    listArticles({ status: "PUBLISHED", country: slug, limit: 4 }),
  ]);

  const ex = exchanges.filter((e) => e.countrySlug === slug);
  const q = fx.find((f) => f.code === country.currency);
  const real = country.policyRate !== null ? country.policyRate - country.inflation : null;
  const hasMortgage = profiles.some((p) => p.countrySlug === slug);
  const topStocks = [...stocks].sort((a, b) => b.marketCapUsdM - a.marketCapUsdM).slice(0, 8);

  const checklist = rules
    ? [
        { label: "Central securities depository", value: rules.csdName, note: rules.csdAccountRules },
        { label: "Foreign ownership caps", value: rules.foreignOwnershipCap },
        { label: "Capital repatriation", value: rules.repatriationDocument, note: rules.repatriation },
        { label: "Dividend withholding tax", value: `${rules.dividendWhtResident}% resident · ${rules.dividendWhtNonResident}% non-resident` },
        { label: "Capital gains", value: rules.capitalGainsTax },
        { label: "Settlement cycle", value: rules.settlementCycle },
        { label: "PAPSS (Pan-African Payment & Settlement System)", value: rules.papss ? "Available — instant intra-African settlement in local currency" : "Not yet connected" },
      ]
    : [];

  return (
    <>
      <Link href="/countries" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All 54 countries</Link>

      <header className="card-accent mb-5">
        <div className="flex flex-wrap items-center gap-5">
          <span className="text-6xl leading-none">{country.flag}</span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">{BLOC_LABELS[country.bloc]}</p>
            <h1 className="h-display text-4xl md:text-5xl">{country.name}</h1>
            <p className="mt-1 text-sm text-white/80">{country.capital} · {country.centralBank} · GDP ${fmtNumber(country.gdpUsdBn, 1)}bn</p>
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            {ex.map((e) => <span key={e.code} className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold backdrop-blur">{e.code}</span>)}
            {hasMortgage && <Link href={`/tools/mortgage-calculator?countries=${slug}`} className="btn-light">Mortgage rates <ArrowUpRight className="h-4 w-4" /></Link>}
          </div>
        </div>
      </header>

      {/* 1. Macro & policy scorecard */}
      <section className="card">
        <SectionHeader kicker="1 · Macro & policy scorecard" title="Monetary and FX conditions" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Stat label="Policy rate" value={country.policyRate !== null ? `${country.policyRate}%` : "n/a"} sub={country.centralBank} />
          <Stat label="Inflation" value={`${country.inflation}%`} sub="CPI y/y" />
          <Stat label="Real rate" value={<span className={real === null ? "" : real >= 0 ? "text-up" : "text-down"}>{real === null ? "n/a" : fmtPct(real)}</span>} sub="Policy − CPI" />
          <Stat label="Currency" value={country.currency} sub={q ? `${fmtNumber(q.perUsd)} per USD` : undefined} />
          <Stat label="FX regime" value={<span className="text-base">{country.fxRegime}</span>} sub={q ? <>YTD vs USD <Delta value={q.ytdChange} digits={1} icon={false} /></> : undefined} />
          <Stat label="Sovereign rating" value={country.sovereignRating} sub="Long-term FX" />
        </div>

        <h3 className="mb-3 mt-6 text-sm font-semibold">Recent government & central bank policy</h3>
        {policy.length ? (
          <ol className="relative space-y-4 border-l border-line/60 pl-5">
            {policy.map((p) => (
              <li key={p.id} className="relative">
                <span className={cn("absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-surface", p.impact === "Positive" ? "bg-up" : p.impact === "Negative" ? "bg-down" : "bg-muted")} />
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span>{fmtDate(p.date)}</span>
                  <Tag>{p.category}</Tag>
                  <Tag tone={p.impact === "Positive" ? "up" : p.impact === "Negative" ? "down" : "default"}>{p.impact}</Tag>
                </div>
                <p className="mt-1 font-medium">{p.title}</p>
                <p className="text-sm text-muted">{p.summary}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted">No recent policy actions recorded for {country.name}.</p>
        )}
      </section>

      {ex.length > 0 && (
        <section className="card mt-5">
          <SectionHeader kicker="Local market" title={ex.map((e) => e.name).join(" & ")} />
          <div className="grid gap-3 md:grid-cols-2">
            {ex.map((e) => (
              <div key={e.code} className="rounded-2xl border border-line/50 bg-canvas/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{e.indexName}</p>
                  <StatusBadge status={e.status} />
                </div>
                <p className="mt-2 text-3xl font-light tabular-nums">{fmtNumber(e.indexValue)}</p>
                <div className="mt-1 flex gap-4 text-sm">
                  <span>24h <Delta value={e.change24h} /></span>
                  <span>YTD {e.currency} <Delta value={e.ytdLocal} digits={1} icon={false} /></span>
                  <span>YTD USD <Delta value={e.ytdUsd} digits={1} icon={false} /></span>
                </div>
                <p className="mt-2 text-xs text-muted">Trading {e.open}–{e.close} local · Settlement {e.settlement} · {e.listings} listings</p>
              </div>
            ))}
          </div>
          {topStocks.length > 0 && (
            <div className="-mx-2 mt-4 overflow-x-auto">
              <table className="table-a54">
                <thead><tr><th>Ticker</th><th>Company</th><th>Sector</th><th className="text-right">Price</th><th className="text-right">24h</th><th className="text-right">YTD</th></tr></thead>
                <tbody>
                  {topStocks.map((s) => (
                    <tr key={s.ticker}>
                      <td className="font-semibold">{s.ticker}</td><td className="text-muted">{s.name}</td><td className="text-muted">{s.sector}</td>
                      <td className="text-right">{s.currency} {fmtPrice(s.price)}</td><td className="text-right"><Delta value={s.change24h} /></td><td className="text-right"><Delta value={s.ytd} digits={1} icon={false} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* 2. Cross-border requirements */}
      {rules && (
        <section className="card mt-5">
          <SectionHeader
            kicker="2 · Cross-border investment requirements"
            title="Foreign & diaspora investor checklist"
            action={rules.verified ? <Tag tone="up"><BadgeCheck className="mr-1 h-3.5 w-3.5" /> Country-verified rules</Tag> : <Tag><ShieldAlert className="mr-1 h-3.5 w-3.5" /> Regional-bloc defaults — verify locally</Tag>}
          />
          <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
            <div className="rounded-2xl border border-line/50 bg-canvas/40 p-4">
              <p className="label">KYC / AML documents</p>
              <ul className="space-y-2 text-sm">
                {rules.kycDocuments.map((d) => (
                  <li key={d} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{d}</li>
                ))}
              </ul>
            </div>
            <dl className="divide-y divide-line/40 rounded-2xl border border-line/50">
              {checklist.map((r) => (
                <div key={r.label} className="grid gap-1 p-4 sm:grid-cols-[200px_1fr]">
                  <dt className="text-sm text-muted">{r.label}</dt>
                  <dd className="text-sm">
                    <span className="font-medium">{r.value}</span>
                    {r.note && <span className="mt-0.5 block text-xs text-muted">{r.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="mt-4 flex gap-2 rounded-2xl bg-accent/[0.07] p-4 text-sm"><Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{rules.diasporaNotes}</p>
        </section>
      )}

      {/* 3. Brokers */}
      <section className="card mt-5">
        <SectionHeader kicker="3 · Licensed local brokers" title="Brokers & investing apps" />
        {brokers.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {brokers.map((b) => (
              <div key={b.id} className="flex flex-col rounded-2xl border border-line/50 bg-canvas/40 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{b.name}</p>
                    <p className="text-xs text-muted">{b.type} · regulated by {b.regulator}</p>
                  </div>
                  {b.diasporaFriendly && <Tag tone="accent">Diaspora</Tag>}
                </div>
                <dl className="mt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between gap-2"><dt className="text-muted">Min. deposit</dt><dd className="font-medium">{b.minDepositUsd === 0 ? "None" : `$${b.minDepositUsd}`}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted">Fees</dt><dd className="text-right">{b.feeStructure}</dd></div>
                </dl>
                <div className="mt-3 flex flex-wrap gap-1.5">{b.assetClasses.map((a) => <Tag key={a}>{a}</Tag>)}</div>
                <a href={b.onboardingUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-4 w-full">Start onboarding <ArrowUpRight className="h-4 w-4" /></a>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            No vetted brokers listed for {country.name} yet.{" "}
            {country.exchangeCode ? `Find licensed members via the ${country.exchangeCode} member directory.` : "Consider access via a regional exchange."}
          </p>
        )}
      </section>

      {news.length > 0 && (
        <section className="card mt-5">
          <SectionHeader kicker="Newsroom" title={`Latest on ${country.name}`} />
          <div className="grid gap-3 md:grid-cols-2">{news.map((a) => <ArticleCard key={a.id} article={a} variant="lead" />)}</div>
        </section>
      )}
    </>
  );
}
