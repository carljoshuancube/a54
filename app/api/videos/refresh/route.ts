import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { refreshDaily } from "@/lib/tiktok";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

async function run(force: boolean) {
  try {
    const r = await refreshDaily({ force });
    revalidatePath("/api/videos");
    return NextResponse.json(r);
  } catch (e) {
    console.error("[tiktok] refresh failed:", (e as Error).message);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

/** Daily schedule (vercel.json) — authorised with CRON_SECRET. */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse("Unauthorized", { status: 401 });
  return run(false);
}

/** Manual refresh by a signed-in editor: POST /api/videos/refresh?force=1 */
export async function POST(req: NextRequest) {
  if (!(await isAdminRequest(req.headers))) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  return run(req.nextUrl.searchParams.get("force") === "1");
}
