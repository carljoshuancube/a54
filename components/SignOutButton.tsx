"use client";

import { LogOut } from "lucide-react";

/** Ends the editor session and returns to the home page. */
export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
        window.location.href = "/";
      }}
      className="inline-flex items-center gap-1 rounded-full border border-line/70 px-3 py-1.5 text-xs text-muted hover:text-ink"
    >
      <LogOut className="h-3.5 w-3.5" /> Sign out
    </button>
  );
}
