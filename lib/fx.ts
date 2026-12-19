import type { FxQuote } from "./types";

export type FxTable = Record<string, FxQuote>;

export const toFxTable = (quotes: FxQuote[]): FxTable => Object.fromEntries(quotes.map((q) => [q.code, q]));

/** Convert `amount` in `from` currency to `to` currency via USD cross rates. */
export function convert(amount: number, from: string, to: string, fx: FxTable): number {
  if (from === to) return amount;
  const f = fx[from]?.perUsd;
  const t = fx[to]?.perUsd;
  if (!f || !t) throw new Error(`Missing FX rate for ${!f ? from : to}`);
  return (amount / f) * t;
}

export const toUsd = (amount: number, from: string, fx: FxTable) => convert(amount, from, "USD", fx);
export const fromUsd = (amount: number, to: string, fx: FxTable) => convert(amount, "USD", to, fx);

/**
 * USD-equivalent return given a local-currency return and the currency's YTD move.
 * (1 + r_usd) = (1 + r_local) × (1 + fx_change)
 */
export function usdReturn(localPct: number, fxChangePct: number) {
  return ((1 + localPct / 100) * (1 + fxChangePct / 100) - 1) * 100;
}
