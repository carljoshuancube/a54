"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BLOC_LABELS, type Bloc, type Country } from "@/lib/types";
import { cn } from "@/lib/utils";

const BLOCS = Object.keys(BLOC_LABELS) as Bloc[];

export function CountryDirectory({ countries }: { countries: Country[] }) {
  const [q, setQ] = useState("");
  const [bloc, setBloc] = useState<Bloc | "">("");
  const [onlyMarkets, setOnlyMarkets] = useState(false);
  const [onlyPapss, setOnlyPapss] = useState(false);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return countries.filter(
      (c) =>
        (!n || c.name.toLowerCase().includes(n) || c.currency.toLowerCase().includes(n) || c.capital.toLowerCase().includes(n)) &&
        (!bloc || c.bloc === bloc) &&
        (!onlyMarkets || c.exchangeCode) &&
        (!onlyPapss || c.papss),
    );
  }, [countries, q, bloc, onlyMarkets, onlyPapss]);

  const grouped = BLOCS.map((b) => ({ bloc: b, items: filtered.filter((c) => c.bloc === b) })).filter((g) => g.items.length);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
          <input className="input pl-10" placeholder="Country, capital or currency" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button onClick={() => setBloc("")} className={cn("pill", !bloc && "pill-active")}>All 54</button>
        {BLOCS.map((b) => (
          <button key={b} onClick={() => setBloc(bloc === b ? "" : b)} className={cn("pill", bloc === b && "pill-active")}>{BLOC_LABELS[b].split(" — ")[0]}</button>
        ))}
        <button onClick={() => setOnlyMarkets((v) => !v)} className={cn("pill", onlyMarkets && "pill-active")}>Has exchange</button>
        <button onClick={() => setOnlyPapss((v) => !v)} className={cn("pill", onlyPapss && "pill-active")}>PAPSS live</button>
        <span className="ml-auto text-xs text-muted">{filtered.length} of {countries.length}</span>
      </div>

      <div className="space-y-8">
        {grouped.map((g) => (
          <section key={g.bloc}>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">{BLOC_LABELS[g.bloc]} <span className="text-accent">· {g.items.length}</span></h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {g.items.map((c) => {
                const real = c.policyRate !== null ? c.policyRate - c.inflation : null;
                return (
                  <Link key={c.slug} href={`/countries/${c.slug}`} className="group rounded-2xl border border-line/50 bg-surface/60 p-4 transition hover:-translate-y-0.5 hover:border-accent/60">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl leading-none">{c.flag}</span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold group-hover:text-accent">{c.name}</p>
                        <p className="text-xs text-muted">{c.capital} · {c.currency}</p>
                      </div>
                      {c.exchangeCode && <span className="ml-auto rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">{c.exchangeCode}</span>}
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="rounded-xl bg-canvas/50 py-1.5"><p className="text-muted">Policy</p><p className="font-semibold">{c.policyRate !== null ? `${c.policyRate}%` : "—"}</p></div>
                      <div className="rounded-xl bg-canvas/50 py-1.5"><p className="text-muted">CPI</p><p className="font-semibold">{c.inflation}%</p></div>
                      <div className="rounded-xl bg-canvas/50 py-1.5"><p className="text-muted">Real</p><p className={cn("font-semibold", real === null ? "" : real >= 0 ? "text-up" : "text-down")}>{real === null ? "—" : `${real.toFixed(1)}%`}</p></div>
                    </div>
                    <div className="mt-2 flex justify-between text-[11px] text-muted">
                      <span>Rating {c.sovereignRating}</span>
                      <span>{c.papss ? "PAPSS ✓" : c.fxRegime}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
        {!grouped.length && <p className="py-10 text-center text-muted">No countries match.</p>}
      </div>
    </div>
  );
}
