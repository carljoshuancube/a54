"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export const ACCENTS = [
  { id: "copper", label: "Copper", swatch: "#F07A34" },
  { id: "emerald", label: "Emerald", swatch: "#1EBE82" },
  { id: "gold", label: "Gold", swatch: "#DEA828" },
  { id: "ocean", label: "Ocean", swatch: "#348CFA" },
  { id: "rose", label: "Rose", swatch: "#EC5478" },
  { id: "violet", label: "Violet", swatch: "#8C64FA" },
  { id: "kente", label: "Kente", swatch: "linear-gradient(135deg,#D43C28 0%,#D43C28 50%,#F6BE28 50%)" },
] as const;

export const BASES = [
  { id: "espresso", label: "Espresso", swatch: "#1B1410" },
  { id: "graphite", label: "Graphite", swatch: "#15171B" },
  { id: "midnight", label: "Midnight", swatch: "#0E1527" },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];
export type BaseId = (typeof BASES)[number]["id"];
export type Mode = "dark" | "light";

interface ThemeState {
  mode: Mode;
  accent: AccentId;
  base: BaseId;
  setMode: (m: Mode) => void;
  toggleMode: () => void;
  setAccent: (a: AccentId) => void;
  setBase: (b: BaseId) => void;
}

const STORAGE_KEY = "a54-theme";
const ThemeCtx = createContext<ThemeState | null>(null);

/** Inline <head> script: applies the saved theme before first paint (no flash). */
export const themeBootScript = `(function(){try{var t=JSON.parse(localStorage.getItem('${STORAGE_KEY}')||'{}');var d=document.documentElement;d.dataset.accent=t.accent||'copper';d.dataset.base=t.base||'espresso';if(t.mode==='light')d.classList.add('light');}catch(e){}})();`;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>("dark");
  const [accent, setAccentState] = useState<AccentId>("copper");
  const [base, setBaseState] = useState<BaseId>("espresso");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<{ mode: Mode; accent: AccentId; base: BaseId }>;
      if (saved.mode) setModeState(saved.mode);
      if (saved.accent) setAccentState(saved.accent);
      if (saved.base) setBaseState(saved.base);
    } catch {
      /* storage unavailable — defaults apply */
    }
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    el.dataset.accent = accent;
    el.dataset.base = base;
    el.classList.toggle("light", mode === "light");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode, accent, base }));
    } catch {
      /* ignore */
    }
  }, [mode, accent, base]);

  // The shell's colour picker announces changes so charts re-read their colours.
  useEffect(() => {
    const onTheme = (e: Event) => {
      const t = (e as CustomEvent<Partial<{ mode: Mode; accent: AccentId; base: BaseId }>>).detail ?? {};
      if (t.mode) setModeState(t.mode);
      if (t.accent) setAccentState(t.accent);
      if (t.base) setBaseState(t.base);
    };
    window.addEventListener("a54-theme", onTheme);
    return () => window.removeEventListener("a54-theme", onTheme);
  }, []);

  const toggleMode = useCallback(() => setModeState((m) => (m === "dark" ? "light" : "dark")), []);

  return (
    <ThemeCtx.Provider value={{ mode, accent, base, setMode: setModeState, toggleMode, setAccent: setAccentState, setBase: setBaseState }}>
      {children}
    </ThemeCtx.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

/** Reads a CSS colour token as an `rgb()` string for charts (re-evaluated when theme changes). */
export function useToken(name: string, alpha = 1) {
  const { mode, accent, base } = useTheme();
  const [value, setValue] = useState(`rgb(240 122 52 / ${alpha})`);
  useEffect(() => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
    if (raw) setValue(`rgb(${raw} / ${alpha})`);
  }, [name, alpha, mode, accent, base]);
  return value;
}
