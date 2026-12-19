import { convert, type FxTable } from "./fx";
import type { DutyBracket, MortgageProfile, Residency } from "./types";

export type LoanCurrency = "LOCAL" | "USD";

export interface MortgageInputs {
  price: number;
  priceCurrency: string;
  downPaymentPct: number;
  tenureYears: number;
  residency: Residency;
  dtiPct: number;
}

export interface ScheduleYear {
  year: number;
  openingBalance: number;
  principal: number;
  interest: number;
  closingBalance: number;
}

export interface MortgageResult {
  countrySlug: string;
  currency: string;
  loanCurrency: string;
  financeable: boolean;
  warnings: string[];
  priceLocal: number;
  effectiveDownPct: number;
  ltvPct: number;
  rate: number;
  tenureYears: number;
  loanAmount: number; // in loan currency
  monthlyPayment: number; // loan currency
  monthlyPaymentLocal: number;
  monthlyPaymentUsd: number;
  firstMonthPrincipal: number; // loan currency
  firstMonthInterest: number; // loan currency
  totalInterest: number; // loan currency
  totalInterestUsd: number;
  totalRepaidUsd: number;
  downPaymentLocal: number;
  stampDutyLocal: number;
  legalFeesLocal: number;
  arrangementFeeLocal: number;
  valuationFeeLocal: number;
  upfrontLocal: number;
  upfrontUsd: number;
  minMonthlyIncomeLocal: number;
  minMonthlyIncomeUsd: number;
  /** Interest + taxes + fees (excludes the down payment, which is equity). */
  costOfBorrowingUsd: number;
  schedule: ScheduleYear[];
  scheduleUsd: ScheduleYear[];
}

/** Standard annuity payment. */
export function monthlyPayment(principal: number, annualRatePct: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

/** Progressive duty calculator (e.g. SARS transfer duty table). */
export function dutyFromBrackets(value: number, brackets: DutyBracket[]) {
  const sorted = [...brackets].sort((a, b) => a.from - b.from);
  let active = sorted[0];
  for (const b of sorted) if (value > b.from) active = b;
  return active.base + Math.max(0, value - active.from) * (active.rate / 100);
}

export function stampDuty(valueLocal: number, profile: MortgageProfile) {
  return profile.stampDutyBrackets?.length ? dutyFromBrackets(valueLocal, profile.stampDutyBrackets) : valueLocal * (profile.stampDutyPct / 100);
}

export function amortize(principal: number, annualRatePct: number, years: number): { payment: number; schedule: ScheduleYear[]; totalInterest: number; firstPrincipal: number; firstInterest: number } {
  const months = Math.round(years * 12);
  const payment = monthlyPayment(principal, annualRatePct, months);
  const r = annualRatePct / 100 / 12;
  let balance = principal;
  let totalInterest = 0;
  const schedule: ScheduleYear[] = [];
  let firstPrincipal = 0;
  let firstInterest = 0;
  for (let y = 1; y <= Math.ceil(months / 12); y++) {
    const opening = balance;
    let pYear = 0;
    let iYear = 0;
    for (let m = 0; m < 12 && (y - 1) * 12 + m < months; m++) {
      const interest = balance * r;
      const princ = Math.min(balance, payment - interest);
      if (y === 1 && m === 0) {
        firstPrincipal = princ;
        firstInterest = interest;
      }
      balance -= princ;
      pYear += princ;
      iYear += interest;
    }
    totalInterest += iYear;
    schedule.push({ year: y, openingBalance: opening, principal: pYear, interest: iYear, closingBalance: Math.max(0, balance) });
  }
  return { payment, schedule, totalInterest, firstPrincipal, firstInterest };
}

export function computeMortgage(profile: MortgageProfile, loanCurrencyChoice: LoanCurrency, inputs: MortgageInputs, fx: FxTable): MortgageResult {
  const warnings: string[] = [];
  const local = profile.currency;
  const priceLocal = convert(inputs.price, inputs.priceCurrency, local, fx);

  const maxLtv = profile.maxLtv[inputs.residency];
  const minDown = 100 - maxLtv;
  const effectiveDownPct = Math.min(100, Math.max(inputs.downPaymentPct, minDown));
  if (effectiveDownPct > inputs.downPaymentPct) warnings.push(`Max LTV for this buyer is ${maxLtv}% — down payment raised to ${effectiveDownPct}%.`);
  const financeable = maxLtv > 0 && effectiveDownPct < 100;
  if (!financeable) warnings.push("Bank financing not available for this residency status — cash purchase only.");

  const useUsd = profile.usdOnly || (loanCurrencyChoice === "USD" && profile.usdRate !== null);
  if (loanCurrencyChoice === "USD" && profile.usdRate === null && !profile.usdOnly) warnings.push("No USD mortgage product in this market — priced in local currency.");
  if (profile.usdOnly) warnings.push("Mortgages here are written in USD.");
  const loanCurrency = useUsd ? "USD" : local;
  const baseRate = useUsd ? (profile.usdRate ?? profile.localRate) : profile.localRate;
  const rate = baseRate + profile.rateSpread[inputs.residency];

  const tenureYears = Math.min(inputs.tenureYears, profile.maxTenureYears);
  if (tenureYears < inputs.tenureYears) warnings.push(`Max tenure is ${profile.maxTenureYears} years — term shortened.`);

  const loanLocal = financeable ? priceLocal * (1 - effectiveDownPct / 100) : 0;
  const loanAmount = convert(loanLocal, local, loanCurrency, fx);
  const am = amortize(loanAmount, rate, tenureYears);

  const toLocal = (n: number) => convert(n, loanCurrency, local, fx);
  const toUSD = (n: number) => convert(n, loanCurrency, "USD", fx);
  const localToUsd = (n: number) => convert(n, local, "USD", fx);

  const downPaymentLocal = priceLocal - loanLocal;
  const stampDutyLocal = stampDuty(priceLocal, profile);
  const legalFeesLocal = priceLocal * (profile.legalFeesPct / 100);
  const arrangementFeeLocal = loanLocal * (profile.arrangementFeePct / 100);
  const valuationFeeLocal = financeable ? convert(profile.valuationFeeUsd, "USD", local, fx) : 0;
  const upfrontLocal = downPaymentLocal + stampDutyLocal + legalFeesLocal + arrangementFeeLocal + valuationFeeLocal;

  const monthlyPaymentLocal = toLocal(am.payment);
  const dti = Math.max(1, inputs.dtiPct) / 100;
  const feesUsd = localToUsd(stampDutyLocal + legalFeesLocal + arrangementFeeLocal + valuationFeeLocal);

  const mapSchedule = (f: (n: number) => number) =>
    am.schedule.map((s) => ({ year: s.year, openingBalance: f(s.openingBalance), principal: f(s.principal), interest: f(s.interest), closingBalance: f(s.closingBalance) }));

  return {
    countrySlug: profile.countrySlug,
    currency: local,
    loanCurrency,
    financeable,
    warnings,
    priceLocal,
    effectiveDownPct,
    ltvPct: 100 - effectiveDownPct,
    rate,
    tenureYears,
    loanAmount,
    monthlyPayment: am.payment,
    monthlyPaymentLocal,
    monthlyPaymentUsd: toUSD(am.payment),
    firstMonthPrincipal: am.firstPrincipal,
    firstMonthInterest: am.firstInterest,
    totalInterest: am.totalInterest,
    totalInterestUsd: toUSD(am.totalInterest),
    totalRepaidUsd: toUSD(am.payment * tenureYears * 12),
    downPaymentLocal,
    stampDutyLocal,
    legalFeesLocal,
    arrangementFeeLocal,
    valuationFeeLocal,
    upfrontLocal,
    upfrontUsd: localToUsd(upfrontLocal),
    minMonthlyIncomeLocal: monthlyPaymentLocal / dti,
    minMonthlyIncomeUsd: toUSD(am.payment) / dti,
    costOfBorrowingUsd: toUSD(am.totalInterest) + feesUsd,
    schedule: am.schedule,
    scheduleUsd: mapSchedule(toUSD),
  };
}
