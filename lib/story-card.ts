/**
 * The a54 9:16 story image (1080×1920), drawn on a canvas in the browser.
 * Layout follows the a54 "Latest" story template: blurred orange backdrop, white a54
 * logo, rounded card with the cover photo on top and headline + extract below,
 * "Read More" and source line under the card.
 */
export interface StoryCardInput {
  slug: string;
  headline: string;
  dek: string;
  coverImage?: string | null;
  /** Fallback art when there is no cover photo. */
  series?: number[];
}

const W = 1080;
const H = 1920;
const ORANGE = "#ff6b01";
const CARD = { x: 108, y: 272, w: 864, h: 1423, r: 78, photoH: 795 };

function cssFont(varName: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Draw an image so it covers the box (like object-fit: cover). */
function cover(ctx: CanvasRenderingContext2D, img: CanvasImageSource & { width: number; height: number }, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s;
  const sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | [number, number, number, number]) {
  const [tl, tr, br, bl] = typeof r === "number" ? [r, r, r, r] : r;
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

/** Wrap text into at most `max` lines, ending with an ellipsis if it does not fit. */
function lines(ctx: CanvasRenderingContext2D, text: string, width: number, max: number) {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const out: string[] = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width <= width || !line) {
      line = test;
      continue;
    }
    out.push(line);
    line = words[i];
    if (out.length === max - 1) {
      let rest = words.slice(i).join(" ");
      if (ctx.measureText(rest).width > width) {
        while (rest.length && ctx.measureText(`${rest}…`).width > width) rest = rest.slice(0, -1);
        rest = `${rest.trimEnd().replace(/[,;:.\-–—]$/, "")}…`;
      }
      out.push(rest);
      return out;
    }
  }
  if (line) out.push(line);
  return out;
}

function fallbackArt(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, series?: number[]) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#f28a3c");
  g.addColorStop(1, "#b9521a");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  if (series && series.length > 1) {
    const mn = Math.min(...series);
    const mx = Math.max(...series);
    const pts = series.map((v, i) => [x + (i / (series.length - 1)) * w, y + h * 0.88 - ((v - mn) / (mx - mn || 1)) * h * 0.55] as const);
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,.14)";
    ctx.fill();
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.lineWidth = 7;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

/** The white logo recoloured (for the faint watermark inside the card). */
function tinted(logo: HTMLImageElement, color: string) {
  const c = document.createElement("canvas");
  c.width = logo.naturalWidth;
  c.height = logo.naturalHeight;
  const x = c.getContext("2d")!;
  x.drawImage(logo, 0, 0);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

export async function drawStoryCard(a: StoryCardInput, opts: { source?: string; label?: string; badge?: string } = {}) {
  const sans = cssFont("--font-poppins", "Poppins, Arial, sans-serif");
  const serif = cssFont("--font-ptserif", "'PT Serif', Georgia, serif");
  try {
    await Promise.all([document.fonts.load(`600 30px ${sans}`), document.fonts.load(`400 28px ${sans}`), document.fonts.load(`400 70px ${serif}`)]);
  } catch {}

  const [logo, photo] = await Promise.all([loadImage("/a54-logo-white.png"), a.coverImage ? loadImage(`/api/cover/${encodeURIComponent(a.slug)}`) : Promise.resolve(null)]);

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // ── backdrop: the photo, heavily blurred and washed with a54 orange
  if (photo) {
    ctx.save();
    ctx.filter = "blur(60px) saturate(1.2)";
    cover(ctx, photo, -120, -120, W + 240, H + 240);
    ctx.restore();
    ctx.fillStyle = "rgba(229,122,48,.78)";
    ctx.fillRect(0, 0, W, H);
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#de762d");
    g.addColorStop(0.5, "#e8813a");
    g.addColorStop(1, "#cd6820");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(120,40,0,.18)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);

  // ── logo
  if (logo) ctx.drawImage(logo, 359, 47, 373, (373 * logo.naturalHeight) / logo.naturalWidth);
  else {
    ctx.fillStyle = "#fff";
    ctx.font = `800 170px ${sans}`;
    ctx.textAlign = "center";
    ctx.fillText("A54", W / 2, 215);
    ctx.textAlign = "left";
  }

  // ── card with soft shadow
  ctx.save();
  ctx.shadowColor = "rgba(90,30,0,.28)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  roundRect(ctx, CARD.x, CARD.y, CARD.w, CARD.h, CARD.r);
  ctx.fillStyle = "#fdfdfd";
  ctx.fill();
  ctx.restore();

  // photo (top of card)
  ctx.save();
  roundRect(ctx, CARD.x, CARD.y, CARD.w, CARD.photoH, [CARD.r, CARD.r, 0, 0]);
  ctx.clip();
  if (photo) cover(ctx, photo, CARD.x, CARD.y, CARD.w, CARD.photoH);
  else fallbackArt(ctx, CARD.x, CARD.y, CARD.w, CARD.photoH, a.series);
  ctx.restore();

  // faint watermark in the white panel
  if (logo) {
    ctx.save();
    roundRect(ctx, CARD.x, CARD.y + CARD.photoH, CARD.w, CARD.h - CARD.photoH, [0, 0, CARD.r, CARD.r]);
    ctx.clip();
    ctx.globalAlpha = 0.55;
    ctx.drawImage(tinted(logo, "#ecece8"), 190, 955, 1500, (1500 * logo.naturalHeight) / logo.naturalWidth);
    ctx.restore();
  }

  // "update" outline pill on the photo
  const badge = opts.badge ?? "update";
  ctx.font = `600 30px ${sans}`;
  const bw = Math.max(194, ctx.measureText(badge).width + 64);
  roundRect(ctx, 915 - bw, 323, bw, 66, 33);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#fff";
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badge, 915 - bw / 2, 357);

  // "Latest" filled pill with shadow
  const label = opts.label ?? "Latest";
  const lw = Math.max(311, ctx.measureText(label).width + 90);
  ctx.save();
  ctx.shadowColor = "rgba(60,80,100,.28)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 12;
  roundRect(ctx, 164, 1136, lw, 80, 40);
  ctx.fillStyle = ORANGE;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#fff";
  ctx.fillText(label, 164 + lw / 2, 1177);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // headline: serif, two lines at most
  ctx.fillStyle = "#212123";
  ctx.font = `400 70px ${serif}`;
  lines(ctx, a.headline, 720, 2).forEach((l, i) => ctx.fillText(l, 164, 1326 + i * 74));

  // extract: three lines at most
  ctx.fillStyle = "#222224";
  ctx.font = `400 28px ${sans}`;
  lines(ctx, a.dek || a.headline, 700, 3).forEach((l, i) => ctx.fillText(l, 164, 1453 + i * 38));

  // footer: Read More (with arrow disc) · Source
  const source = opts.source ?? `Source : ${location.host}`;
  ctx.font = `600 24px ${sans}`;
  const rm = "Read More";
  const srcFont = `400 24px ${sans}`;
  const rmW = ctx.measureText(rm).width;
  ctx.font = srcFont;
  const srcW = ctx.measureText(source).width;
  const total = rmW + 14 + 24 + 54 + srcW;
  let x = (W - total) / 2;
  ctx.fillStyle = "#fff";
  ctx.font = `600 24px ${sans}`;
  ctx.fillText(rm, x, 1808);
  x += rmW + 14;
  ctx.beginPath();
  ctx.arc(x + 12, 1799, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e0782f";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x + 10, 1793);
  ctx.lineTo(x + 15, 1799);
  ctx.lineTo(x + 10, 1805);
  ctx.stroke();
  x += 24 + 54;
  ctx.font = srcFont;
  ctx.fillText(source, x, 1808);

  return c;
}

/** File name for a saved story image. */
export const storyFileName = (slug: string) => `a54-${slug.slice(0, 60)}.png`;

/**
 * Save the image: on phones the share sheet (which offers "Save Image" to Photos),
 * elsewhere a normal download. Returns how it was saved.
 */
export async function saveCanvas(c: HTMLCanvasElement, name: string, title?: string, opts: { type?: "image/png" | "image/jpeg"; text?: string; share?: boolean } = {}): Promise<"shared" | "downloaded" | "cancelled"> {
  const type = opts.type ?? "image/png";
  const blob: Blob | null = await new Promise((r) => c.toBlob(r, type, 0.92));
  if (!blob) throw new Error("Could not create the image");
  const file = new File([blob], name, { type });
  const touch = matchMedia("(pointer: coarse)").matches;
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if ((touch || opts.share) && nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title, ...(opts.text ? { text: opts.text } : {}) });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "cancelled";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}
