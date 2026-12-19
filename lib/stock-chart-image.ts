/**
 * Shareable stock chart (1080×1350 JPEG, WhatsApp-friendly 4:5).
 * Shows stock name, ticker, exchange, current price and today's move, the 30-day
 * chart with its highest and lowest points marked, the 30-day high/low/change,
 * the date and time it was made, and an "a54 app" credit.
 */
export interface StockChartInput {
  name: string;
  ticker: string;
  sector?: string;
  exchangeName: string;
  exchangeCode: string;
  flag?: string;
  currency: string;
  price: number;
  change24h: number;
  /** Daily closes, oldest first; the last value is today. */
  series: number[];
}

const W = 1080;
const H = 1350;
const ACCENT = "#ff7a1a";
const UP = "#34d399";
const DOWN = "#f87171";
export const A54_URL = "https://a54-pi.vercel.app";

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

const fmtPrice = (v: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: v >= 1000 ? 0 : 2, maximumFractionDigits: v >= 1000 ? 0 : v < 1 ? 4 : 2 }).format(v);
const fmtPct = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)}%`;
const dayLabel = (d: Date) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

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

export function stockDates(n: number, now = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (n - 1 - i));
    return d;
  });
}

/** Caption to send with the image (WhatsApp text). */
export function stockCaption(s: StockChartInput, now = new Date()) {
  const hi = Math.max(...s.series);
  const lo = Math.min(...s.series);
  const ch30 = (s.series[s.series.length - 1] / s.series[0] - 1) * 100;
  return [
    `📈 ${s.name} (${s.ticker}) · ${s.exchangeName} (${s.exchangeCode})`,
    `Price: ${s.currency} ${fmtPrice(s.price)} (${fmtPct(s.change24h)} today)`,
    `30-day high: ${s.currency} ${fmtPrice(hi)} · 30-day low: ${s.currency} ${fmtPrice(lo)} · 30-day change: ${fmtPct(ch30)}`,
    `${now.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}`,
    ``,
    `Generated from the a54 app · ${A54_URL}`,
  ].join("\n");
}

export async function drawStockChart(s: StockChartInput, now = new Date()) {
  const sans = cssFont("--font-poppins", "Poppins, Arial, sans-serif");
  try {
    await Promise.all([document.fonts.load(`600 30px ${sans}`), document.fonts.load(`400 24px ${sans}`), document.fonts.load(`700 90px ${sans}`)]);
  } catch {}
  const logo = await loadImage("/a54-logo-white.png");

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const data = s.series.length > 1 ? s.series : [s.price, s.price];
  const dates = stockDates(data.length, now);

  // background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1c120c");
  bg.addColorStop(1, "#0d0907");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.85, 120, 20, W * 0.85, 120, 700);
  glow.addColorStop(0, "rgba(255,122,26,.30)");
  glow.addColorStop(1, "rgba(255,122,26,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // header: logo + generated date/time
  if (logo) ctx.drawImage(logo, 64, 56, 150, (150 * logo.naturalHeight) / logo.naturalWidth);
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,.62)";
  ctx.font = `400 24px ${sans}`;
  ctx.fillText(now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "long", year: "numeric" }), W - 64, 86);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone?.split("/").pop()?.replace(/_/g, " ") ?? "";
  ctx.fillText(`${now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}${tz ? ` · ${tz} time` : ""}`, W - 64, 122);
  ctx.textAlign = "left";

  // exchange chip
  ctx.font = `600 26px ${sans}`;
  const chip = fit(ctx, `${s.flag ? `${s.flag}  ` : ""}${s.exchangeName} · ${s.exchangeCode}`, W - 128 - 44);
  const cw = ctx.measureText(chip).width + 44;
  rr(ctx, 64, 176, cw, 56, 28);
  ctx.fillStyle = "rgba(255,122,26,.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,122,26,.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffb27a";
  ctx.fillText(chip, 86, 214);

  // name + ticker
  ctx.fillStyle = "#fff";
  ctx.font = `700 58px ${sans}`;
  ctx.fillText(fit(ctx, s.name, W - 128), 64, 310);
  ctx.fillStyle = "rgba(255,255,255,.6)";
  ctx.font = `600 28px ${sans}`;
  ctx.fillText(`${s.ticker}${s.sector ? `  ·  ${s.sector}` : ""}`, 64, 356);

  // price + today's move
  ctx.fillStyle = "#fff";
  ctx.font = `700 92px ${sans}`;
  const priceText = `${s.currency} ${fmtPrice(s.price)}`;
  ctx.fillText(priceText, 64, 470);
  const pw = ctx.measureText(priceText).width;
  const upToday = s.change24h >= 0;
  ctx.font = `700 30px ${sans}`;
  const chText = `${upToday ? "▲" : "▼"} ${fmtPct(s.change24h)} today`;
  const chW = ctx.measureText(chText).width + 36;
  const sameLine = 64 + pw + 24 + chW <= W - 64;
  const chX = sameLine ? 64 + pw + 24 : 64;
  const chY = sameLine ? 424 : 494;
  rr(ctx, chX, chY, chW, 52, 26);
  ctx.fillStyle = upToday ? "rgba(52,211,153,.16)" : "rgba(248,113,113,.16)";
  ctx.fill();
  ctx.fillStyle = upToday ? UP : DOWN;
  ctx.fillText(chText, chX + 18, chY + 37);

  // chart
  const box = { x: 64, y: 576, w: W - 128, h: 452 };
  const plot = { x: box.x + 24, y: box.y + 70, w: box.w - 150, h: box.h - 150 };
  rr(ctx, box.x, box.y, box.w, box.h, 32);
  ctx.fillStyle = "rgba(255,255,255,.04)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.08)";
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.font = `600 24px ${sans}`;
  ctx.fillText(`Last ${data.length} days`, box.x + 24, box.y + 44);

  const hi = Math.max(...data);
  const lo = Math.min(...data);
  const hiI = data.indexOf(hi);
  const loI = data.indexOf(lo);
  const pad = (hi - lo) * 0.12 || hi * 0.01 || 1;
  const top = hi + pad;
  const bot = lo - pad;
  const X = (i: number) => plot.x + (i / (data.length - 1)) * plot.w;
  const Y = (v: number) => plot.y + (1 - (v - bot) / (top - bot)) * plot.h;

  // grid + right-hand price labels
  ctx.font = `400 20px ${sans}`;
  ctx.textAlign = "left";
  for (let g = 0; g <= 3; g++) {
    const v = bot + ((top - bot) * g) / 3;
    const y = Y(v);
    ctx.strokeStyle = "rgba(255,255,255,.07)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(plot.x, y);
    ctx.lineTo(plot.x + plot.w, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.fillText(fmtPrice(v), plot.x + plot.w + 14, y + 7);
  }
  // date labels
  ctx.fillStyle = "rgba(255,255,255,.5)";
  [0, Math.floor((data.length - 1) / 2), data.length - 1].forEach((i, k) => {
    ctx.textAlign = k === 0 ? "left" : k === 1 ? "center" : "right";
    ctx.fillText(i === data.length - 1 ? "Today" : dayLabel(dates[i]), X(i), plot.y + plot.h + 58);
  });
  ctx.textAlign = "left";

  const up30 = data[data.length - 1] >= data[0];
  const lineCol = up30 ? ACCENT : DOWN;
  const area = ctx.createLinearGradient(0, plot.y, 0, plot.y + plot.h);
  area.addColorStop(0, up30 ? "rgba(255,122,26,.38)" : "rgba(248,113,113,.32)");
  area.addColorStop(1, "rgba(255,122,26,0)");
  ctx.beginPath();
  data.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))));
  ctx.lineTo(X(data.length - 1), plot.y + plot.h);
  ctx.lineTo(X(0), plot.y + plot.h);
  ctx.closePath();
  ctx.fillStyle = area;
  ctx.fill();
  ctx.beginPath();
  data.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))));
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  // high / low markers with labels
  const marker = (i: number, v: number, col: string, label: string, above: boolean) => {
    const x = X(i);
    const y = Y(v);
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#140d09";
    ctx.stroke();
    ctx.font = `700 22px ${sans}`;
    const t = `${label} ${fmtPrice(v)} · ${dayLabel(dates[i])}`;
    const tw = ctx.measureText(t).width + 28;
    const bx = Math.max(plot.x, Math.min(x - tw / 2, plot.x + plot.w - tw));
    const by = above ? Math.max(box.y + 58, y - 62) : Math.min(plot.y + plot.h - 4, y + 22);
    rr(ctx, bx, by, tw, 40, 20);
    ctx.fillStyle = "rgba(20,13,9,.92)";
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.fillText(t, bx + 14, by + 28);
  };
  marker(hiI, hi, UP, "High", true);
  marker(loI, lo, DOWN, "Low", false);
  // today dot
  ctx.beginPath();
  ctx.arc(X(data.length - 1), Y(data[data.length - 1]), 9, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.fill();

  // stats row
  const ch30 = (data[data.length - 1] / data[0] - 1) * 100;
  const stats: [string, string, string][] = [
    ["30-day high", `${s.currency} ${fmtPrice(hi)}`, UP],
    ["30-day low", `${s.currency} ${fmtPrice(lo)}`, DOWN],
    ["30-day change", fmtPct(ch30), ch30 >= 0 ? UP : DOWN],
  ];
  const sw = (W - 128 - 2 * 20) / 3;
  stats.forEach(([l, v, col], k) => {
    const x = 64 + k * (sw + 20);
    rr(ctx, x, 1048, sw, 122, 26);
    ctx.fillStyle = "rgba(255,255,255,.05)";
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.6)";
    ctx.font = `600 22px ${sans}`;
    ctx.fillText(l, x + 22, 1090);
    ctx.fillStyle = col;
    ctx.font = `700 34px ${sans}`;
    ctx.fillText(fit(ctx, v, sw - 44), x + 22, 1142);
  });

  // footer credit
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, H - 120, W, 120);
  ctx.fillStyle = "#1a0f08";
  ctx.font = `700 30px ${sans}`;
  ctx.fillText("Generated from the a54 app", 64, H - 66);
  ctx.font = `400 22px ${sans}`;
  ctx.fillText(`${A54_URL.replace("https://", "")} · Pan-African markets · Not investment advice`, 64, H - 32);
  if (logo) {
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.filter = "brightness(0)";
    ctx.drawImage(logo, W - 64 - 120, H - 102, 120, (120 * logo.naturalHeight) / logo.naturalWidth);
    ctx.restore();
  }
  return c;
}

export const stockFileName = (ticker: string, now = new Date()) => `a54-${ticker.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${now.toISOString().slice(0, 10)}.jpg`;
