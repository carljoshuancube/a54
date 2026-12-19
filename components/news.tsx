import { Bot, Clock } from "lucide-react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { videoMarkdownComponents } from "./VideoEmbed";
import { COUNTRY_BY_SLUG } from "@/lib/data/countries";
import { fmtDate } from "@/lib/format";
import type { Article } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Tag } from "./ui";

const when = (a: Article) => a.publishedAt ?? a.updatedAt;

export function ArticleMeta({ article, className }: { article: Article; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted", className)}>
      <span className="font-semibold uppercase tracking-wider text-accent">{article.category}</span>
      <span>{fmtDate(when(article), { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
      <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {article.readingMinutes} min read</span>
      {(article.source === "AI" || article.source === "GEMINI") && <span className="inline-flex items-center gap-1"><Bot className="h-3 w-3" /> AI-assisted</span>}
    </div>
  );
}

export function ArticleCard({ article, variant = "row" }: { article: Article; variant?: "lead" | "row" | "grid" }) {
  const flags = article.countryTags.slice(0, 4).map((s) => COUNTRY_BY_SLUG.get(s)?.flag).join(" ");
  if (variant === "lead") {
    return (
      <Link href={`/news/${article.slug}`} className="group block rounded-2xl border border-line/40 bg-canvas/40 p-5 transition hover:border-accent/50">
        <ArticleMeta article={article} />
        <h3 className="h-display mt-2 text-2xl leading-tight group-hover:text-accent">{article.headline}</h3>
        <p className="mt-2 text-sm text-muted">{article.dek}</p>
        {flags && <p className="mt-3 text-base">{flags}</p>}
      </Link>
    );
  }
  if (variant === "grid") {
    return (
      <Link href={`/news/${article.slug}`} className="card group flex flex-col transition hover:border-accent/50">
        <ArticleMeta article={article} />
        <h3 className="h-display mt-3 text-xl leading-snug group-hover:text-accent">{article.headline}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{article.dek}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {article.tickers.slice(0, 4).map((t) => <Tag key={t}>{t}</Tag>)}
          {flags && <span className="ml-auto text-sm">{flags}</span>}
        </div>
      </Link>
    );
  }
  return (
    <Link href={`/news/${article.slug}`} className="group flex gap-4 rounded-2xl p-2 transition hover:bg-ink/[0.03]">
      <div className="min-w-0">
        <ArticleMeta article={article} />
        <h3 className="mt-1 font-medium leading-snug group-hover:text-accent">{article.headline}</h3>
      </div>
    </Link>
  );
}

export function ArticleBody({ article }: { article: Article }) {
  return (
    <div>
      {article.takeaways.length > 0 && (
        <aside className="mb-8 rounded-2xl border border-accent/30 bg-accent/[0.06] p-5">
          <p className="kicker mb-2">Key investor takeaways</p>
          <ul className="space-y-1.5 text-sm">
            {article.takeaways.map((t, i) => (
              <li key={i} className="flex gap-2"><span className="text-accent">▸</span>{t}</li>
            ))}
          </ul>
        </aside>
      )}
      <div className="prose-a54">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={videoMarkdownComponents}>{article.body}</ReactMarkdown>
      </div>
      {article.tables.map((t, i) => (
        <figure key={i} className="mt-8 overflow-x-auto rounded-2xl border border-line/50">
          <figcaption className="border-b border-line/50 bg-raised/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted">{t.caption}</figcaption>
          <table className="table-a54">
            <thead>
              <tr>{t.columns.map((c) => <th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {t.rows.map((r, j) => (
                <tr key={j}>
                  {r.map((cell, k) => {
                    const s = String(cell);
                    const tone = /^[+]/.test(s) ? "text-up" : /^[−-]\d/.test(s) ? "text-down" : "";
                    return <td key={k} className={cn(k === 0 && "font-semibold", tone)}>{s}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      ))}
    </div>
  );
}
