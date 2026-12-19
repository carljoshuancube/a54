import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Manrope, PT_Serif, Poppins } from "next/font/google";
import { AppShell } from "@/components/shell/AppShell";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getCommodities, getExchanges, getFx, getStocks } from "@/lib/market-data";
import { listArticles } from "@/lib/repo";
import "./globals.css";
import "./shell.css";

const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", display: "swap", weight: ["400", "500", "600", "700", "800"] });
const serif = Fraunces({ subsets: ["latin"], variable: "--font-serif", display: "swap", weight: ["400", "500", "600"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
// Story-image template fonts (canvas), loaded on demand.
const cardSans = Poppins({ subsets: ["latin"], variable: "--font-poppins", display: "swap", weight: ["400", "600"], preload: false });
const cardSerif = PT_Serif({ subsets: ["latin"], variable: "--font-ptserif", display: "swap", weight: ["400"], preload: false });

export const metadata: Metadata = {
  title: { default: "a54 — Pan-African Financial Intelligence", template: "%s · a54" },
  description: "Markets, commodities, policy, cross-border investing and mortgage comparison across all 54 African countries.",
  icons: { icon: "/icon.png", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0E0A08",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const revalidate = 60;

/** Runs before first paint: theme, desktop vs phone layout, home flag, intro once per session. */
const bootScript = `(function(){var d=document.documentElement;try{var t=JSON.parse(localStorage.getItem('a54-theme')||'{}');d.dataset.accent=t.accent||'copper';d.dataset.base=t.base||'espresso';if(t.mode==='light')d.classList.add('light');}catch(e){}
var desk=matchMedia('(hover:hover) and (pointer:fine)').matches&&Math.max(screen.width,screen.height)>=1024;if(desk)d.classList.add('dk');
if(location.pathname==='/')d.classList.add('home');try{if(sessionStorage.getItem('a54-intro'))d.classList.add('nointro');}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [exchanges, stocks, commodities, fx, articles] = await Promise.all([getExchanges(), getStocks(), getCommodities(), getFx(), listArticles({ status: "PUBLISHED" })]);
  return (
    <html lang="en" data-accent="copper" data-base="espresso" suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${mono.variable} ${cardSans.variable} ${cardSerif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AppShell initial={{ market: { exchanges, stocks, commodities, fx }, articles }}>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
