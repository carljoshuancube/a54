"use client";

import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Row = { date: string; VIEW: number; READ: number; SHARE: number; LISTEN: number };

const SERIES = [
  { key: "VIEW", name: "Views", color: "rgb(var(--accent))" },
  { key: "READ", name: "Reads", color: "rgb(var(--accent-2))" },
  { key: "SHARE", name: "Shares", color: "rgb(var(--up))" },
  { key: "LISTEN", name: "Listens", color: "#60a5fa" },
] as const;

export function AnalyticsChart({ data }: { data: Row[] }) {
  if (!data.length) return <p className="py-10 text-center text-sm text-muted">No data yet.</p>;
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <defs>
            {SERIES.map((s) => (
              <linearGradient key={s.key} id={`ga-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="rgb(var(--line) / 0.4)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d: string) => new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis allowDecimals={false} tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: "rgb(var(--raised))", border: "1px solid rgb(var(--line))", borderRadius: 12, fontSize: 12 }} labelFormatter={(d) => new Date(String(d)).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" })} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {SERIES.map((s) => (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} fill={`url(#ga-${s.key})`} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
