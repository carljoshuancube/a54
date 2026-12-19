/**
 * Editorial back-end sign-in. Accepts either a signed session cookie (set by the
 * sign-in drawer via /api/admin/login) or HTTP Basic Auth with ADMIN_USER / ADMIN_PASSWORD.
 * Works in middleware and route handlers (Web Crypto only).
 */
export const SESSION_COOKIE = "a54_admin";
export const SESSION_DAYS = 14;

export function adminConfigured() {
  return Boolean(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD);
}

const enc = new TextEncoder();
const b64url = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function sign(data: string) {
  const secret = `${process.env.ADMIN_SESSION_SECRET ?? ""}|${process.env.ADMIN_USER}|${process.env.ADMIN_PASSWORD}`;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** Constant-time string comparison. */
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export function checkCredentials(user: string, pass: string) {
  const u = process.env.ADMIN_USER;
  const p = process.env.ADMIN_PASSWORD;
  return Boolean(u && p && same(user, u) && same(pass, p));
}

export async function createSession(user: string) {
  const exp = Date.now() + SESSION_DAYS * 86400_000;
  const data = `${encodeURIComponent(user)}.${exp}`;
  return `${data}.${await sign(data)}`;
}

async function readSession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [u, exp, sig] = parts;
  if (!(Number(exp) > Date.now())) return null;
  if (!same(sig, await sign(`${u}.${exp}`))) return null;
  const user = decodeURIComponent(u);
  return user === process.env.ADMIN_USER ? user : null;
}

function cookieValue(headers: Headers, name: string) {
  const raw = headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return undefined;
}

/** The signed-in editor's name, or null. With auth switched off everyone is an editor. */
export async function adminUser(headers: Headers): Promise<string | null> {
  if (!adminConfigured()) return "editor";
  const fromCookie = await readSession(cookieValue(headers, SESSION_COOKIE));
  if (fromCookie) return fromCookie;
  const [scheme, encoded] = (headers.get("authorization") ?? "").split(" ");
  if (scheme === "Basic" && encoded) {
    try {
      const decoded = atob(encoded);
      const i = decoded.indexOf(":");
      if (checkCredentials(decoded.slice(0, i), decoded.slice(i + 1))) return decoded.slice(0, i);
    } catch {}
  }
  return null;
}

export async function isAdminRequest(headers: Headers) {
  return (await adminUser(headers)) !== null;
}
