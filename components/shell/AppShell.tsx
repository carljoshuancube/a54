"use client";

import { marked } from "marked";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { COUNTRIES, COUNTRY_BY_SLUG } from "@/lib/data/countries";
import { POLICY_UPDATES } from "@/lib/data/policy";
import * as fmt from "@/lib/format";
import { toFxTable } from "@/lib/fx";
import type { Article, Commodity, ExchangeView, FxQuote, Stock } from "@/lib/types";
import { walkSeries } from "@/lib/utils";
import { drawStockChart, stockCaption, stockFileName } from "@/lib/stock-chart-image";
import { BROKER_MARKETS, DIRECTORY_BROKERS } from "@/lib/data/broker-directory";
import { drawFxCard, fxCaption, fxFileName, FX_MAX, FX_MIN } from "@/lib/fx-card-image";
import { drawStoryCard, saveCanvas, storyFileName } from "@/lib/story-card";
import { embedVideosInHtml, videoEmbedHtml } from "@/lib/video";
import { track } from "../StoryTracker";
import { SHELL_MARKUP } from "./markup";
import { initShell, type ShellApi } from "./shell-runtime";
import { clearSavedSettings, reportClientError } from "@/lib/client-error";

export interface ShellInitial {
  market: { exchanges: ExchangeView[]; stocks: Stock[]; commodities: Commodity[]; fx: FxQuote[] };
  articles: Article[];
}

type ShellWindow = Window & { __a54Shell?: ShellApi; __a54ErrHooks?: boolean };

/**
 * The 2Raw-style app shell: glass dock, home hero, News / Markets / Library / You drawers,
 * story reader, stock player and live mode. Every other route renders inside #pageFrame.
 */
export function AppShell({ initial, children }: { initial: ShellInitial; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const shell = useRef<ShellApi | null>(null);

  useEffect(() => {
    const w = window as ShellWindow;
    if (w.__a54Shell) {
      shell.current = w.__a54Shell;
      return;
    }
    let firstMarket = true;
    let firstArticles = true;
    const api = {
      fmt,
      toFxTable,
      walkSeries,
      COUNTRIES,
      COUNTRY_BY_SLUG,
      POLICY_UPDATES,
      md: (s: string) => marked.parse(s ?? "", { async: false, gfm: true }) as string,
      navigate: (path: string) => router.push(path),
      loadMarket: async () => {
        if (firstMarket) {
          firstMarket = false;
          return initial.market;
        }
        const res = await fetch("/api/market", { cache: "no-store" });
        if (!res.ok) throw new Error(`market ${res.status}`);
        return res.json();
      },
      listArticles: async (q: { status?: string; fresh?: boolean } = {}) => {
        if (firstArticles && !q.fresh) {
          firstArticles = false;
          return initial.articles;
        }
        const res = await fetch(`/api/articles?status=${q.status ?? "PUBLISHED"}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`articles ${res.status}`);
        return (await res.json()).articles as Article[];
      },
      track,
      storyCard: (a: Article, series?: number[]) => drawStoryCard({ ...a, series }),
      saveCanvas: (c: HTMLCanvasElement, a: Article) => saveCanvas(c, storyFileName(a.slug), a.headline),
      saveImage: saveCanvas,
      videoHtml: videoEmbedHtml,
      embedVideos: embedVideosInHtml,
      stockChart: drawStockChart,
      stockCaption,
      stockFileName,
      brokers: DIRECTORY_BROKERS,
      brokerMarkets: BROKER_MARKETS,
      fxCard: drawFxCard,
      fxCaption,
      fxFileName,
      FX_MIN,
      FX_MAX,
      getArticle: async (slug: string) => {
        const res = await fetch(`/api/articles/${encodeURIComponent(slug)}`, { cache: "no-store" });
        return res.ok ? ((await res.json()).article as Article) : null;
      },
    };
    if (!w.__a54ErrHooks) {
      w.__a54ErrHooks = true;
      window.addEventListener("error", (e) => reportClientError("window", e.error ?? e.message));
      window.addEventListener("unhandledrejection", (e) => reportClientError("promise", e.reason));
    }
    try {
      w.__a54Shell = initShell(api);
      shell.current = w.__a54Shell;
      shell.current.onRoute(window.location.pathname);
    } catch (err) {
      // Never leave a blank screen: report, then try once more with saved settings cleared.
      reportClientError("initShell", err);
      let retried = false;
      try {
        retried = sessionStorage.getItem("a54-recovered") === "1";
      } catch {}
      if (!retried) {
        clearSavedSettings();
        try {
          sessionStorage.setItem("a54-recovered", "1");
        } catch {}
        location.reload();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    shell.current?.onRoute(pathname);
  }, [pathname]);

  return (
    <>
      <div id="a54shell" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: SHELL_MARKUP }} />
      <div id="pageFrame">{children}</div>
    </>
  );
}
