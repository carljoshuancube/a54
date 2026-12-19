import { NextResponse, type NextRequest } from "next/server";
import { adminConfigured, checkCredentials, createSession, SESSION_COOKIE, SESSION_DAYS } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** POST /api/admin/login {user, pass} — sets the editor session cookie. */
export async function POST(req: NextRequest) {
  if (!adminConfigured()) return NextResponse.json({ ok: true, user: "editor" });
  const b = (await req.json().catch(() => null)) as { user?: string; pass?: string } | null;
  const user = b?.user?.trim() ?? "";
  if (!checkCredentials(user, b?.pass ?? "")) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return NextResponse.json({ error: "Wrong username or password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true, user });
  res.cookies.set(SESSION_COOKIE, await createSession(user), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400 });
  return res;
}
