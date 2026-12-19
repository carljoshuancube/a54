"use client";

import { Bot, Eye, FilePlus2, Loader2, PenLine, Save, Send, Sparkles, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { fmtDate } from "@/lib/format";
import { ARTICLE_CATEGORIES, type Article, type ArticleCategory, type Commodity, type Country, type SnapshotKind } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Tag } from "./ui";

const KINDS: { id: SnapshotKind; label: string; hint: string }[] = [
  { id: "MARKET_WRAP", label: "Market wrap", hint: "Index movers, breadth, USD returns" },
  { id: "COMMODITY", label: "Commodity spike", hint: "Price move + linked equities" },
  { id: "FX", label: "FX shift", hint: "Currency league table" },
  { id: "POLICY", label: "Policy & macro", hint: "Central bank / tax / mining" },
  { id: "CROSS_BORDER", label: "Cross-border guide", hint: "KYC, CSD, repatriation, WHT" },
];

type Filter = "ALL" | "DRAFT" | "PUBLISHED";

interface EditState {
  headline: string;
  dek: string;
  category: ArticleCategory;
  body: string;
  countryTags: string[];
  tickers: string;
  takeaways: string;
}

const toEdit = (a: Article): EditState => ({ headline: a.headline, dek: a.dek, category: a.category, body: a.body, countryTags: a.countryTags, tickers: a.tickers.join(", "), takeaways: a.takeaways.join("\n") });

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
  return json as T;
}

export function EditorialDesk({ initial, countries, commodities }: { initial: Article[]; countries: Country[]; commodities: Commodity[] }) {
  const [articles, setArticles] = useState<Article[]>(initial);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(initial.find((a) => a.status === "DRAFT")?.id ?? initial[0]?.id ?? null);
  const [edit, setEdit] = useState<EditState | null>(() => {
    const a = initial.find((x) => x.id === (initial.find((y) => y.status === "DRAFT")?.id ?? initial[0]?.id));
    return a ? toEdit(a) : null;
  });
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [kind, setKind] = useState<SnapshotKind>("MARKET_WRAP");
  const [focusCountry, setFocusCountry] = useState("");
  const [focusCommodity, setFocusCommodity] = useState("");

  const selected = articles.find((a) => a.id === selectedId) ?? null;
  const dirty = useMemo(() => (selected && edit ? JSON.stringify(toEdit(selected)) !== JSON.stringify(edit) : false), [selected, edit]);
  const list = articles.filter((a) => filter === "ALL" || a.status === filter);
  const countryBy = useMemo(() => new Map(countries.map((c) => [c.slug, c])), [countries]);

  const [armDelete, setArmDelete] = useState(false);
  const select = (a: Article, force = false) => {
    if (dirty && !force) {
      setError("You have unsaved changes. Save them, or press Discard to drop them.");
      return;
    }
    setArmDelete(false);
    setSelectedId(a.id);
    setEdit(toEdit(a));
    setPreview(false);
    setError(null);
  };

  const upsertLocal = (a: Article) => setArticles((list) => [a, ...list.filter((x) => x.id !== a.id)].sort((x, y) => (y.updatedAt > x.updatedAt ? 1 : -1)));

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

  const generate = () =>
    run("generate", async () => {
      const { article } = await api<{ article: Article }>("/api/generate-analysis", {
        method: "POST",
        body: JSON.stringify({ kind, focusCountry: focusCountry || undefined, focusCommodity: kind === "COMMODITY" ? focusCommodity || undefined : undefined }),
      });
      upsertLocal(article);
      setSelectedId(article.id);
      setEdit(toEdit(article));
      setFilter("ALL");
      flash(article.source === "AI" ? "AI draft created" : "Engine draft created");
    });

  const createBlank = () =>
    run("new", async () => {
      const { article } = await api<{ article: Article }>("/api/articles", {
        method: "POST",
        body: JSON.stringify({ headline: "Untitled story", body: "Start writing in **markdown**…", category: "Market Wrap" }),
      });
      upsertLocal(article);
      setSelectedId(article.id);
      setEdit(toEdit(article));
    });

  const save = (status?: Article["status"]) =>
    selected && edit &&
    run(status ?? "save", async () => {
      const { article } = await api<{ article: Article }>(`/api/articles/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          headline: edit.headline,
          dek: edit.dek,
          category: edit.category,
          body: edit.body,
          countryTags: edit.countryTags,
          tickers: edit.tickers.split(",").map((t) => t.trim().toUpperCase()).filter(Boolean),
          takeaways: edit.takeaways.split("\n").map((t) => t.trim()).filter(Boolean),
          ...(status ? { status } : {}),
        }),
      });
      upsertLocal(article);
      setEdit(toEdit(article));
      flash(status === "PUBLISHED" ? "Published to the live site" : status === "DRAFT" ? "Moved back to drafts" : "Saved");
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

  const counts = { ALL: articles.length, DRAFT: articles.filter((a) => a.status === "DRAFT").length, PUBLISHED: articles.filter((a) => a.status === "PUBLISHED").length };

  return (
    <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
      {/* Left column */}
      <div className="space-y-5">
        <section className="card-accent">
          <p className="flex items-center gap-2 text-lg font-semibold"><Sparkles className="h-5 w-5" /> AI analysis generator</p>
          <p className="mt-1 text-sm text-white/80">Pulls a live market snapshot and drafts a publication-ready article with data tables and takeaways.</p>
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
        </section>

        <section className="card">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Review queue</p>
            <button onClick={createBlank} disabled={!!busy} className="pill"><FilePlus2 className="h-3.5 w-3.5" /> New</button>
          </div>
          <div className="mb-3 flex gap-1.5">
            {(["ALL", "DRAFT", "PUBLISHED"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={cn("pill", filter === f && "pill-active")}>{f === "ALL" ? "All" : f === "DRAFT" ? "Drafts" : "Published"} · {counts[f]}</button>
            ))}
          </div>
          <ul className="-mx-2 max-h-[520px] space-y-1 overflow-auto">
            {list.map((a) => (
              <li key={a.id}>
                <button onClick={() => select(a)} className={cn("w-full rounded-2xl p-3 text-left transition", a.id === selectedId ? "bg-accent/10 ring-1 ring-accent/50" : "hover:bg-ink/[0.04]")}>
                  <div className="mb-1 flex items-center gap-2">
                    <Tag tone={a.status === "PUBLISHED" ? "up" : "accent"}>{a.status === "PUBLISHED" ? "Live" : "Draft"}</Tag>
                    <span className="text-[11px] text-muted">{a.category} · {fmtDate(a.updatedAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                  <p className="line-clamp-2 text-sm font-medium">{a.headline}</p>
                </button>
              </li>
            ))}
            {!list.length && <li className="px-2 py-6 text-center text-sm text-muted">Nothing here yet.</li>}
          </ul>
        </section>
      </div>

      {/* Editor */}
      <section className="card min-h-[600px]">
        {!selected || !edit ? (
          <div className="grid h-full place-items-center text-muted">Select or generate an article.</div>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Tag tone={selected.status === "PUBLISHED" ? "up" : "accent"}>{selected.status}</Tag>
              <Tag>{selected.source === "AI" ? "AI-assisted" : selected.source === "ENGINE" ? "Engine" : "Editor"}</Tag>
              <span className="text-xs text-muted">{selected.readingMinutes} min · updated {fmtDate(selected.updatedAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              {dirty && <span className="text-xs font-semibold text-accent">● Unsaved changes</span>}
              {notice && <span className="text-xs font-semibold text-up">✓ {notice}</span>}
              <div className="ml-auto flex flex-wrap gap-2">
                <button onClick={() => setPreview((p) => !p)} className="btn-ghost py-2 text-xs">{preview ? <PenLine className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}{preview ? "Edit" : "Preview"}</button>
                <button onClick={() => save()} disabled={!!busy || !dirty} className="btn-ghost py-2 text-xs">{busy === "save" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save</button>
                {selected.status === "DRAFT" ? (
                  <button onClick={() => save("PUBLISHED")} disabled={!!busy} className="btn-accent py-2 text-xs">{busy === "PUBLISHED" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Publish</button>
                ) : (
                  <button onClick={() => save("DRAFT")} disabled={!!busy} className="btn-ghost py-2 text-xs"><Undo2 className="h-3.5 w-3.5" /> Unpublish</button>
                )}
                {dirty && <button onClick={() => { setEdit(toEdit(selected)); setError(null); }} className="btn-ghost py-2 text-xs">Discard</button>}
                <button onClick={remove} disabled={!!busy} className="btn-ghost py-2 text-xs text-down" aria-label={armDelete ? "Confirm delete" : "Delete"}><Trash2 className="h-3.5 w-3.5" />{armDelete && "Confirm delete"}</button>
              </div>
            </div>
            {error && <p className="mb-3 rounded-xl bg-down/10 px-3 py-2 text-sm text-down">{error}</p>}
            {selected.status === "PUBLISHED" && <Link href={`/news/${selected.slug}`} target="_blank" className="mb-3 inline-block text-xs text-accent hover:underline">View live article ↗</Link>}

            {preview ? (
              <article>
                <p className="kicker">{edit.category}</p>
                <h2 className="h-display mt-2 text-3xl leading-tight">{edit.headline}</h2>
                <p className="mt-2 text-muted">{edit.dek}</p>
                {edit.takeaways.trim() && (
                  <ul className="my-6 space-y-1 rounded-2xl border border-accent/30 bg-accent/[0.06] p-4 text-sm">
                    {edit.takeaways.split("\n").filter(Boolean).map((t, i) => <li key={i}>▸ {t}</li>)}
                  </ul>
                )}
                <div className="prose-a54"><ReactMarkdown remarkPlugins={[remarkGfm]}>{edit.body}</ReactMarkdown></div>
                {selected.tables.length > 0 && <p className="mt-6 text-xs text-muted">+ {selected.tables.length} data table(s) rendered below the article on the live site.</p>}
              </article>
            ) : (
              <div className="grid gap-4">
                <label><span className="label">Headline</span><input className="input text-lg font-semibold" value={edit.headline} onChange={(e) => setEdit({ ...edit, headline: e.target.value })} /></label>
                <label><span className="label">Standfirst / dek</span><input className="input" value={edit.dek} onChange={(e) => setEdit({ ...edit, dek: e.target.value })} /></label>
                <div className="grid gap-4 md:grid-cols-2">
                  <label>
                    <span className="label">Category</span>
                    <select className="input" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as ArticleCategory })}>
                      {ARTICLE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </label>
                  <label><span className="label">Tickers (comma separated)</span><input className="input" value={edit.tickers} onChange={(e) => setEdit({ ...edit, tickers: e.target.value })} /></label>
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
                <label><span className="label">Body (markdown)</span><textarea className="input min-h-[340px] font-mono text-[13px] leading-6" value={edit.body} onChange={(e) => setEdit({ ...edit, body: e.target.value })} /></label>
                <label><span className="label">Key investor takeaways (one per line)</span><textarea className="input min-h-[110px]" value={edit.takeaways} onChange={(e) => setEdit({ ...edit, takeaways: e.target.value })} /></label>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
