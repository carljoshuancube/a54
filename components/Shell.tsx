"use client";

import { Bell, BarChart3, Map as MapIcon, Calculator, Globe2, Home, LogOut, Moon, Newspaper, PenSquare, RotateCw, Search, Settings, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ThemeCustomizer } from "./ThemeCustomizer";
import { useTheme } from "./ThemeProvider";

const NAV = [
  { href: "/", label: "Terminal", icon: Home },
  { href: "/#exchange-map", label: "Exchange map", icon: MapIcon },
  { href: "/markets", label: "Markets", icon: BarChart3 },
  { href: "/news", label: "Newsroom", icon: Newspaper, dot: true },
  { href: "/countries", label: "54 Countries", icon: Globe2 },
  { href: "/tools/mortgage-calculator", label: "Mortgage", icon: Calculator },
  { href: "/admin/editorial", label: "Editorial", icon: PenSquare },
];

export function Logo({ className, variant = "gold" }: { className?: string; variant?: "gold" | "white" }) {
  return (
    <span className={cn("relative grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-canvas", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/a54-logo-${variant}.png`} alt="a54" className="block h-auto w-[78%]" />
    </span>
  );
}

const isActive = (path: string, href: string) => (href.startsWith("/#") ? false : href === "/" ? path === "/" : path.startsWith(href));

function Sidebar() {
  const path = usePathname();
  return (
    <aside className="fixed inset-y-4 left-4 z-40 hidden w-[72px] flex-col items-center rounded-[28px] border border-line/60 bg-surface/80 py-5 backdrop-blur-xl md:flex">
      <Link href="/" aria-label="a54 home">
        <Logo />
      </Link>
      <div className="my-5 h-px w-8 bg-line/70" />
      <nav className="flex flex-1 flex-col items-center gap-3">
        {NAV.map(({ href, label, icon: Icon, dot }) => {
          const active = isActive(path, href);
          return (
            <Link key={href} href={href} title={label} aria-label={label} className={cn("group relative grid h-11 w-11 place-items-center rounded-2xl transition", active ? "bg-accent text-accent-ink shadow-[0_8px_24px_-8px_rgb(var(--accent)/0.9)]" : "text-muted hover:bg-raised hover:text-ink")}>
              <Icon className="h-[19px] w-[19px]" />
              {dot && !active && <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-accent" />}
              <span className="pointer-events-none absolute left-14 whitespace-nowrap rounded-lg bg-raised px-2 py-1 text-xs text-ink opacity-0 shadow-lg transition group-hover:opacity-100">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="flex flex-col items-center gap-3 text-muted">
        <Link href="/admin/editorial" title="Settings" className="grid h-11 w-11 place-items-center rounded-2xl hover:bg-raised hover:text-ink">
          <Settings className="h-[19px] w-[19px]" />
        </Link>
        <a href="/" title="Exit" className="grid h-11 w-11 place-items-center rounded-2xl hover:bg-raised hover:text-ink">
          <LogOut className="h-[19px] w-[19px]" />
        </a>
      </div>
    </aside>
  );
}

function MobileNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-3 bottom-3 z-40 flex justify-between rounded-3xl border border-line/60 bg-surface/90 p-2 backdrop-blur-xl md:hidden">
      {NAV.filter((n) => !n.href.startsWith("/#")).slice(0, 5).map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-label={label} className={cn("grid h-11 flex-1 place-items-center rounded-2xl", isActive(path, href) ? "bg-accent text-accent-ink" : "text-muted")}>
          <Icon className="h-5 w-5" />
        </Link>
      ))}
    </nav>
  );
}

function Topbar() {
  const router = useRouter();
  const { mode, toggleMode } = useTheme();
  const [q, setQ] = useState("");
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.code === "Space")) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="flex items-center gap-3 py-4">
      <Link href="/" className="md:hidden">
        <Logo className="h-9 w-9" />
      </Link>
      <form
        className="relative flex flex-1 items-center md:max-w-xl"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/markets?q=${encodeURIComponent(q.trim())}#screener`);
        }}
      >
        <Search className="pointer-events-none absolute left-4 h-4 w-4 text-muted" />
        <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tickers, companies…" className="h-12 w-full rounded-full border border-line/60 bg-surface/80 pl-11 pr-28 text-sm outline-none transition placeholder:text-muted focus:border-accent/60" />
        <kbd className="absolute right-2 hidden rounded-full border border-line/60 bg-raised px-3 py-1.5 text-xs text-muted sm:block">⌘ + K</kbd>
      </form>
      <div className="ml-auto flex items-center gap-2">
        <button aria-label="Refresh data" onClick={() => startTransition(() => router.refresh())} className="hidden h-11 w-11 place-items-center rounded-full border border-line/60 bg-raised/70 text-muted hover:text-ink sm:grid">
          <RotateCw className={cn("h-[18px] w-[18px]", pending && "animate-spin")} />
        </button>
        <Link href="/news" aria-label="Latest news" className="relative hidden h-11 w-11 place-items-center rounded-full border border-line/60 bg-raised/70 text-muted hover:text-ink sm:grid">
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-3 top-2.5 h-2 w-2 rounded-full bg-accent" />
        </Link>
        <button aria-label="Toggle light/dark" onClick={toggleMode} className="grid h-11 w-11 place-items-center rounded-full border border-line/60 bg-raised/70 text-muted hover:text-ink">
          {mode === "dark" ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
        </button>
        <ThemeCustomizer />
        <div className="hidden items-center gap-3 rounded-full border border-line/60 bg-raised/70 py-1.5 pl-1.5 pr-4 lg:flex">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-accent-2 to-accent text-xs font-bold text-accent-ink">A</div>
          <div className="leading-tight">
            <p className="text-sm font-medium">a54 Desk</p>
            <p className="text-[11px] text-muted">@pan_african</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <Sidebar />
      <MobileNav />
      <div className="mx-auto max-w-[1480px] px-4 pb-28 md:pb-10 md:pl-[104px] md:pr-6">
        <Topbar />
        {children}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-line/40 pt-6 text-xs text-muted">
          <span>© {new Date().getFullYear()} a54 · Pan-African financial intelligence</span>
          <span>Market data delayed / indicative. Not investment advice.</span>
        </footer>
      </div>
    </>
  );
}
