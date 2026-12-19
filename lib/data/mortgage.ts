import type { MortgageProfile } from "../types";

/**
 * Indicative mortgage financing defaults. Every field is editable in the calculator.
 * rateSpread is added (percentage points) to the base rate for the buyer's residency.
 */
export const MORTGAGE_PROFILES: MortgageProfile[] = [
  {
    countrySlug: "south-africa", currency: "ZAR", localRate: 10.5, usdRate: null, usdOnly: false,
    arrangementFeePct: 0.4, legalFeesPct: 1.5, valuationFeeUsd: 95, stampDutyPct: 0,
    // SARS transfer duty table (from 1 April 2025)
    stampDutyBrackets: [
      { from: 0, base: 0, rate: 0 },
      { from: 1210000, base: 0, rate: 3 },
      { from: 1663800, base: 13614, rate: 6 },
      { from: 2329300, base: 53544, rate: 8 },
      { from: 2994800, base: 106784, rate: 11 },
      { from: 13310000, base: 1241456, rate: 13 },
    ],
    maxLtv: { RESIDENT: 100, DIASPORA: 80, FOREIGN: 50 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.5, FOREIGN: 1.0 }, maxTenureYears: 30,
    notes: "Rates track prime (repo + 3.5pp). Non-residents can borrow up to 50% under exchange-control rules.",
  },
  {
    countrySlug: "kenya", currency: "KES", localRate: 13.5, usdRate: 9.0, usdOnly: false,
    arrangementFeePct: 1.0, legalFeesPct: 1.5, valuationFeeUsd: 230, stampDutyPct: 4, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 90, DIASPORA: 80, FOREIGN: 70 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.5, FOREIGN: 1.5 }, maxTenureYears: 25,
    notes: "Stamp duty 4% in municipalities (2% rural). KMRC-refinanced loans offer lower fixed rates for affordable homes.",
  },
  {
    countrySlug: "nigeria", currency: "NGN", localRate: 24.0, usdRate: 11.5, usdOnly: false,
    arrangementFeePct: 1.0, legalFeesPct: 5.0, valuationFeeUsd: 250, stampDutyPct: 3, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 80, DIASPORA: 70, FOREIGN: 60 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.0, FOREIGN: 2.0 }, maxTenureYears: 20,
    notes: "Governor's consent, registration and stamp duty typically ~3%; legal & agency fees often 5–10%. NHF loans at 6% are capped.",
  },
  {
    countrySlug: "ghana", currency: "GHS", localRate: 26.0, usdRate: 11.0, usdOnly: false,
    arrangementFeePct: 1.0, legalFeesPct: 2.0, valuationFeeUsd: 300, stampDutyPct: 1, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 80, DIASPORA: 80, FOREIGN: 60 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.0, FOREIGN: 1.5 }, maxTenureYears: 20,
    notes: "Most diaspora borrowers choose USD mortgages from GHL Bank or Republic Bank to avoid cedi rate volatility.",
  },
  {
    countrySlug: "morocco", currency: "MAD", localRate: 4.9, usdRate: null, usdOnly: false,
    arrangementFeePct: 0.5, legalFeesPct: 1.5, valuationFeeUsd: 150, stampDutyPct: 5.5, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 100, DIASPORA: 90, FOREIGN: 70 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.2, FOREIGN: 0.8 }, maxTenureYears: 25,
    notes: "Registration duty 4% + land registry 1.5%; notary ~1%. MRE (diaspora) packages available at major banks.",
  },
  {
    countrySlug: "egypt", currency: "EGP", localRate: 21.0, usdRate: null, usdOnly: false,
    arrangementFeePct: 1.0, legalFeesPct: 1.0, valuationFeeUsd: 120, stampDutyPct: 2.5, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 80, DIASPORA: 75, FOREIGN: 50 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.5, FOREIGN: 2.0 }, maxTenureYears: 20,
    notes: "CBE-subsidised schemes (3–8%) apply only to qualifying low/middle-income buyers. Real-estate disposition tax 2.5%.",
  },
  {
    countrySlug: "rwanda", currency: "RWF", localRate: 16.0, usdRate: 9.5, usdOnly: false,
    arrangementFeePct: 1.0, legalFeesPct: 1.0, valuationFeeUsd: 200, stampDutyPct: 0.5, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 80, DIASPORA: 80, FOREIGN: 70 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.0, FOREIGN: 1.0 }, maxTenureYears: 20,
    notes: "Low transfer fees; BRD affordable-housing fund lowers rates for qualifying buyers.",
  },
  {
    countrySlug: "botswana", currency: "BWP", localRate: 8.5, usdRate: null, usdOnly: false,
    arrangementFeePct: 1.0, legalFeesPct: 1.5, valuationFeeUsd: 110, stampDutyPct: 5, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 100, DIASPORA: 90, FOREIGN: 70 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.25, FOREIGN: 1.0 }, maxTenureYears: 25,
    notes: "Citizens are exempt on the first BWP 1m of transfer duty; non-citizens pay 5% on full value (30% on agricultural land).",
  },
  {
    countrySlug: "mauritius", currency: "MUR", localRate: 6.5, usdRate: 5.75, usdOnly: false,
    arrangementFeePct: 0.5, legalFeesPct: 1.0, valuationFeeUsd: 150, stampDutyPct: 5, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 90, DIASPORA: 80, FOREIGN: 60 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.25, FOREIGN: 0.5 }, maxTenureYears: 25,
    notes: "Foreigners buy via PDS/IRS/Smart City schemes (USD 375k+), often with USD/EUR mortgages.",
  },
  {
    countrySlug: "zimbabwe", currency: "ZWG", localRate: 13.0, usdRate: 13.0, usdOnly: true,
    arrangementFeePct: 2.0, legalFeesPct: 3.0, valuationFeeUsd: 250, stampDutyPct: 4, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 70, DIASPORA: 60, FOREIGN: 50 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.0, FOREIGN: 1.5 }, maxTenureYears: 15,
    notes: "Mortgages are written almost exclusively in USD (CABS, CBZ, FBC). Diaspora schemes often require 30–40% deposit.",
  },
  {
    countrySlug: "zambia", currency: "ZMW", localRate: 25.0, usdRate: 12.0, usdOnly: false,
    arrangementFeePct: 2.0, legalFeesPct: 2.0, valuationFeeUsd: 200, stampDutyPct: 5, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 80, DIASPORA: 70, FOREIGN: 60 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.5, FOREIGN: 1.5 }, maxTenureYears: 20,
    notes: "Property transfer tax 5%; Zambia National Building Society offers longer tenures.",
  },
  {
    countrySlug: "tanzania", currency: "TZS", localRate: 16.0, usdRate: 9.5, usdOnly: false,
    arrangementFeePct: 1.5, legalFeesPct: 1.5, valuationFeeUsd: 200, stampDutyPct: 1, stampDutyBrackets: null,
    maxLtv: { RESIDENT: 80, DIASPORA: 75, FOREIGN: 0 }, rateSpread: { RESIDENT: 0, DIASPORA: 0.5, FOREIGN: 0 }, maxTenureYears: 20,
    notes: "Foreign nationals cannot own land outright (TIC derivative rights only), so foreign LTV is set to 0%.",
  },
];
