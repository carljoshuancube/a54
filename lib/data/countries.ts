import type { Bloc, Country, FxRegime } from "../types";

/** ISO-3166 alpha-2 → regional-indicator flag emoji. */
export const flagOf = (iso2: string) =>
  String.fromCodePoint(...iso2.toUpperCase().split("").map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

type Row = [
  slug: string,
  name: string,
  iso2: string,
  capital: string,
  bloc: Bloc,
  currency: string,
  fxRegime: FxRegime,
  policyRate: number | null,
  inflation: number,
  rating: string,
  gdpUsdBn: number,
  centralBank: string,
  papss: boolean,
  exchangeCode: string | null,
];

// Indicative macro baseline (seed). Live values replace these when a data feed is connected.
const ROWS: Row[] = [
  // ── North Africa ──
  ["algeria", "Algeria", "DZ", "Algiers", "NORTH_AFRICA", "DZD", "Managed float", 3.0, 4.0, "NR", 268, "Bank of Algeria", false, null],
  ["egypt", "Egypt", "EG", "Cairo", "NORTH_AFRICA", "EGP", "Free float", 21.0, 12.5, "B", 389, "Central Bank of Egypt", false, "EGX"],
  ["libya", "Libya", "LY", "Tripoli", "NORTH_AFRICA", "LYD", "Conventional peg", 3.0, 2.1, "NR", 47, "Central Bank of Libya", false, null],
  ["morocco", "Morocco", "MA", "Rabat", "NORTH_AFRICA", "MAD", "Conventional peg", 2.25, 0.9, "BBB-", 154, "Bank Al-Maghrib", false, "CSE"],
  ["tunisia", "Tunisia", "TN", "Tunis", "NORTH_AFRICA", "TND", "Managed float", 7.5, 5.0, "CCC+", 53, "Central Bank of Tunisia", true, null],
  ["mauritania", "Mauritania", "MR", "Nouakchott", "NORTH_AFRICA", "MRU", "Managed float", 6.5, 1.5, "NR", 11, "Central Bank of Mauritania", false, null],
  // ── ECOWAS ──
  ["nigeria", "Nigeria", "NG", "Abuja", "ECOWAS", "NGN", "Free float", 27.0, 16.1, "B", 253, "Central Bank of Nigeria", true, "NGX"],
  ["ghana", "Ghana", "GH", "Accra", "ECOWAS", "GHS", "Free float", 18.0, 8.0, "B-", 82, "Bank of Ghana", true, "GSE"],
  ["cote-divoire", "Côte d'Ivoire", "CI", "Yamoussoukro", "ECOWAS", "XOF", "Conventional peg", 3.25, 0.8, "BB", 87, "BCEAO", false, "BRVM"],
  ["senegal", "Senegal", "SN", "Dakar", "ECOWAS", "XOF", "Conventional peg", 3.25, 0.5, "CCC+", 32, "BCEAO", false, "BRVM"],
  ["benin", "Benin", "BJ", "Porto-Novo", "ECOWAS", "XOF", "Conventional peg", 3.25, 1.2, "BB-", 22, "BCEAO", false, "BRVM"],
  ["togo", "Togo", "TG", "Lomé", "ECOWAS", "XOF", "Conventional peg", 3.25, 2.4, "B", 10, "BCEAO", false, "BRVM"],
  ["guinea-bissau", "Guinea-Bissau", "GW", "Bissau", "ECOWAS", "XOF", "Conventional peg", 3.25, 2.0, "NR", 2.2, "BCEAO", false, "BRVM"],
  ["guinea", "Guinea", "GN", "Conakry", "ECOWAS", "GNF", "Managed float", 10.25, 4.8, "NR", 25, "Central Bank of Guinea", true, null],
  ["sierra-leone", "Sierra Leone", "SL", "Freetown", "ECOWAS", "SLE", "Managed float", 23.75, 7.2, "NR", 7.4, "Bank of Sierra Leone", true, null],
  ["liberia", "Liberia", "LR", "Monrovia", "ECOWAS", "LRD", "Managed float", 17.25, 7.0, "NR", 4.8, "Central Bank of Liberia", true, null],
  ["gambia", "The Gambia", "GM", "Banjul", "ECOWAS", "GMD", "Managed float", 17.0, 8.9, "NR", 2.6, "Central Bank of The Gambia", true, null],
  ["cabo-verde", "Cabo Verde", "CV", "Praia", "ECOWAS", "CVE", "Conventional peg", 1.75, 1.6, "B", 2.8, "Banco de Cabo Verde", false, null],
  // ── AES ──
  ["mali", "Mali", "ML", "Bamako", "AES", "XOF", "Conventional peg", 3.25, 3.0, "NR", 22, "BCEAO", false, "BRVM"],
  ["burkina-faso", "Burkina Faso", "BF", "Ouagadougou", "AES", "XOF", "Conventional peg", 3.25, 2.5, "CCC+", 22, "BCEAO", false, "BRVM"],
  ["niger", "Niger", "NE", "Niamey", "AES", "XOF", "Conventional peg", 3.25, 2.9, "NR", 19, "BCEAO", false, "BRVM"],
  // ── CEMAC / ECCAS ──
  ["cameroon", "Cameroon", "CM", "Yaoundé", "CEMAC", "XAF", "Conventional peg", 4.5, 3.8, "B-", 53, "BEAC", false, "BVMAC"],
  ["central-african-republic", "Central African Republic", "CF", "Bangui", "CEMAC", "XAF", "Conventional peg", 4.5, 2.8, "NR", 2.8, "BEAC", false, "BVMAC"],
  ["chad", "Chad", "TD", "N'Djamena", "CEMAC", "XAF", "Conventional peg", 4.5, 5.6, "NR", 19, "BEAC", false, "BVMAC"],
  ["congo", "Republic of the Congo", "CG", "Brazzaville", "CEMAC", "XAF", "Conventional peg", 4.5, 3.1, "CCC+", 15, "BEAC", false, "BVMAC"],
  ["equatorial-guinea", "Equatorial Guinea", "GQ", "Malabo", "CEMAC", "XAF", "Conventional peg", 4.5, 3.4, "NR", 12, "BEAC", false, "BVMAC"],
  ["gabon", "Gabon", "GA", "Libreville", "CEMAC", "XAF", "Conventional peg", 4.5, 1.2, "CCC", 21, "BEAC", false, "BVMAC"],
  ["sao-tome-and-principe", "São Tomé and Príncipe", "ST", "São Tomé", "CEMAC", "STN", "Conventional peg", 10.0, 9.8, "NR", 0.7, "Banco Central de São Tomé e Príncipe", false, null],
  // ── EAC ──
  ["kenya", "Kenya", "KE", "Nairobi", "EAC", "KES", "Free float", 9.25, 4.6, "B-", 132, "Central Bank of Kenya", true, "NSE"],
  ["uganda", "Uganda", "UG", "Kampala", "EAC", "UGX", "Free float", 9.75, 3.8, "B-", 56, "Bank of Uganda", true, "USE"],
  ["tanzania", "Tanzania", "TZ", "Dodoma", "EAC", "TZS", "Managed float", 5.75, 3.4, "B+", 85, "Bank of Tanzania", true, "DSE"],
  ["rwanda", "Rwanda", "RW", "Kigali", "EAC", "RWF", "Managed float", 6.75, 6.5, "B+", 14.2, "National Bank of Rwanda", true, "RSE"],
  ["burundi", "Burundi", "BI", "Gitega", "EAC", "BIF", "Managed float", 12.0, 32.0, "NR", 2.6, "Bank of the Republic of Burundi", false, null],
  ["south-sudan", "South Sudan", "SS", "Juba", "EAC", "SSP", "Managed float", 15.0, 95.0, "NR", 5.3, "Bank of South Sudan", false, null],
  ["dr-congo", "DR Congo", "CD", "Kinshasa", "EAC", "CDF", "Managed float", 25.0, 8.5, "B-", 72, "Banque Centrale du Congo", false, null],
  ["somalia", "Somalia", "SO", "Mogadishu", "EAC", "SOS", "Managed float", null, 4.2, "NR", 12, "Central Bank of Somalia", false, null],
  // ── Horn / IGAD ──
  ["ethiopia", "Ethiopia", "ET", "Addis Ababa", "HORN", "ETB", "Free float", 15.0, 13.0, "SD", 143, "National Bank of Ethiopia", false, "ESX"],
  ["eritrea", "Eritrea", "ER", "Asmara", "HORN", "ERN", "Conventional peg", null, 6.0, "NR", 2.6, "Bank of Eritrea", false, null],
  ["djibouti", "Djibouti", "DJ", "Djibouti", "HORN", "DJF", "Currency board", null, 2.2, "NR", 4.1, "Central Bank of Djibouti", true, null],
  ["sudan", "Sudan", "SD", "Khartoum", "HORN", "SDG", "Managed float", 27.0, 85.0, "NR", 30, "Central Bank of Sudan", false, null],
  // ── SADC ──
  ["south-africa", "South Africa", "ZA", "Pretoria", "SADC", "ZAR", "Free float", 6.75, 3.4, "BB", 403, "South African Reserve Bank", false, "JSE"],
  ["botswana", "Botswana", "BW", "Gaborone", "SADC", "BWP", "Crawling peg", 3.5, 1.9, "BBB", 19.4, "Bank of Botswana", false, "BSE"],
  ["namibia", "Namibia", "NA", "Windhoek", "SADC", "NAD", "Conventional peg", 6.5, 3.5, "BB", 13.4, "Bank of Namibia", false, "NSX"],
  ["lesotho", "Lesotho", "LS", "Maseru", "SADC", "LSL", "Conventional peg", 6.75, 3.8, "NR", 2.3, "Central Bank of Lesotho", false, null],
  ["eswatini", "Eswatini", "SZ", "Mbabane", "SADC", "SZL", "Conventional peg", 6.75, 3.6, "NR", 4.9, "Central Bank of Eswatini", false, "ESE"],
  ["zimbabwe", "Zimbabwe", "ZW", "Harare", "SADC", "ZWG", "Multi-currency", 35.0, 18.0, "NR", 44, "Reserve Bank of Zimbabwe", true, "ZSE"],
  ["zambia", "Zambia", "ZM", "Lusaka", "SADC", "ZMW", "Free float", 14.5, 11.5, "CCC+", 26, "Bank of Zambia", true, "LuSE"],
  ["malawi", "Malawi", "MW", "Lilongwe", "SADC", "MWK", "Managed float", 26.0, 28.0, "NR", 11, "Reserve Bank of Malawi", true, "MSE"],
  ["mozambique", "Mozambique", "MZ", "Maputo", "SADC", "MZN", "Managed float", 9.75, 4.4, "CCC+", 22, "Banco de Moçambique", false, "BVM"],
  ["angola", "Angola", "AO", "Luanda", "SADC", "AOA", "Managed float", 19.0, 17.0, "B-", 92, "Banco Nacional de Angola", false, "BODIVA"],
  ["madagascar", "Madagascar", "MG", "Antananarivo", "SADC", "MGA", "Managed float", 12.0, 8.0, "NR", 17, "Banky Foiben'i Madagasikara", false, null],
  ["mauritius", "Mauritius", "MU", "Port Louis", "SADC", "MUR", "Managed float", 4.5, 3.6, "Baa3", 15.5, "Bank of Mauritius", false, "SEM"],
  ["seychelles", "Seychelles", "SC", "Victoria", "SADC", "SCR", "Free float", 1.75, 0.3, "BB", 2.2, "Central Bank of Seychelles", false, null],
  ["comoros", "Comoros", "KM", "Moroni", "SADC", "KMF", "Conventional peg", 3.5, 2.5, "NR", 1.4, "Banque Centrale des Comores", true, null],
];

export const COUNTRIES: Country[] = ROWS.map(
  ([slug, name, iso2, capital, bloc, currency, fxRegime, policyRate, inflation, sovereignRating, gdpUsdBn, centralBank, papss, exchangeCode]) => ({
    slug,
    name,
    iso2,
    flag: flagOf(iso2),
    capital,
    bloc,
    currency,
    fxRegime,
    policyRate,
    inflation,
    sovereignRating,
    gdpUsdBn,
    centralBank,
    papss,
    exchangeCode,
  }),
);

export const COUNTRY_BY_SLUG = new Map(COUNTRIES.map((c) => [c.slug, c]));
