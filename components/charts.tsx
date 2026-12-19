"use client";

import { useId, useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtCompact, fmtNumber, fmtPct } from "@/lib/format";
import { cn, walkSeries } from "@/lib/utils";
import { useToken } from "./ThemeProvider";

export function Sparkline({ data, positive, height = 40 }: { data: number[]; positive: boolean; height?: number }) {
  const id = useId().replace(/:/g, "");
  const up = useToken("up");
  const down = useToken("down");
  const color = positive ? up : down;
  const points = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={points} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`sp${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <YAxis hide domain={["dataMin", "dataMax"]} />
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.6} fill={`url(#sp${id})`} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

const RANGES = [
  { id: "1y", label: "1 year", days: 252 },
  { id: "6m", label: "6 month", days: 126 },
  { id: "3m", label: "3 month", days: 63 },
  { id: "1m", label: "1 month", days: 21 },
] as const;

/**
 * Hero card chart: the a54 Pan-African Composite (USD, market-cap weighted),
 * modelled from each exchange's YTD USD return.
 */
export function CompositeChart({ level, ytd }: { level: number; ytd: number }) {
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("6m");
  const accent = useToken("accent");
  const muted = useToken("muted");
  const line = useToken("line", 0.5);
  const id = useId().replace(/:/g, "");

  const full = useMemo(() => walkSeries("a54-composite", level, ytd * 1.15, 252, 0.009), [level, ytd]);
  const days = RANGES.find((r) => r.id === range)!.days;
  const data = useMemo(() => {
    const slice = full.slice(-days);
    const end = new Date();
    return slice.map((v, i) => {
      const d = new Date(end.getTime() - (slice.length - 1 - i) * 86400000 * (365 / 252));
      return { d: d.toISOString().slice(0, 10), v };
    });
  }, [full, days]);
  const change = ((data[data.length - 1].v - data[0].v) / data[0].v) * 100;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">a54 Pan-African Composite <span className="text-xs">(USD)</span></p>
          <p className="mt-1 flex items-baseline gap-3 text-4xl font-light tabular-nums tracking-tight">
            {fmtNumber(level)}
            <span className={cn("text-sm font-medium", change >= 0 ? "text-up" : "text-down")}>{change >= 0 ? "↑" : "↓"} {fmtPct(change, 2, false).replace("-", "")}</span>
          </p>
        </div>
        <div className="flex rounded-full border border-line/60 bg-canvas/50 p-1">
          {RANGES.map((r) => (
            <button key={r.id} onClick={() => setRange(r.id)} className={cn("rounded-full px-3 py-1.5 text-xs transition", range === r.id ? "bg-raised text-ink shadow" : "text-muted hover:text-ink")}>
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`cg${id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity={0.55} />
                <stop offset="100%" stopColor={accent} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis dataKey="d" tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={50} tickFormatter={(d: string) => new Date(d).toLocaleString("en", { month: "short" })} />
            <YAxis orientation="right" tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} domain={["dataMin - 20", "dataMax + 20"]} tickFormatter={(v: number) => fmtCompact(v)} width={44} />
            <Tooltip
              cursor={{ stroke: line, strokeDasharray: "3 3" }}
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <div className="rounded-2xl bg-white px-3 py-2 text-neutral-900 shadow-xl">
                    <p className="text-xs text-neutral-500">{new Date(payload[0].payload.d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</p>
                    <p className="text-sm font-semibold">{fmtNumber(payload[0].value as number)} pts</p>
                  </div>
                ) : null
              }
            />
            <Area type="monotone" dataKey="v" stroke={accent} strokeWidth={2} fill={`url(#cg${id})`} activeDot={{ r: 5, fill: "#fff", stroke: accent, strokeWidth: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** Bar chart of top movers — the strongest bar is highlighted in the "up" colour, like the reference design. */
export function MoversBars({ items }: { items: { label: string; value: number }[] }) {
  const up = useToken("up");
  const raised = useToken("raised");
  const muted = useToken("muted");
  const ink = useToken("ink");
  const maxIdx = items.reduce((m, x, i, a) => (x.value > a[m].value ? i : m), 0);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={items} margin={{ top: 28, right: 0, left: 0, bottom: 0 }}>
        <XAxis dataKey="label" tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} />
        <Bar dataKey="value" radius={[10, 10, 4, 4]}>
          <LabelList dataKey="value" position="top" formatter={(v: unknown) => fmtPct(Number(v), 1)} style={{ fill: ink, fontSize: 11, fontWeight: 600 }} />
          {items.map((_, i) => (
            <Cell key={i} fill={i === maxIdx ? up : raised} fillOpacity={i === maxIdx ? 0.9 : 1} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
