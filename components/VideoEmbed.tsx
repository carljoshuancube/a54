import type { Components } from "react-markdown";
import { isVideoLink, parseVideo } from "@/lib/video";

/** Embedded video player for a supported link (YouTube, TikTok, Vimeo, Facebook, Instagram, video file). */
export function VideoEmbed({ url, title = "Video", className = "" }: { url: string; title?: string; className?: string }) {
  const v = parseVideo(url);
  if (!v) return null;
  const style = { aspectRatio: String(v.ratio), ...(v.ratio < 1 ? { maxWidth: "min(100%, 420px)" } : {}) };
  return (
    <figure className={`a54vid ${className}`} style={style}>
      {v.kind === "file" ? (
        <video src={v.src} controls playsInline preload="metadata" />
      ) : (
        <iframe src={v.src} title={`${title} (${v.label})`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      )}
    </figure>
  );
}

type HastNode = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HastNode[] };

/** react-markdown overrides: a paragraph holding only a video link becomes a player. */
export const videoMarkdownComponents: Components = {
  p({ node, children, ...props }) {
    const kids = ((node as unknown as HastNode)?.children ?? []).filter((k) => !(k.type === "text" && !k.value?.trim()));
    if (kids.length === 1 && kids[0].type === "element" && kids[0].tagName === "a") {
      const href = kids[0].properties?.href;
      if (typeof href === "string" && isVideoLink(href)) return <VideoEmbed url={href} />;
    }
    return <p {...props}>{children}</p>;
  },
};
