/**
 * Turn a video link into an embeddable player.
 * Supports YouTube (incl. Shorts), TikTok, Vimeo, Facebook, Instagram reels,
 * and direct video files (mp4/webm/mov, e.g. uploaded to a54 storage).
 */
export type VideoKind = "youtube" | "tiktok" | "vimeo" | "facebook" | "instagram" | "file";

export interface VideoEmbed {
  kind: VideoKind;
  /** iframe src, or the file URL for kind "file" */
  src: string;
  /** width / height */
  ratio: number;
  label: string;
}

export function parseVideo(raw: string | null | undefined): VideoEmbed | null {
  if (!raw) return null;
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^(www\.|m\.)/, "");
  const path = u.pathname;

  if (host === "youtu.be" || host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
    let id = "";
    let short = false;
    if (host === "youtu.be") id = path.slice(1).split("/")[0];
    else if (path.startsWith("/shorts/")) ((id = path.split("/")[2] ?? ""), (short = true));
    else if (path.startsWith("/embed/") || path.startsWith("/live/")) id = path.split("/")[2] ?? "";
    else id = u.searchParams.get("v") ?? "";
    if (!/^[\w-]{6,20}$/.test(id)) return null;
    const start = u.searchParams.get("t") ?? u.searchParams.get("start");
    const s = start ? `&start=${parseInt(start, 10) || 0}` : "";
    return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1${s}`, ratio: short ? 9 / 16 : 16 / 9, label: "YouTube" };
  }
  if (host.endsWith("tiktok.com")) {
    const m = path.match(/\/video\/(\d{8,25})/) ?? path.match(/\/player\/v1\/(\d{8,25})/);
    if (!m) return null;
    return { kind: "tiktok", src: `https://www.tiktok.com/player/v1/${m[1]}?music_info=1&description=1&rel=0`, ratio: 9 / 16, label: "TikTok" };
  }
  if (host.endsWith("vimeo.com")) {
    const m = path.match(/\/(?:video\/)?(\d{5,12})/);
    if (!m) return null;
    return { kind: "vimeo", src: `https://player.vimeo.com/video/${m[1]}?dnt=1`, ratio: 16 / 9, label: "Vimeo" };
  }
  if (host.endsWith("facebook.com") || host === "fb.watch") {
    if (!(host === "fb.watch" || /\/videos?\/|\/watch|\/reel\//.test(path + u.search))) return null;
    return { kind: "facebook", src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u.toString())}&show_text=false`, ratio: /\/reel\//.test(path) ? 9 / 16 : 16 / 9, label: "Facebook" };
  }
  if (host.endsWith("instagram.com")) {
    const m = path.match(/\/(reel|reels|p|tv)\/([\w-]+)/);
    if (!m) return null;
    return { kind: "instagram", src: `https://www.instagram.com/${m[1] === "reels" ? "reel" : m[1]}/${m[2]}/embed`, ratio: 9 / 14, label: "Instagram" };
  }
  if (/\.(mp4|webm|mov|m4v)$/i.test(path)) return { kind: "file", src: u.toString(), ratio: 16 / 9, label: "Video" };
  return null;
}

export const isVideoLink = (url: string) => parseVideo(url) !== null;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** HTML for the player (used by the app shell's story reader). */
export function videoEmbedHtml(url: string, title = "Video") {
  const v = parseVideo(url);
  if (!v) return "";
  const style = `aspect-ratio:${v.ratio.toFixed(4)}${v.ratio < 1 ? ";max-width:min(100%,420px)" : ""}`;
  if (v.kind === "file") return `<figure class="a54vid" style="${style}"><video src="${esc(v.src)}" controls playsinline preload="metadata"></video></figure>`;
  return `<figure class="a54vid" style="${style}"><iframe src="${esc(v.src)}" title="${esc(title)} (${v.label})" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></figure>`;
}

/**
 * Replace paragraphs that hold nothing but a video link with players.
 * Works on HTML produced from markdown (marked).
 */
export function embedVideosInHtml(html: string) {
  return html.replace(/<p>\s*(?:<a href="([^"]+)"[^>]*>[^<]*<\/a>|(https:\/\/[^\s<]+))\s*<\/p>/g, (m, a, b) => {
    const url = (a ?? b ?? "").replace(/&amp;/g, "&");
    return videoEmbedHtml(url) || m;
  });
}
