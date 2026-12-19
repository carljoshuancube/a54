export function fmtNumber(n: number, digits = 2) {
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
}

/** Price formatter that adapts precision to magnitude (0.04 → 0.0400, 146215 → 146,215.30). */
export function fmtPrice(n: number) {
  const abs = Math.abs(n);
  const digits = abs < 1 ? 4 : abs < 100 ? 2 : abs < 10000 ? 2 : 0;
  return fmtNumber(n, digits);
}

export function fmtCompact(n: number, digits = 1) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: digits }).format(n);
}

export function fmtMoney(n: number, currency: string, opts: { compact?: boolean; digits?: number } = {}) {
  const { compact = false, digits } = opts;
  const value = compact ? fmtCompact(n, digits ?? 1) : fmtNumber(n, digits ?? (Math.abs(n) >= 1000 ? 0 : 2));
  return currency === "USD" ? `$${value}` : `${currency} ${value}`;
}

export function fmtPct(n: number, digits = 2, signed = true) {
  const s = `${fmtNumber(Math.abs(n), digits)}%`;
  if (!signed) return `${fmtNumber(n, digits)}%`;
  return n > 0 ? `+${s}` : n < 0 ? `−${s}` : s;
}

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-GB", opts).format(new Date(iso));
}

export const toneOf = (n: number) => (n > 0 ? "text-up" : n < 0 ? "text-down" : "text-muted");
