import type { Sector, Stock } from "../types";
import { EXCHANGE_BY_CODE } from "./exchanges";

type Row = [ticker: string, name: string, exchange: string, sector: Sector, price: number, chg: number, ytd: number, mcapUsdM: number, dy: number, pe: number | null, volume: number];

// Indicative seed prices in exchange currency (VFEX quotes in USD).
const ROWS: Row[] = [
  // JSE (ZAR)
  ["NPN", "Naspers", "JSE", "Telecoms", 5640.0, 0.92, 38.4, 52400, 0.2, 14.8, 612000],
  ["FSR", "FirstRand", "JSE", "Banking", 81.45, 0.61, 7.9, 26300, 5.2, 11.4, 8920000],
  ["SBK", "Standard Bank Group", "JSE", "Banking", 251.3, 0.48, 14.2, 24100, 6.4, 9.6, 2840000],
  ["CPI", "Capitec Bank", "JSE", "Banking", 3612.0, 1.12, 22.6, 24300, 2.0, 27.9, 318000],
  ["MTN", "MTN Group", "JSE", "Telecoms", 158.9, -0.74, 71.5, 16500, 2.1, null, 6150000],
  ["GFI", "Gold Fields", "JSE", "Mining", 742.6, 2.31, 198.4, 38400, 2.3, 16.3, 3410000],
  ["HAR", "Harmony Gold", "JSE", "Mining", 318.2, 2.06, 92.7, 11600, 1.8, 11.2, 4120000],
  ["SSW", "Sibanye-Stillwater", "JSE", "Mining", 52.8, 3.14, 245.0, 8590, 0.0, null, 21800000],
  ["VAL", "Valterra Platinum", "JSE", "Mining", 1186.0, 2.68, 104.1, 18200, 1.1, 34.5, 742000],
  ["IMP", "Impala Platinum", "JSE", "Mining", 238.7, 2.94, 162.3, 12300, 0.6, 28.1, 5320000],
  ["SOL", "Sasol", "JSE", "Energy", 108.2, -1.36, -12.4, 3970, 0.0, null, 4870000],
  ["SHP", "Shoprite Holdings", "JSE", "Consumer Goods", 268.4, -0.21, -8.1, 8410, 2.4, 19.6, 1260000],
  // NGX (NGN)
  ["DANGCEM", "Dangote Cement", "NGX", "Consumer Goods", 548.0, 0.0, 14.6, 6400, 5.1, 18.2, 410000],
  ["MTNN", "MTN Nigeria", "NGX", "Telecoms", 465.0, 1.09, 132.5, 6510, 0.0, 31.4, 2120000],
  ["AIRTELAFRI", "Airtel Africa", "NGX", "Telecoms", 2210.0, 0.0, 0.5, 5730, 1.9, 24.3, 21000],
  ["ZENITHBANK", "Zenith Bank", "NGX", "Banking", 69.5, 1.46, 52.1, 1960, 7.3, 2.8, 38400000],
  ["GTCO", "Guaranty Trust Holding Co", "NGX", "Banking", 92.4, 0.98, 60.8, 2310, 6.8, 3.1, 29100000],
  ["ACCESSCORP", "Access Holdings", "NGX", "Banking", 23.85, -0.63, 4.7, 870, 8.4, 2.1, 51200000],
  ["SEPLAT", "Seplat Energy", "NGX", "Energy", 5768.0, 0.0, 2.8, 2380, 3.4, 12.5, 64000],
  ["BUAFOODS", "BUA Foods", "NGX", "Consumer Goods", 448.0, 0.0, 9.3, 5550, 2.6, 26.4, 128000],
  ["NESTLE", "Nestlé Nigeria", "NGX", "Consumer Goods", 1650.0, 2.17, 82.1, 900, 0.0, null, 41000],
  ["OKOMUOIL", "Okomu Oil Palm", "NGX", "Agriculture", 1120.0, 4.67, 61.2, 740, 3.3, 15.8, 216000],
  ["PRESCO", "Presco", "NGX", "Agriculture", 1435.0, 2.5, 72.8, 980, 2.9, 11.3, 182000],
  // NSE (KES)
  ["SCOM", "Safaricom", "NSE", "Telecoms", 28.65, -0.52, 68.4, 8890, 4.2, 15.3, 14800000],
  ["EQTY", "Equity Group Holdings", "NSE", "Banking", 61.25, 0.41, 28.6, 1790, 7.0, 4.7, 1920000],
  ["KCB", "KCB Group", "NSE", "Banking", 58.5, 0.86, 39.3, 1460, 5.1, 3.0, 2640000],
  ["EABL", "East African Breweries", "NSE", "Consumer Goods", 228.0, -0.87, 31.2, 1400, 3.7, 14.5, 286000],
  ["KEGN", "KenGen", "NSE", "Energy", 8.92, 1.6, 142.0, 455, 3.4, 4.8, 9120000],
  ["SASN", "Sasini", "NSE", "Agriculture", 17.9, 1.13, 12.6, 32, 5.6, 9.4, 112000],
  ["WTK", "Williamson Tea Kenya", "NSE", "Agriculture", 262.0, 0.77, 22.1, 35, 9.5, 5.2, 4300],
  ["KUKZ", "Kakuzi", "NSE", "Agriculture", 405.0, 0.0, 3.8, 62, 4.9, 12.0, 1200],
  // GSE (GHS)
  ["MTNGH", "Scancom (MTN Ghana)", "GSE", "Telecoms", 3.85, 0.0, 62.4, 4330, 6.1, 9.8, 2410000],
  ["GCB", "GCB Bank", "GSE", "Banking", 13.2, 1.54, 135.7, 320, 3.8, 3.4, 86000],
  ["EGH", "Ecobank Ghana", "GSE", "Banking", 12.0, 0.0, 113.5, 355, 2.6, 4.1, 22000],
  ["AGA", "AngloGold Ashanti (GDR)", "GSE", "Mining", 37.75, 0.0, 0.0, 34600, 1.7, 15.5, 400],
  ["TOTAL", "TotalEnergies Marketing Ghana", "GSE", "Energy", 29.8, 0.0, 120.7, 305, 5.9, 7.2, 3800],
  ["CPC", "Cocoa Processing Company", "GSE", "Agriculture", 0.04, 0.0, 33.3, 7, 0.0, null, 152000],
  // BRVM (XOF)
  ["SNTS", "Sonatel", "BRVM", "Telecoms", 25950, 0.58, 30.4, 4610, 7.4, 8.9, 18400],
  ["ORAC", "Orange Côte d'Ivoire", "BRVM", "Telecoms", 15100, 0.33, 4.1, 4030, 6.2, 10.4, 6300],
  ["SGBC", "Société Générale Côte d'Ivoire", "BRVM", "Banking", 28400, 1.07, 9.2, 1570, 6.8, 7.6, 3100],
  ["ECOC", "Ecobank Côte d'Ivoire", "BRVM", "Banking", 15200, 0.0, 22.6, 1500, 6.4, 7.1, 4600],
  ["PALC", "Palm Côte d'Ivoire", "BRVM", "Agriculture", 8200, -1.2, 14.0, 225, 5.3, 8.2, 7800],
  ["SPHC", "SAPH (Rubber)", "BRVM", "Agriculture", 5450, 0.92, 26.7, 250, 4.1, 9.0, 5200],
  ["TTLC", "TotalEnergies Côte d'Ivoire", "BRVM", "Energy", 2450, 0.0, 6.5, 270, 7.8, 11.9, 9400],
  // EGX (EGP)
  ["COMI", "Commercial International Bank", "EGX", "Banking", 96.4, -0.72, 18.3, 6150, 3.1, 5.6, 6210000],
  ["EAST", "Eastern Company", "EGX", "Consumer Goods", 36.5, -0.27, 25.0, 2270, 7.8, 7.5, 3980000],
  ["FWRY", "Fawry", "EGX", "Banking", 16.2, 1.25, 80.4, 1170, 0.0, 22.1, 21400000],
  ["ABUK", "Abu Qir Fertilizers", "EGX", "Agriculture", 61.8, -1.12, 22.6, 1640, 9.2, 6.3, 2840000],
  ["HRHO", "EFG Holding", "EGX", "Banking", 28.9, 0.35, 40.6, 870, 2.4, 8.4, 6120000],
  // CSE (MAD)
  ["ATW", "Attijariwafa Bank", "CSE", "Banking", 728.0, 0.41, 31.4, 16400, 3.0, 14.8, 112000],
  ["IAM", "Maroc Telecom", "CSE", "Telecoms", 108.5, -0.46, 21.9, 10500, 4.4, 18.6, 284000],
  ["BCP", "Banque Centrale Populaire", "CSE", "Banking", 312.0, 0.0, 12.2, 6950, 2.9, 14.1, 46000],
  ["MNG", "Managem", "CSE", "Mining", 6820.0, 1.94, 102.6, 7450, 0.6, 41.3, 9200],
  ["CSR", "Cosumar", "CSE", "Agriculture", 212.0, -0.47, 7.1, 2190, 4.7, 20.2, 31000],
  // ZSE (ZWG)
  ["DLTA", "Delta Corporation", "ZSE", "Consumer Goods", 17.8, -0.56, 6.2, 870, 3.1, 11.6, 412000],
  ["ECO", "Econet Wireless Zimbabwe", "ZSE", "Telecoms", 31.4, -1.88, -9.4, 315, 0.0, null, 228000],
  ["CBZ", "CBZ Holdings", "ZSE", "Banking", 12.5, 0.0, 18.6, 245, 2.6, 4.4, 96000],
  ["HIPO", "Hippo Valley Estates", "ZSE", "Agriculture", 9.7, -0.82, -12.5, 70, 0.0, null, 34000],
  // VFEX (USD)
  ["PHL", "Padenga Holdings", "VFEX", "Agriculture", 0.212, 0.95, 24.7, 115, 6.5, 6.8, 284000],
  ["SCIL", "Seed Co International", "VFEX", "Agriculture", 0.255, 0.0, 15.9, 98, 4.0, 9.2, 62000],
  ["CMCL", "Caledonia Mining", "VFEX", "Mining", 22.5, 1.81, 96.2, 435, 2.5, 13.5, 1800],
  ["SIM", "Simbisa Brands", "VFEX", "Consumer Goods", 0.39, 0.52, 11.4, 220, 3.2, 12.6, 74000],
  // BSE (BWP)
  ["FNBB", "First National Bank Botswana", "BSE", "Banking", 4.92, 0.0, 6.0, 940, 8.6, 6.4, 42000],
  ["LETSHEGO", "Letshego Holdings", "BSE", "Banking", 1.04, 0.0, 15.6, 165, 11.2, 4.5, 186000],
  ["SECHABA", "Sechaba Brewery", "BSE", "Consumer Goods", 21.5, 0.0, 2.4, 180, 7.3, 9.8, 2100],
  ["CHOPPIES", "Choppies Enterprises", "BSE", "Consumer Goods", 0.78, 0.0, 4.0, 76, 3.1, 7.4, 51000],
  // LuSE (ZMW)
  ["ZCCM", "ZCCM Investments Holdings", "LuSE", "Mining", 122.5, 1.24, 95.4, 870, 1.5, 7.9, 6200],
  ["CEC", "Copperbelt Energy Corporation", "LuSE", "Energy", 18.9, 0.53, 61.2, 1360, 6.2, 8.4, 92000],
  ["ZMBF", "Zambeef Products", "LuSE", "Agriculture", 2.85, 1.79, 54.1, 38, 2.0, 10.1, 141000],
  ["ZNCO", "Zambia National Commercial Bank", "LuSE", "Banking", 7.6, 0.66, 78.0, 485, 5.4, 5.3, 64000],
  ["ATEL", "Airtel Networks Zambia", "LuSE", "Telecoms", 38.5, 0.0, 51.0, 205, 6.8, 7.1, 9800],
  // DSE (TZS)
  ["CRDB", "CRDB Bank", "DSE", "Banking", 1180, 0.85, 62.3, 1260, 6.4, 5.1, 1840000],
  ["NMB", "NMB Bank", "DSE", "Banking", 8350, 0.24, 44.2, 1710, 5.9, 5.4, 112000],
  ["TBL", "Tanzania Breweries", "DSE", "Consumer Goods", 10900, 0.0, 0.9, 1300, 4.1, 21.4, 2600],
  ["VODA", "Vodacom Tanzania", "DSE", "Telecoms", 610, 0.0, 16.2, 560, 3.6, 30.4, 38000],
  // USE (UGX)
  ["MTNU", "MTN Uganda", "USE", "Telecoms", 268, 0.38, 26.4, 1720, 7.3, 11.6, 1420000],
  ["SBU", "Stanbic Bank Uganda", "USE", "Banking", 61, 0.0, 41.9, 890, 9.7, 5.8, 812000],
  ["AIRTL", "Airtel Uganda", "USE", "Telecoms", 151, -0.66, 46.6, 1730, 4.6, 10.9, 640000],
  ["BOBU", "Bank of Baroda Uganda", "USE", "Banking", 46, 0.0, 9.5, 330, 10.4, 4.7, 54000],
  // SEM (MUR)
  ["MCBG", "MCB Group", "SEM", "Banking", 482.5, 0.31, 9.4, 2700, 5.3, 5.3, 61000],
  ["SBMH", "SBM Holdings", "SEM", "Banking", 6.12, 0.33, 12.1, 345, 6.5, 4.2, 412000],
  ["IBLL", "IBL Ltd", "SEM", "Consumer Goods", 41.8, 0.0, 3.5, 625, 2.4, 10.8, 18000],
  ["ALTEO", "Alteo", "SEM", "Agriculture", 12.6, -0.4, 4.1, 89, 3.2, 8.8, 26000],
  // RSE (RWF)
  ["BKG", "Bank of Kigali Group", "RSE", "Banking", 302, 0.0, 6.7, 205, 9.1, 3.8, 41000],
  ["MTNR", "MTN Rwandacell", "RSE", "Telecoms", 225, 0.0, 22.3, 210, 0.0, 34.0, 8000],
  ["BLR", "Bralirwa", "RSE", "Consumer Goods", 128, 0.0, -11.7, 92, 4.0, 12.2, 15000],
];

export const STOCKS: Stock[] = ROWS.map(([ticker, name, exchangeCode, sector, price, change24h, ytd, marketCapUsdM, dividendYield, peRatio, volume]) => ({
  ticker,
  name,
  exchangeCode,
  sector,
  currency: EXCHANGE_BY_CODE.get(exchangeCode)?.currency ?? "USD",
  price,
  change24h,
  ytd,
  marketCapUsdM,
  dividendYield,
  peRatio,
  volume,
}));
