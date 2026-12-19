import { BarChart3, CalendarDays, ExternalLink, Newspaper } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SignOutButton } from "./SignOutButton";

/** Tabs across the editorial back end. */
export function AdminNav({ active }: { active: "desk" | "calendar" | "analytics" }) {
  const tab = (on: boolean) => cn("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition", on ? "bg-accent text-accent-ink" : "border border-line/70 text-muted hover:text-ink");
  return (
    <nav className="mb-5 flex flex-wrap items-center gap-2">
      <Link href="/admin/editorial" className={tab(active === "desk")}><Newspaper className="h-4 w-4" /> Stories</Link>
      <Link href="/admin/calendar" className={tab(active === "calendar")}><CalendarDays className="h-4 w-4" /> Calendar</Link>
      <Link href="/admin/analytics" className={tab(active === "analytics")}><BarChart3 className="h-4 w-4" /> Analytics</Link>
      <Link href="/news" target="_blank" className="ml-auto inline-flex items-center gap-1 text-xs text-muted hover:text-ink">Open newsroom <ExternalLink className="h-3.5 w-3.5" /></Link>
      <SignOutButton />
    </nav>
  );
}
