/**
 * 15-Year Fixed Mortgage Engine (Pure TypeScript, Zero Runtime Dependencies)
 *
 * Modes:
 *  1. 15-Year Fixed PITI, PMI auto-drop (80% LTV), Extra Principal / Biweekly,
 *     DACH Volltilger Initial Tilgung % & Year-10 (§ 489 BGB) checkpoint
 *  2. 3-Way Head-to-Head Comparator: 15-Year Fixed vs. 30-Year Fixed vs.
 *     30-Year Paid in 15 Years ("DIY Hybrid" Flexibility Premium)
 *  3. Refinance-to-15 Breakeven & 28/36/43% DTI Borrowing-Power Stress Test
 */

export type MortgageCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type FifteenYearMode = 'payment' | 'compare' | 'refiDti';
export type DownPaymentMode = 'percent' | 'amount';
export type DtiStatusTier = 'comfortable' | 'qualified' | 'stretched' | 'overLimit';

export interface FifteenYearPaymentInputs {
  homePrice: number;
  downPaymentMode: DownPaymentMode;
  downPaymentPercent: number;
  downPaymentAmount: number;
  annualRate: number;
  annualPropertyTax: number;
  annualHomeInsurance: number;
  monthlyHoa: number;
  pmiAnnualRate: number;
  extraMonthlyPrincipal: number;
  biweeklyAccelerated: boolean;
}

export interface MonthlyAmortizationRow {
  month: number;
  year: number;
  basePI: number;
  extraPrincipal: number;
  principal: number;
  interest: number;
  pmi: number;
  escrowAndHoa: number;
  totalOutflow: number;
  endingBalance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
  equityPercent: number;
}

export interface YearlyAmortizationRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  extraPaid: number;
  pmiPaid: number;
  endingBalance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
  equityPercent: number;
}

export interface FifteenYearPaymentResult {
  homePrice: number;
  loanAmount: number;
  downPaymentDollars: number;
  downPaymentPercent: number;
  initialLtv: number;
  baseMonthlyPI: number;
  biweeklyExtraEquivalent: number;
  effectiveExtraMonthly: number;
  monthlyPropertyTax: number;
  monthlyHomeInsurance: number;
  monthlyHoa: number;
  initialMonthlyPmi: number;
  baseMonthlyPiti: number;
  totalMonthlyOutflow: number;
  month1Interest: number;
  month1BasePrincipal: number;
  month1TotalPrincipal: number;
  month1PrincipalSharePct: number;
  initialTilgungPct: number;
  payoffMonths: number;
  monthsSavedByExtra: number;
  interestSavedByExtra: number;
  pmiDropMonth: number | null;
  totalPmiPaid: number;
  totalInterest: number;
  totalPrincipalAndInterest: number;
  totalCostAllIn: number;
  year5PrincipalPaid: number;
  year5Balance: number;
  year10PrincipalPaid: number;
  year10Balance: number;
  halfPaidMonth: number;
  monthlySchedule: MonthlyAmortizationRow[];
  yearlySchedule: YearlyAmortizationRow[];
}

export interface CompareInputs {
  homePrice: number;
  downPaymentMode: DownPaymentMode;
  downPaymentPercent: number;
  downPaymentAmount: number;
  rate15Year: number;
  rate30Year: number;
  annualPropertyTax: number;
  annualHomeInsurance: number;
  monthlyHoa: number;
  pmiAnnualRate: number;
}

export interface CompareTrackSummary {
  termYears: number;
  annualRate: number;
  requiredMonthlyPI: number;
  voluntaryExtraMonthly: number;
  totalMonthlyPI: number;
  totalMonthlyPiti: number;
  month1Principal: number;
  month1PrincipalSharePct: number;
  initialTilgungPct: number;
  year5PrincipalPaid: number;
  year5Balance: number;
  year10PrincipalPaid: number;
  year10Balance: number;
  totalInterest: number;
  totalPmiPaid: number;
  totalPrincipalAndInterest: number;
  payoffMonths: number;
}

export interface BalanceRacePoint {
  year: number;
  balance15: number;
  balance30: number;
  balanceHybrid: number;
}

export interface CompareResult {
  homePrice: number;
  loanAmount: number;
  downPaymentDollars: number;
  downPaymentPercent: number;
  fixed15: CompareTrackSummary;
  fixed30: CompareTrackSummary;
  diyHybrid30: CompareTrackSummary;
  monthlyDelta15Vs30: number;
  monthlyDeltaPct15Vs30: number;
  lifetimeInterestSaved15Vs30: number;
  interestSavedPct15Vs30: number;
  diyInterestSavedVs30: number;
  diyInterestSavedPctVs30: number;
  flexibilityPremiumMonthly: number;
  flexibilityPremiumTotalInterest: number;
  year5EquityAdvantage15Vs30: number;
  year10EquityAdvantage15Vs30: number;
  balanceCurve: BalanceRacePoint[];
}

export interface RefiDtiInputs {
  // Refinance-to-15 inputs
  currentBalance: number;
  currentRate: number;
  currentRemainingYears: number;
  new15YearRate: number;
  closingCosts: number;
  // DTI Qualification inputs
  grossAnnualIncome: number;
  otherMonthlyDebts: number;
  // Linked home & escrow parameters from main calculator
  homePrice: number;
  downPaymentDollars: number;
  rate15Year: number;
  rate30Year: number;
  monthlyTaxInsuranceHoaPmi15: number;
  monthlyTaxInsuranceHoaPmi30: number;
}

export interface RefiDtiResult {
  // Refinance metrics
  currentMonthlyPI: number;
  new15MonthlyPI: number;
  monthlyPaymentDelta: number;
  currentRemainingInterest: number;
  new15TotalInterest: number;
  grossInterestSaved: number;
  netLifetimeSavings: number;
  yearsShaved: number;
  interestBreakEvenMonth: number | null;
  cashFlowBreakEvenMonth: number | null;
  refiWorthIt: boolean;
  // DTI metrics
  grossMonthlyIncome: number;
  monthlyPiti15: number;
  monthlyPiti30: number;
  frontEndDti15Pct: number;
  backEndDti15Pct: number;
  frontEndDti30Pct: number;
  backEndDti30Pct: number;
  dtiStatus15: DtiStatusTier;
  dtiStatus30: DtiStatusTier;
  requiredAnnualIncomeAt36Dti: number;
  maxLoan15At36Dti: number;
  maxLoan30At36Dti: number;
  borrowingPowerReductionPct: number;
}

export interface RegionalPreset {
  id: 'usStandard' | 'usLowDownPmi' | 'euFixed' | 'dachVolltilger';
  currency: MortgageCurrencyCode;
  homePrice: number;
  downPaymentPercent: number;
  rate15Year: number;
  rate30Year: number;
  annualPropertyTax: number;
  annualHomeInsurance: number;
  monthlyHoa: number;
  pmiAnnualRate: number;
}

export const REGIONAL_PRESETS: readonly RegionalPreset[] = [
  {
    id: 'usStandard',
    currency: 'USD',
    homePrice: 400000,
    downPaymentPercent: 20,
    rate15Year: 5.75,
    rate30Year: 6.5,
    annualPropertyTax: 4800,
    annualHomeInsurance: 1200,
    monthlyHoa: 0,
    pmiAnnualRate: 0.65,
  },
  {
    id: 'usLowDownPmi',
    currency: 'USD',
    homePrice: 400000,
    downPaymentPercent: 10,
    rate15Year: 5.85,
    rate30Year: 6.6,
    annualPropertyTax: 4800,
    annualHomeInsurance: 1200,
    monthlyHoa: 150,
    pmiAnnualRate: 0.65,
  },
  {
    id: 'euFixed',
    currency: 'EUR',
    homePrice: 400000,
    downPaymentPercent: 20,
    rate15Year: 3.45,
    rate30Year: 4.05,
    annualPropertyTax: 1800,
    annualHomeInsurance: 600,
    monthlyHoa: 120,
    pmiAnnualRate: 0,
  },
  {
    id: 'dachVolltilger',
    currency: 'EUR',
    homePrice: 400000,
    downPaymentPercent: 20,
    rate15Year: 3.65,
    rate30Year: 4.05,
    annualPropertyTax: 1200,
    annualHomeInsurance: 600,
    monthlyHoa: 0,
    pmiAnnualRate: 0,
  },
] as const;

export const CURRENCY_META: Record<MortgageCurrencyCode, { symbol: string; code: MortgageCurrencyCode }> = {
  USD: { symbol: '$', code: 'USD' },
  EUR: { symbol: '€', code: 'EUR' },
  GBP: { symbol: '£', code: 'GBP' },
  CAD: { symbol: 'CA$', code: 'CAD' },
  CHF: { symbol: 'CHF', code: 'CHF' },
};

function clampFinite(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function calcFixedMonthlyPI(principal: number, annualRatePct: number, months: number): number {
  const p = Math.max(0, Number.isFinite(principal) ? principal : 0);
  const n = Math.max(1, Math.round(Number.isFinite(months) ? months : 180));
  const rate = Math.max(0, Number.isFinite(annualRatePct) ? annualRatePct : 0);
  if (p <= 0) return 0;
  if (rate <= 0) return p / n;
  const r = rate / 100 / 12;
  const factor = Math.pow(1 + r, n);
  return (p * r * factor) / (factor - 1);
}

export function calcMaxLoanFromPI(monthlyPI: number, annualRatePct: number, months: number): number {
  const m = Math.max(0, Number.isFinite(monthlyPI) ? monthlyPI : 0);
  const n = Math.max(1, Math.round(Number.isFinite(months) ? months : 180));
  const rate = Math.max(0, Number.isFinite(annualRatePct) ? annualRatePct : 0);
  if (m <= 0) return 0;
  if (rate <= 0) return m * n;
  const r = rate / 100 / 12;
  const factor = Math.pow(1 + r, n);
  return (m * (factor - 1)) / (r * factor);
}

function resolveDownPayment(
  homePrice: number,
  mode: DownPaymentMode,
  downPaymentPercent: number,
  downPaymentAmount: number
): { downDollars: number; downPct: number; loanAmount: number } {
  const price = clampFinite(homePrice, 0, 100_000_000);
  if (price <= 0) {
    return { downDollars: 0, downPct: 0, loanAmount: 0 };
  }
  let downDollars: number;
  if (mode === 'percent') {
    const pct = clampFinite(downPaymentPercent, 0, 100);
    downDollars = (price * pct) / 100;
  } else {
    downDollars = clampFinite(downPaymentAmount, 0, price);
  }
  const downPct = (downDollars / price) * 100;
  const loanAmount = Math.max(0, price - downDollars);
  return { downDollars, downPct, loanAmount };
}

interface InternalSimResult {
  baseMonthlyPI: number;
  monthlySchedule: MonthlyAmortizationRow[];
  yearlySchedule: YearlyAmortizationRow[];
  totalInterest: number;
  totalPmiPaid: number;
  pmiDropMonth: number | null;
  payoffMonths: number;
  year5PrincipalPaid: number;
  year5Balance: number;
  year10PrincipalPaid: number;
  year10Balance: number;
  halfPaidMonth: number;
  month1Interest: number;
  month1BasePrincipal: number;
  month1TotalPrincipal: number;
  initialMonthlyPmi: number;
}

function simulateAmortization(params: {
  homePrice: number;
  loanAmount: number;
  annualRate: number;
  termMonths: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  pmiAnnualRate: number;
  extraMonthly: number;
}): InternalSimResult {
  const {
    homePrice,
    loanAmount,
    annualRate,
    termMonths,
    monthlyTax,
    monthlyInsurance,
    monthlyHoa,
    pmiAnnualRate,
    extraMonthly,
  } = params;

  const baseMonthlyPI = calcFixedMonthlyPI(loanAmount, annualRate, termMonths);
  const monthlyRate = Math.max(0, annualRate) / 100 / 12;
  const escrowAndHoa = monthlyTax + monthlyInsurance + monthlyHoa;
  const pmiThreshold = homePrice * 0.8;
  const hasInitialPmi = loanAmount > pmiThreshold + 0.01 && pmiAnnualRate > 0;
  const fixedMonthlyPmi = hasInitialPmi ? (loanAmount * (pmiAnnualRate / 100)) / 12 : 0;

  if (loanAmount <= 0) {
    return {
      baseMonthlyPI: 0,
      monthlySchedule: [],
      yearlySchedule: [],
      totalInterest: 0,
      totalPmiPaid: 0,
      pmiDropMonth: null,
      payoffMonths: 0,
      year5PrincipalPaid: 0,
      year5Balance: 0,
      year10PrincipalPaid: 0,
      year10Balance: 0,
      halfPaidMonth: 0,
      month1Interest: 0,
      month1BasePrincipal: 0,
      month1TotalPrincipal: 0,
      initialMonthlyPmi: 0,
    };
  }

  let balance = loanAmount;
  let cumulativePrincipal = 0;
  let cumulativeInterest = 0;
  let totalPmiPaid = 0;
  let pmiActive = hasInitialPmi;
  let pmiDropMonth: number | null = null;
  let halfPaidMonth = 0;
  let year5PrincipalPaid = loanAmount;
  let year5Balance = 0;
  let year10PrincipalPaid = loanAmount;
  let year10Balance = 0;
  let month1Interest = 0;
  let month1BasePrincipal = 0;
  let month1TotalPrincipal = 0;

  const monthlySchedule: MonthlyAmortizationRow[] = [];
  const yearlyMap = new Map<number, YearlyAmortizationRow>();
  const halfTarget = loanAmount / 2;

  for (let m = 1; m <= termMonths && balance > 0.005; m++) {
    const year = Math.ceil(m / 12);
    const interest = balance * monthlyRate;

    let basePrincipal = baseMonthlyPI - interest;
    if (basePrincipal < 0) basePrincipal = 0;
    let actualBasePI = baseMonthlyPI;

    if (basePrincipal >= balance) {
      basePrincipal = balance;
      actualBasePI = basePrincipal + interest;
    }

    const remainingAfterBase = Math.max(0, balance - basePrincipal);
    const appliedExtra = Math.min(remainingAfterBase, Math.max(0, extraMonthly));
    const totalPrincipal = basePrincipal + appliedExtra;

    const pmiThisMonth = pmiActive ? fixedMonthlyPmi : 0;
    totalPmiPaid += pmiThisMonth;

    balance = Math.max(0, balance - totalPrincipal);
    if (balance < 0.005) balance = 0;

    cumulativePrincipal = loanAmount - balance;
    cumulativeInterest += interest;

    if (m === 1) {
      month1Interest = interest;
      month1BasePrincipal = basePrincipal;
      month1TotalPrincipal = totalPrincipal;
    }

    if (pmiActive && balance <= pmiThreshold + 0.01) {
      pmiActive = false;
      pmiDropMonth = m;
    }

    if (halfPaidMonth === 0 && cumulativePrincipal >= halfTarget - 0.01) {
      halfPaidMonth = m;
    }

    if (m === 60) {
      year5PrincipalPaid = cumulativePrincipal;
      year5Balance = balance;
    }
    if (m === 120) {
      year10PrincipalPaid = cumulativePrincipal;
      year10Balance = balance;
    }

    const equityPercent = homePrice > 0 ? ((homePrice - balance) / homePrice) * 100 : 100;
    const totalOutflow = actualBasePI + appliedExtra + pmiThisMonth + escrowAndHoa;

    monthlySchedule.push({
      month: m,
      year,
      basePI: actualBasePI,
      extraPrincipal: appliedExtra,
      principal: totalPrincipal,
      interest,
      pmi: pmiThisMonth,
      escrowAndHoa,
      totalOutflow,
      endingBalance: balance,
      cumulativePrincipal,
      cumulativeInterest,
      equityPercent,
    });

    const existingYear = yearlyMap.get(year);
    if (existingYear) {
      existingYear.principalPaid += totalPrincipal;
      existingYear.interestPaid += interest;
      existingYear.extraPaid += appliedExtra;
      existingYear.pmiPaid += pmiThisMonth;
      existingYear.endingBalance = balance;
      existingYear.cumulativePrincipal = cumulativePrincipal;
      existingYear.cumulativeInterest = cumulativeInterest;
      existingYear.equityPercent = equityPercent;
    } else {
      yearlyMap.set(year, {
        year,
        principalPaid: totalPrincipal,
        interestPaid: interest,
        extraPaid: appliedExtra,
        pmiPaid: pmiThisMonth,
        endingBalance: balance,
        cumulativePrincipal,
        cumulativeInterest,
        equityPercent,
      });
    }
  }

  const payoffMonths = monthlySchedule.length;
  if (payoffMonths < 60) {
    year5PrincipalPaid = loanAmount;
    year5Balance = 0;
  }
  if (payoffMonths < 120) {
    year10PrincipalPaid = loanAmount;
    year10Balance = 0;
  }

  return {
    baseMonthlyPI,
    monthlySchedule,
    yearlySchedule: Array.from(yearlyMap.values()),
    totalInterest: cumulativeInterest,
    totalPmiPaid,
    pmiDropMonth,
    payoffMonths,
    year5PrincipalPaid,
    year5Balance,
    year10PrincipalPaid,
    year10Balance,
    halfPaidMonth,
    month1Interest,
    month1BasePrincipal,
    month1TotalPrincipal,
    initialMonthlyPmi: fixedMonthlyPmi,
  };
}

/**
 * Mode 1: 15-Year Fixed Mortgage Payment, PITI, PMI auto-drop & Acceleration
 */
export function calculateFifteenYearMortgage(inputs: FifteenYearPaymentInputs): FifteenYearPaymentResult {
  const homePrice = clampFinite(inputs.homePrice, 0, 100_000_000);
  const annualRate = clampFinite(inputs.annualRate, 0, 30);
  const annualPropertyTax = clampFinite(inputs.annualPropertyTax, 0, 1_000_000);
  const annualHomeInsurance = clampFinite(inputs.annualHomeInsurance, 0, 500_000);
  const monthlyHoa = clampFinite(inputs.monthlyHoa, 0, 100_000);
  const pmiAnnualRate = clampFinite(inputs.pmiAnnualRate, 0, 5);
  const userExtra = clampFinite(inputs.extraMonthlyPrincipal, 0, 1_000_000);

  const { downDollars, downPct, loanAmount } = resolveDownPayment(
    homePrice,
    inputs.downPaymentMode,
    inputs.downPaymentPercent,
    inputs.downPaymentAmount
  );

  const monthlyPropertyTax = annualPropertyTax / 12;
  const monthlyHomeInsurance = annualHomeInsurance / 12;

  const baseSim = simulateAmortization({
    homePrice,
    loanAmount,
    annualRate,
    termMonths: 180,
    monthlyTax: monthlyPropertyTax,
    monthlyInsurance: monthlyHomeInsurance,
    monthlyHoa,
    pmiAnnualRate,
    extraMonthly: 0,
  });

  const biweeklyExtraEquivalent = inputs.biweeklyAccelerated ? baseSim.baseMonthlyPI / 12 : 0;
  const effectiveExtraMonthly = userExtra + biweeklyExtraEquivalent;

  const activeSim =
    effectiveExtraMonthly > 0
      ? simulateAmortization({
          homePrice,
          loanAmount,
          annualRate,
          termMonths: 180,
          monthlyTax: monthlyPropertyTax,
          monthlyInsurance: monthlyHomeInsurance,
          monthlyHoa,
          pmiAnnualRate,
          extraMonthly: effectiveExtraMonthly,
        })
      : baseSim;

  const initialLtv = homePrice > 0 ? (loanAmount / homePrice) * 100 : 0;
  const baseMonthlyPiti =
    activeSim.baseMonthlyPI + monthlyPropertyTax + monthlyHomeInsurance + monthlyHoa + activeSim.initialMonthlyPmi;
  const totalMonthlyOutflow = baseMonthlyPiti + effectiveExtraMonthly;
  const month1PrincipalSharePct =
    activeSim.baseMonthlyPI > 0 ? (activeSim.month1BasePrincipal / activeSim.baseMonthlyPI) * 100 : 0;
  const initialTilgungPct = loanAmount > 0 ? ((activeSim.month1BasePrincipal * 12) / loanAmount) * 100 : 0;
  const monthsSavedByExtra = Math.max(0, baseSim.payoffMonths - activeSim.payoffMonths);
  const interestSavedByExtra = Math.max(0, baseSim.totalInterest - activeSim.totalInterest);
  const totalPrincipalAndInterest = loanAmount + activeSim.totalInterest;
  const totalEscrowOverPayoff = (monthlyPropertyTax + monthlyHomeInsurance + monthlyHoa) * activeSim.payoffMonths;
  const totalCostAllIn = totalPrincipalAndInterest + activeSim.totalPmiPaid + totalEscrowOverPayoff;

  return {
    homePrice,
    loanAmount,
    downPaymentDollars: downDollars,
    downPaymentPercent: downPct,
    initialLtv,
    baseMonthlyPI: activeSim.baseMonthlyPI,
    biweeklyExtraEquivalent,
    effectiveExtraMonthly,
    monthlyPropertyTax,
    monthlyHomeInsurance,
    monthlyHoa,
    initialMonthlyPmi: activeSim.initialMonthlyPmi,
    baseMonthlyPiti,
    totalMonthlyOutflow,
    month1Interest: activeSim.month1Interest,
    month1BasePrincipal: activeSim.month1BasePrincipal,
    month1TotalPrincipal: activeSim.month1TotalPrincipal,
    month1PrincipalSharePct,
    initialTilgungPct,
    payoffMonths: activeSim.payoffMonths,
    monthsSavedByExtra,
    interestSavedByExtra,
    pmiDropMonth: activeSim.pmiDropMonth,
    totalPmiPaid: activeSim.totalPmiPaid,
    totalInterest: activeSim.totalInterest,
    totalPrincipalAndInterest,
    totalCostAllIn,
    year5PrincipalPaid: activeSim.year5PrincipalPaid,
    year5Balance: activeSim.year5Balance,
    year10PrincipalPaid: activeSim.year10PrincipalPaid,
    year10Balance: activeSim.year10Balance,
    halfPaidMonth: activeSim.halfPaidMonth,
    monthlySchedule: activeSim.monthlySchedule,
    yearlySchedule: activeSim.yearlySchedule,
  };
}

/**
 * Mode 2: 3-Way Head-to-Head Comparator
 * 15-Year Fixed vs. 30-Year Fixed vs. 30-Year Paid in 15 Years ("DIY Hybrid")
 */
export function compareFifteenVsThirty(inputs: CompareInputs): CompareResult {
  const homePrice = clampFinite(inputs.homePrice, 0, 100_000_000);
  const rate15Year = clampFinite(inputs.rate15Year, 0, 30);
  const rate30Year = clampFinite(inputs.rate30Year, 0, 30);
  const monthlyTax = clampFinite(inputs.annualPropertyTax, 0, 1_000_000) / 12;
  const monthlyInsurance = clampFinite(inputs.annualHomeInsurance, 0, 500_000) / 12;
  const monthlyHoa = clampFinite(inputs.monthlyHoa, 0, 100_000);
  const pmiAnnualRate = clampFinite(inputs.pmiAnnualRate, 0, 5);

  const { downDollars, downPct, loanAmount } = resolveDownPayment(
    homePrice,
    inputs.downPaymentMode,
    inputs.downPaymentPercent,
    inputs.downPaymentAmount
  );

  const sim15 = simulateAmortization({
    homePrice,
    loanAmount,
    annualRate: rate15Year,
    termMonths: 180,
    monthlyTax,
    monthlyInsurance,
    monthlyHoa,
    pmiAnnualRate,
    extraMonthly: 0,
  });

  const sim30 = simulateAmortization({
    homePrice,
    loanAmount,
    annualRate: rate30Year,
    termMonths: 360,
    monthlyTax,
    monthlyInsurance,
    monthlyHoa,
    pmiAnnualRate,
    extraMonthly: 0,
  });

  // DIY Hybrid: 30-year note at rate30Year with exact extra monthly principal to pay off in 180 months
  const piFor15At30Rate = calcFixedMonthlyPI(loanAmount, rate30Year, 180);
  const voluntaryExtra = Math.max(0, piFor15At30Rate - sim30.baseMonthlyPI);

  const simHybrid = simulateAmortization({
    homePrice,
    loanAmount,
    annualRate: rate30Year,
    termMonths: 360,
    monthlyTax,
    monthlyInsurance,
    monthlyHoa,
    pmiAnnualRate,
    extraMonthly: voluntaryExtra,
  });

  const escrow = monthlyTax + monthlyInsurance + monthlyHoa;

  const buildTrack = (
    termYears: number,
    annualRate: number,
    sim: InternalSimResult,
    extraMonthly: number
  ): CompareTrackSummary => {
    const totalMonthlyPI = sim.baseMonthlyPI + extraMonthly;
    return {
      termYears,
      annualRate,
      requiredMonthlyPI: sim.baseMonthlyPI,
      voluntaryExtraMonthly: extraMonthly,
      totalMonthlyPI,
      totalMonthlyPiti: totalMonthlyPI + escrow + sim.initialMonthlyPmi,
      month1Principal: sim.month1TotalPrincipal,
      month1PrincipalSharePct: totalMonthlyPI > 0 ? (sim.month1TotalPrincipal / totalMonthlyPI) * 100 : 0,
      initialTilgungPct: loanAmount > 0 ? ((sim.month1TotalPrincipal * 12) / loanAmount) * 100 : 0,
      year5PrincipalPaid: sim.year5PrincipalPaid,
      year5Balance: sim.year5Balance,
      year10PrincipalPaid: sim.year10PrincipalPaid,
      year10Balance: sim.year10Balance,
      totalInterest: sim.totalInterest,
      totalPmiPaid: sim.totalPmiPaid,
      totalPrincipalAndInterest: loanAmount + sim.totalInterest,
      payoffMonths: sim.payoffMonths,
    };
  };

  const fixed15 = buildTrack(15, rate15Year, sim15, 0);
  const fixed30 = buildTrack(30, rate30Year, sim30, 0);
  const diyHybrid30 = buildTrack(30, rate30Year, simHybrid, voluntaryExtra);

  const monthlyDelta15Vs30 = fixed15.requiredMonthlyPI - fixed30.requiredMonthlyPI;
  const monthlyDeltaPct15Vs30 =
    fixed30.requiredMonthlyPI > 0 ? (monthlyDelta15Vs30 / fixed30.requiredMonthlyPI) * 100 : 0;

  const lifetimeInterestSaved15Vs30 = fixed30.totalInterest - fixed15.totalInterest;
  const interestSavedPct15Vs30 =
    fixed30.totalInterest > 0 ? (lifetimeInterestSaved15Vs30 / fixed30.totalInterest) * 100 : 0;

  const diyInterestSavedVs30 = fixed30.totalInterest - diyHybrid30.totalInterest;
  const diyInterestSavedPctVs30 =
    fixed30.totalInterest > 0 ? (diyInterestSavedVs30 / fixed30.totalInterest) * 100 : 0;

  const flexibilityPremiumMonthly = diyHybrid30.totalMonthlyPI - fixed15.requiredMonthlyPI;
  const flexibilityPremiumTotalInterest = diyHybrid30.totalInterest - fixed15.totalInterest;

  const year5EquityAdvantage15Vs30 = fixed15.year5PrincipalPaid - fixed30.year5PrincipalPaid;
  const year10EquityAdvantage15Vs30 = fixed15.year10PrincipalPaid - fixed30.year10PrincipalPaid;

  const balanceMap15 = new Map<number, number>(sim15.yearlySchedule.map((r) => [r.year, r.endingBalance]));
  const balanceMap30 = new Map<number, number>(sim30.yearlySchedule.map((r) => [r.year, r.endingBalance]));
  const balanceMapHybrid = new Map<number, number>(simHybrid.yearlySchedule.map((r) => [r.year, r.endingBalance]));

  const balanceCurve: BalanceRacePoint[] = [
    { year: 0, balance15: loanAmount, balance30: loanAmount, balanceHybrid: loanAmount },
  ];
  for (let y = 1; y <= 30; y++) {
    balanceCurve.push({
      year: y,
      balance15: y <= 15 ? (balanceMap15.get(y) ?? 0) : 0,
      balance30: balanceMap30.get(y) ?? 0,
      balanceHybrid: y <= 15 ? (balanceMapHybrid.get(y) ?? 0) : 0,
    });
  }

  return {
    homePrice,
    loanAmount,
    downPaymentDollars: downDollars,
    downPaymentPercent: downPct,
    fixed15,
    fixed30,
    diyHybrid30,
    monthlyDelta15Vs30,
    monthlyDeltaPct15Vs30,
    lifetimeInterestSaved15Vs30,
    interestSavedPct15Vs30,
    diyInterestSavedVs30,
    diyInterestSavedPctVs30,
    flexibilityPremiumMonthly,
    flexibilityPremiumTotalInterest,
    year5EquityAdvantage15Vs30,
    year10EquityAdvantage15Vs30,
    balanceCurve,
  };
}

function classifyDti(frontEndPct: number, backEndPct: number): DtiStatusTier {
  if (frontEndPct <= 28 && backEndPct <= 36) return 'comfortable';
  if (backEndPct <= 43) return 'qualified';
  if (backEndPct <= 50) return 'stretched';
  return 'overLimit';
}

/**
 * Mode 3: 15-Year Refinance Breakeven & 28/36/43% DTI Qualification Stress Test
 */
export function calculateRefiAndDti(inputs: RefiDtiInputs): RefiDtiResult {
  const currentBalance = clampFinite(inputs.currentBalance, 0, 100_000_000);
  const currentRate = clampFinite(inputs.currentRate, 0, 30);
  const currentRemainingYears = clampFinite(inputs.currentRemainingYears, 1, 40);
  const new15YearRate = clampFinite(inputs.new15YearRate, 0, 30);
  const closingCosts = clampFinite(inputs.closingCosts, 0, 500_000);

  const oldMonths = Math.round(currentRemainingYears * 12);
  const simOld = simulateAmortization({
    homePrice: Math.max(currentBalance, inputs.homePrice),
    loanAmount: currentBalance,
    annualRate: currentRate,
    termMonths: oldMonths,
    monthlyTax: 0,
    monthlyInsurance: 0,
    monthlyHoa: 0,
    pmiAnnualRate: 0,
    extraMonthly: 0,
  });

  const simNew15 = simulateAmortization({
    homePrice: Math.max(currentBalance, inputs.homePrice),
    loanAmount: currentBalance,
    annualRate: new15YearRate,
    termMonths: 180,
    monthlyTax: 0,
    monthlyInsurance: 0,
    monthlyHoa: 0,
    pmiAnnualRate: 0,
    extraMonthly: 0,
  });

  const monthlyPaymentDelta = simNew15.baseMonthlyPI - simOld.baseMonthlyPI;
  const grossInterestSaved = simOld.totalInterest - simNew15.totalInterest;
  const netLifetimeSavings = grossInterestSaved - closingCosts;
  const yearsShaved = currentRemainingYears - 15;

  // Interest-savings breakeven: first month where cumulative interest saved >= closingCosts
  let interestBreakEvenMonth: number | null = null;
  if (closingCosts <= 0 && grossInterestSaved > 0) {
    interestBreakEvenMonth = 1;
  } else if (netLifetimeSavings > 0) {
    const maxMonths = Math.max(oldMonths, 180);
    let cumOldInt = 0;
    let cumNewInt = 0;
    for (let m = 1; m <= maxMonths; m++) {
      cumOldInt += simOld.monthlySchedule[m - 1]?.interest ?? 0;
      cumNewInt += simNew15.monthlySchedule[m - 1]?.interest ?? 0;
      if (cumOldInt - cumNewInt >= closingCosts) {
        interestBreakEvenMonth = m;
        break;
      }
    }
  }

  // Cash-flow breakeven: only applies if monthly payment actually drops
  const cashFlowBreakEvenMonth =
    monthlyPaymentDelta < -0.01 && closingCosts > 0
      ? Math.ceil(closingCosts / Math.abs(monthlyPaymentDelta))
      : monthlyPaymentDelta < -0.01 && closingCosts <= 0
      ? 1
      : null;

  // Part B: 28/36/43% DTI Qualification
  const grossAnnualIncome = clampFinite(inputs.grossAnnualIncome, 0, 50_000_000);
  const otherMonthlyDebts = clampFinite(inputs.otherMonthlyDebts, 0, 500_000);
  const grossMonthlyIncome = grossAnnualIncome / 12;

  const loanAmount = Math.max(0, clampFinite(inputs.homePrice, 0, 100_000_000) - clampFinite(inputs.downPaymentDollars, 0, 100_000_000));
  const pi15 = calcFixedMonthlyPI(loanAmount, inputs.rate15Year, 180);
  const pi30 = calcFixedMonthlyPI(loanAmount, inputs.rate30Year, 360);
  const monthlyPiti15 = pi15 + Math.max(0, inputs.monthlyTaxInsuranceHoaPmi15);
  const monthlyPiti30 = pi30 + Math.max(0, inputs.monthlyTaxInsuranceHoaPmi30);

  const frontEndDti15Pct = grossMonthlyIncome > 0 ? (monthlyPiti15 / grossMonthlyIncome) * 100 : 100;
  const backEndDti15Pct =
    grossMonthlyIncome > 0 ? ((monthlyPiti15 + otherMonthlyDebts) / grossMonthlyIncome) * 100 : 100;
  const frontEndDti30Pct = grossMonthlyIncome > 0 ? (monthlyPiti30 / grossMonthlyIncome) * 100 : 100;
  const backEndDti30Pct =
    grossMonthlyIncome > 0 ? ((monthlyPiti30 + otherMonthlyDebts) / grossMonthlyIncome) * 100 : 100;

  const dtiStatus15 = classifyDti(frontEndDti15Pct, backEndDti15Pct);
  const dtiStatus30 = classifyDti(frontEndDti30Pct, backEndDti30Pct);

  const requiredAnnualIncomeAt36Dti = ((monthlyPiti15 + otherMonthlyDebts) / 0.36) * 12;

  // Max borrowing power at 36% back-end DTI (subtracting escrow/other debts)
  const maxHousingBudget36 = Math.max(0, grossMonthlyIncome * 0.36 - otherMonthlyDebts);
  const maxPi15Budget = Math.max(0, maxHousingBudget36 - Math.max(0, inputs.monthlyTaxInsuranceHoaPmi15));
  const maxPi30Budget = Math.max(0, maxHousingBudget36 - Math.max(0, inputs.monthlyTaxInsuranceHoaPmi30));

  const maxLoan15At36Dti = calcMaxLoanFromPI(maxPi15Budget, inputs.rate15Year, 180);
  const maxLoan30At36Dti = calcMaxLoanFromPI(maxPi30Budget, inputs.rate30Year, 360);
  const borrowingPowerReductionPct =
    maxLoan30At36Dti > 0 ? ((maxLoan30At36Dti - maxLoan15At36Dti) / maxLoan30At36Dti) * 100 : 0;

  return {
    currentMonthlyPI: simOld.baseMonthlyPI,
    new15MonthlyPI: simNew15.baseMonthlyPI,
    monthlyPaymentDelta,
    currentRemainingInterest: simOld.totalInterest,
    new15TotalInterest: simNew15.totalInterest,
    grossInterestSaved,
    netLifetimeSavings,
    yearsShaved,
    interestBreakEvenMonth,
    cashFlowBreakEvenMonth,
    refiWorthIt: netLifetimeSavings > 0,
    grossMonthlyIncome,
    monthlyPiti15,
    monthlyPiti30,
    frontEndDti15Pct,
    backEndDti15Pct,
    frontEndDti30Pct,
    backEndDti30Pct,
    dtiStatus15,
    dtiStatus30,
    requiredAnnualIncomeAt36Dti,
    maxLoan15At36Dti,
    maxLoan30At36Dti,
    borrowingPowerReductionPct,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export interface CsvHeaders {
  period: string;
  principal: string;
  interest: string;
  extra: string;
  pmi: string;
  balance: string;
  equityPct: string;
}

export function buildFifteenYearCsv(
  result: FifteenYearPaymentResult,
  granularity: 'yearly' | 'monthly',
  headers: CsvHeaders
): string {
  const headerLine = [
    headers.period,
    headers.principal,
    headers.interest,
    headers.extra,
    headers.pmi,
    headers.balance,
    headers.equityPct,
  ]
    .map(csvEscape)
    .join(',');

  if (granularity === 'yearly') {
    const rows = result.yearlySchedule.map((r) =>
      [
        r.year,
        r.principalPaid.toFixed(2),
        r.interestPaid.toFixed(2),
        r.extraPaid.toFixed(2),
        r.pmiPaid.toFixed(2),
        r.endingBalance.toFixed(2),
        `${r.equityPercent.toFixed(1)}%`,
      ]
        .map(csvEscape)
        .join(',')
    );
    return [headerLine, ...rows].join('\r\n');
  }

  const rows = result.monthlySchedule.map((r) =>
    [
      r.month,
      r.principal.toFixed(2),
      r.interest.toFixed(2),
      r.extraPrincipal.toFixed(2),
      r.pmi.toFixed(2),
      r.endingBalance.toFixed(2),
      `${r.equityPercent.toFixed(1)}%`,
    ]
      .map(csvEscape)
      .join(',')
  );
  return [headerLine, ...rows].join('\r\n');
}
