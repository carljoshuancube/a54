import type { Broker } from "../types";

type Row = [countrySlug: string, name: string, type: Broker["type"], regulator: string, minUsd: number, fees: string, assets: string[], diaspora: boolean, url: string];

// Indicative broker directory — verify licence status with the named regulator before onboarding.
const ROWS: Row[] = [
  ["south-africa", "EasyEquities", "Digital app", "FSCA", 0, "0.25% brokerage + VAT, no monthly fee", ["Equities", "ETFs", "US stocks", "Crypto"], true, "https://www.easyequities.co.za"],
  ["south-africa", "Satrix Invest", "Digital app", "FSCA", 0, "0.25% brokerage, ETF TERs from 0.1%", ["ETFs", "Unit trusts"], true, "https://satrix.co.za"],
  ["south-africa", "Standard Bank Online Share Trading", "Bank-owned broker", "FSCA", 0, "0.4% brokerage (min R100) + R55/m", ["Equities", "ETFs", "Bonds", "Offshore"], true, "https://www.jse.co.za/find-a-broker"],
  ["nigeria", "Chaka", "Digital app", "SEC Nigeria", 2, "1.5% per local trade; 1% global", ["NGX equities", "US stocks", "Fixed income"], true, "https://chaka.com"],
  ["nigeria", "Bamboo", "Digital app", "SEC Nigeria", 20, "1.5% per trade", ["NGX equities", "US stocks", "ETFs"], true, "https://investbamboo.com"],
  ["nigeria", "Stanbic IBTC Stockbrokers", "Bank-owned broker", "SEC Nigeria", 70, "~1.35% total transaction cost (brokerage + levies)", ["Equities", "Bonds", "Mutual funds"], true, "https://ngxgroup.com/exchange/trade/find-a-broker/"],
  ["nigeria", "Meristem Securities", "Stockbroker", "SEC Nigeria", 70, "~1.35% total transaction cost", ["Equities", "Bonds", "T-bills"], true, "https://ngxgroup.com/exchange/trade/find-a-broker/"],
  ["kenya", "Faida Investment Bank", "Stockbroker", "CMA Kenya", 40, "2.1% statutory all-in commission", ["Equities", "Bonds", "REITs"], true, "https://www.nse.co.ke/trading-participants/"],
  ["kenya", "Dyer & Blair Investment Bank", "Stockbroker", "CMA Kenya", 40, "2.1% statutory all-in commission", ["Equities", "Bonds"], true, "https://www.nse.co.ke/trading-participants/"],
  ["kenya", "Ziidi Trader (NSE app)", "Digital app", "CMA Kenya", 1, "2.1% statutory commission, M-Pesa funding", ["Equities"], false, "https://www.nse.co.ke"],
  ["ghana", "Databank Brokerage", "Stockbroker", "SEC Ghana", 10, "~2.5% total (brokerage + levies)", ["Equities", "Mutual funds", "Bonds"], true, "https://gse.com.gh/licensed-dealing-members/"],
  ["ghana", "IC Securities", "Stockbroker", "SEC Ghana", 50, "~2.5% total", ["Equities", "Fixed income"], true, "https://gse.com.gh/licensed-dealing-members/"],
  ["egypt", "Thndr", "Digital app", "FRA Egypt", 2, "From EGP 2 + 0.1% per trade", ["EGX equities", "Mutual funds", "Gold fund"], true, "https://thndr.app"],
  ["egypt", "EFG Hermes Brokerage", "Stockbroker", "FRA Egypt", 500, "Negotiated, ~0.2–0.5%", ["Equities", "Fixed income", "MENA markets"], true, "https://www.egx.com.eg/en/brokers.aspx"],
  ["morocco", "CDG Capital Bourse", "Stockbroker", "AMMC", 100, "0.6% brokerage + exchange fees", ["Equities", "Bonds"], true, "https://www.casablanca-bourse.com"],
  ["morocco", "BMCE Capital Bourse", "Bank-owned broker", "AMMC", 100, "0.6% brokerage + exchange fees", ["Equities", "Bonds", "OPCVM"], true, "https://www.casablanca-bourse.com"],
  ["zimbabwe", "EFE Securities", "Stockbroker", "SECZim", 100, "~2.5% ZSE all-in; ~1.5% VFEX", ["ZSE equities", "VFEX equities"], true, "https://www.vfex.exchange"],
  ["zimbabwe", "FBC Securities", "Bank-owned broker", "SECZim", 100, "~2.5% ZSE all-in; ~1.5% VFEX", ["ZSE equities", "VFEX equities", "ETFs"], true, "https://www.zse.co.zw"],
  ["zimbabwe", "C-Trade (ZSE app)", "Digital app", "SECZim", 5, "Standard statutory charges, mobile-money funding", ["ZSE equities", "Treasury bonds"], true, "https://www.zse.co.zw"],
  ["botswana", "Motswedi Securities", "Stockbroker", "NBFIRA", 100, "~1% brokerage + levies", ["Equities", "ETFs"], true, "https://www.bse.co.bw"],
  ["botswana", "Imara Capital Securities", "Stockbroker", "NBFIRA", 100, "~1% brokerage + levies", ["Equities", "Bonds"], true, "https://www.bse.co.bw"],
  ["mauritius", "MCB Stockbrokers", "Bank-owned broker", "FSC Mauritius", 50, "~1% brokerage + SEM fees", ["Equities", "Bonds", "International"], true, "https://www.stockexchangeofmauritius.com"],
  ["mauritius", "SBM Securities", "Bank-owned broker", "FSC Mauritius", 50, "~1% brokerage + SEM fees", ["Equities", "Bonds"], true, "https://www.stockexchangeofmauritius.com"],
  ["rwanda", "Baraka Capital", "Stockbroker", "CMA Rwanda", 20, "~1.4% total", ["Equities", "Bonds"], true, "https://rse.rw"],
  ["rwanda", "African Alliance Rwanda", "Stockbroker", "CMA Rwanda", 20, "~1.4% total", ["Equities", "Bonds", "Unit trusts"], true, "https://rse.rw"],
  ["zambia", "Stockbrokers Zambia (SBZ)", "Stockbroker", "SEC Zambia", 20, "~1.5% + levies", ["Equities", "Bonds"], true, "https://www.luse.co.zm"],
  ["zambia", "Laurence Kemp Securities", "Stockbroker", "SEC Zambia", 20, "~1.5% + levies", ["Equities"], false, "https://www.luse.co.zm"],
  ["cote-divoire", "Hudson & Cie", "Stockbroker", "AMF-UMOA", 100, "~1.2% brokerage + regulatory fees", ["BRVM equities", "Bonds"], true, "https://www.brvm.org"],
  ["cote-divoire", "BICI Bourse", "Bank-owned broker", "AMF-UMOA", 100, "~1.2% brokerage + regulatory fees", ["BRVM equities", "Bonds"], true, "https://www.brvm.org"],
  ["tanzania", "Orbit Securities", "Stockbroker", "CMSA Tanzania", 10, "~2% statutory", ["Equities", "Bonds"], true, "https://www.dse.co.tz"],
  ["tanzania", "Zan Securities", "Stockbroker", "CMSA Tanzania", 10, "~2% statutory", ["Equities", "Bonds", "Unit trusts"], true, "https://www.dse.co.tz"],
  ["uganda", "Crested Capital", "Stockbroker", "CMA Uganda", 10, "~1.7% statutory", ["Equities", "Bonds"], true, "https://www.use.or.ug"],
  ["uganda", "SBG Securities", "Bank-owned broker", "CMA Uganda", 10, "~1.7% statutory", ["Equities", "Bonds"], true, "https://www.use.or.ug"],
];

export const BROKERS: Broker[] = ROWS.map(([countrySlug, name, type, regulator, minDepositUsd, feeStructure, assetClasses, diasporaFriendly, onboardingUrl], i) => ({
  id: `brk-${i + 1}`,
  countrySlug,
  name,
  type,
  regulator,
  minDepositUsd,
  feeStructure,
  assetClasses,
  diasporaFriendly,
  onboardingUrl,
}));
