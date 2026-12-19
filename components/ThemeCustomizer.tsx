"use client";

import { Check, Moon, Palette, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ACCENTS, BASES, useTheme } from "./ThemeProvider";

export function ThemeCustomizer({ triggerClassName }: { triggerClassName?: string }) {
  const [open, setOpen] = useState(false);
  const { mode, setMode, accent, setAccent, base, setBase } = useTheme();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button aria-label="Customise colours" onClick={() => setOpen((o) => !o)} className={cn("grid h-11 w-11 place-items-center rounded-full border border-line/60 bg-raised/70 text-muted transition hover:text-ink", triggerClassName)}>
        <Palette className="h-[18px] w-[18px]" />
      </button>
      {open && (
        <div className="card absolute right-0 top-14 z-50 w-[300px] p-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold">Customise colours</p>
            <button aria-label="Close" onClick={() => setOpen(false)} className="text-muted hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="label">Mode</p>
          <div className="mb-5 grid grid-cols-2 gap-2">
            {(["dark", "light"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={cn("flex items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm capitalize transition", mode === m ? "border-accent bg-accent/10 text-ink" : "border-line/60 text-muted hover:text-ink")}>
                {m === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} {m}
              </button>
            ))}
          </div>

          <p className="label">Accent</p>
          <div className="mb-5 grid grid-cols-7 gap-2">
            {ACCENTS.map((a) => (
              <button key={a.id} title={a.label} aria-label={a.label} onClick={() => setAccent(a.id)} className={cn("relative grid h-8 w-8 place-items-center rounded-full ring-offset-2 ring-offset-surface transition", accent === a.id && "ring-2 ring-ink")} style={{ background: a.swatch }}>
                {accent === a.id && <Check className="h-3.5 w-3.5 text-white drop-shadow" />}
              </button>
            ))}
          </div>

          <p className="label">Dark surface</p>
          <div className="grid grid-cols-3 gap-2">
            {BASES.map((b) => (
              <button key={b.id} onClick={() => { setBase(b.id); setMode("dark"); }} className={cn("rounded-2xl border p-2 text-left text-xs transition", base === b.id && mode === "dark" ? "border-accent" : "border-line/60 hover:border-line")}>
                <span className="mb-1.5 block h-8 rounded-xl border border-white/10" style={{ background: `linear-gradient(135deg, ${b.swatch}, #000)` }} />
                {b.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
