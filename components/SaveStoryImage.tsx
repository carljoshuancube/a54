"use client";

import { Download, ImageIcon, Loader2, X } from "lucide-react";
import { useState } from "react";
import { drawStoryCard, saveCanvas, storyFileName } from "@/lib/story-card";
import type { Article } from "@/lib/types";
import { walkSeries } from "@/lib/utils";
import { track } from "./StoryTracker";

/** "Save story image" on the article page: builds the 9:16 a54 story image and saves or shares it. */
export function SaveStoryImage({ article }: { article: Pick<Article, "id" | "slug" | "headline" | "dek" | "coverImage"> }) {
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<{ url: string; canvas: HTMLCanvasElement } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const open = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const canvas = await drawStoryCard({ ...article, series: walkSeries(article.id, 100, 8, 40) });
      setPreview({ url: canvas.toDataURL("image/png"), canvas });
      track(article.slug, "SHARE");
    } catch {
      setMsg("Could not make the image. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!preview) return;
    const r = await saveCanvas(preview.canvas, storyFileName(article.slug), article.headline).catch(() => null);
    setMsg(r === "downloaded" ? "Saved — check your downloads." : r === "shared" ? "Done." : r === null ? "Could not save the image." : null);
  };

  return (
    <>
      <button onClick={open} disabled={busy} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#ff6b01] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_rgb(255_107_1/0.35)] hover:brightness-110">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />} Save story image
      </button>
      {msg && !preview && <p className="mt-2 text-xs text-down">{msg}</p>}
      {preview && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/75 p-4 backdrop-blur" role="dialog" aria-modal="true" aria-label="Story image" onClick={(e) => e.target === e.currentTarget && setPreview(null)}>
          <div className="flex w-[min(400px,100%)] flex-col items-center gap-3 rounded-3xl border border-line/60 bg-raised p-4">
            <div className="flex w-full items-center justify-between">
              <p className="font-semibold">Story image</p>
              <button onClick={() => setPreview(null)} className="grid h-9 w-9 place-items-center rounded-full border border-line/60" aria-label="Close"><X className="h-4 w-4" /></button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview.url} alt={`Story image for ${article.headline}`} className="aspect-[9/16] h-[min(60svh,560px)] rounded-2xl object-cover" />
            <button onClick={save} className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#ff6b01] font-bold text-white"><Download className="h-5 w-5" /> Save image</button>
            <p className="text-center text-xs text-muted">{msg ?? "On a phone you can also press and hold the picture to save it."}</p>
          </div>
        </div>
      )}
    </>
  );
}
