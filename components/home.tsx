"use client";

import { ArrowDownLeft, ArrowUpRight, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { fmtNumber, fmtPct } from "@/lib/format";
import type { FxQuote } from "@/lib/types";
import { cn } from "@/lib/utils";

const WALLET = ["ZAR", "NGN", "KES", "EGP", "GHS", "MAD", "XOF", "ZMW"];

/** Stacked "card wallet" of African currencies vs USD, styled after the reference design. */
export function FxWallet({ fx }: { fx: FxQuote[] }) {
  const quotes = WALLET.map((c) => fx.find((q) => q.code === c)!).filter(Boolean);
  const [active, setActive] = useState(0);
  const main = quotes[active];
  const behind = [quotes[(active + 1) % quotes.length], quotes[(active + 2) % quotes.length]];

  return (
    <div className="card-accent flex h-full flex-col">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-lg font-medium">FX wallet</p>
        <Link href="/markets#fx" className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs backdrop-blur hover:bg-white/25">
          <Plus className="h-3.5 w-3.5" /> All rates
        </Link>
      </div>
      <div className="relative mb-4 pt-12">
        {behind.map((q, i) => (
          <button key={q.code} onClick={() => setActive(quotes.indexOf(q))} className="absolute inset-x-0 flex h-14 items-start justify-between rounded-2xl border border-white/10 px-5 pt-2.5 text-xs text-white/70" style={{ top: i * 22, transform: `scale(${0.88 + i * 0.06})`, background: `rgba(30,22,18,${0.45 + i * 0.2})` }}>
            <span className="font-bold tracking-wider">{q.code}</span>
            <span>{fmtNumber(q.perUsd)}</span>
          </button>
        ))}
        <div className="relative rounded-3xl border border-white/10 bg-neutral-900/80 p-5 shadow-2xl backdrop-blur">
          <div className="flex items-start justify-between">
            <span className="text-2xl font-black italic tracking-wider text-white/90">{main.code}</span>
            <span className="h-8 w-11 rounded-md bg-gradient-to-br from-neutral-200 to-neutral-400 opacity-80" />
          </div>
          <p className="mt-6 text-xs text-white/60">1 USD buys</p>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-light tabular-nums">{fmtNumber(main.perUsd)}</p>
            <span className={cn("rounded-full px-2 py-1 text-xs font-semibold", main.ytdChange >= 0 ? "bg-emerald-400/20 text-emerald-300" : "bg-red-400/20 text-red-300")}>{fmtPct(main.ytdChange, 1)} YTD</span>
          </div>
        </div>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-3">
        <button onClick={() => setActive((active - 1 + quotes.length) % quotes.length)} className="btn border border-white/15 bg-white/10 text-white hover:bg-white/20">
          <ArrowDownLeft className="h-4 w-4" /> Previous
        </button>
        <button onClick={() => setActive((active + 1) % quotes.length)} className="btn bg-white text-neutral-900 hover:bg-white/90">
          <ArrowUpRight className="h-4 w-4" /> Next
        </button>
      </div>
    </div>
  );
}
