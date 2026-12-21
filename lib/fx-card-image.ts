/**
 * Shareable exchange-rate card (1080×1920 JPEG, 9:16 for WhatsApp Status and stories).
 * Shows the a54 logo, the date and time, and 5–10 chosen African currencies against
 * the US dollar: units per dollar, today's move and the move since 1 January.
 */
import { A54_URL } from "./stock-chart-image";

export interface FxCardRow {
  code: string;
  name: string;
  /** Country names that use the currency (first one is shown). */
  countries: string[];
  perUsd: number;
  change24h: number;
  ytdChange: number;
}

const W = 1080;
const H = 1920;
const ACCENT = "#ff7a1a";
const UP = "#34d399";
const DOWN = "#f87171";
export const FX_MIN = 5;
export const FX_MAX = 10;

function cssFont(varName: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => resolve(null);
    i.src = src;
  });

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fit(ctx: CanvasRenderingContext2D, text: string, width: number) {
  if (ctx.measureText(text).width <= width) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > width) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

const fmtRate = (v: number) =>
  new Intl.NumberFormat("en-US", { minimumFractionDigits: v >= 1000 ? 0 : 2, maximumFractionDigits: v >= 1000 ? 0 : v >= 10 ? 2 : v >= 1 ? 3 : 4 }).format(v);
const fmtPct = (v: number) => `${v > 0 ? "▲" : v < 0 ? "▼" : "•"} ${Math.abs(v).toFixed(2)}%`;
const tone = (v: number) => (v > 0 ? UP : v < 0 ? DOWN : "rgba(255,255,255,.55)");

export function fxCaption(rows: FxCardRow[], now = new Date()) {
  return [
    `💱 US dollar vs African currencies · ${now.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}`,
    ...rows.map((r) => `${r.code} ${fmtRate(r.perUsd)} per $1 (${r.change24h > 0 ? "+" : r.change24h < 0 ? "−" : ""}${Math.abs(r.change24h).toFixed(2)}% today)`),
    ``,
    `Generated from the a54 app · ${A54_URL}`,
  ].join("\n");
}

export const fxFileName = (now = new Date()) => `a54-exchange-rates-${now.toISOString().slice(0, 10)}.jpg`;

export async function drawFxCard(rows: FxCardRow[], now = new Date()) {
  const sans = cssFont("--font-poppins", "Poppins, Arial, sans-serif");
  try {
    await Promise.all([document.fonts.load(`600 30px ${sans}`), document.fonts.load(`400 24px ${sans}`), document.fonts.load(`700 90px ${sans}`)]);
  } catch {}
  const [logo, logoW] = await Promise.all([loadImage("/a54-logo-gold.png"), loadImage("/a54-logo-white.png")]);
  const list = rows.slice(0, FX_MAX);

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1c120c");
  bg.addColorStop(1, "#0b0806");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.5, 160, 20, W * 0.5, 160, 900);
  glow.addColorStop(0, "rgba(255,122,26,.32)");
  glow.addColorStop(1, "rgba(255,122,26,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  // faint dollar watermark
  ctx.save();
  ctx.globalAlpha = 0.04;
  ctx.fillStyle = "#fff";
  ctx.font = `700 900px ${sans}`;
  ctx.textAlign = "center";
  ctx.fillText("$", W * 0.78, H * 0.62);
  ctx.restore();

  // header: logo, title, date and time
  const L = logo || logoW;
  let y = 96;
  if (L) {
    const lw = 260;
    const lh = (lw * L.naturalHeight) / L.naturalWidth;
    ctx.drawImage(L, (W - lw) / 2, y, lw, lh);
    y += lh + 44;
  } else y += 120;
  ctx.textAlign = "center";
  ctx.fillStyle = ACCENT;
  ctx.font = `600 28px ${sans}`;
  ctx.fillText("EXCHANGE RATES", W / 2, y);
  y += 72;
  ctx.fillStyle = "#fff";
  ctx.font = `700 62px ${sans}`;
  ctx.fillText("US dollar vs Africa", W / 2, y);
  y += 54;
  ctx.fillStyle = "rgba(255,255,255,.62)";
  ctx.font = `400 28px ${sans}`;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone?.split("/").pop()?.replace(/_/g, " ") ?? "";
  ctx.fillText(
    `${now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "long", year: "numeric" })} · ${now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}${tz ? ` ${tz}` : ""}`,
    W / 2,
    y,
  );
  y += 56;

  // column labels
  const X = 64;
  const RW = W - 128;
  ctx.textAlign = "left";
  ctx.font = `600 22px ${sans}`;
  ctx.fillStyle = "rgba(255,255,255,.45)";
  ctx.fillText("CURRENCY", X + 28, y);
  ctx.textAlign = "right";
  ctx.fillText("1 USD BUYS", X + RW - 270, y);
  ctx.fillText("TODAY · THIS YEAR", X + RW - 28, y);
  y += 22;

  // rows: fill the space between the header and the footer
  const footer = 150;
  const avail = H - footer - 40 - y;
  const gap = 16;
  const rh = Math.min(132, (avail - gap * (list.length - 1)) / Math.max(list.length, 1));
  list.forEach((r, i) => {
    const ry = y + i * (rh + gap);
    rr(ctx, X, ry, RW, rh, 26);
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.08)";
    ctx.lineWidth = 2;
    ctx.stroke();
    // move stripe
    ctx.fillStyle = tone(r.change24h);
    rr(ctx, X, ry + 18, 8, rh - 36, 4);
    ctx.fill();
    const mid = ry + rh / 2;
    // code badge
    const bw = 128;
    const bh = Math.min(64, rh - 34);
    rr(ctx, X + 28, mid - bh / 2, bw, bh, bh / 2);
    ctx.fillStyle = "rgba(255,122,26,.16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,122,26,.55)";
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffb27a";
    ctx.font = `700 ${Math.round(bh * 0.5)}px ${sans}`;
    ctx.fillText(r.code, X + 28 + bw / 2, mid + bh * 0.18);
    // name + country
    ctx.textAlign = "left";
    const nx = X + 28 + bw + 24;
    const nameW = RW - (nx - X) - 460;
    ctx.fillStyle = "#fff";
    ctx.font = `600 ${Math.round(Math.min(32, rh * 0.26))}px ${sans}`;
    ctx.fillText(fit(ctx, r.name, nameW), nx, mid - 4);
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.font = `400 ${Math.round(Math.min(24, rh * 0.2))}px ${sans}`;
    const where = r.countries.length > 1 ? `${r.countries[0]} +${r.countries.length - 1}` : r.countries[0] || "";
    ctx.fillText(fit(ctx, where, nameW), nx, mid + Math.min(32, rh * 0.26));
    // rate
    ctx.textAlign = "right";
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${Math.round(Math.min(46, rh * 0.36))}px ${sans}`;
    ctx.fillText(fmtRate(r.perUsd), X + RW - 270, mid + Math.min(16, rh * 0.12));
    // moves
    ctx.font = `600 ${Math.round(Math.min(28, rh * 0.22))}px ${sans}`;
    ctx.fillStyle = tone(r.change24h);
    ctx.fillText(fmtPct(r.change24h), X + RW - 28, mid - 6);
    ctx.font = `400 ${Math.round(Math.min(23, rh * 0.18))}px ${sans}`;
    ctx.fillStyle = tone(r.ytdChange);
    ctx.fillText(`${fmtPct(r.ytdChange)} YTD`, X + RW - 28, mid + Math.min(30, rh * 0.24));
  });

  // footer credit
  ctx.textAlign = "left";
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, H - footer, W, footer);
  ctx.fillStyle = "#1a0f08";
  ctx.font = `700 34px ${sans}`;
  ctx.fillText("Generated from the a54 app", 64, H - footer + 66);
  ctx.font = `400 24px ${sans}`;
  ctx.fillText(`${A54_URL.replace("https://", "")} · Indicative rates · Not for trading`, 64, H - footer + 108);
  if (logoW) {
    ctx.save();
    ctx.filter = "brightness(0)";
    ctx.globalAlpha = 0.9;
    const lw = 150;
    ctx.drawImage(logoW, W - 64 - lw, H - footer + (footer - (lw * logoW.naturalHeight) / logoW.naturalWidth) / 2, lw, (lw * logoW.naturalHeight) / logoW.naturalWidth);
    ctx.restore();
  }
  return c;
}
