export type RegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type CurrencyCode = 'USD' | 'EUR';
export type PayoffMode = 'accelerate' | 'recast' | 'invest' | 'refinance';
export type ScheduleMode = 'monthly' | 'biweekly_true' | 'biweekly_equiv';
export type PrepaymentRule =
  | 'none'
  | 'de_sondertilgung'
  | 'fr_ira'
  | 'es_lcci_fixed'
  | 'es_lcci_variable'
  | 'custom_pct';

export interface MortgagePayoffInput {
  region: RegionCode;
  currency: CurrencyCode;
  originalLoanAmount: number;
  remainingBalance: number;
  interestRate: number; // annual nominal %
  remainingYears: number;
  remainingMonthsExtra: number; // 0..11
  customMonthlyPayment: number; // 0 = auto P&I
  scheduleMode: ScheduleMode;
  extraMonthly: number;
  extraAnnual: number;
  lumpSum: number;
  lumpSumMonth: number; // 1-indexed month
  monthlyInsuranceOrPmi: number;
  loanAgeYears: number;
  prepaymentRule: PrepaymentRule;
  customPenaltyPct: number;
  recastFee: number;
  expectedInvestReturn: number; // annual %
  investmentTaxRate: number; // capital gains / withholding %
  mortgageInterestDeductible: boolean;
  marginalTaxRate: number; // %
  refiRate: number; // annual %
  refiTermYears: number;
  refiClosingCosts: number;
  rollClosingCostsIntoLoan: boolean;
}

export interface MonthlyRow {
  month: number;
  year: number;
  scheduledPayment: number;
  principalPaid: number;
  interestPaid: number;
  extraPaid: number;
  insurancePaid: number;
  penaltyPaid: number;
  totalOutflow: number;
  endingBalance: number;
  cumulativeInterest: number;
}

export interface AnnualRow {
  year: number;
  payments: number;
  principalPaid: number;
  interestPaid: number;
  extraPaid: number;
  insurancePaid: number;
  penaltyPaid: number;
  endingBalance: number;
  cumulativeInterest: number;
}

export interface ScheduleSummary {
  totalMonths: number;
  totalInterest: number;
  totalInsurance: number;
  totalExtraPaid: number;
  totalPenalty: number;
  totalOutflow: number;
  biweeklyPeriods: number;
  rows: MonthlyRow[];
  annualRows: AnnualRow[];
}

export interface RecastComparison {
  lumpSumUsed: number;
  lumpSumMonth: number;
  balanceBeforeLump: number;
  balanceAfterLump: number;
  recastFee: number;
  prepaymentPenalty: number;
  originalMonthlyPI: number;
  recastMonthlyPI: number;
  monthlyCashFlowFreed: number;
  recastTotalInterest: number;
  termReductionTotalInterest: number;
  termReductionMonthsSaved: number;
  extraInterestSavedByTermReduction: number;
  recastNetInterestSavingsVsBaseline: number;
  termReductionNetSavingsVsBaseline: number;
}

export interface InvestVsPayoffPoint {
  year: number;
  payoffPathWealth: number;
  investPathWealth: number;
}

export interface InvestVsPayoffResult {
  horizonMonths: number;
  effectiveMortgageRateAfterTax: number;
  afterTaxInvestReturn: number;
  requiredPreTaxInvestReturn: number;
  totalExtraDeployed: number;
  payoffPathFinalWealth: number;
  investPathFinalWealth: number;
  wealthDifference: number; // positive = invest wins, negative = payoff wins
  winner: 'payoff' | 'invest' | 'tie';
  crossoverPoints: InvestVsPayoffPoint[];
}

export interface RefinanceComparison {
  financedPrincipal: number;
  newMonthlyPI: number;
  monthlyPaymentSavings: number; // positive = lower payment
  closingCosts: number;
  fullPayoffPenalty: number;
  totalUpfrontCost: number;
  breakEvenMonths: number | null;
  refiTotalInterest: number;
  refiTotalCost: number;
  netSavingsVsBaseline: number;
  netSavingsVsAccelerated: number;
  recommendedStrategy: 'refinance' | 'accelerate' | 'keep';
}

export interface BalanceChartPoint {
  year: number;
  baselineBalance: number;
  acceleratedBalance: number;
  baselineCumInterest: number;
  acceleratedCumInterest: number;
}

export interface RegionalRuleStatus {
  annualFreeAllowance: number;
  exceedsDeAnnualCap: boolean;
  monthsUntilBgb489Free: number;
  frMinPartialThreshold: number;
  belowFrMinThreshold: boolean;
  esLcciEffectiveCapPct: number;
}

export interface MortgagePayoffResult {
  baseMonthlyPI: number;
  effectiveMonthlyPI: number;
  biweeklyPayment: number;
  remainingTotalMonths: number;
  paidSoFarPercent: number;
  negativeAmortizationWarning: boolean;
  baseline: ScheduleSummary;
  accelerated: ScheduleSummary;
  monthsSaved: number;
  interestSaved: number;
  insuranceSaved: number;
  netTotalSavings: number; // interestSaved + insuranceSaved - totalPenalty
  regionalStatus: RegionalRuleStatus;
  recast: RecastComparison;
  investVsPayoff: InvestVsPayoffResult;
  refinance: RefinanceComparison;
  chartPoints: BalanceChartPoint[];
}

export interface RegionalPreset {
  region: RegionCode;
  currency: CurrencyCode;
  input: MortgagePayoffInput;
}

export const REGIONAL_PRESETS: Record<RegionCode, RegionalPreset> = {
  US: {
    region: 'US',
    currency: 'USD',
    input: {
      region: 'US',
      currency: 'USD',
      originalLoanAmount: 350000,
      remainingBalance: 280000,
      interestRate: 6.5,
      remainingYears: 25,
      remainingMonthsExtra: 0,
      customMonthlyPayment: 0,
      scheduleMode: 'monthly',
      extraMonthly: 250,
      extraAnnual: 2000,
      lumpSum: 15000,
      lumpSumMonth: 12,
      monthlyInsuranceOrPmi: 0,
      loanAgeYears: 5,
      prepaymentRule: 'none',
      customPenaltyPct: 0,
      recastFee: 250,
      expectedInvestReturn: 7.5,
      investmentTaxRate: 15,
      mortgageInterestDeductible: false,
      marginalTaxRate: 24,
      refiRate: 5.5,
      refiTermYears: 20,
      refiClosingCosts: 4500,
      rollClosingCostsIntoLoan: false,
    },
  },
  DE: {
    region: 'DE',
    currency: 'EUR',
    input: {
      region: 'DE',
      currency: 'EUR',
      originalLoanAmount: 320000,
      remainingBalance: 265000,
      interestRate: 3.85,
      remainingYears: 22,
      remainingMonthsExtra: 0,
      customMonthlyPayment: 0,
      scheduleMode: 'monthly',
      extraMonthly: 200,
      extraAnnual: 5000,
      lumpSum: 12000,
      lumpSumMonth: 12,
      monthlyInsuranceOrPmi: 0,
      loanAgeYears: 4,
      prepaymentRule: 'de_sondertilgung',
      customPenaltyPct: 0,
      recastFee: 0,
      expectedInvestReturn: 7.0,
      investmentTaxRate: 26.375,
      mortgageInterestDeductible: false,
      marginalTaxRate: 42,
      refiRate: 3.1,
      refiTermYears: 18,
      refiClosingCosts: 1800,
      rollClosingCostsIntoLoan: false,
    },
  },
  FR: {
    region: 'FR',
    currency: 'EUR',
    input: {
      region: 'FR',
      currency: 'EUR',
      originalLoanAmount: 250000,
      remainingBalance: 215000,
      interestRate: 3.55,
      remainingYears: 20,
      remainingMonthsExtra: 0,
      customMonthlyPayment: 0,
      scheduleMode: 'monthly',
      extraMonthly: 150,
      extraAnnual: 0,
      lumpSum: 25000,
      lumpSumMonth: 12,
      monthlyInsuranceOrPmi: 62.5,
      loanAgeYears: 5,
      prepaymentRule: 'fr_ira',
      customPenaltyPct: 0,
      recastFee: 0,
      expectedInvestReturn: 6.5,
      investmentTaxRate: 30,
      mortgageInterestDeductible: false,
      marginalTaxRate: 30,
      refiRate: 2.85,
      refiTermYears: 18,
      refiClosingCosts: 2500,
      rollClosingCostsIntoLoan: false,
    },
  },
  ES: {
    region: 'ES',
    currency: 'EUR',
    input: {
      region: 'ES',
      currency: 'EUR',
      originalLoanAmount: 220000,
      remainingBalance: 190000,
      interestRate: 3.4,
      remainingYears: 24,
      remainingMonthsExtra: 0,
      customMonthlyPayment: 0,
      scheduleMode: 'monthly',
      extraMonthly: 200,
      extraAnnual: 2500,
      lumpSum: 15000,
      lumpSumMonth: 12,
      monthlyInsuranceOrPmi: 0,
      loanAgeYears: 3,
      prepaymentRule: 'es_lcci_fixed',
      customPenaltyPct: 0,
      recastFee: 0,
      expectedInvestReturn: 6.8,
      investmentTaxRate: 21,
      mortgageInterestDeductible: false,
      marginalTaxRate: 30,
      refiRate: 2.65,
      refiTermYears: 20,
      refiClosingCosts: 1500,
      rollClosingCostsIntoLoan: false,
    },
  },
};

export function localeToRegion(locale: string): RegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

export function clampNum(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function calculateMonthlyPI(
  principal: number,
  annualRatePct: number,
  months: number
): number {
  const P = Math.max(0, principal);
  const n = Math.max(1, Math.round(months));
  if (P <= 0) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return P / n;
  const factor = Math.pow(1 + r, n);
  return (P * (r * factor)) / (factor - 1);
}

/**
 * Computes statutory regional prepayment penalty for a lump-sum or full early repayment.
 * - US ('none'): 0 (CFPB/QM ban on conforming, FHA, VA, USDA)
 * - DE ('de_sondertilgung'): 0 within 5% annual cap or after 10 yrs (§ 489 Abs. 1 Nr. 2 BGB);
 *   excess over 5% prior to year 10 estimated at conservative 1.0% Vorfälligkeitsentschädigung proxy
 *   unless customPenaltyPct > 0.
 * - FR ('fr_ira'): Art. R313-25 Code de la consommation = min(6 months interest on prepaid capital, 3% of remaining balance)
 * - ES ('es_lcci_fixed'): Ley 5/2019 LCCI fixed = 2.0% yrs 1-10, 1.5% yr 11+
 * - ES ('es_lcci_variable'): Ley 5/2019 LCCI variable (post-RD-ley 19/2022 expiry) = 0.25% yrs 1-3, 0.15% yrs 4-5, 0% yr 6+
 */
export function computePrepaymentPenalty(
  rule: PrepaymentRule,
  prepaidCapital: number,
  remainingBalanceBefore: number,
  annualRatePct: number,
  effectiveLoanYear: number,
  originalLoanAmount: number,
  customPenaltyPct: number,
  isFullPayoff: boolean
): number {
  const cap = Math.max(0, prepaidCapital);
  if (cap <= 0) return 0;

  switch (rule) {
    case 'none':
      return 0;
    case 'de_sondertilgung': {
      // § 489 Abs. 1 Nr. 2 BGB: penalty-free after 10 years
      if (effectiveLoanYear >= 10) return 0;
      const annualFreeCap = Math.max(0, originalLoanAmount) * 0.05;
      if (!isFullPayoff && cap <= annualFreeCap) return 0;
      const taxableExcess = isFullPayoff ? cap : Math.max(0, cap - annualFreeCap);
      const rate = customPenaltyPct > 0 ? customPenaltyPct / 100 : 0.01;
      return taxableExcess * rate;
    }
    case 'fr_ira': {
      // Art. R313-25 Code de la consommation: lower of 6 months interest on prepaid capital OR 3% CRD
      const sixMonthsInterest = cap * (Math.max(0, annualRatePct) / 100) * 0.5;
      const threePctCrd = Math.max(0, remainingBalanceBefore) * 0.03;
      return Math.min(sixMonthsInterest, threePctCrd);
    }
    case 'es_lcci_fixed': {
      // Ley 5/2019 LCCI fixed mortgage cap
      const pct = effectiveLoanYear <= 10 ? 0.02 : 0.015;
      return cap * pct;
    }
    case 'es_lcci_variable': {
      // Ley 5/2019 LCCI variable cap (RD-ley 19/2022 waiver expired Dec 31, 2024)
      if (effectiveLoanYear <= 3) return cap * 0.0025;
      if (effectiveLoanYear <= 5) return cap * 0.0015;
      return 0;
    }
    case 'custom_pct':
      return cap * (clampNum(customPenaltyPct, 0, 10) / 100);
    default:
      return 0;
  }
}

function buildAnnualRows(rows: MonthlyRow[]): AnnualRow[] {
  const byYear = new Map<number, AnnualRow>();
  for (const row of rows) {
    let agg = byYear.get(row.year);
    if (!agg) {
      agg = {
        year: row.year,
        payments: 0,
        principalPaid: 0,
        interestPaid: 0,
        extraPaid: 0,
        insurancePaid: 0,
        penaltyPaid: 0,
        endingBalance: row.endingBalance,
        cumulativeInterest: row.cumulativeInterest,
      };
      byYear.set(row.year, agg);
    }
    agg.payments += 1;
    agg.principalPaid += row.principalPaid;
    agg.interestPaid += row.interestPaid;
    agg.extraPaid += row.extraPaid;
    agg.insurancePaid += row.insurancePaid;
    agg.penaltyPaid += row.penaltyPaid;
    agg.endingBalance = row.endingBalance;
    agg.cumulativeInterest = row.cumulativeInterest;
  }
  return Array.from(byYear.values());
}

function simulateMonthlySchedule(params: {
  startingBalance: number;
  annualRatePct: number;
  scheduledMonthlyPI: number;
  extraMonthly: number;
  extraAnnual: number;
  lumpSum: number;
  lumpSumMonth: number;
  monthlyInsurance: number;
  prepaymentRule: PrepaymentRule;
  loanAgeYears: number;
  originalLoanAmount: number;
  customPenaltyPct: number;
  maxMonths: number;
}): ScheduleSummary {
  const r = Math.max(0, params.annualRatePct) / 100 / 12;
  let balance = Math.max(0, params.startingBalance);
  let totalInterest = 0;
  let totalInsurance = 0;
  let totalExtraPaid = 0;
  let totalPenalty = 0;
  let totalOutflow = 0;
  const rows: MonthlyRow[] = [];

  if (balance <= 0.01) {
    return {
      totalMonths: 0,
      totalInterest: 0,
      totalInsurance: 0,
      totalExtraPaid: 0,
      totalPenalty: 0,
      totalOutflow: 0,
      biweeklyPeriods: 0,
      rows: [],
      annualRows: [],
    };
  }

  let month = 0;
  let annualPrepaidTracker = 0;

  while (balance > 0.01 && month < params.maxMonths) {
    month += 1;
    if ((month - 1) % 12 === 0) annualPrepaidTracker = 0;

    const balanceBefore = balance;
    const interestPaid = balance * r;
    let regularPrincipal = params.scheduledMonthlyPI - interestPaid;
    if (regularPrincipal < 0) regularPrincipal = 0;

    let plannedExtra = Math.max(0, params.extraMonthly);
    if (month % 12 === 0) plannedExtra += Math.max(0, params.extraAnnual);
    const isLumpMonth = month === params.lumpSumMonth && params.lumpSum > 0;
    if (isLumpMonth) plannedExtra += Math.max(0, params.lumpSum);

    if (regularPrincipal > balance) {
      regularPrincipal = balance;
      plannedExtra = 0;
    } else if (regularPrincipal + plannedExtra > balance) {
      plannedExtra = Math.max(0, balance - regularPrincipal);
    }

    // Compute penalty on discretionary lump sum / annual prepayments (monthly modulation in FR is typically 0% IRA; DE tracks annual allowance)
    let penaltyPaid = 0;
    if (plannedExtra > 0) {
      const effectiveLoanYear = params.loanAgeYears + month / 12;
      if (params.prepaymentRule === 'fr_ira') {
        // Under French contracts, modulation of monthly payment usually triggers 0 IRA; lump-sum / annual partial prepayments trigger IRA
        const lumpPart = isLumpMonth ? Math.min(plannedExtra, params.lumpSum) : 0;
        const annualPart = month % 12 === 0 ? Math.min(Math.max(0, plannedExtra - lumpPart), params.extraAnnual) : 0;
        const iraBase = lumpPart + annualPart;
        if (iraBase > 0) {
          penaltyPaid = computePrepaymentPenalty(
            'fr_ira',
            iraBase,
            balanceBefore,
            params.annualRatePct,
            effectiveLoanYear,
            params.originalLoanAmount,
            params.customPenaltyPct,
            false
          );
        }
      } else if (params.prepaymentRule === 'de_sondertilgung') {
        const prevTracker = annualPrepaidTracker;
        annualPrepaidTracker += plannedExtra;
        const cap = Math.max(0, params.originalLoanAmount) * 0.05;
        if (effectiveLoanYear < 10 && annualPrepaidTracker > cap) {
          const newlyExcess = Math.max(0, annualPrepaidTracker - Math.max(cap, prevTracker));
          const rate = params.customPenaltyPct > 0 ? params.customPenaltyPct / 100 : 0.01;
          penaltyPaid = newlyExcess * rate;
        }
      } else if (params.prepaymentRule !== 'none') {
        penaltyPaid = computePrepaymentPenalty(
          params.prepaymentRule,
          plannedExtra,
          balanceBefore,
          params.annualRatePct,
          effectiveLoanYear,
          params.originalLoanAmount,
          params.customPenaltyPct,
          false
        );
      }
    }

    balance = Math.max(0, balance - regularPrincipal - plannedExtra);
    const insurancePaid = Math.max(0, params.monthlyInsurance);
    totalInterest += interestPaid;
    totalInsurance += insurancePaid;
    totalExtraPaid += plannedExtra;
    totalPenalty += penaltyPaid;
    const totalPayment = interestPaid + regularPrincipal + plannedExtra + insurancePaid + penaltyPaid;
    totalOutflow += totalPayment;

    rows.push({
      month,
      year: Math.ceil(month / 12),
      scheduledPayment: interestPaid + regularPrincipal,
      principalPaid: regularPrincipal,
      interestPaid,
      extraPaid: plannedExtra,
      insurancePaid,
      penaltyPaid,
      totalOutflow: totalPayment,
      endingBalance: balance,
      cumulativeInterest: totalInterest,
    });
  }

  return {
    totalMonths: month,
    totalInterest,
    totalInsurance,
    totalExtraPaid,
    totalPenalty,
    totalOutflow,
    biweeklyPeriods: 0,
    rows,
    annualRows: buildAnnualRows(rows),
  };
}

/**
 * True 26-period biweekly amortization (1/2 monthly P&I every 14 days at r = APR/26),
 * aggregated cleanly into calendar months (26 periods / 12 months) for reporting & charting.
 */
function simulateTrueBiweeklySchedule(params: {
  startingBalance: number;
  annualRatePct: number;
  scheduledMonthlyPI: number;
  extraMonthly: number;
  extraAnnual: number;
  lumpSum: number;
  lumpSumMonth: number;
  monthlyInsurance: number;
  prepaymentRule: PrepaymentRule;
  loanAgeYears: number;
  originalLoanAmount: number;
  customPenaltyPct: number;
  maxMonths: number;
}): ScheduleSummary {
  const rBi = Math.max(0, params.annualRatePct) / 100 / 26;
  const biweeklyBase = params.scheduledMonthlyPI / 2;
  const biweeklyExtraFromMonthly = (Math.max(0, params.extraMonthly) * 12) / 26;
  const lumpPeriod = Math.max(1, Math.round((params.lumpSumMonth * 26) / 12));
  const maxPeriods = Math.round((params.maxMonths * 26) / 12);

  let balance = Math.max(0, params.startingBalance);
  let period = 0;
  let cumInterest = 0;

  // Bucket into month indices (1-based) so table & charts align with monthly baseline
  const monthBuckets = new Map<number, MonthlyRow>();

  while (balance > 0.01 && period < maxPeriods) {
    period += 1;
    const balanceBefore = balance;
    const interestPaid = balance * rBi;
    let regularPrincipal = biweeklyBase - interestPaid;
    if (regularPrincipal < 0) regularPrincipal = 0;

    let extra = biweeklyExtraFromMonthly;
    if (period % 26 === 0) extra += Math.max(0, params.extraAnnual);
    const isLump = period === lumpPeriod && params.lumpSum > 0;
    if (isLump) extra += Math.max(0, params.lumpSum);

    if (regularPrincipal > balance) {
      regularPrincipal = balance;
      extra = 0;
    } else if (regularPrincipal + extra > balance) {
      extra = Math.max(0, balance - regularPrincipal);
    }

    let penaltyPaid = 0;
    if (extra > 0 && params.prepaymentRule !== 'none') {
      const effectiveLoanYear = params.loanAgeYears + period / 26;
      const penaltyBase =
        params.prepaymentRule === 'fr_ira'
          ? (isLump ? Math.min(extra, params.lumpSum) : 0) +
            (period % 26 === 0 ? Math.min(extra, params.extraAnnual) : 0)
          : extra;
      if (penaltyBase > 0) {
        penaltyPaid = computePrepaymentPenalty(
          params.prepaymentRule,
          penaltyBase,
          balanceBefore,
          params.annualRatePct,
          effectiveLoanYear,
          params.originalLoanAmount,
          params.customPenaltyPct,
          false
        );
      }
    }

    balance = Math.max(0, balance - regularPrincipal - extra);
    cumInterest += interestPaid;

    const monthIdx = Math.max(1, Math.ceil((period * 12) / 26));
    const yearIdx = Math.ceil(monthIdx / 12);
    const insurancePerPeriod = (Math.max(0, params.monthlyInsurance) * 12) / 26;
    const outflow = interestPaid + regularPrincipal + extra + insurancePerPeriod + penaltyPaid;

    let bucket = monthBuckets.get(monthIdx);
    if (!bucket) {
      bucket = {
        month: monthIdx,
        year: yearIdx,
        scheduledPayment: 0,
        principalPaid: 0,
        interestPaid: 0,
        extraPaid: 0,
        insurancePaid: 0,
        penaltyPaid: 0,
        totalOutflow: 0,
        endingBalance: balance,
        cumulativeInterest: cumInterest,
      };
      monthBuckets.set(monthIdx, bucket);
    }
    bucket.scheduledPayment += interestPaid + regularPrincipal;
    bucket.principalPaid += regularPrincipal;
    bucket.interestPaid += interestPaid;
    bucket.extraPaid += extra;
    bucket.insurancePaid += insurancePerPeriod;
    bucket.penaltyPaid += penaltyPaid;
    bucket.totalOutflow += outflow;
    bucket.endingBalance = balance;
    bucket.cumulativeInterest = cumInterest;
  }

  const rows = Array.from(monthBuckets.values()).sort((a, b) => a.month - b.month);
  const totalInterest = rows.reduce((s, x) => s + x.interestPaid, 0);
  const totalInsurance = rows.reduce((s, x) => s + x.insurancePaid, 0);
  const totalExtraPaid = rows.reduce((s, x) => s + x.extraPaid, 0);
  const totalPenalty = rows.reduce((s, x) => s + x.penaltyPaid, 0);
  const totalOutflow = rows.reduce((s, x) => s + x.totalOutflow, 0);

  return {
    totalMonths: rows.length,
    totalInterest,
    totalInsurance,
    totalExtraPaid,
    totalPenalty,
    totalOutflow,
    biweeklyPeriods: period,
    rows,
    annualRows: buildAnnualRows(rows),
  };
}

export function calculateMortgagePayoff(raw: MortgagePayoffInput): MortgagePayoffResult {
  const remainingBalance = clampNum(raw.remainingBalance, 1000, 50_000_000);
  const originalLoanAmount = Math.max(remainingBalance, clampNum(raw.originalLoanAmount, remainingBalance, 60_000_000));
  const interestRate = clampNum(raw.interestRate, 0, 25);
  const remainingYears = clampNum(raw.remainingYears, 0, 45);
  const remainingMonthsExtra = clampNum(raw.remainingMonthsExtra, 0, 11);
  const remainingTotalMonths = Math.max(1, Math.round(remainingYears * 12 + remainingMonthsExtra));
  const monthlyInsuranceOrPmi = clampNum(raw.monthlyInsuranceOrPmi, 0, 10_000);
  const extraMonthly = clampNum(raw.extraMonthly, 0, 500_000);
  const extraAnnual = clampNum(raw.extraAnnual, 0, 2_000_000);
  const lumpSum = clampNum(raw.lumpSum, 0, remainingBalance);
  const lumpSumMonth = clampNum(Math.round(raw.lumpSumMonth), 1, remainingTotalMonths);
  const loanAgeYears = clampNum(raw.loanAgeYears, 0, 40);

  const baseMonthlyPI = calculateMonthlyPI(remainingBalance, interestRate, remainingTotalMonths);
  const monthlyFirstInterest = remainingBalance * (interestRate / 100 / 12);

  let effectiveMonthlyPI = baseMonthlyPI;
  let negativeAmortizationWarning = false;
  if (raw.customMonthlyPayment > 0) {
    if (raw.customMonthlyPayment <= monthlyFirstInterest + 0.01 && interestRate > 0) {
      negativeAmortizationWarning = true;
      // Keep calculation stable at baseMonthlyPI while surfacing explicit warning
      effectiveMonthlyPI = baseMonthlyPI;
    } else {
      effectiveMonthlyPI = raw.customMonthlyPayment;
    }
  }

  const maxMonths = Math.max(remainingTotalMonths + 12, 600);

  // 1. Baseline schedule (no extra payments, monthly)
  const baseline = simulateMonthlySchedule({
    startingBalance: remainingBalance,
    annualRatePct: interestRate,
    scheduledMonthlyPI: effectiveMonthlyPI,
    extraMonthly: 0,
    extraAnnual: 0,
    lumpSum: 0,
    lumpSumMonth: 1,
    monthlyInsurance: monthlyInsuranceOrPmi,
    prepaymentRule: 'none',
    loanAgeYears,
    originalLoanAmount,
    customPenaltyPct: 0,
    maxMonths,
  });

  // 2. Accelerated schedule
  const accelerated =
    raw.scheduleMode === 'biweekly_true'
      ? simulateTrueBiweeklySchedule({
          startingBalance: remainingBalance,
          annualRatePct: interestRate,
          scheduledMonthlyPI: effectiveMonthlyPI,
          extraMonthly,
          extraAnnual,
          lumpSum,
          lumpSumMonth,
          monthlyInsurance: monthlyInsuranceOrPmi,
          prepaymentRule: raw.prepaymentRule,
          loanAgeYears,
          originalLoanAmount,
          customPenaltyPct: raw.customPenaltyPct,
          maxMonths,
        })
      : simulateMonthlySchedule({
          startingBalance: remainingBalance,
          annualRatePct: interestRate,
          scheduledMonthlyPI: effectiveMonthlyPI,
          extraMonthly:
            extraMonthly + (raw.scheduleMode === 'biweekly_equiv' ? effectiveMonthlyPI / 12 : 0),
          extraAnnual,
          lumpSum,
          lumpSumMonth,
          monthlyInsurance: monthlyInsuranceOrPmi,
          prepaymentRule: raw.prepaymentRule,
          loanAgeYears,
          originalLoanAmount,
          customPenaltyPct: raw.customPenaltyPct,
          maxMonths,
        });

  const monthsSaved = Math.max(0, baseline.totalMonths - accelerated.totalMonths);
  const interestSaved = Math.max(0, baseline.totalInterest - accelerated.totalInterest);
  const insuranceSaved = Math.max(0, baseline.totalInsurance - accelerated.totalInsurance);
  const netTotalSavings = interestSaved + insuranceSaved - accelerated.totalPenalty;

  // Real equity/paydown progress from original loan amount
  const paidSoFarPercent =
    originalLoanAmount > 0
      ? clampNum(((originalLoanAmount - remainingBalance) / originalLoanAmount) * 100, 0, 100)
      : 0;

  // Regional law compliance telemetry
  const annualFreeAllowance = originalLoanAmount * 0.05;
  const totalAnnualExtras = extraMonthly * 12 + extraAnnual;
  const monthsUntilBgb489Free = Math.max(0, Math.round((10 - loanAgeYears) * 12));
  const frMinPartialThreshold = originalLoanAmount * 0.1;
  const esLcciEffectiveCapPct =
    raw.prepaymentRule === 'es_lcci_fixed'
      ? loanAgeYears + lumpSumMonth / 12 <= 10
        ? 2.0
        : 1.5
      : raw.prepaymentRule === 'es_lcci_variable'
      ? loanAgeYears + lumpSumMonth / 12 <= 3
        ? 0.25
        : loanAgeYears + lumpSumMonth / 12 <= 5
        ? 0.15
        : 0
      : 0;

  const regionalStatus: RegionalRuleStatus = {
    annualFreeAllowance,
    exceedsDeAnnualCap:
      raw.prepaymentRule === 'de_sondertilgung' &&
      loanAgeYears < 10 &&
      (totalAnnualExtras > annualFreeAllowance ||
        lumpSum > annualFreeAllowance ||
        totalAnnualExtras + (lumpSumMonth <= 12 ? lumpSum : 0) > annualFreeAllowance),
    monthsUntilBgb489Free,
    frMinPartialThreshold,
    belowFrMinThreshold:
      raw.prepaymentRule === 'fr_ira' && lumpSum > 0 && lumpSum < frMinPartialThreshold && lumpSum < remainingBalance,
    esLcciEffectiveCapPct,
  };

  // 3. Term Reduction vs. Mortgage Recast (Reducir Plazo vs Reducir Cuota)
  const effectiveLumpForRecast = lumpSum > 0 ? lumpSum : Math.min(remainingBalance * 0.1, 20000);
  const recastMonth = clampNum(lumpSumMonth, 1, Math.max(1, baseline.totalMonths - 1));
  const preLumpRow = baseline.rows[recastMonth - 1];
  const balanceBeforeLump = preLumpRow ? preLumpRow.endingBalance : remainingBalance;
  const appliedLump = Math.min(effectiveLumpForRecast, balanceBeforeLump);
  const balanceAfterLump = Math.max(0, balanceBeforeLump - appliedLump);
  const interestBeforeLump = preLumpRow ? preLumpRow.cumulativeInterest : 0;
  const remainingMonthsAfterLump = Math.max(1, baseline.totalMonths - recastMonth);

  const recastPenalty = computePrepaymentPenalty(
    raw.prepaymentRule,
    appliedLump,
    balanceBeforeLump,
    interestRate,
    loanAgeYears + recastMonth / 12,
    originalLoanAmount,
    raw.customPenaltyPct,
    balanceAfterLump <= 0.01
  );
  const recastFee = clampNum(raw.recastFee, 0, 5000);

  const recastMonthlyPI =
    balanceAfterLump > 0.01
      ? calculateMonthlyPI(balanceAfterLump, interestRate, remainingMonthsAfterLump)
      : 0;
  const recastTail = simulateMonthlySchedule({
    startingBalance: balanceAfterLump,
    annualRatePct: interestRate,
    scheduledMonthlyPI: recastMonthlyPI,
    extraMonthly: 0,
    extraAnnual: 0,
    lumpSum: 0,
    lumpSumMonth: 1,
    monthlyInsurance: monthlyInsuranceOrPmi,
    prepaymentRule: 'none',
    loanAgeYears: loanAgeYears + recastMonth / 12,
    originalLoanAmount,
    customPenaltyPct: 0,
    maxMonths: remainingMonthsAfterLump + 2,
  });
  const termRedTail = simulateMonthlySchedule({
    startingBalance: balanceAfterLump,
    annualRatePct: interestRate,
    scheduledMonthlyPI: effectiveMonthlyPI,
    extraMonthly: 0,
    extraAnnual: 0,
    lumpSum: 0,
    lumpSumMonth: 1,
    monthlyInsurance: monthlyInsuranceOrPmi,
    prepaymentRule: 'none',
    loanAgeYears: loanAgeYears + recastMonth / 12,
    originalLoanAmount,
    customPenaltyPct: 0,
    maxMonths: remainingMonthsAfterLump + 2,
  });

  const recastTotalInterest = interestBeforeLump + recastTail.totalInterest;
  const termReductionTotalInterest = interestBeforeLump + termRedTail.totalInterest;
  const termReductionMonthsSaved = Math.max(0, remainingMonthsAfterLump - termRedTail.totalMonths);
  const termReductionInsuranceSaved = termReductionMonthsSaved * monthlyInsuranceOrPmi;

  const recast: RecastComparison = {
    lumpSumUsed: appliedLump,
    lumpSumMonth: recastMonth,
    balanceBeforeLump,
    balanceAfterLump,
    recastFee,
    prepaymentPenalty: recastPenalty,
    originalMonthlyPI: effectiveMonthlyPI,
    recastMonthlyPI,
    monthlyCashFlowFreed: Math.max(0, effectiveMonthlyPI - recastMonthlyPI),
    recastTotalInterest,
    termReductionTotalInterest,
    termReductionMonthsSaved,
    extraInterestSavedByTermReduction: Math.max(0, recastTotalInterest - termReductionTotalInterest),
    recastNetInterestSavingsVsBaseline:
      baseline.totalInterest - recastTotalInterest - recastFee - recastPenalty,
    termReductionNetSavingsVsBaseline:
      baseline.totalInterest - termReductionTotalInterest + termReductionInsuranceSaved - recastPenalty,
  };

  // 4. Payoff vs. Invest (Equal-Cashflow After-Tax Horizon Model)
  const horizonMonths = Math.max(1, baseline.totalMonths);
  const invTax = clampNum(raw.investmentTaxRate, 0, 55) / 100;
  const margTax = clampNum(raw.marginalTaxRate, 0, 55) / 100;
  const effectiveMortgageRateAfterTax = raw.mortgageInterestDeductible
    ? interestRate * (1 - margTax)
    : interestRate;
  const expectedInvPct = clampNum(raw.expectedInvestReturn, 0, 20);
  const afterTaxInvestReturn = expectedInvPct * (1 - invTax);
  const requiredPreTaxInvestReturn =
    invTax < 0.99 ? effectiveMortgageRateAfterTax / (1 - invTax) : effectiveMortgageRateAfterTax;

  // Monthly compounding at gross return, taxing gains on exit (realistic buy-and-hold ETF model)
  const rInvMonthly = expectedInvPct / 100 / 12;
  let investGross = 0;
  let investCostBasis = 0;
  let payoffGross = 0;
  let payoffCostBasis = 0;
  let totalExtraDeployed = 0;
  const crossoverPoints: InvestVsPayoffPoint[] = [];

  for (let m = 1; m <= horizonMonths; m += 1) {
    // Growth on existing portfolios
    investGross *= 1 + rInvMonthly;
    payoffGross *= 1 + rInvMonthly;

    // Exact extra cashflow occurring in month m under the user's chosen accelerated strategy
    const baseRow = baseline.rows[m - 1];
    const accRow = accelerated.rows[m - 1];
    const baseOut = baseRow ? baseRow.totalOutflow : 0;
    const accOut = accRow ? accRow.totalOutflow : 0;

    // Difference in cashflow:
    // If accOut > baseOut -> Path B (Invest) puts (accOut - baseOut) into the market while paying baseline mortgage.
    // If accOut < baseOut (e.g., mortgage is already paid off in Path A!) -> Path A (Payoff) invests the freed (baseOut - accOut)!
    const delta = accOut - baseOut;
    if (delta > 0) {
      investGross += delta;
      investCostBasis += delta;
      totalExtraDeployed += delta;
    } else if (delta < 0) {
      const freed = -delta;
      payoffGross += freed;
      payoffCostBasis += freed;
    }

    // If mortgage interest is tax deductible, baseline path gets slightly higher tax shield on higher interest paid
    if (raw.mortgageInterestDeductible && baseRow) {
      const accInt = accRow ? accRow.interestPaid : 0;
      const taxShieldDelta = Math.max(0, baseRow.interestPaid - accInt) * margTax;
      if (taxShieldDelta > 0) {
        investGross += taxShieldDelta;
        investCostBasis += taxShieldDelta;
      }
    }

    if (m % 12 === 0 || m === horizonMonths) {
      const invNet = investCostBasis + Math.max(0, investGross - investCostBasis) * (1 - invTax);
      const payNet = payoffCostBasis + Math.max(0, payoffGross - payoffCostBasis) * (1 - invTax);
      // Net wealth relative to baseline home value = after-tax portfolio minus remaining mortgage balance
      const baseRem = baseRow ? baseRow.endingBalance : 0;
      const accRem = accRow ? accRow.endingBalance : 0;
      crossoverPoints.push({
        year: Number((m / 12).toFixed(1)),
        payoffPathWealth: Math.round(payNet - accRem),
        investPathWealth: Math.round(invNet - baseRem),
      });
    }
  }

  const investPathFinalWealth =
    investCostBasis + Math.max(0, investGross - investCostBasis) * (1 - invTax);
  const payoffPathFinalWealth =
    payoffCostBasis + Math.max(0, payoffGross - payoffCostBasis) * (1 - invTax);
  const wealthDifference = investPathFinalWealth - payoffPathFinalWealth;
  const winner: 'payoff' | 'invest' | 'tie' =
    Math.abs(wealthDifference) < 250 ? 'tie' : wealthDifference > 0 ? 'invest' : 'payoff';

  const investVsPayoff: InvestVsPayoffResult = {
    horizonMonths,
    effectiveMortgageRateAfterTax,
    afterTaxInvestReturn,
    requiredPreTaxInvestReturn,
    totalExtraDeployed,
    payoffPathFinalWealth,
    investPathFinalWealth,
    wealthDifference,
    winner,
    crossoverPoints,
  };

  // 5. Refinance vs. Baseline & Accelerated Payoff
  const refiRate = clampNum(raw.refiRate, 0, 25);
  const refiTermMonths = Math.max(12, Math.round(clampNum(raw.refiTermYears, 1, 40) * 12));
  const closingCosts = clampNum(raw.refiClosingCosts, 0, 100_000);
  const fullPayoffPenalty = computePrepaymentPenalty(
    raw.prepaymentRule,
    remainingBalance,
    remainingBalance,
    interestRate,
    loanAgeYears,
    originalLoanAmount,
    raw.customPenaltyPct,
    true
  );
  const totalUpfrontCost = closingCosts + fullPayoffPenalty;
  const financedPrincipal = raw.rollClosingCostsIntoLoan
    ? remainingBalance + totalUpfrontCost
    : remainingBalance;
  const newMonthlyPI = calculateMonthlyPI(financedPrincipal, refiRate, refiTermMonths);
  const monthlyPaymentSavings = effectiveMonthlyPI - newMonthlyPI;

  const refiSchedule = simulateMonthlySchedule({
    startingBalance: financedPrincipal,
    annualRatePct: refiRate,
    scheduledMonthlyPI: newMonthlyPI,
    extraMonthly: 0,
    extraAnnual: 0,
    lumpSum: 0,
    lumpSumMonth: 1,
    monthlyInsurance: monthlyInsuranceOrPmi,
    prepaymentRule: 'none',
    loanAgeYears: 0,
    originalLoanAmount: financedPrincipal,
    customPenaltyPct: 0,
    maxMonths: refiTermMonths + 6,
  });

  const upfrontCashOut = raw.rollClosingCostsIntoLoan ? 0 : totalUpfrontCost;
  const refiTotalCost = refiSchedule.totalOutflow + upfrontCashOut;
  const netSavingsVsBaseline = baseline.totalOutflow - refiTotalCost;
  const netSavingsVsAccelerated = accelerated.totalOutflow - refiTotalCost;

  // Break-even month on monthly cash-flow savings (or cumulative interest savings if shortening term!)
  let breakEvenMonths: number | null = null;
  if (totalUpfrontCost <= 0 && netSavingsVsBaseline > 0) {
    breakEvenMonths = 1;
  } else if (monthlyPaymentSavings > 0) {
    breakEvenMonths = Math.ceil(totalUpfrontCost / monthlyPaymentSavings);
  } else if (netSavingsVsBaseline > 0) {
    // Shortening term (higher payment but lower interest): find month where cumulative interest saved > upfront costs
    for (let m = 1; m <= Math.min(baseline.rows.length, refiSchedule.rows.length); m += 1) {
      const intDiff = baseline.rows[m - 1].cumulativeInterest - refiSchedule.rows[m - 1].cumulativeInterest;
      if (intDiff >= totalUpfrontCost) {
        breakEvenMonths = m;
        break;
      }
    }
  }

  let recommendedStrategy: 'refinance' | 'accelerate' | 'keep' = 'keep';
  if (netSavingsVsBaseline > 0 && netSavingsVsAccelerated > 0) {
    recommendedStrategy = 'refinance';
  } else if (netTotalSavings > 0) {
    recommendedStrategy = 'accelerate';
  }

  const refinance: RefinanceComparison = {
    financedPrincipal,
    newMonthlyPI,
    monthlyPaymentSavings,
    closingCosts,
    fullPayoffPenalty,
    totalUpfrontCost,
    breakEvenMonths,
    refiTotalInterest: refiSchedule.totalInterest,
    refiTotalCost,
    netSavingsVsBaseline,
    netSavingsVsAccelerated,
    recommendedStrategy,
  };

  // 6. Annual Chart Points (Year 0 .. maxYear)
  const maxYear = Math.max(
    baseline.annualRows.length,
    accelerated.annualRows.length,
    1
  );
  const chartPoints: BalanceChartPoint[] = [
    {
      year: 0,
      baselineBalance: remainingBalance,
      acceleratedBalance: remainingBalance,
      baselineCumInterest: 0,
      acceleratedCumInterest: 0,
    },
  ];
  for (let y = 1; y <= maxYear; y += 1) {
    const bRow = baseline.annualRows[y - 1];
    const aRow = accelerated.annualRows[y - 1];
    chartPoints.push({
      year: y,
      baselineBalance: bRow ? bRow.endingBalance : 0,
      acceleratedBalance: aRow ? aRow.endingBalance : 0,
      baselineCumInterest: bRow ? bRow.cumulativeInterest : baseline.totalInterest,
      acceleratedCumInterest: aRow ? aRow.cumulativeInterest : accelerated.totalInterest,
    });
  }

  return {
    baseMonthlyPI,
    effectiveMonthlyPI,
    biweeklyPayment: effectiveMonthlyPI / 2,
    remainingTotalMonths,
    paidSoFarPercent,
    negativeAmortizationWarning,
    baseline,
    accelerated,
    monthsSaved,
    interestSaved,
    insuranceSaved,
    netTotalSavings,
    regionalStatus,
    recast,
    investVsPayoff,
    refinance,
    chartPoints,
  };
}

function csvEscape(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportPayoffScheduleCsv(
  rows: MonthlyRow[],
  headers: {
    month: string;
    year: string;
    scheduledPayment: string;
    principal: string;
    interest: string;
    extra: string;
    insurance: string;
    penalty: string;
    totalOutflow: string;
    endingBalance: string;
  }
): string {
  const headerLine = [
    headers.month,
    headers.year,
    headers.scheduledPayment,
    headers.principal,
    headers.interest,
    headers.extra,
    headers.insurance,
    headers.penalty,
    headers.totalOutflow,
    headers.endingBalance,
  ]
    .map(csvEscape)
    .join(',');

  const bodyLines = rows.map((r) =>
    [
      r.month,
      r.year,
      r.scheduledPayment.toFixed(2),
      r.principalPaid.toFixed(2),
      r.interestPaid.toFixed(2),
      r.extraPaid.toFixed(2),
      r.insurancePaid.toFixed(2),
      r.penaltyPaid.toFixed(2),
      r.totalOutflow.toFixed(2),
      r.endingBalance.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [headerLine, ...bodyLines].join('\r\n');
}
