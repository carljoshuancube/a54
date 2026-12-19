import clsx, { type ClassValue } from "clsx";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

/** Deterministic PRNG (mulberry32) so seeded series are identical on server and client. */
export function seededRandom(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Builds a random-walk price series of `points` values that starts near
 * last / (1 + totalChangePct/100) and ends exactly at `last`.
 */
export function walkSeries(key: string, last: number, totalChangePct: number, points = 30, vol = 0.012): number[] {
  const rnd = seededRandom(hashString(key));
  const start = last / (1 + totalChangePct / 100);
  const drift = Math.log(last / start) / (points - 1);
  const raw: number[] = [start];
  for (let i = 1; i < points; i++) {
    const shock = (rnd() - 0.5) * 2 * vol;
    raw.push(raw[i - 1] * Math.exp(drift + shock));
  }
  // Re-anchor so the series ends precisely on `last` while keeping the shape.
  const k = last / raw[raw.length - 1];
  return raw.map((v, i) => {
    const w = i / (points - 1);
    return +(v * (1 + (k - 1) * w)).toPrecision(6);
  });
}

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 90);

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const readingMinutes = (text: string) => Math.max(2, Math.round(text.split(/\s+/).length / 220));
