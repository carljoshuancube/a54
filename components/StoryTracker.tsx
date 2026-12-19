"use client";

import { useEffect } from "react";

/** Anonymous per-browser id, kept locally. */
export function visitorId() {
  try {
    let v = localStorage.getItem("a54-visitor");
    if (!v) {
      v = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("a54-visitor", v);
    }
    return v;
  } catch {
    return "anon";
  }
}

/** Send one analytics event; VIEW and READ count once per story per browser session. */
export function track(slug: string, type: "VIEW" | "READ" | "SHARE" | "LISTEN") {
  try {
    if (type === "VIEW" || type === "READ") {
      const k = `a54-t:${type}:${slug}`;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, "1");
    }
  } catch {}
  const body = JSON.stringify({ slug, type, visitor: visitorId(), referrer: document.referrer });
  try {
    if (navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) return;
  } catch {}
  fetch("/api/track", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}

/** Counts a view on mount and a read after 20 seconds or scrolling 60% of the page. */
export function StoryTracker({ slug }: { slug: string }) {
  useEffect(() => {
    track(slug, "VIEW");
    let done = false;
    const read = () => {
      if (done) return;
      done = true;
      track(slug, "READ");
      cleanup();
    };
    const t = setTimeout(read, 20_000);
    const onScroll = () => {
      const h = document.documentElement;
      if ((h.scrollTop + innerHeight) / h.scrollHeight > 0.6) read();
    };
    addEventListener("scroll", onScroll, { passive: true });
    const cleanup = () => {
      clearTimeout(t);
      removeEventListener("scroll", onScroll);
    };
    return cleanup;
  }, [slug]);
  return null;
}
