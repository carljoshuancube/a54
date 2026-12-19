import { fmtPrice } from "@/lib/format";
import type { Stock } from "@/lib/types";
import { Delta } from "./ui";

export function LiveTickerSidebar({ stocks, title = "Stocks in the news" }: { stocks: Stock[]; title?: string }) {
  return (
    <aside className="card">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-semibold">{title}</p>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-up">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-up" /> LIVE
        </span>
      </div>
      {stocks.length === 0 ? (
        <p className="text-sm text-muted">No listed securities mentioned.</p>
      ) : (
        <ul className="divide-y divide-line/40">
          {stocks.map((s) => (
            <li key={`${s.exchangeCode}:${s.ticker}`} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{s.ticker} <span className="text-xs font-normal text-muted">{s.exchangeCode}</span></p>
                <p className="truncate text-xs text-muted">{s.name}</p>
              </div>
              <div className="text-right text-sm">
                <p className="tabular-nums">{s.currency} {fmtPrice(s.price)}</p>
                <Delta value={s.change24h} className="text-xs" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
