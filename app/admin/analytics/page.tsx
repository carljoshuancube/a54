import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";
import { AnalyticsChart } from "@/components/AnalyticsChart";
import { PageHeader } from "@/components/ui";
import { getAnalytics } from "@/lib/analytics";
import { COUNTRIES } from "@/lib/data/countries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Analytics", robots: { index: false } };
export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90] as const;
const NAMES = new Map(COUNTRIES.map((c) => [c.iso2.toUpperCase(), `${c.flag} ${c.name}`]));
const countryName = (code: string) => {
  if (code === "Unknown") return "Unknown";
  if (NAMES.has(code)) return NAMES.get(code)!;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

function delta(now: number, before: number) {
  if (!before) return now ? "new" : "—";
  const d = ((now - before) / before) * 100;
  return `${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(0)}%`;
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const sp = await searchParams;
  const days = RANGES.includes(Number(sp.days) as (typeof RANGES)[number]) ? Number(sp.days) : 30;
  const r = await getAnalytics(days);
  const readRate = r.totals.VIEW ? (r.totals.READ / r.totals.VIEW) * 100 : 0;
  const maxCountry = Math.max(1, ...r.countries.map((c) => c.views));
  const maxRef = Math.max(1, ...r.referrers.map((c) => c.views));
  const devTotal = r.devices.reduce((s, d) => s + d.views, 0) || 1;

  const tiles = [
    { label: "Views", value: r.totals.VIEW, prev: r.previous.VIEW },
    { label: "Readers", value: r.totals.visitors, prev: null },
    { label: "Full reads", value: r.totals.READ, prev: r.previous.READ, sub: `${readRate.toFixed(0)}% of views` },
    { label: "Shares", value: r.totals.SHARE, prev: r.previous.SHARE },
    { label: "Listens", value: r.totals.LISTEN, prev: r.previous.LISTEN },
  ];

  return (
    <>
      <PageHeader kicker="a54 back end" title="Story analytics">
        Who is reading, what they finish, share and listen to, and where they are. Views and reads count once per reader per visit; bots are left out.
      </PageHeader>
      <AdminNav active="analytics" />

      {!r.enabled && <p className="mb-5 rounded-2xl bg-down/10 px-4 py-3 text-sm text-down">Analytics needs the database. Connect DATABASE_URL and redeploy.</p>}

      <div className="mb-5 flex gap-1.5">
        {RANGES.map((d) => (
          <Link key={d} href={`/admin/analytics?days=${d}`} className={cn("pill", d === days && "pill-active")}>Last {d} days</Link>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        {tiles.map((t) => (
          <div key={t.label} className="card p-4">
            <p className="label mb-1">{t.label}</p>
            <p className="text-2xl font-semibold tabular-nums">{t.value.toLocaleString()}</p>
            <p className="mt-0.5 text-xs text-muted">{t.sub ?? (t.prev === null ? `unique, last ${days} days` : `${delta(t.value, t.prev)} vs previous ${days} days`)}</p>
          </div>
        ))}
      </div>

      <section className="card mb-5">
        <p className="mb-3 font-semibold">Daily activity</p>
        <AnalyticsChart data={r.daily} />
      </section>

      <section className="card mb-5 overflow-x-auto">
        <p className="mb-3 font-semibold">Stories</p>
        {r.stories.length ? (
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="pb-2 font-semibold">Story</th>
                <th className="pb-2 text-right font-semibold">Views</th>
                <th className="pb-2 text-right font-semibold">Readers</th>
                <th className="pb-2 text-right font-semibold">Reads</th>
                <th className="pb-2 text-right font-semibold">Read rate</th>
                <th className="pb-2 text-right font-semibold">Shares</th>
                <th className="pb-2 text-right font-semibold">Listens</th>
              </tr>
            </thead>
            <tbody>
              {r.stories.map((s) => (
                <tr key={s.articleId} className="border-t border-line/40">
                  <td className="py-2.5 pr-3">
                    <Link href={`/news/${s.slug}`} target="_blank" className="font-medium hover:text-accent">{s.headline}</Link>
                    <span className="block text-[11px] text-muted">{s.category}</span>
                  </td>
                  <td className="text-right tabular-nums">{s.VIEW.toLocaleString()}</td>
                  <td className="text-right tabular-nums">{s.visitors.toLocaleString()}</td>
                  <td className="text-right tabular-nums">{s.READ.toLocaleString()}</td>
                  <td className="text-right tabular-nums">{s.VIEW ? `${((s.READ / s.VIEW) * 100).toFixed(0)}%` : "—"}</td>
                  <td className="text-right tabular-nums">{s.SHARE.toLocaleString()}</td>
                  <td className="text-right tabular-nums">{s.LISTEN.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="py-6 text-center text-sm text-muted">No reader activity yet in this period. Numbers appear as soon as people open stories.</p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card">
          <p className="mb-3 font-semibold">Countries</p>
          <ul className="space-y-2 text-sm">
            {r.countries.map((c) => (
              <li key={c.country}>
                <div className="flex justify-between"><span>{countryName(c.country)}</span><span className="tabular-nums text-muted">{c.views}</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-ink/10"><div className="h-full rounded-full bg-accent" style={{ width: `${(c.views / maxCountry) * 100}%` }} /></div>
              </li>
            ))}
            {!r.countries.length && <li className="text-muted">No data yet.</li>}
          </ul>
        </section>
        <section className="card">
          <p className="mb-3 font-semibold">Devices</p>
          <ul className="space-y-2 text-sm">
            {r.devices.map((d) => (
              <li key={d.device} className="flex justify-between"><span>{d.device}</span><span className="tabular-nums text-muted">{((d.views / devTotal) * 100).toFixed(0)}% · {d.views}</span></li>
            ))}
            {!r.devices.length && <li className="text-muted">No data yet.</li>}
          </ul>
        </section>
        <section className="card">
          <p className="mb-3 font-semibold">Where readers came from</p>
          <ul className="space-y-2 text-sm">
            {r.referrers.map((c) => (
              <li key={c.referrer}>
                <div className="flex justify-between"><span>{c.referrer}</span><span className="tabular-nums text-muted">{c.views}</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-ink/10"><div className="h-full rounded-full bg-accent-2" style={{ width: `${(c.views / maxRef) * 100}%` }} /></div>
              </li>
            ))}
            {!r.referrers.length && <li className="text-muted">No data yet.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
