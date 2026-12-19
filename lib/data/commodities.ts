import type { Commodity } from "../types";
import { walkSeries } from "../utils";

type Row = Omit<Commodity, "history"> & { vol: number };

const ROWS: Row[] = [
  { symbol: "XAU", name: "Gold", unit: "USD/oz", price: 4186.4, change24h: 0.84, change30d: 5.9, vol: 0.011, topProducers: ["Ghana", "South Africa", "Mali", "Burkina Faso", "Sudan", "Zimbabwe"], linkedTickers: ["GFI", "HAR", "AGA", "CMCL", "SSW"], note: "Africa mines roughly a quarter of world gold; Ghana is the continent's largest producer." },
  { symbol: "XPT", name: "Platinum", unit: "USD/oz", price: 1562.0, change24h: 1.36, change30d: 9.8, vol: 0.017, topProducers: ["South Africa", "Zimbabwe"], linkedTickers: ["VAL", "IMP", "SSW"], note: "South Africa's Bushveld Complex supplies about 70% of global mined platinum." },
  { symbol: "HG", name: "Copper", unit: "USD/t", price: 10915.0, change24h: -0.42, change30d: 3.1, vol: 0.01, topProducers: ["DR Congo", "Zambia"], linkedTickers: ["ZCCM", "CEC", "MNG"], note: "DRC and Zambia's Copperbelt are the core of African copper output and FX earnings." },
  { symbol: "CC", name: "Cocoa", unit: "USD/t", price: 6240.0, change24h: -1.85, change30d: -11.4, vol: 0.024, topProducers: ["Côte d'Ivoire", "Ghana", "Cameroon", "Nigeria"], linkedTickers: ["CPC", "NESTLE", "PALC"], note: "Côte d'Ivoire and Ghana grow about 60% of the world's cocoa; farm-gate prices are set by COCOBOD and the CCC." },
  { symbol: "KC", name: "Coffee (Arabica)", unit: "USD/lb", price: 3.78, change24h: 0.69, change30d: -4.2, vol: 0.019, topProducers: ["Ethiopia", "Uganda", "Tanzania", "Kenya"], linkedTickers: ["SASN", "NESTLE"], note: "Ethiopia is Africa's largest coffee producer; Uganda leads in robusta exports." },
  { symbol: "BRN", name: "Crude Oil (Brent)", unit: "USD/bbl", price: 64.35, change24h: -0.96, change30d: -3.6, vol: 0.016, topProducers: ["Nigeria", "Libya", "Angola", "Algeria", "Egypt"], linkedTickers: ["SEPLAT", "SOL", "TOTAL", "TTLC"], note: "Oil dominates export receipts in Nigeria, Angola, Libya and the CEMAC states." },
  { symbol: "LI", name: "Lithium Carbonate", unit: "USD/t", price: 10450.0, change24h: 2.14, change30d: 14.6, vol: 0.022, topProducers: ["Zimbabwe", "Namibia", "Mali", "Nigeria"], linkedTickers: ["SSW", "MNG"], note: "Zimbabwe is Africa's top lithium producer and bans raw-ore exports to force local beneficiation." },
  { symbol: "TEA", name: "Tea (Mombasa Auction)", unit: "USD/kg", price: 2.42, change24h: 0.41, change30d: 2.5, vol: 0.009, topProducers: ["Kenya", "Uganda", "Malawi", "Rwanda", "Tanzania"], linkedTickers: ["WTK", "SASN", "KUKZ"], note: "Kenya is the world's largest exporter of black CTC tea, traded weekly at the Mombasa auction." },
];

export const COMMODITIES: Commodity[] = ROWS.map(({ vol, ...c }) => ({
  ...c,
  history: walkSeries(c.symbol, c.price, c.change30d, 30, vol),
}));
