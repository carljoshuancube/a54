"use client";

import { CalendarClock, ChevronLeft, ChevronRight, ExternalLink, GripVertical, Loader2, PenLine, Undo2, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { isLive, type Article } from "@/lib/types";
import { cn } from "@/lib/utils";

type State = "DRAFT" | "SCHEDULED" | "LIVE";
const stateOf = (a: Article): State => (a.status === "DRAFT" ? "DRAFT" : isLive(a) ? "LIVE" : "SCHEDULED");
const DEFAULT_TIME = "07:00";
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** yyyy-mm-dd for a Date in local time */
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const timeOf = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const shortTitle = (h: string) => h.replace(/^Day (\d+) of 21:\s*10 Things You Need to Know About\s*/i, "Day $1 · ");

const STYLE: Record<State, string> = {
  DRAFT: "border-line/70 bg-ink/[0.04]",
  SCHEDULED: "border-amber-400/50 bg-amber-400/10",
  LIVE: "border-up/40 bg-up/10",
};
const DOT: Record<State, string> = { DRAFT: "bg-muted", SCHEDULED: "bg-amber-400", LIVE: "bg-up" };

export function ScheduleCalendar({ initial }: { initial: Article[] }) {
  const [articles, setArticles] = useState(initial);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [open, setOpen] = useState<Article | null>(null);
  const [when, setWhen] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overDay, setOverDay] = useState<string | null>(null);

  const today = dayKey(new Date());
  const byDay = useMemo(() => {
    const m = new Map<string, Article[]>();
    articles
      .filter((a) => a.status === "PUBLISHED" && a.publishedAt)
      .sort((a, b) => a.publishedAt!.localeCompare(b.publishedAt!))
      .forEach((a) => {
        const k = dayKey(new Date(a.publishedAt!));
        m.set(k, [...(m.get(k) ?? []), a]);
      });
    return m;
  }, [articles]);
  const drafts = articles.filter((a) => a.status === "DRAFT");
  const upcoming = articles.filter((a) => stateOf(a) === "SCHEDULED").sort((a, b) => a.publishedAt!.localeCompare(b.publishedAt!));

  // 6-week grid starting on Monday
  const cells = useMemo(() => {
    const first = new Date(month);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
    return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }, [month]);

  const flash = (m: string) => {
    setNotice(m);
    setTimeout(() => setNotice(null), 2600);
  };

  async function patch(a: Article, body: Record<string, unknown>, msg: string) {
    setBusy(a.id);
    setError(null);
    try {
      const res = await fetch(`/api/articles/${a.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? `Could not update (${res.status})`);
      setArticles((l) => l.map((x) => (x.id === a.id ? j.article : x)));
      flash(msg);
      return j.article as Article;
    } catch (e) {
      setError((e as Error).message);
      return null;
    } finally {
      setBusy(null);
    }
  }

  const scheduleAt = (a: Article, at: Date) => {
    if (at.getTime() < Date.now() + 60_000) {
      setError("Pick a time at least a minute from now. Past days can't be scheduled.");
      return Promise.resolve(null);
    }
    return patch(a, { status: "PUBLISHED", publishedAt: at.toISOString() }, `Scheduled for ${at.toLocaleString("en-GB", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}`);
  };

  /** Drop on a day: keep the story's time of day, or 07:00 for drafts. */
  const dropOn = (day: Date) => {
    const a = articles.find((x) => x.id === dragId);
    setDragId(null);
    setOverDay(null);
    if (!a || stateOf(a) === "LIVE") return;
    const [h, m] = (a.publishedAt ? timeOf(a.publishedAt) : DEFAULT_TIME).split(":").map(Number);
    let at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    if (dayKey(day) === today && at.getTime() < Date.now() + 60_000) at = new Date(Date.now() + 10 * 60_000);
    scheduleAt(a, at);
  };

  const openStory = (a: Article) => {
    setOpen(a);
    setError(null);
    const base = a.publishedAt && stateOf(a) !== "LIVE" ? new Date(a.publishedAt) : (() => {
      const d = new Date(Date.now() + 86400_000);
      d.setHours(7, 0, 0, 0);
      return d;
    })();
    setWhen(toLocalInput(base));
  };

  const Chip = ({ a, compact }: { a: Article; compact?: boolean }) => {
    const st = stateOf(a);
    const draggable = st !== "LIVE";
    return (
      <button
        type="button"
        draggable={draggable}
        onDragStart={(e) => {
          setDragId(a.id);
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", a.id);
        }}
        onDragEnd={() => {
          setDragId(null);
          setOverDay(null);
        }}
        onClick={() => openStory(a)}
        title={a.headline}
        className={cn("group flex w-full items-start gap-1.5 rounded-lg border px-1.5 py-1 text-left text-[11px] leading-tight transition hover:ring-1 hover:ring-accent/60", STYLE[st], draggable && "cursor-grab active:cursor-grabbing", dragId === a.id && "opacity-40")}
      >
        {busy === a.id ? <Loader2 className="mt-0.5 h-3 w-3 shrink-0 animate-spin" /> : <span className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", DOT[st])} />}
        <span className="min-w-0">
          {a.publishedAt && st !== "DRAFT" && <b className="mr-1 tabular-nums">{timeOf(a.publishedAt)}</b>}
          <span className={cn(compact ? "line-clamp-2" : "line-clamp-3")}>{shortTitle(a.headline)}</span>
        </span>
      </button>
    );
  };

  const monthLabel = month.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const shift = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
      <section className="card min-w-0">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button onClick={() => shift(-1)} className="btn-ghost px-2.5 py-2" aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
          <h2 className="min-w-[10rem] text-center text-lg font-semibold">{monthLabel}</h2>
          <button onClick={() => shift(1)} className="btn-ghost px-2.5 py-2" aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
          <button onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))} className="pill">Today</button>
          <span className="ml-auto flex flex-wrap items-center gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" /> Scheduled</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-up" /> Live</span>
          </span>
          {notice && <span className="w-full text-xs font-semibold text-up">✓ {notice}</span>}
          {error && !open && <span className="w-full rounded-xl bg-down/10 px-3 py-2 text-sm text-down">{error}</span>}
        </div>

        {/* Month grid (tablet and up) */}
        <div className="hidden md:block">
          <div className="grid grid-cols-7 gap-1.5 pb-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-muted">
            {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((d) => {
              const k = dayKey(d);
              const items = byDay.get(k) ?? [];
              const inMonth = d.getMonth() === month.getMonth();
              const past = k < today;
              return (
                <div
                  key={k}
                  onDragOver={(e) => {
                    if (!dragId || past) return;
                    e.preventDefault();
                    setOverDay(k);
                  }}
                  onDragLeave={() => overDay === k && setOverDay(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (!past) dropOn(d);
                  }}
                  className={cn(
                    "flex min-h-[112px] flex-col gap-1 rounded-xl border p-1.5 transition",
                    inMonth ? "border-line/50 bg-raised/40" : "border-transparent bg-transparent opacity-50",
                    k === today && "border-accent ring-1 ring-accent/60",
                    past && "bg-ink/[0.02]",
                    overDay === k && "border-accent bg-accent/10",
                  )}
                >
                  <span className={cn("text-xs font-semibold tabular-nums", k === today ? "text-accent" : "text-muted")}>{d.getDate()}</span>
                  {items.slice(0, 3).map((a) => <Chip key={a.id} a={a} compact />)}
                  {items.length > 3 && <span className="px-1 text-[11px] text-muted">+{items.length - 3} more</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Agenda (phones) */}
        <div className="space-y-4 md:hidden">
          {cells
            .filter((d) => d.getMonth() === month.getMonth() && (byDay.get(dayKey(d))?.length ?? 0) > 0)
            .map((d) => (
              <div key={dayKey(d)}>
                <p className={cn("mb-1.5 text-xs font-semibold uppercase tracking-wider", dayKey(d) === today ? "text-accent" : "text-muted")}>
                  {d.toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "short" })}
                </p>
                <div className="space-y-1.5">{(byDay.get(dayKey(d)) ?? []).map((a) => <Chip key={a.id} a={a} />)}</div>
              </div>
            ))}
          {!cells.some((d) => d.getMonth() === month.getMonth() && (byDay.get(dayKey(d))?.length ?? 0) > 0) && <p className="py-8 text-center text-sm text-muted">Nothing scheduled or published this month.</p>}
        </div>
      </section>

      <aside className="space-y-5">
        <section className="card">
          <p className="mb-1 font-semibold">Drafts · {drafts.length}</p>
          <p className="mb-3 text-xs text-muted">Drag onto a day (goes live at 07:00), or tap to pick a time.</p>
          <div className="max-h-[360px] space-y-1.5 overflow-auto">
            {drafts.map((a) => (
              <div key={a.id} className="flex items-center gap-1">
                <GripVertical className="hidden h-4 w-4 shrink-0 text-muted md:block" />
                <Chip a={a} />
              </div>
            ))}
            {!drafts.length && <p className="py-4 text-center text-sm text-muted">No drafts waiting.</p>}
          </div>
        </section>
        <section className="card">
          <p className="mb-3 font-semibold">Coming up · {upcoming.length}</p>
          <ul className="max-h-[420px] space-y-2 overflow-auto text-sm">
            {upcoming.map((a) => (
              <li key={a.id}>
                <button onClick={() => openStory(a)} className="w-full text-left hover:text-accent">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                    {new Date(a.publishedAt!).toLocaleString("en-GB", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <span className="line-clamp-2">{shortTitle(a.headline)}</span>
                </button>
              </li>
            ))}
            {!upcoming.length && <li className="text-muted">Nothing scheduled.</li>}
          </ul>
        </section>
      </aside>

      {open && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Story schedule" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
          <div className="w-[min(460px,100%)] rounded-3xl border border-line/60 bg-raised p-5 shadow-2xl">
            <div className="mb-3 flex items-start gap-3">
              {open.coverImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={open.coverImage} alt="" className="h-20 w-14 shrink-0 rounded-xl object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <span className={cn("inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider", stateOf(open) === "LIVE" ? "text-up" : stateOf(open) === "SCHEDULED" ? "text-amber-500" : "text-muted")}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", DOT[stateOf(open)])} />
                  {stateOf(open) === "LIVE" ? "Live" : stateOf(open) === "SCHEDULED" ? "Scheduled" : "Draft"} · {open.category}
                </span>
                <p className="mt-1 font-semibold leading-snug">{open.headline}</p>
              </div>
              <button onClick={() => setOpen(null)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line/60" aria-label="Close"><X className="h-4 w-4" /></button>
            </div>

            {stateOf(open) === "LIVE" ? (
              <p className="mb-4 text-sm text-muted">Went live {new Date(open.publishedAt!).toLocaleString("en-GB", { weekday: "long", day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" })}.</p>
            ) : (
              <label className="mb-4 block">
                <span className="label">{stateOf(open) === "SCHEDULED" ? "Move to (your time)" : "Go live at (your time)"}</span>
                <input type="datetime-local" className="input" value={when} min={toLocalInput(new Date())} onChange={(e) => setWhen(e.target.value)} />
              </label>
            )}
            {error && <p className="mb-3 rounded-xl bg-down/10 px-3 py-2 text-sm text-down">{error}</p>}

            <div className="flex flex-wrap gap-2">
              {stateOf(open) !== "LIVE" && (
                <button
                  disabled={!!busy}
                  onClick={async () => {
                    const r = await scheduleAt(open, new Date(when));
                    if (r) setOpen(null);
                  }}
                  className="btn-accent py-2 text-xs"
                >
                  {busy === open.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CalendarClock className="h-3.5 w-3.5" />} {stateOf(open) === "SCHEDULED" ? "Reschedule" : "Schedule"}
                </button>
              )}
              {stateOf(open) === "SCHEDULED" && (
                <button
                  disabled={!!busy}
                  onClick={async () => {
                    const r = await patch(open, { status: "DRAFT" }, "Moved back to drafts");
                    if (r) setOpen(null);
                  }}
                  className="btn-ghost py-2 text-xs"
                >
                  <Undo2 className="h-3.5 w-3.5" /> Unschedule
                </button>
              )}
              <Link href={`/admin/editorial?id=${encodeURIComponent(open.id)}`} className="btn-ghost py-2 text-xs"><PenLine className="h-3.5 w-3.5" /> Edit story</Link>
              {stateOf(open) === "LIVE" && <Link href={`/news/${open.slug}`} target="_blank" className="btn-ghost py-2 text-xs"><ExternalLink className="h-3.5 w-3.5" /> View live</Link>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
