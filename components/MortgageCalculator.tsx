"use client";

import { AlertTriangle, Plus, RotateCcw, SlidersHorizontal, Trophy, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtCompact, fmtMoney, fmtNumber } from "@/lib/format";
import { toFxTable } from "@/lib/fx";
import { computeMortgage, type LoanCurrency, type MortgageResult } from "@/lib/mortgage";
import { RESIDENCY_LABELS, type Country, type FxQuote, type MortgageProfile, type Residency } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToken } from "./ThemeProvider";

const MAX = 4;
const SERIES = ["accent", "up", "accent-2", "muted"] as const;

type Override = Partial<Pick<MortgageProfile, "localRate" | "usdRate" | "arrangementFeePct" | "legalFeesPct" | "stampDutyPct" | "maxTenureYears">> & { maxLtv?: Partial<Record<Residency, number>>; rateSpread?: Partial<Record<Residency, number>> };

function NumberField({ label, value, onChange, step = 0.1, min = 0, max, suffix }: { label: string; value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; suffix?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input type="number" className="input pr-10" value={Number.isFinite(value) ? value : ""} step={step} min={min} max={max} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
        {suffix && <span className="pointer-events-none absolute right-3.5 top-2.5 text-sm text-muted">{suffix}</span>}
      </div>
    </label>
  );
}

export function MortgageCalculator({ profiles, countries, fx, initialSelection }: { profiles: MortgageProfile[]; countries: Country[]; fx: FxQuote[]; initialSelection: string[] }) {
  const fxTable = useMemo(() => toFxTable(fx), [fx]);
  const countryBy = useMemo(() => new Map(countries.map((c) => [c.slug, c])), [countries]);
  const available = profiles.map((p) => p.countrySlug);

  const [selected, setSelected] = useState<string[]>(() => {
    const init = initialSelection.filter((s) => available.includes(s));
    const fill = ["south-africa", "kenya", "nigeria", "ghana"].filter((s) => !init.includes(s));
    return [...init, ...fill].slice(0, MAX);
  });
  const [price, setPrice] = useState(150000);
  const [priceCurrency, setPriceCurrency] = useState("USD");
  const [downPct, setDownPct] = useState(20);
  const [tenure, setTenure] = useState(20);
  const [residency, setResidency] = useState<Residency>("DIASPORA");
  const [dti, setDti] = useState(33);
  const [loanCcy, setLoanCcy] = useState<Record<string, LoanCurrency>>({});
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [chart, setChart] = useState<"balance" | "split">("balance");
  const [splitCountry, setSplitCountry] = useState<string>(selected[0]);
  const [savedMsg, setSavedMsg] = useState("");

  const colors = [useToken(SERIES[0]), useToken(SERIES[1]), useToken(SERIES[2]), useToken(SERIES[3])];
  const muted = useToken("muted");
  const lineColor = useToken("line", 0.4);
  const accent = useToken("accent");
  const up = useToken("up");

  const effectiveProfile = (slug: string): MortgageProfile => {
    const base = profiles.find((p) => p.countrySlug === slug)!;
    const o = overrides[slug] ?? {};
    return {
      ...base,
      ...o,
      usdRate: o.usdRate !== undefined ? o.usdRate : base.usdRate,
      maxLtv: { ...base.maxLtv, ...o.maxLtv },
      rateSpread: { ...base.rateSpread, ...o.rateSpread },
    } as MortgageProfile;
  };

  const results: MortgageResult[] = useMemo(
    () => selected.map((slug) => computeMortgage(effectiveProfile(slug), loanCcy[slug] ?? "LOCAL", { price, priceCurrency, downPaymentPct: downPct, tenureYears: tenure, residency, dtiPct: dti }, fxTable)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, overrides, loanCcy, price, priceCurrency, downPct, tenure, residency, dti, fxTable],
  );

  const financeable = results.filter((r) => r.financeable);
  const cheapest = financeable.length ? financeable.reduce((a, b) => (b.costOfBorrowingUsd < a.costOfBorrowingUsd ? b : a)) : null;
  const lowest = (key: keyof MortgageResult) => {
    const vals = financeable.map((r) => r[key] as number);
    return vals.length ? Math.min(...vals) : null;
  };

  const balanceData = useMemo(() => {
    const years = Math.max(0, ...results.map((r) => r.tenureYears));
    return Array.from({ length: years + 1 }, (_, y) => {
      const row: Record<string, number> = { year: y };
      results.forEach((r) => {
        const loanUsd = r.scheduleUsd[0]?.openingBalance ?? 0;
        row[r.countrySlug] = y === 0 ? loanUsd : r.scheduleUsd[y - 1]?.closingBalance ?? 0;
      });
      return row;
    });
  }, [results]);

  const splitResult = results.find((r) => r.countrySlug === splitCountry) ?? results[0];

  const saveComparison = () => {
    try {
      const list = JSON.parse(localStorage.getItem("a54-mortgages") ?? "[]") as unknown[];
      list.unshift({
        id: Date.now().toString(36), at: new Date().toISOString(), countries: selected, price, priceCurrency, downPct, tenure, residency,
        cheapest: cheapest?.countrySlug ?? null, cheapestMonthlyUsd: cheapest ? Math.round(cheapest.monthlyPaymentUsd) : null,
      });
      localStorage.setItem("a54-mortgages", JSON.stringify(list.slice(0, 20)));
      setSavedMsg("Saved to You");
    } catch {
      setSavedMsg("Couldn't save in this browser");
    }
    setTimeout(() => setSavedMsg(""), 2500);
  };

  const add = (slug: string) => selected.length < MAX && !selected.includes(slug) && setSelected([...selected, slug]);
  const remove = (slug: string) => {
    setSelected(selected.filter((s) => s !== slug));
    if (splitCountry === slug) setSplitCountry(selected.find((s) => s !== slug) ?? "");
  };
  const setOv = (slug: string, patch: Override) => setOverrides((o) => ({ ...o, [slug]: { ...o[slug], ...patch, maxLtv: { ...o[slug]?.maxLtv, ...patch.maxLtv }, rateSpread: { ...o[slug]?.rateSpread, ...patch.rateSpread } } }));

  const priceCurrencies = ["USD", ...new Set(selected.map((s) => profiles.find((p) => p.countrySlug === s)!.currency))];
  const name = (slug: string) => countryBy.get(slug)?.name ?? slug;
  const flag = (slug: string) => countryBy.get(slug)?.flag ?? "";

  return (
    <div className="space-y-5">
      {/* Inputs */}
      <section className="card">
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <span className="label">Property purchase price</span>
              <div className="flex gap-2">
                <select className="input w-28 shrink-0" value={priceCurrency} onChange={(e) => setPriceCurrency(e.target.value)}>
                  {priceCurrencies.map((c) => <option key={c}>{c}</option>)}
                </select>
                <input type="number" className="input text-lg font-semibold" min={0} step={1000} value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))} />
              </div>
              <p className="mt-1.5 text-xs text-muted">
                ≈ {selected.map((s) => { const r = results.find((x) => x.countrySlug === s); return r ? fmtMoney(r.priceLocal, r.currency, { compact: true }) : ""; }).join(" · ")}
              </p>
            </div>
            <label className="block">
              <span className="label">Down payment · {downPct}%</span>
              <input type="range" min={0} max={90} step={1} value={downPct} onChange={(e) => setDownPct(Number(e.target.value))} className="w-full accent-[rgb(var(--accent))]" />
            </label>
            <label className="block">
              <span className="label">Loan tenure · {tenure} years</span>
              <input type="range" min={5} max={30} step={1} value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="w-full accent-[rgb(var(--accent))]" />
            </label>
            <label className="block">
              <span className="label">Debt-to-income limit · {dti}%</span>
              <input type="range" min={30} max={35} step={1} value={dti} onChange={(e) => setDti(Number(e.target.value))} className="w-full accent-[rgb(var(--accent))]" />
            </label>
          </div>
          <div>
            <span className="label">Buyer residency status</span>
            <div className="grid gap-2">
              {(Object.keys(RESIDENCY_LABELS) as Residency[]).map((r) => (
                <button key={r} onClick={() => setResidency(r)} className={cn("flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition", residency === r ? "border-accent bg-accent/10" : "border-line/60 hover:border-line")}>
                  <span className="font-medium">{RESIDENCY_LABELS[r]}</span>
                  <span className="text-xs text-muted">{r === "RESIDENT" ? "Highest LTV, base rate" : r === "DIASPORA" ? "Moderate LTV, small spread" : "Lowest LTV, widest spread"}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line/40 pt-4">
          <span className="label mb-0 mr-1">Comparing</span>
          {selected.map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5 rounded-full border border-line/60 bg-raised/70 py-1 pl-3 pr-1.5 text-sm">
              {flag(s)} {name(s)}
              <button aria-label={`Remove ${name(s)}`} onClick={() => remove(s)} className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-ink/10 hover:text-ink" disabled={selected.length <= 1}>
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
          {selected.length < MAX && (
            <div className="relative">
              <select className="input h-9 w-52 py-0 pl-8 text-sm" value="" onChange={(e) => add(e.target.value)}>
                <option value="">Add country…</option>
                {available.filter((s) => !selected.includes(s)).map((s) => <option key={s} value={s}>{flag(s)} {name(s)}</option>)}
              </select>
              <Plus className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted" />
            </div>
          )}
          <span className="ml-auto text-xs text-muted">{selected.length}/{MAX} selected</span>
        </div>
      </section>

      {/* Country result cards */}
      <section className={cn("grid gap-4", results.length >= 3 ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-2")}>
        {results.map((r, i) => {
          const p = effectiveProfile(r.countrySlug);
          const isBest = cheapest?.countrySlug === r.countrySlug;
          const pSplit = r.firstMonthPrincipal + r.firstMonthInterest || 1;
          return (
            <div key={r.countrySlug} className={cn("card flex flex-col", isBest && "border-up/60 ring-1 ring-up/40")}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-semibold"><span className="mr-1.5">{flag(r.countrySlug)}</span>{name(r.countrySlug)}</p>
                  <p className="text-xs text-muted">{r.loanCurrency} loan · {fmtNumber(r.rate, 2)}% · LTV {r.ltvPct}% · {r.tenureYears}y</p>
                </div>
                <span className="h-3 w-3 rounded-full" style={{ background: colors[i] }} />
              </div>
              {isBest && <span className="mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-up/15 px-2.5 py-1 text-xs font-semibold text-up"><Trophy className="h-3.5 w-3.5" /> Lowest total cost of borrowing</span>}

              {(p.usdRate !== null || p.usdOnly) && (
                <div className="mt-3 flex w-fit rounded-xl border border-line/60 bg-canvas/50 p-0.5 text-xs">
                  {(["LOCAL", "USD"] as const).map((c) => (
                    <button key={c} disabled={p.usdOnly && c === "LOCAL"} onClick={() => setLoanCcy({ ...loanCcy, [r.countrySlug]: c })} className={cn("rounded-lg px-2.5 py-1 font-semibold disabled:opacity-40", (r.loanCurrency === "USD") === (c === "USD") ? "bg-accent text-accent-ink" : "text-muted")}>
                      {c === "LOCAL" ? `${r.currency} mortgage` : "USD mortgage"}
                    </button>
                  ))}
                </div>
              )}

              <p className="label mt-4 mb-0">Monthly repayment</p>
              <p className="text-3xl font-light tabular-nums">{fmtMoney(r.monthlyPaymentLocal, r.currency)}</p>
              <p className="text-sm text-muted">≈ {fmtMoney(r.monthlyPaymentUsd, "USD")} / month</p>

              <div className="mt-3">
                <div className="flex h-2 overflow-hidden rounded-full bg-raised">
                  <div className="bg-up" style={{ width: `${(r.firstMonthPrincipal / pSplit) * 100}%` }} />
                  <div className="bg-accent" style={{ width: `${(r.firstMonthInterest / pSplit) * 100}%` }} />
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-muted">
                  <span><span className="text-up">●</span> Principal {fmtMoney(r.firstMonthPrincipal, r.loanCurrency, { compact: true })}</span>
                  <span><span className="text-accent">●</span> Interest {fmtMoney(r.firstMonthInterest, r.loanCurrency, { compact: true })}</span>
                </div>
                <p className="text-[10px] text-muted">First-month split</p>
              </div>

              <dl className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-muted">Loan amount</dt><dd>{fmtMoney(r.loanAmount, r.loanCurrency, { compact: true })}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Total interest</dt><dd>{fmtMoney(r.totalInterestUsd, "USD", { compact: true })}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Down payment</dt><dd>{fmtMoney(r.downPaymentLocal, r.currency, { compact: true })}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Stamp / transfer duty</dt><dd>{fmtMoney(r.stampDutyLocal, r.currency, { compact: true })}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Legal + bank + valuation</dt><dd>{fmtMoney(r.legalFeesLocal + r.arrangementFeeLocal + r.valuationFeeLocal, r.currency, { compact: true })}</dd></div>
                <div className="flex justify-between border-t border-line/40 pt-1.5 font-semibold"><dt>Total upfront</dt><dd>{fmtMoney(r.upfrontUsd, "USD", { compact: true })}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Min. monthly income ({dti}% DTI)</dt><dd>{fmtMoney(r.minMonthlyIncomeUsd, "USD")}</dd></div>
              </dl>

              {r.warnings.length > 0 && (
                <ul className="mt-3 space-y-1 text-xs text-accent">
                  {r.warnings.map((w) => <li key={w} className="flex gap-1.5"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{w}</li>)}
                </ul>
              )}
              <button onClick={() => setEditing(editing === r.countrySlug ? null : r.countrySlug)} className="btn-ghost mt-auto w-full translate-y-2 text-xs">
                <SlidersHorizontal className="h-3.5 w-3.5" /> {editing === r.countrySlug ? "Close defaults" : "Edit financing defaults"}
              </button>
            </div>
          );
        })}
      </section>

      {/* Editable defaults */}
      {editing && selected.includes(editing) && (() => {
        const p = effectiveProfile(editing);
        return (
          <section className="card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="kicker">Financing defaults</p>
                <p className="text-lg font-semibold">{flag(editing)} {name(editing)}</p>
                <p className="text-xs text-muted">{p.notes}</p>
              </div>
              <button className="btn-ghost text-xs" onClick={() => setOverrides((o) => { const n = { ...o }; delete n[editing]; return n; })}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset to defaults
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
              <NumberField label={`${p.currency} rate`} suffix="%" value={p.localRate} onChange={(v) => setOv(editing, { localRate: v })} />
              <NumberField label="USD rate" suffix="%" value={p.usdRate ?? 0} onChange={(v) => setOv(editing, { usdRate: v > 0 ? v : null })} />
              <NumberField label={`${RESIDENCY_LABELS[residency].split(" ")[0]} spread`} suffix="pp" value={p.rateSpread[residency]} onChange={(v) => setOv(editing, { rateSpread: { [residency]: v } })} />
              <NumberField label={`Max LTV (${RESIDENCY_LABELS[residency].split(" ")[0]})`} suffix="%" step={5} max={100} value={p.maxLtv[residency]} onChange={(v) => setOv(editing, { maxLtv: { [residency]: Math.min(100, v) } })} />
              <NumberField label="Arrangement fee" suffix="%" value={p.arrangementFeePct} onChange={(v) => setOv(editing, { arrangementFeePct: v })} />
              <NumberField label="Legal fees" suffix="%" value={p.legalFeesPct} onChange={(v) => setOv(editing, { legalFeesPct: v })} />
              {p.stampDutyBrackets ? (
                <div><span className="label">Transfer duty</span><p className="rounded-2xl border border-line/60 px-3 py-2.5 text-xs text-muted">Progressive table ({p.stampDutyBrackets.length} bands)</p></div>
              ) : (
                <NumberField label="Stamp duty" suffix="%" value={p.stampDutyPct} onChange={(v) => setOv(editing, { stampDutyPct: v })} />
              )}
              <NumberField label="Max tenure" suffix="yrs" step={1} value={p.maxTenureYears} onChange={(v) => setOv(editing, { maxTenureYears: Math.max(1, Math.round(v)) })} />
            </div>
          </section>
        );
      })()}

      {/* Amortization chart */}
      <section className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="kicker">Amortization</p>
            <p className="text-lg font-semibold">{chart === "balance" ? "Outstanding balance (USD)" : `Principal vs interest by year — ${name(splitResult?.countrySlug ?? "")}`}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {chart === "split" && (
              <select className="input h-9 w-48 py-0 text-sm" value={splitResult?.countrySlug} onChange={(e) => setSplitCountry(e.target.value)}>
                {results.map((r) => <option key={r.countrySlug} value={r.countrySlug}>{flag(r.countrySlug)} {name(r.countrySlug)}</option>)}
              </select>
            )}
            <div className="flex rounded-full border border-line/60 bg-canvas/50 p-1 text-xs">
              <button onClick={() => setChart("balance")} className={cn("rounded-full px-3 py-1.5", chart === "balance" ? "bg-raised text-ink" : "text-muted")}>Balance</button>
              <button onClick={() => setChart("split")} className={cn("rounded-full px-3 py-1.5", chart === "split" ? "bg-raised text-ink" : "text-muted")}>Principal / interest</button>
            </div>
          </div>
        </div>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            {chart === "balance" ? (
              <LineChart data={balanceData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={lineColor} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(y: number) => `Y${y}`} />
                <YAxis tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `$${fmtCompact(v)}`} width={56} />
                <Tooltip contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--line))", borderRadius: 16 }} labelFormatter={(y) => `Year ${y}`} formatter={(v, k) => [fmtMoney(Number(v), "USD"), name(String(k))]} />
                <Legend formatter={(k: string) => <span className="text-xs text-muted">{name(k)}</span>} />
                {results.map((r, i) => <Line key={r.countrySlug} type="monotone" dataKey={r.countrySlug} stroke={colors[i]} strokeWidth={2.5} dot={false} />)}
              </LineChart>
            ) : (
              <BarChart data={splitResult?.schedule ?? []} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={lineColor} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(y: number) => `Y${y}`} />
                <YAxis tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => fmtCompact(v)} width={56} />
                <Tooltip contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--line))", borderRadius: 16 }} labelFormatter={(y) => `Year ${y}`} formatter={(v, k) => [fmtMoney(Number(v), splitResult?.loanCurrency ?? "USD"), k === "principal" ? "Principal" : "Interest"]} />
                <Legend formatter={(k: string) => <span className="text-xs capitalize text-muted">{k}</span>} />
                <Bar dataKey="principal" stackId="a" fill={up} radius={[0, 0, 4, 4]} />
                <Bar dataKey="interest" stackId="a" fill={accent} radius={[6, 6, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </section>

      {/* Comparison table */}
      <section className="card">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">Side-by-side</p>
            <p className="text-lg font-semibold">Comparison table (USD)</p>
          </div>
          <div className="flex items-center gap-3">
            {savedMsg && <span className="text-xs font-semibold text-up">{savedMsg}</span>}
            <button onClick={saveComparison} className="btn-accent py-2 text-xs">Save comparison</button>
          </div>
        </div>
        <div className="-mx-2 overflow-x-auto">
          <table className="table-a54">
            <thead>
              <tr>
                <th>Metric</th>
                {results.map((r) => <th key={r.countrySlug} className="text-right">{flag(r.countrySlug)} {name(r.countrySlug)}</th>)}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Interest rate", "rate", (r: MortgageResult) => `${fmtNumber(r.rate, 2)}%`],
                  ["Monthly repayment", "monthlyPaymentUsd", (r: MortgageResult) => fmtMoney(r.monthlyPaymentUsd, "USD")],
                  ["Total interest", "totalInterestUsd", (r: MortgageResult) => fmtMoney(r.totalInterestUsd, "USD")],
                  ["Total upfront (incl. deposit)", "upfrontUsd", (r: MortgageResult) => fmtMoney(r.upfrontUsd, "USD")],
                  ["Min. monthly income", "minMonthlyIncomeUsd", (r: MortgageResult) => fmtMoney(r.minMonthlyIncomeUsd, "USD")],
                  ["Total cost of borrowing", "costOfBorrowingUsd", (r: MortgageResult) => fmtMoney(r.costOfBorrowingUsd, "USD")],
                ] as const
              ).map(([label, key, f]) => {
                const best = lowest(key);
                return (
                  <tr key={key}>
                    <td className="text-muted">{label}</td>
                    {results.map((r) => (
                      <td key={r.countrySlug} className={cn("text-right", r.financeable && best !== null && Math.abs((r[key] as number) - best) < 0.005 && "font-semibold text-up")}>
                        {r.financeable ? f(r) : "Cash only"}
                      </td>
                    ))}
                  </tr>
                );
              })}
              <tr>
                <td className="text-muted">Effective LTV / deposit</td>
                {results.map((r) => <td key={r.countrySlug} className="text-right">{r.ltvPct}% / {r.effectiveDownPct}%</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted">Indicative only. Total cost of borrowing = lifetime interest + duties + legal, bank and valuation fees (excludes deposit). USD figures convert at today&apos;s spot rate and ignore future currency moves. Not financial advice — confirm with a lender.</p>
      </section>
    </div>
  );
}
