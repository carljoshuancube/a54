/**
 * Stockbroker directory for the 15 exchanges a54 follows.
 * Compiled December 2026 from each exchange's or regulator's published member lists
 * and exchange broker rankings. Licences change: every exchange entry links to its
 * official list so investors can confirm a firm before opening an account.
 */
export type BrokerType = "Stockbroker" | "Investment bank" | "Bank-owned" | "Digital platform";

export interface DirectoryBroker {
  name: string;
  ex: string;
  city: string;
  type: BrokerType;
  note?: string;
  site?: string;
  /** Shown as a warning chip, e.g. when an exchange has suspended a member. */
  status?: string;
}

export interface BrokerMarket {
  ex: string;
  regulator: string;
  members: string;
  official: string;
}

export const BROKER_MARKETS: BrokerMarket[] = [
  { ex: "JSE", regulator: "FSCA", members: "Equities members listed on the JSE broker finder", official: "https://www.jse.co.za/find-a-broker" },
  { ex: "NGX", regulator: "SEC Nigeria", members: "Trading License Holders of NGX", official: "https://ngxgroup.com/exchange/trade/licensed-trading-members/" },
  { ex: "NSE", regulator: "CMA Kenya", members: "NSE trading participants and CMA-licensed firms", official: "https://licensees.cma.or.ke/licenses/4/" },
  { ex: "GSE", regulator: "SEC Ghana", members: "Licensed Dealing Members (LDMs)", official: "https://gse.com.gh" },
  { ex: "BRVM", regulator: "AMF-UMOA", members: "Sociétés de Gestion et d'Intermédiation (SGI)", official: "https://www.brvm.org/en/intervenants/sgi/tous" },
  { ex: "EGX", regulator: "FRA Egypt", members: "Licensed brokerage firms, ranked monthly by EGX", official: "https://www.egx.com.eg" },
  { ex: "CSE", regulator: "AMMC", members: "Sociétés de bourse", official: "https://www.casablanca-bourse.com/fr/societes-de-bourse" },
  { ex: "ZSE", regulator: "SEC Zimbabwe", members: "Trading member firms (about 21)", official: "https://www.zse.co.zw" },
  { ex: "VFEX", regulator: "SEC Zimbabwe", members: "Member firms (about 20)", official: "https://www.vfex.exchange" },
  { ex: "BSE", regulator: "NBFIRA", members: "BSE member stockbrokers", official: "https://www.bse.co.bw" },
  { ex: "LuSE", regulator: "SEC Zambia", members: "Trading brokers (10 as of late 2025)", official: "https://www.luse.co.zm" },
  { ex: "DSE", regulator: "CMSA", members: "Licensed Dealing Members (about 10)", official: "https://www.dse.co.tz" },
  { ex: "USE", regulator: "CMA Uganda", members: "Licensed broker/dealers", official: "https://cmauganda.co.ug/licensed-firms/" },
  { ex: "SEM", regulator: "FSC Mauritius", members: "Investment dealers", official: "https://stockexchangeofmauritius.com/about-us/find-a-broker" },
  { ex: "RSE", regulator: "CMA Rwanda", members: "RSE member stockbrokers", official: "https://rse.rw/stockbrokers" },
];

export const DIRECTORY_BROKERS: DirectoryBroker[] = [
  // Johannesburg
  { name: "EasyEquities", ex: "JSE", city: "Johannesburg", type: "Digital platform", note: "Low-cost app with fractional shares; part of JSE-listed Purple Group", site: "https://www.easyequities.co.za" },
  { name: "Investec", ex: "JSE", city: "Sandton", type: "Investment bank", note: "Investec Markets and Investec Wealth & Investment are JSE members", site: "https://www.investec.com" },
  { name: "PSG Wealth", ex: "JSE", city: "Sandton", type: "Stockbroker", note: "Independent wealth manager; PSG Securities is a JSE member", site: "https://www.psg.co.za" },
  { name: "Anchor Stockbrokers", ex: "JSE", city: "Johannesburg", type: "Stockbroker", note: "JSE equities member (code ANR)", site: "https://www.anchorcapital.co.za" },
  { name: "Absa Stockbrokers & Portfolio Management", ex: "JSE", city: "Sandton", type: "Bank-owned", note: "JSE equities member (code JFE)" },
  { name: "Nedgroup Private Wealth Stockbrokers", ex: "JSE", city: "Sandton", type: "Bank-owned", note: "JSE equities member (code BSL)" },
  { name: "Momentum Securities", ex: "JSE", city: "Johannesburg", type: "Stockbroker", site: "https://www.momentumsecurities.co.za" },
  { name: "Avior Capital Markets", ex: "JSE", city: "Sandton", type: "Investment bank", note: "Institutional equities member (code GMS)" },
  { name: "Afrifocus Securities", ex: "JSE", city: "Sandton", type: "Stockbroker", note: "JSE stockbroker member since 2000" },
  // Nigeria
  { name: "CardinalStone Securities", ex: "NGX", city: "Lagos", type: "Investment bank", note: "No. 1 broker on NGX by value traded in 2025", site: "https://www.cardinalstone.com" },
  { name: "Chapel Hill Denham", ex: "NGX", city: "Lagos", type: "Investment bank", note: "No. 2 on NGX by value traded in 2025", site: "https://www.chapelhilldenham.com" },
  { name: "Stanbic IBTC Stockbrokers", ex: "NGX", city: "Lagos", type: "Bank-owned", note: "Standard Bank Group's Nigerian stockbroker", site: "https://www.stanbicibtc.com" },
  { name: "Meristem Stockbrokers", ex: "NGX", city: "Lagos", type: "Stockbroker", note: "Online trading through MeriTrade", site: "https://meristemng.com" },
  { name: "First Securities Brokers", ex: "NGX", city: "Lagos", type: "Stockbroker", note: "Top-10 NGX broker by value in 2025" },
  { name: "EFG Hermes Nigeria", ex: "NGX", city: "Lagos", type: "Investment bank", note: "Top-5 NGX broker in February 2026", site: "https://www.efghermes.com" },
  { name: "United Capital Securities", ex: "NGX", city: "Lagos", type: "Investment bank" },
  { name: "Cordros Securities", ex: "NGX", city: "Lagos", type: "Investment bank" },
  // Kenya
  { name: "ABC Capital", ex: "NSE", city: "Nairobi", type: "Stockbroker", note: "CMA licence 013", site: "https://www.abccapital.co.ke" },
  { name: "Kestrel Capital (East Africa)", ex: "NSE", city: "Nairobi", type: "Stockbroker", site: "https://www.kestrelcapital.com" },
  { name: "Dyer & Blair Investment Bank", ex: "NSE", city: "Nairobi", type: "Investment bank", site: "https://www.dyerandblair.com" },
  { name: "Faida Investment Bank", ex: "NSE", city: "Nairobi", type: "Investment bank", site: "https://www.fib.co.ke" },
  { name: "Genghis Capital", ex: "NSE", city: "Nairobi", type: "Investment bank" },
  { name: "Standard Investment Bank", ex: "NSE", city: "Nairobi", type: "Investment bank" },
  { name: "AIB-AXYS Africa", ex: "NSE", city: "Nairobi", type: "Investment bank" },
  { name: "Equity Investment Bank", ex: "NSE", city: "Nairobi", type: "Bank-owned", note: "Admitted as an NSE stockbroker with CBA Capital" },
  // Ghana
  { name: "Databank Brokerage", ex: "GSE", city: "Accra", type: "Stockbroker", note: "Licensed Dealing Member, Adabraka", site: "https://www.databankgroup.com" },
  { name: "Chapel Hill Denham Securities (Ghana)", ex: "GSE", city: "Accra", type: "Investment bank", site: "https://www.chapelhilldenham.com" },
  { name: "Amber Securities Ghana", ex: "GSE", city: "Accra", type: "Stockbroker" },
  { name: "Blackstar Brokerage", ex: "GSE", city: "Accra", type: "Stockbroker" },
  { name: "CDH Securities", ex: "GSE", city: "Accra", type: "Stockbroker" },
  { name: "UMB Stockbrokers", ex: "GSE", city: "Accra", type: "Bank-owned" },
  { name: "Petra Securities", ex: "GSE", city: "Accra", type: "Stockbroker", note: "Admitted as a Licensed Dealing Member in 2024" },
  // BRVM
  { name: "BOA Capital Securities", ex: "BRVM", city: "Abidjan", type: "Bank-owned", site: "https://www.boacapital.com" },
  { name: "Bridge Securities", ex: "BRVM", city: "Abidjan", type: "Stockbroker", site: "https://www.bridge-securities.com" },
  { name: "BSIC Capital", ex: "BRVM", city: "Abidjan", type: "Bank-owned", site: "https://bsiccapital.com" },
  { name: "NSIA Finance", ex: "BRVM", city: "Abidjan", type: "Investment bank", site: "https://www.nsiafinance.com" },
  { name: "ABCO Bourse", ex: "BRVM", city: "Dakar", type: "Stockbroker", site: "https://www.abcobourse.com" },
  { name: "SGI Bénin", ex: "BRVM", city: "Cotonou", type: "Stockbroker", site: "https://www.sgibenin.com" },
  { name: "SGI Niger", ex: "BRVM", city: "Niamey", type: "Stockbroker", site: "https://www.sginiger.com" },
  { name: "CIFA Bourse", ex: "BRVM", city: "Bamako", type: "Stockbroker", site: "https://www.cifabourse.com" },
  { name: "Coris Bourse", ex: "BRVM", city: "Ouagadougou", type: "Bank-owned" },
  { name: "Société Générale Capital Securities West Africa", ex: "BRVM", city: "Abidjan", type: "Bank-owned" },
  // Egypt
  { name: "EFG Hermes", ex: "EGX", city: "Cairo", type: "Investment bank", note: "Has led the EGX brokerage league table most months since 2023", site: "https://www.efghermes.com" },
  { name: "Thndr Securities", ex: "EGX", city: "Cairo", type: "Digital platform", note: "App-based broker; regularly in EGX's top five", site: "https://thndr.app" },
  { name: "CI Capital", ex: "EGX", city: "Cairo", type: "Investment bank", note: "Regularly in EGX's top three brokers" },
  { name: "Mubasher Securities", ex: "EGX", city: "Cairo", type: "Digital platform" },
  { name: "Beltone Holding", ex: "EGX", city: "Cairo", type: "Investment bank" },
  { name: "Al Ahly Pharos Securities", ex: "EGX", city: "Cairo", type: "Bank-owned" },
  { name: "Cairo Capital Securities", ex: "EGX", city: "Cairo", type: "Stockbroker" },
  // Morocco
  { name: "Attijari Intermédiation", ex: "CSE", city: "Casablanca", type: "Bank-owned" },
  { name: "BMCE Capital Bourse", ex: "CSE", city: "Casablanca", type: "Bank-owned" },
  { name: "CDM Capital Bourse", ex: "CSE", city: "Casablanca", type: "Bank-owned" },
  { name: "BMCI Bourse", ex: "CSE", city: "Casablanca", type: "Bank-owned" },
  { name: "Atlas Capital Bourse", ex: "CSE", city: "Casablanca", type: "Stockbroker" },
  { name: "APSB", ex: "CSE", city: "Casablanca", type: "Stockbroker" },
  // Zimbabwe
  { name: "IH Securities (Inter Horizon)", ex: "ZSE", city: "Harare", type: "Stockbroker", site: "https://www.ihsecurities.com" },
  { name: "ABC Stockbrokers", ex: "ZSE", city: "Harare", type: "Bank-owned" },
  { name: "FBC Securities", ex: "ZSE", city: "Harare", type: "Bank-owned" },
  { name: "Imara Edwards Securities", ex: "ZSE", city: "Harare", type: "Stockbroker" },
  { name: "Morgan & Co Stockbrokers", ex: "ZSE", city: "Harare", type: "Stockbroker" },
  { name: "Old Mutual Securities", ex: "ZSE", city: "Harare", type: "Stockbroker" },
  { name: "Akribos Securities", ex: "ZSE", city: "Harare", type: "Stockbroker" },
  { name: "Investiq Oak Wealth", ex: "ZSE", city: "Harare", type: "Stockbroker", note: "Newest ZSE member firm (February 2025)" },
  // Victoria Falls
  { name: "IH Securities", ex: "VFEX", city: "Harare", type: "Stockbroker", note: "Publishes a VFEX trading handbook for foreign investors", site: "https://www.ihsecurities.com" },
  { name: "ABC Stockbrokers", ex: "VFEX", city: "Harare", type: "Bank-owned", note: "Among the first registered VFEX securities dealers" },
  { name: "FBC Securities", ex: "VFEX", city: "Harare", type: "Bank-owned" },
  { name: "Imara Edwards Securities", ex: "VFEX", city: "Harare", type: "Stockbroker" },
  { name: "Morgan & Co Stockbrokers", ex: "VFEX", city: "Harare", type: "Stockbroker" },
  // Botswana
  { name: "Imara Capital Securities", ex: "BSE", city: "Gaborone", type: "Stockbroker" },
  { name: "Motswedi Securities", ex: "BSE", city: "Gaborone", type: "Stockbroker", note: "Citizen-owned stockbroker" },
  { name: "African Alliance Botswana Securities", ex: "BSE", city: "Gaborone", type: "Stockbroker" },
  { name: "Stockbrokers Botswana", ex: "BSE", city: "Gaborone", type: "Stockbroker", note: "Founded 1989; helped establish the BSE", status: "BSE suspended its membership in 2024 — confirm status" },
  // Zambia
  { name: "Stockbrokers Zambia", ex: "LuSE", city: "Lusaka", type: "Stockbroker", note: "Founding member; sponsoring broker for most LuSE listings", site: "https://www.sbz.com.zm" },
  { name: "Pangaea Securities", ex: "LuSE", city: "Lusaka", type: "Investment bank", note: "Founding member of the LuSE (1994)", site: "https://www.pangaea.co.zm" },
  { name: "Kukula Capital", ex: "LuSE", city: "Lusaka", type: "Stockbroker", note: "Largest LuSE broker by turnover in H1 2025" },
  { name: "Autus Securities", ex: "LuSE", city: "Lusaka", type: "Stockbroker", note: "Formerly African Alliance" },
  { name: "Madison Asset Management", ex: "LuSE", city: "Lusaka", type: "Stockbroker" },
  { name: "Equity Capital Resources", ex: "LuSE", city: "Lusaka", type: "Stockbroker" },
  { name: "Chuuma Asset Management", ex: "LuSE", city: "Lusaka", type: "Digital platform", note: "LuSE's tenth licensed broker" },
  // Tanzania
  { name: "Tanzania Securities (TSL)", ex: "DSE", city: "Dar es Salaam", type: "Stockbroker", note: "Licensed Dealing Member and government securities dealer", site: "https://tsl.co.tz" },
  { name: "Orbit Securities", ex: "DSE", city: "Dar es Salaam", type: "Stockbroker", site: "https://www.orbit.co.tz" },
  { name: "Solomon Stockbrokers", ex: "DSE", city: "Dar es Salaam", type: "Stockbroker", site: "https://www.solomon.co.tz" },
  { name: "CORE Securities", ex: "DSE", city: "Dar es Salaam", type: "Stockbroker" },
  { name: "CRDB Stockbrokers", ex: "DSE", city: "Dar es Salaam", type: "Bank-owned" },
  { name: "NMB Stockbrokers", ex: "DSE", city: "Dar es Salaam", type: "Bank-owned" },
  // Uganda
  { name: "SBG Securities Uganda", ex: "USE", city: "Kampala", type: "Bank-owned", note: "Stanbic Uganda's broker, launched 2021" },
  { name: "Crested Capital", ex: "USE", city: "Kampala", type: "Stockbroker", note: "Licensed by CMA Uganda since 2005", site: "https://www.crestedcapital.com" },
  { name: "Dyer & Blair Uganda", ex: "USE", city: "Kampala", type: "Investment bank", site: "https://www.dyerandblair.com" },
  { name: "UAP Old Mutual Financial Services", ex: "USE", city: "Kampala", type: "Stockbroker" },
  { name: "African Alliance Uganda", ex: "USE", city: "Kampala", type: "Investment bank" },
  // Mauritius
  { name: "MCB Securities", ex: "SEM", city: "Port Louis", type: "Bank-owned" },
  { name: "SBM Capital Markets", ex: "SEM", city: "Port Louis", type: "Bank-owned" },
  { name: "AXYS Stockbroking", ex: "SEM", city: "Port Louis", type: "Stockbroker" },
  { name: "DMH Stockbroking", ex: "SEM", city: "Port Louis", type: "Stockbroker" },
  { name: "Swan CMB Securities", ex: "SEM", city: "Port Louis", type: "Stockbroker" },
  { name: "KICK Capital Markets", ex: "SEM", city: "Port Louis", type: "Stockbroker" },
  // Rwanda
  { name: "BK Capital", ex: "RSE", city: "Kigali", type: "Bank-owned", site: "https://bkcapital.rw" },
  { name: "Baraka Capital", ex: "RSE", city: "Kigali", type: "Stockbroker", site: "https://www.barakacapital.com" },
  { name: "MBEA Brokerage Services (Rwanda)", ex: "RSE", city: "Kigali", type: "Stockbroker", site: "https://www.mbea.net" },
  { name: "Faida Securities Rwanda", ex: "RSE", city: "Kigali", type: "Investment bank", site: "https://www.fib.co.ke" },
  { name: "CDH Capital", ex: "RSE", city: "Kigali", type: "Stockbroker" },
  { name: "MO Capital", ex: "RSE", city: "Kigali", type: "Stockbroker" },
];
