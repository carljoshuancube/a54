"use client";

import { upload } from "@vercel/blob/client";
import { BarChart3, Bot, CalendarClock, Clapperboard, Eye, FilePlus2, ImagePlus, Loader2, Music2, PenLine, Save, Send, Share2, Sparkles, Star, Trash2, Undo2, Volume2, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState, type ChangeEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { fmtDate } from "@/lib/format";
import { ARTICLE_CATEGORIES, isLive, type Article, type ArticleCategory, type Commodity, type Country, type SnapshotKind, type StoryEventType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Tag } from "./ui";
import { VideoEmbed, videoMarkdownComponents } from "./VideoEmbed";
import { isVideoLink } from "@/lib/video";

const KINDS: { id: SnapshotKind; label: string; hint: string }[] = [
  { id: "MARKET_WRAP", label: "Market wrap", hint: "Index movers, breadth, USD returns" },
  { id: "COMMODITY", label: "Commodity spike", hint: "Price move + linked equities" },
  { id: "FX", label: "FX shift", hint: "Currency league table" },
  { id: "POLICY", label: "Policy & macro", hint: "Central bank / tax / mining" },
  { id: "CROSS_BORDER", label: "Cross-border guide", hint: "KYC, CSD, repatriation, WHT" },
];

type Filter = "ALL" | "DRAFT" | "SCHEDULED" | "LIVE";
type Counts = Record<StoryEventType, number>;

interface EditState {
  headline: string;
  dek: string;
  category: ArticleCategory;
  author: string;
  body: string;
  countryTags: string[];
  tickers: string;
  takeaways: string;
  coverImage: string;
  audioUrl: string;
  videoUrl: string;
  featured: boolean;
}

const toEdit = (a: Article): EditState => ({
  headline: a.headline,
  dek: a.dek,
  category: a.category,
  author: a.author,
  body: a.body,
  countryTags: a.countryTags,
  tickers: a.tickers.join(", "),
  takeaways: a.takeaways.join("\n"),
  coverImage: a.coverImage ?? "",
  audioUrl: a.audioUrl ?? "",
  videoUrl: a.videoUrl ?? "",
  featured: a.featured,
});

const stateOf = (a: Article): Filter => (a.status === "DRAFT" ? "DRAFT" : isLive(a) ? "LIVE" : "SCHEDULED");
const STATE_LABEL: Record<Filter, string> = { ALL: "All", DRAFT: "Drafts", SCHEDULED: "Scheduled", LIVE: "Live" };
const SOURCE_LABEL: Record<Article["source"], string> = { AI: "Claude", GEMINI: "Gemini", ENGINE: "Engine", EDITOR: "Editor" };

/** yyyy-mm-ddThh:mm in local time, for <input type="datetime-local">. */
const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
  return json as T;
}

export function EditorialDesk({
  initial,
  countries,
  commodities,
  geminiOn,
  claudeOn,
  uploadsOn,
  stats,
  openId,
}: {
  initial: Article[];
  countries: Country[];
  commodities: Commodity[];
  geminiOn: boolean;
  claudeOn: boolean;
  uploadsOn: boolean;
  stats: Record<string, Counts>;
  /** Open this story first (from the calendar). */
  openId?: string;
}) {
  const first = (openId && initial.find((a) => a.id === openId)) || initial.find((a) => a.status === "DRAFT") || initial[0];
  const [articles, setArticles] = useState<Article[]>(initial);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(first?.id ?? null);
  const [edit, setEdit] = useState<EditState | null>(first ? toEdit(first) : null);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [scheduleAt, setScheduleAt] = useState(() => toLocalInput(new Date(Date.now() + 3600_000)));
  const [showSchedule, setShowSchedule] = useState(false);

  // writer tabs
  const [tab, setTab] = useState<"gemini" | "engine">(geminiOn ? "gemini" : "engine");
  const [brief, setBrief] = useState("");
  const [gCategory, setGCategory] = useState<ArticleCategory>("Features");
  const [gCountry, setGCountry] = useState("");
  const [gLength, setGLength] = useState<"short" | "standard" | "long">("standard");
  const [gSearch, setGSearch] = useState(true);
  const [gMarket, setGMarket] = useState(false);
  const [kind, setKind] = useState<SnapshotKind>("MARKET_WRAP");
  const [focusCountry, setFocusCountry] = useState("");
  const [focusCommodity, setFocusCommodity] = useState("");

  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);
  const inlineInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const [inlineVideo, setInlineVideo] = useState<string | null>(null);

  const selected = articles.find((a) => a.id === selectedId) ?? null;
  const dirty = useMemo(() => (selected && edit ? JSON.stringify(toEdit(selected)) !== JSON.stringify(edit) : false), [selected, edit]);
  const list = articles.filter((a) => filter === "ALL" || stateOf(a) === filter);
  const countryBy = useMemo(() => new Map(countries.map((c) => [c.slug, c])), [countries]);
  const counts = useMemo(() => {
    const c: Record<Filter, number> = { ALL: articles.length, DRAFT: 0, SCHEDULED: 0, LIVE: 0 };
    articles.forEach((a) => c[stateOf(a)]++);
    return c;
  }, [articles]);

  const [armDelete, setArmDelete] = useState(false);
  const select = (a: Article, force = false) => {
    if (dirty && !force) {
      setError("You have unsaved changes. Save them, or press Discard to drop them.");
      return;
    }
    setArmDelete(false);
    setShowSchedule(false);
    setSelectedId(a.id);
    setEdit(toEdit(a));
    setPreview(false);
    setError(null);
  };

  const upsertLocal = (a: Article) => setArticles((l) => [a, ...l.filter((x) => x.id !== a.id)].sort((x, y) => (y.updatedAt > x.updatedAt ? 1 : -1)));
  const openNew = (a: Article, msg: string) => {
    upsertLocal(a);
    setSelectedId(a.id);
    setEdit(toEdit(a));
    setFilter("ALL");
    setPreview(false);
    flash(msg);
  };

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2500);
  };

  async function run<T>(label: string, fn: () => Promise<T>) {
    setBusy(label);
    setError(null);
    try {
      return await fn();
    } catch (e) {
      setError((e as Error).message);
      return null;
    } finally {
      setBusy(null);
    }
  }

  const writeWithGemini = () =>
    run("gemini", async () => {
      if (!brief.trim()) throw new Error("Tell Gemini what the story is about.");
      const { article } = await api<{ article: Article }>("/api/gemini-draft", {
        method: "POST",
        body: JSON.stringify({ topic: brief, category: gCategory, countryTags: gCountry ? [gCountry] : [], length: gLength, webSearch: gSearch, marketData: gMarket }),
      });
      openNew(article, "Gemini draft ready to edit");
      setBrief("");
    });

  const generate = () =>
    run("generate", async () => {
      const { article } = await api<{ article: Article }>("/api/generate-analysis", {
        method: "POST",
        body: JSON.stringify({ kind, focusCountry: focusCountry || undefined, focusCommodity: kind === "COMMODITY" ? focusCommodity || undefined : undefined }),
      });
      openNew(article, article.source === "AI" ? "AI draft created" : "Engine draft created");
    });

  const createBlank = () =>
    run("new", async () => {
      const { article } = await api<{ article: Article }>("/api/articles", {
        method: "POST",
        body: JSON.stringify({ headline: "Untitled story", body: "Start writing in **markdown**…", category: "Features" }),
      });
      openNew(article, "New story");
    });

  const payload = (e: EditState) => ({
    headline: e.headline,
    dek: e.dek,
    category: e.category,
    author: e.author.trim() || "a54 Editorial",
    body: e.body,
    countryTags: e.countryTags,
    tickers: e.tickers.split(",").map((t) => t.trim().toUpperCase()).filter(Boolean),
    takeaways: e.takeaways.split("\n").map((t) => t.trim()).filter(Boolean),
    coverImage: e.coverImage.trim() || null,
    audioUrl: e.audioUrl.trim() || null,
    videoUrl: e.videoUrl.trim() || null,
    featured: e.featured,
  });

  const save = (mode?: "publish" | "schedule" | "unpublish") =>
    selected &&
    edit &&
    run(mode ?? "save", async () => {
      let extra: Record<string, unknown> = {};
      if (mode === "publish") extra = { status: "PUBLISHED", publishedAt: new Date().toISOString() };
      if (mode === "unpublish") extra = { status: "DRAFT" };
      if (mode === "schedule") {
        const when = new Date(scheduleAt);
        if (Number.isNaN(when.getTime()) || when.getTime() < Date.now() + 60_000) throw new Error("Pick a time at least a minute from now.");
        extra = { status: "PUBLISHED", publishedAt: when.toISOString() };
      }
      const { article } = await api<{ article: Article }>(`/api/articles/${selected.id}`, { method: "PATCH", body: JSON.stringify({ ...payload(edit), ...extra }) });
      upsertLocal(article);
      setEdit(toEdit(article));
      setShowSchedule(false);
      flash(mode === "publish" ? "Published to the live site" : mode === "schedule" ? `Scheduled for ${fmtDate(article.publishedAt!, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}` : mode === "unpublish" ? "Moved back to drafts" : "Saved");
    });

  const remove = () => {
    if (!selected) return;
    if (!armDelete) {
      setArmDelete(true);
      setTimeout(() => setArmDelete(false), 4000);
      return;
    }
    setArmDelete(false);
    return run("delete", async () => {
      await api(`/api/articles/${selected.id}`, { method: "DELETE" });
      const rest = articles.filter((a) => a.id !== selected.id);
      setArticles(rest);
      setSelectedId(rest[0]?.id ?? null);
      setEdit(rest[0] ? toEdit(rest[0]) : null);
      flash("Deleted");
    });
  };

  /** Upload a file straight to Vercel Blob and return its public URL. */
  const uploadFile = async (file: File, label: string) => {
    if (!uploadsOn) throw new Error("Uploads are not connected yet (BLOB_READ_WRITE_TOKEN missing). Paste a link instead.");
    setBusy(label);
    setError(null);
    try {
      const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      const blob = await upload(`a54/${label}/${safe}`, file, { access: "public", handleUploadUrl: "/api/upload" });
      return blob.url;
    } finally {
      setBusy(null);
    }
  };

  const onPick = (label: "cover" | "audio" | "inline" | "video") => async (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = "";
    if (!file || !edit) return;
    try {
      const url = await uploadFile(file, label);
      if (label === "cover") setEdit((e) => e && { ...e, coverImage: url });
      else if (label === "audio") setEdit((e) => e && { ...e, audioUrl: url });
      else if (label === "video") setEdit((e) => e && { ...e, videoUrl: url });
      else {
        const ta = bodyRef.current;
        const md = `\n\n![${file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")}](${url})\n\n`;
        setEdit((e) => {
          if (!e) return e;
          const at = ta ? ta.selectionStart : e.body.length;
          return { ...e, body: e.body.slice(0, at) + md + e.body.slice(at) };
        });
      }
      flash(label === "audio" ? "Audio uploaded — press Save" : label === "video" ? "Video uploaded — press Save" : "Image uploaded — press Save");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  /** Put a video link on its own line at the cursor; it shows as a player in the story. */
  const insertVideoLink = () => {
    const url = (inlineVideo ?? "").trim();
    if (!isVideoLink(url)) {
      setError("That isn't a supported video link. Use YouTube, TikTok, Vimeo, Facebook, Instagram or a video file link.");
      return;
    }
    const ta = bodyRef.current;
    setEdit((e) => {
      if (!e) return e;
      const at = ta ? ta.selectionStart : e.body.length;
      return { ...e, body: `${e.body.slice(0, at)}\n\n${url}\n\n${e.body.slice(at)}` };
    });
    setInlineVideo(null);
    setError(null);
    flash("Video placed in the story — press Save");
  };

  const selStats = selected ? stats[selected.id] : undefined;
  const state = selected ? stateOf(selected) : "DRAFT";

  return (
    <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
      <input ref={coverInput} type="file" accept="image/*" hidden onChange={onPick("cover")} />
      <input ref={inlineInput} type="file" accept="image/*" hidden onChange={onPick("inline")} />
      <input ref={audioInput} type="file" accept="audio/*" hidden onChange={onPick("audio")} />
      <input ref={videoInput} type="file" accept="video/mp4,video/webm,video/quicktime,video/x-m4v" hidden onChange={onPick("video")} />

      {/* Left column */}
      <div className="space-y-5">
        <section className="card-accent">
          <div className="mb-3 flex gap-1.5">
            <button onClick={() => setTab("gemini")} className={cn("rounded-full px-3 py-1.5 text-xs font-semibold transition", tab === "gemini" ? "bg-white text-neutral-900" : "bg-white/10 hover:bg-white/20")}>Write with Gemini</button>
            <button onClick={() => setTab("engine")} className={cn("rounded-full px-3 py-1.5 text-xs font-semibold transition", tab === "engine" ? "bg-white text-neutral-900" : "bg-white/10 hover:bg-white/20")}>Market data engine</button>
          </div>

          {tab === "gemini" ? (
            <>
              <p className="flex items-center gap-2 text-lg font-semibold"><Sparkles className="h-5 w-5" /> Gemini story writer</p>
              <p className="mt-1 text-sm text-white/80">Describe the story. Gemini writes a draft into the queue for you to edit, illustrate and publish.</p>
              {!geminiOn && <p className="mt-3 rounded-xl bg-black/30 px-3 py-2 text-xs text-white/90">Not connected yet: add <b>GEMINI_API_KEY</b> in Vercel (free key from Google AI Studio), then redeploy.</p>}
              <textarea className="mt-3 min-h-[110px] w-full rounded-xl border border-white/25 bg-black/25 px-3 py-2 text-sm text-white placeholder:text-white/50" placeholder="e.g. What the JSE's record week means for diaspora investors, with quotes from the latest SARB statement" value={brief} onChange={(e) => setBrief(e.target.value)} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <select className="rounded-xl border border-white/25 bg-black/25 px-3 py-2 text-sm text-white" value={gCategory} onChange={(e) => setGCategory(e.target.value as ArticleCategory)}>
                  {ARTICLE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <select className="rounded-xl border border-white/25 bg-black/25 px-3 py-2 text-sm text-white" value={gCountry} onChange={(e) => setGCountry(e.target.value)}>
                  <option value="">Any country</option>
                  {countries.map((c) => <option key={c.slug} value={c.slug}>{c.flag} {c.name}</option>)}
                </select>
              </div>
              <div className="mt-2 flex gap-1.5">
                {(["short", "standard", "long"] as const).map((l) => (
                  <button key={l} onClick={() => setGLength(l)} className={cn("flex-1 rounded-xl border px-2 py-1.5 text-xs capitalize transition", gLength === l ? "border-white bg-white/20" : "border-white/20 hover:bg-white/10")}>{l}</button>
                ))}
              </div>
              <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={gSearch} onChange={(e) => setGSearch(e.target.checked)} /> Check current facts with Google Search</label>
              <label className="mt-1 flex items-center gap-2 text-sm"><input type="checkbox" checked={gMarket} onChange={(e) => setGMarket(e.target.checked)} /> Give Gemini a54's market data</label>
              <button onClick={writeWithGemini} disabled={!!busy || !geminiOn} className="btn-light mt-4 w-full">
                {busy === "gemini" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {busy === "gemini" ? "Gemini is writing…" : "Write draft"}
              </button>
            </>
          ) : (
            <>
              <p className="flex items-center gap-2 text-lg font-semibold"><Bot className="h-5 w-5" /> Market data engine</p>
              <p className="mt-1 text-sm text-white/80">Drafts a data-led article with tables and takeaways from the live market snapshot{claudeOn ? ", written up by Claude" : ""}.</p>
              <div className="mt-4 grid gap-2">
                {KINDS.map((k) => (
                  <button key={k.id} onClick={() => setKind(k.id)} className={cn("rounded-2xl border px-3.5 py-2.5 text-left text-sm transition", kind === k.id ? "border-white bg-white/20" : "border-white/20 hover:bg-white/10")}>
                    <span className="font-semibold">{k.label}</span>
                    <span className="block text-xs text-white/70">{k.hint}</span>
                  </button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <select className="rounded-xl border border-white/25 bg-black/25 px-3 py-2 text-sm text-white" value={focusCountry} onChange={(e) => setFocusCountry(e.target.value)}>
                  <option value="">{kind === "CROSS_BORDER" ? "Kenya (default)" : "All countries"}</option>
                  {countries.map((c) => <option key={c.slug} value={c.slug}>{c.flag} {c.name}</option>)}
                </select>
                <select disabled={kind !== "COMMODITY"} className="rounded-xl border border-white/25 bg-black/25 px-3 py-2 text-sm text-white disabled:opacity-40" value={focusCommodity} onChange={(e) => setFocusCommodity(e.target.value)}>
                  <option value="">Biggest mover</option>
                  {commodities.map((c) => <option key={c.symbol} value={c.symbol}>{c.name}</option>)}
                </select>
              </div>
              <button onClick={generate} disabled={!!busy} className="btn-light mt-4 w-full">
                {busy === "generate" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />} Generate draft
              </button>
            </>
          )}
        </section>

        <section className="card">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Stories</p>
            <button onClick={createBlank} disabled={!!busy} className="btn-accent py-2 text-xs"><FilePlus2 className="h-4 w-4" /> New article</button>
          </div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(["ALL", "DRAFT", "SCHEDULED", "LIVE"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={cn("pill", filter === f && "pill-active")}>{STATE_LABEL[f]} · {counts[f]}</button>
            ))}
          </div>
          <ul className="-mx-2 max-h-[560px] space-y-1 overflow-auto">
            {list.map((a) => {
              const st = stateOf(a);
              const s = stats[a.id];
              return (
                <li key={a.id}>
                  <button onClick={() => select(a)} className={cn("flex w-full gap-3 rounded-2xl p-3 text-left transition", a.id === selectedId ? "bg-accent/10 ring-1 ring-accent/50" : "hover:bg-ink/[0.04]")}>
                    {a.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.coverImage} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-accent/15 text-lg">{a.countryTags.slice(0, 1).map((c) => countryBy.get(c)?.flag).join("") || "📰"}</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="mb-1 flex flex-wrap items-center gap-1.5">
                        <Tag tone={st === "LIVE" ? "up" : "accent"}>{st === "LIVE" ? "Live" : st === "SCHEDULED" ? "Scheduled" : "Draft"}</Tag>
                        {a.featured && <Star className="h-3.5 w-3.5 fill-accent text-accent" />}
                        {a.audioUrl && <Volume2 className="h-3.5 w-3.5 text-muted" />}
                        {a.videoUrl && <Clapperboard className="h-3.5 w-3.5 text-muted" />}
                        <span className="text-[11px] text-muted">{a.category}</span>
                      </span>
                      <span className="line-clamp-2 block text-sm font-medium">{a.headline}</span>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {st === "SCHEDULED" ? `Goes live ${fmtDate(a.publishedAt!, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}` : fmtDate(a.updatedAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                        {s && ` · ${s.VIEW.toLocaleString()} views`}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
            {!list.length && <li className="px-2 py-6 text-center text-sm text-muted">Nothing here yet.</li>}
          </ul>
        </section>
      </div>

      {/* Editor */}
      <section className="card min-h-[600px]">
        {!selected || !edit ? (
          <div className="grid h-full place-items-center text-muted">Select a story, write a new one or ask Gemini for a draft.</div>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Tag tone={state === "LIVE" ? "up" : "accent"}>{state === "LIVE" ? "Live" : state === "SCHEDULED" ? "Scheduled" : "Draft"}</Tag>
              <Tag>{SOURCE_LABEL[selected.source]}</Tag>
              <span className="text-xs text-muted">{selected.readingMinutes} min · updated {fmtDate(selected.updatedAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              {dirty && <span className="text-xs font-semibold text-accent">● Unsaved changes</span>}
              {notice && <span className="text-xs font-semibold text-up">✓ {notice}</span>}
              {busy === "cover" || busy === "audio" || busy === "inline" || busy === "video" ? <span className="inline-flex items-center gap-1 text-xs text-muted"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading…</span> : null}
              <div className="ml-auto flex flex-wrap gap-2">
                <button onClick={() => setPreview((p) => !p)} className="btn-ghost py-2 text-xs">{preview ? <PenLine className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}{preview ? "Edit" : "Preview"}</button>
                <button onClick={() => save()} disabled={!!busy || !dirty} className="btn-ghost py-2 text-xs">{busy === "save" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save</button>
                {state !== "LIVE" && (
                  <button onClick={() => save("publish")} disabled={!!busy} className="btn-accent py-2 text-xs">{busy === "publish" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Publish now</button>
                )}
                {state !== "LIVE" && (
                  <button onClick={() => setShowSchedule((v) => !v)} disabled={!!busy} className={cn("btn-ghost py-2 text-xs", showSchedule && "ring-1 ring-accent")}><CalendarClock className="h-3.5 w-3.5" /> {state === "SCHEDULED" ? "Reschedule" : "Schedule"}</button>
                )}
                {state !== "DRAFT" && <button onClick={() => save("unpublish")} disabled={!!busy} className="btn-ghost py-2 text-xs"><Undo2 className="h-3.5 w-3.5" /> {state === "SCHEDULED" ? "Cancel schedule" : "Unpublish"}</button>}
                {dirty && <button onClick={() => { setEdit(toEdit(selected)); setError(null); }} className="btn-ghost py-2 text-xs">Discard</button>}
                <button onClick={remove} disabled={!!busy} className="btn-ghost py-2 text-xs text-down" aria-label={armDelete ? "Confirm delete" : "Delete"}><Trash2 className="h-3.5 w-3.5" />{armDelete && "Confirm delete"}</button>
              </div>
            </div>

            {showSchedule && (
              <div className="mb-4 flex flex-wrap items-end gap-3 rounded-2xl border border-accent/40 bg-accent/[0.06] p-3">
                <label><span className="label">Go live at (your time)</span><input type="datetime-local" className="input" value={scheduleAt} min={toLocalInput(new Date())} onChange={(e) => setScheduleAt(e.target.value)} /></label>
                <button onClick={() => save("schedule")} disabled={!!busy} className="btn-accent py-2 text-xs">{busy === "schedule" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CalendarClock className="h-3.5 w-3.5" />} Confirm schedule</button>
                <p className="text-xs text-muted">The story appears on the site within a minute of this time.</p>
              </div>
            )}

            {error && <p className="mb-3 rounded-xl bg-down/10 px-3 py-2 text-sm text-down">{error}</p>}

            {state === "LIVE" && (
              <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line/60 p-3 text-xs">
                <Link href={`/news/${selected.slug}`} target="_blank" className="font-semibold text-accent hover:underline">View live story ↗</Link>
                <span className="mx-1 text-muted">·</span>
                <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {selStats?.VIEW ?? 0} views</span>
                <span className="inline-flex items-center gap-1"><PenLine className="h-3.5 w-3.5" /> {selStats?.READ ?? 0} reads</span>
                <span className="inline-flex items-center gap-1"><Share2 className="h-3.5 w-3.5" /> {selStats?.SHARE ?? 0} shares</span>
                <span className="inline-flex items-center gap-1"><Volume2 className="h-3.5 w-3.5" /> {selStats?.LISTEN ?? 0} listens</span>
                <Link href="/admin/analytics" className="ml-auto inline-flex items-center gap-1 text-muted hover:text-ink"><BarChart3 className="h-3.5 w-3.5" /> Analytics</Link>
              </div>
            )}

            {preview ? (
              <article>
                {edit.coverImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={edit.coverImage} alt="" className="mb-5 aspect-[16/9] w-full rounded-3xl object-cover" />
                )}
                <p className="kicker">{edit.category}</p>
                <h2 className="h-display mt-2 text-3xl leading-tight">{edit.headline}</h2>
                <p className="mt-2 text-muted">{edit.dek}</p>
                <p className="mt-2 text-xs text-muted">By {edit.author}</p>
                {edit.videoUrl && <VideoEmbed url={edit.videoUrl} title={edit.headline} />}
                {edit.audioUrl && <audio controls src={edit.audioUrl} className="mt-4 w-full" />}
                {edit.takeaways.trim() && (
                  <ul className="my-6 space-y-1 rounded-2xl border border-accent/30 bg-accent/[0.06] p-4 text-sm">
                    {edit.takeaways.split("\n").filter(Boolean).map((t, i) => <li key={i}>▸ {t}</li>)}
                  </ul>
                )}
                <div className="prose-a54"><ReactMarkdown remarkPlugins={[remarkGfm]} components={videoMarkdownComponents}>{edit.body}</ReactMarkdown></div>
                {selected.tables.length > 0 && <p className="mt-6 text-xs text-muted">+ {selected.tables.length} data table(s) rendered below the article on the live site.</p>}
              </article>
            ) : (
              <div className="grid gap-4">
                {/* Cover image */}
                <div>
                  <span className="label">Cover image</span>
                  {edit.coverImage ? (
                    <div className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={edit.coverImage} alt="" className="aspect-[16/9] w-full rounded-2xl object-cover" />
                      <div className="absolute right-2 top-2 flex gap-1.5">
                        <button onClick={() => coverInput.current?.click()} className="btn-ghost py-1.5 text-xs backdrop-blur"><ImagePlus className="h-3.5 w-3.5" /> Replace</button>
                        <button onClick={() => setEdit({ ...edit, coverImage: "" })} className="btn-ghost py-1.5 text-xs backdrop-blur" aria-label="Remove cover image"><X className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => coverInput.current?.click()} disabled={!!busy} className="btn-ghost flex-1 justify-center py-6 text-sm"><ImagePlus className="h-4 w-4" /> Upload cover image</button>
                      <input className="input flex-[2]" placeholder="…or paste an image link (https://)" value={edit.coverImage} onChange={(e) => setEdit({ ...edit, coverImage: e.target.value })} />
                    </div>
                  )}
                </div>

                <label><span className="label">Headline</span><input className="input text-lg font-semibold" value={edit.headline} onChange={(e) => setEdit({ ...edit, headline: e.target.value })} /></label>
                <label><span className="label">Standfirst / dek</span><input className="input" value={edit.dek} onChange={(e) => setEdit({ ...edit, dek: e.target.value })} /></label>
                <div className="grid gap-4 md:grid-cols-3">
                  <label>
                    <span className="label">Category</span>
                    <select className="input" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as ArticleCategory })}>
                      {ARTICLE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </label>
                  <label><span className="label">Byline</span><input className="input" value={edit.author} onChange={(e) => setEdit({ ...edit, author: e.target.value })} /></label>
                  <label><span className="label">Tickers (comma separated)</span><input className="input" value={edit.tickers} onChange={(e) => setEdit({ ...edit, tickers: e.target.value })} /></label>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={edit.featured} onChange={(e) => setEdit({ ...edit, featured: e.target.checked })} /> <Star className={cn("h-4 w-4", edit.featured && "fill-accent text-accent")} /> Feature on the home hero</label>
                </div>
                <div>
                  <span className="label">Country tags</span>
                  <div className="flex flex-wrap gap-1.5">
                    {edit.countryTags.map((s) => (
                      <button key={s} onClick={() => setEdit({ ...edit, countryTags: edit.countryTags.filter((x) => x !== s) })} className="pill pill-active">{countryBy.get(s)?.flag} {countryBy.get(s)?.name ?? s} ×</button>
                    ))}
                    <select className="input h-8 w-48 py-0 text-xs" value="" onChange={(e) => e.target.value && setEdit({ ...edit, countryTags: [...new Set([...edit.countryTags, e.target.value])] })}>
                      <option value="">+ Add country</option>
                      {countries.filter((c) => !edit.countryTags.includes(c.slug)).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                {/* Video */}
                <div>
                  <span className="label">Main video (YouTube, TikTok, Vimeo, Facebook, Instagram or upload)</span>
                  <div className="flex flex-wrap gap-2">
                    <input className="input flex-1" placeholder="Paste a video link, e.g. https://youtu.be/…" value={edit.videoUrl} onChange={(e) => setEdit({ ...edit, videoUrl: e.target.value })} />
                    <button onClick={() => videoInput.current?.click()} disabled={!!busy} className="btn-ghost py-2 text-sm"><Clapperboard className="h-4 w-4" /> Upload video</button>
                    {edit.videoUrl && <button onClick={() => setEdit({ ...edit, videoUrl: "" })} className="btn-ghost py-2 text-xs" aria-label="Remove video"><X className="h-3.5 w-3.5" /></button>}
                  </div>
                  {edit.videoUrl.trim() &&
                    (isVideoLink(edit.videoUrl.trim()) ? (
                      <div className="mt-3 max-w-xl"><VideoEmbed url={edit.videoUrl.trim()} title={edit.headline} /></div>
                    ) : (
                      <p className="mt-2 text-xs text-down">That link isn&apos;t a supported video yet. Use a YouTube, TikTok, Vimeo, Facebook or Instagram video link, or upload a file.</p>
                    ))}
                </div>

                {/* Audio */}
                <div>
                  <span className="label">Audio version (optional, replaces the robot voice-over)</span>
                  {edit.audioUrl ? (
                    <div className="flex items-center gap-2">
                      <audio controls src={edit.audioUrl} className="w-full" />
                      <button onClick={() => setEdit({ ...edit, audioUrl: "" })} className="btn-ghost py-2 text-xs" aria-label="Remove audio"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => audioInput.current?.click()} disabled={!!busy} className="btn-ghost py-2 text-sm"><Music2 className="h-4 w-4" /> Upload audio</button>
                      <input className="input flex-1" placeholder="…or paste an audio link (https://…mp3)" value={edit.audioUrl} onChange={(e) => setEdit({ ...edit, audioUrl: e.target.value })} />
                    </div>
                  )}
                </div>

                <label>
                  <span className="label flex items-center justify-between">
                    <span>Body (markdown)</span>
                    <span className="flex gap-1.5">
                      <button type="button" onClick={(e) => { e.preventDefault(); inlineInput.current?.click(); }} disabled={!!busy} className="pill normal-case tracking-normal"><ImagePlus className="h-3.5 w-3.5" /> Insert image</button>
                      <button type="button" onClick={(e) => { e.preventDefault(); setInlineVideo((v) => (v === null ? "" : null)); }} className={cn("pill normal-case tracking-normal", inlineVideo !== null && "pill-active")}><Clapperboard className="h-3.5 w-3.5" /> Insert video</button>
                    </span>
                  </span>
                  {inlineVideo !== null && (
                    <span className="mb-2 flex flex-wrap items-center gap-2 rounded-2xl border border-accent/40 bg-accent/[0.06] p-2.5">
                      <input autoFocus className="input h-9 flex-1 py-0 text-sm" placeholder="Paste a video link to place at the cursor" value={inlineVideo} onChange={(e) => setInlineVideo(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), insertVideoLink())} />
                      <button type="button" onClick={(e) => { e.preventDefault(); insertVideoLink(); }} className="btn-accent py-1.5 text-xs">Insert</button>
                      {inlineVideo.trim() && !isVideoLink(inlineVideo.trim()) && <span className="w-full text-xs text-down">Not a supported video link yet.</span>}
                    </span>
                  )}
                  <textarea ref={bodyRef} className="input min-h-[340px] font-mono text-[13px] leading-6" value={edit.body} onChange={(e) => setEdit({ ...edit, body: e.target.value })} />
                </label>
                <label><span className="label">Key takeaways (one per line)</span><textarea className="input min-h-[110px]" value={edit.takeaways} onChange={(e) => setEdit({ ...edit, takeaways: e.target.value })} /></label>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
