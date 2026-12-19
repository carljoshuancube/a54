import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { fmtPct } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Delta({ value, digits = 2, className, icon = true }: { value: number; digits?: number; className?: string; icon?: boolean }) {
  const Icon = value > 0 ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus;
  return (
    <span className={cn("inline-flex items-center gap-0.5 tabular-nums font-medium", value > 0 ? "text-up" : value < 0 ? "text-down" : "text-muted", className)}>
      {icon &&
        (value > 0 ? (
          <span className="bcn" aria-hidden="true">
            <Icon className="h-3.5 w-3.5" />
          </span>
        ) : (
          <Icon className="h-3.5 w-3.5" />
        ))}
      {fmtPct(value, digits)}
    </span>
  );
}

export function StatusBadge({ status }: { status: "Open" | "Closed" | "Pre-open" }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold", status === "Open" ? "bg-up/15 text-up" : status === "Pre-open" ? "bg-accent/15 text-accent" : "bg-ink/10 text-muted")}>
      <span className={cn("h-1.5 w-1.5 rounded-full", status === "Open" ? "animate-pulse bg-up" : status === "Pre-open" ? "bg-accent" : "bg-muted")} />
      {status}
    </span>
  );
}

export function SectionHeader({ kicker, title, action, className }: { kicker?: string; title: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex flex-wrap items-end justify-between gap-3", className)}>
      <div>
        {kicker && <p className="kicker mb-1">{kicker}</p>}
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 mt-2">
      <p className="kicker mb-2">{kicker}</p>
      <h1 className="h-display text-3xl font-medium md:text-4xl">{title}</h1>
      {children && <div className="mt-2 max-w-3xl text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line/50 bg-canvas/40 p-4">
      <p className="label mb-1">{label}</p>
      <p className="text-xl font-semibold tabular-nums">{value}</p>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export function Tag({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "accent" | "up" | "down" }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium", tone === "accent" ? "bg-accent/15 text-accent" : tone === "up" ? "bg-up/15 text-up" : tone === "down" ? "bg-down/15 text-down" : "bg-ink/[0.07] text-muted")}>
      {children}
    </span>
  );
}
