/**
 * 2026 Mutual Fund, SIP & Expense Ratio Fee-Drag Engine (Pure TypeScript, Zero Dependencies)
 *
 * Modes:
 *  1. Combined Lump Sum + Monthly SIP / Step-Up SIP with Expense Ratio (TER),
 *     Front-End Load (Standard Deduction or DACH Agio), Inflation-Adjusted Real Value,
 *     Capital Gains Tax (with optional 30% German Teilfreistellung) & RFC-4180 CSV
 *  2. Active Fund vs. Low-Cost Index ETF Fee-Drag Comparator (+ Exact Break-Even Alpha Needed)
 *  3. Target Corpus Reverse SIP & Lump-Sum Solver (Nominal & Inflation-Adjusted Goal)
 */

export type MutualFundCurrency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'INR';
export type MutualFundTab = 'growth' | 'compare' | 'goal';
export type LoadConvention = 'deducted' | 'agio';

export interface MutualFundInputs {
  initialInvestment: number;
  monthlySip: number;
  annualStepUpPct: number;
  years: number;
  grossAnnualReturnPct: number;
  expenseRatioPct: number;
  frontEndLoadPct: number;
  loadConvention: LoadConvention;
  inflationRatePct: number;
  capitalGainsTaxPct: number;
  applyGermanTeilfreistellung: boolean;
}

export interface FundYearRow {
  year: number;
  totalInvested: number;
  netValue: number;
  grossNoFeeValue: number;
  feeDragCumulative: number;
  realValue: number;
}

export interface MutualFundResult {
  years: number;
  totalGrossContributed: number;
  totalDirectLoadsPaid: number;
  netAnnualReturnPct: number;
  netEndingValue: number;
  grossNoFeeEndingValue: number;
  totalFeeDrag: number;
  feeDragPctOfGross: number;
  totalNetGain: number;
  wealthMultiple: number;
  realEndingValue: number;
  estimatedExitTax: number;
  afterTaxEndingValue: number;
  yearlySchedule: FundYearRow[];
}

export interface FundCompareInputs {
  base: MutualFundInputs;
  fundAExpenseRatioPct: number;
  fundAFrontEndLoadPct: number;
  fundBExpenseRatioPct: number;
  fundBFrontEndLoadPct: number;
}

export interface FundCompareResult {
  fundA: MutualFundResult;
  fundB: MutualFundResult;
  wealthLostToFees: number;
  wealthLostPct: number;
  extraAlphaNeededPct: number;
}

export interface FundGoalInputs {
  targetCorpus: number;
  years: number;
  initialInvestment: number;
  grossAnnualReturnPct: number;
  expenseRatioPct: number;
  frontEndLoadPct: number;
  loadConvention: LoadConvention;
  inflationRatePct: number;
}

export interface FundGoalResult {
  targetCorpus: number;
  inflationAdjustedTarget: number;
  initialFutureValue: number;
  requiredMonthlySipNominal: number;
  requiredMonthlySipRealGoal: number;
  requiredLumpSumToday: number;
  totalOutOfPocketNominal: number;
  projectedFeeDragNominal: number;
}

export interface MutualFundPreset {
  id: 'usIndex' | 'esFondo' | 'frOpcvm' | 'deSparplan';
  currency: MutualFundCurrency;
  loadConvention: LoadConvention;
  initialInvestment: number;
  monthlySip: number;
  years: number;
  grossAnnualReturnPct: number;
  expenseRatioPct: number;
  frontEndLoadPct: number;
  compareActiveTerPct: number;
  compareActiveLoadPct: number;
  capitalGainsTaxPct: number;
  applyGermanTeilfreistellung: boolean;
}

export const MUTUAL_FUND_PRESETS: readonly MutualFundPreset[] = [
  {
    id: 'usIndex',
    currency: 'USD',
    loadConvention: 'deducted',
    initialInvestment: 10000,
    monthlySip: 500,
    years: 25,
    grossAnnualReturnPct: 8.5,
    expenseRatioPct: 0.05,
    frontEndLoadPct: 0,
    compareActiveTerPct: 1.25,
    compareActiveLoadPct: 3.0,
    capitalGainsTaxPct: 15.0,
    applyGermanTeilfreistellung: false,
  },
  {
    id: 'esFondo',
    currency: 'EUR',
    loadConvention: 'deducted',
    initialInvestment: 15000,
    monthlySip: 400,
    years: 25,
    grossAnnualReturnPct: 8.0,
    expenseRatioPct: 0.15,
    frontEndLoadPct: 0,
    compareActiveTerPct: 1.65,
    compareActiveLoadPct: 0,
    capitalGainsTaxPct: 21.0,
    applyGermanTeilfreistellung: false,
  },
  {
    id: 'frOpcvm',
    currency: 'EUR',
    loadConvention: 'deducted',
    initialInvestment: 20000,
    monthlySip: 300,
    years: 20,
    grossAnnualReturnPct: 8.0,
    expenseRatioPct: 0.2,
    frontEndLoadPct: 0,
    compareActiveTerPct: 2.0,
    compareActiveLoadPct: 2.0,
    capitalGainsTaxPct: 30.0,
    applyGermanTeilfreistellung: false,
  },
  {
    id: 'deSparplan',
    currency: 'EUR',
    loadConvention: 'agio',
    initialInvestment: 5000,
    monthlySip: 250,
    years: 25,
    grossAnnualReturnPct: 7.5,
    expenseRatioPct: 0.2,
    frontEndLoadPct: 0,
    compareActiveTerPct: 1.75,
    compareActiveLoadPct: 5.0,
    capitalGainsTaxPct: 26.375,
    applyGermanTeilfreistellung: true,
  },
] as const;

export const CURRENCY_META: Record<MutualFundCurrency, { symbol: string }> = {
  USD: { symbol: '$' },
  EUR: { symbol: '€' },
  GBP: { symbol: '£' },
  CAD: { symbol: 'CA$' },
  INR: { symbol: '₹' },
};

function clampFinite(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function applyFrontEndLoad(amount: number, loadPct: number, convention: LoadConvention): { invested: number; fee: number } {
  const a = Math.max(0, amount);
  const f = clampFinite(loadPct, 0, 15) / 100;
  if (f <= 0 || a <= 0) return { invested: a, fee: 0 };
  const invested = convention === 'agio' ? a / (1 + f) : a * (1 - f);
  return { invested, fee: Math.max(0, a - invested) };
}

/**
 * Mode 1: Combined Lump Sum + Monthly / Step-Up SIP Growth with TER, Load, Inflation & Tax
 */
export function simulateFundGrowth(inputs: MutualFundInputs): MutualFundResult {
  const initialInvestment = clampFinite(inputs.initialInvestment, 0, 100_000_000);
  const monthlySip = clampFinite(inputs.monthlySip, 0, 5_000_000);
  const annualStepUpPct = clampFinite(inputs.annualStepUpPct, 0, 30);
  const years = Math.round(clampFinite(inputs.years, 1, 50));
  const grossAnnualReturnPct = clampFinite(inputs.grossAnnualReturnPct, -15, 35);
  const expenseRatioPct = clampFinite(inputs.expenseRatioPct, 0, 10);
  const frontEndLoadPct = clampFinite(inputs.frontEndLoadPct, 0, 15);
  const inflationRatePct = clampFinite(inputs.inflationRatePct, 0, 20);
  const capitalGainsTaxPct = clampFinite(inputs.capitalGainsTaxPct, 0, 60);

  const netAnnualReturnPct = grossAnnualReturnPct - expenseRatioPct;
  const rNetMonthly = netAnnualReturnPct / 100 / 12;
  const rGrossMonthly = grossAnnualReturnPct / 100 / 12;

  const initLoad = applyFrontEndLoad(initialInvestment, frontEndLoadPct, inputs.loadConvention);
  let netBal = initLoad.invested;
  let grossNoFeeBal = initialInvestment;
  let totalGrossContributed = initialInvestment;
  let totalDirectLoadsPaid = initLoad.fee;

  const yearlySchedule: FundYearRow[] = [
    {
      year: 0,
      totalInvested: initialInvestment,
      netValue: netBal,
      grossNoFeeValue: grossNoFeeBal,
      feeDragCumulative: Math.max(0, grossNoFeeBal - netBal),
      realValue: netBal,
    },
  ];

  for (let y = 1; y <= years; y++) {
    const sipThisYear = monthlySip * Math.pow(1 + annualStepUpPct / 100, y - 1);
    for (let m = 1; m <= 12; m++) {
      if (sipThisYear > 0) {
        const sipLoad = applyFrontEndLoad(sipThisYear, frontEndLoadPct, inputs.loadConvention);
        netBal += sipLoad.invested;
        grossNoFeeBal += sipThisYear;
        totalGrossContributed += sipThisYear;
        totalDirectLoadsPaid += sipLoad.fee;
      }
      netBal = Math.max(0, netBal * (1 + rNetMonthly));
      grossNoFeeBal = Math.max(0, grossNoFeeBal * (1 + rGrossMonthly));
    }

    const inflFactor = Math.pow(1 + inflationRatePct / 100, y);
    yearlySchedule.push({
      year: y,
      totalInvested: totalGrossContributed,
      netValue: netBal,
      grossNoFeeValue: grossNoFeeBal,
      feeDragCumulative: Math.max(0, grossNoFeeBal - netBal),
      realValue: netBal / inflFactor,
    });
  }

  const totalFeeDrag = Math.max(0, grossNoFeeBal - netBal);
  const feeDragPctOfGross = grossNoFeeBal > 0 ? (totalFeeDrag / grossNoFeeBal) * 100 : 0;
  const totalNetGain = netBal - totalGrossContributed;
  const wealthMultiple = totalGrossContributed > 0 ? netBal / totalGrossContributed : 0;
  const realEndingValue = netBal / Math.pow(1 + inflationRatePct / 100, years);

  const taxableGain = Math.max(0, totalNetGain) * (inputs.applyGermanTeilfreistellung ? 0.7 : 1);
  const estimatedExitTax = taxableGain * (capitalGainsTaxPct / 100);
  const afterTaxEndingValue = netBal - estimatedExitTax;

  return {
    years,
    totalGrossContributed,
    totalDirectLoadsPaid,
    netAnnualReturnPct,
    netEndingValue: netBal,
    grossNoFeeEndingValue: grossNoFeeBal,
    totalFeeDrag,
    feeDragPctOfGross,
    totalNetGain,
    wealthMultiple,
    realEndingValue,
    estimatedExitTax,
    afterTaxEndingValue,
    yearlySchedule,
  };
}

/**
 * Mode 2: Active Fund vs. Low-Cost Index ETF Comparator (+ Break-Even Extra Alpha)
 */
export function compareActiveVsIndex(inputs: FundCompareInputs): FundCompareResult {
  const fundA = simulateFundGrowth({
    ...inputs.base,
    expenseRatioPct: inputs.fundAExpenseRatioPct,
    frontEndLoadPct: inputs.fundAFrontEndLoadPct,
  });

  const fundB = simulateFundGrowth({
    ...inputs.base,
    expenseRatioPct: inputs.fundBExpenseRatioPct,
    frontEndLoadPct: inputs.fundBFrontEndLoadPct,
  });

  const wealthLostToFees = fundA.netEndingValue - fundB.netEndingValue;
  const wealthLostPct = fundA.netEndingValue > 0 ? (wealthLostToFees / fundA.netEndingValue) * 100 : 0;

  // Solve extra gross annual alpha Fund B needs so fundB(gross + alpha).netEndingValue === fundA.netEndingValue
  let extraAlphaNeededPct = 0;
  if (fundA.netEndingValue > 0 && Math.abs(wealthLostToFees) > 0.01) {
    let lo = -10;
    let hi = 15;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      const test = simulateFundGrowth({
        ...inputs.base,
        grossAnnualReturnPct: inputs.base.grossAnnualReturnPct + mid,
        expenseRatioPct: inputs.fundBExpenseRatioPct,
        frontEndLoadPct: inputs.fundBFrontEndLoadPct,
      });
      if (test.netEndingValue < fundA.netEndingValue) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    extraAlphaNeededPct = (lo + hi) / 2;
  }

  return {
    fundA,
    fundB,
    wealthLostToFees,
    wealthLostPct,
    extraAlphaNeededPct,
  };
}

/**
 * Mode 3: Reverse Goal Solver — Required Monthly SIP & Lump Sum for Target Wealth
 */
export function solveMutualFundGoal(inputs: FundGoalInputs): FundGoalResult {
  const targetCorpus = clampFinite(inputs.targetCorpus, 0, 500_000_000);
  const years = Math.round(clampFinite(inputs.years, 1, 50));
  const initialInvestment = clampFinite(inputs.initialInvestment, 0, 100_000_000);
  const grossAnnualReturnPct = clampFinite(inputs.grossAnnualReturnPct, 0, 35);
  const expenseRatioPct = clampFinite(inputs.expenseRatioPct, 0, 10);
  const frontEndLoadPct = clampFinite(inputs.frontEndLoadPct, 0, 15);
  const inflationRatePct = clampFinite(inputs.inflationRatePct, 0, 20);

  const months = years * 12;
  const rNet = (grossAnnualReturnPct - expenseRatioPct) / 100 / 12;
  const loadFactor =
    frontEndLoadPct <= 0
      ? 1
      : inputs.loadConvention === 'agio'
      ? 1 / (1 + frontEndLoadPct / 100)
      : 1 - frontEndLoadPct / 100;

  const growthFactor = Math.pow(1 + rNet, months);
  const initialFutureValue = initialInvestment * loadFactor * growthFactor;
  const annuityDueFactor =
    Math.abs(rNet) < 1e-10 ? months : ((growthFactor - 1) / rNet) * (1 + rNet);

  const solveSipForTarget = (goal: number): number => {
    const gap = Math.max(0, goal - initialFutureValue);
    if (gap <= 0 || loadFactor <= 0 || annuityDueFactor <= 0) return 0;
    return gap / (loadFactor * annuityDueFactor);
  };

  const inflationAdjustedTarget = targetCorpus * Math.pow(1 + inflationRatePct / 100, years);
  const requiredMonthlySipNominal = solveSipForTarget(targetCorpus);
  const requiredMonthlySipRealGoal = solveSipForTarget(inflationAdjustedTarget);
  const requiredLumpSumToday =
    loadFactor > 0 && growthFactor > 0 ? targetCorpus / (loadFactor * growthFactor) : 0;

  // Run forward simulation with solved SIP to report exact out-of-pocket & fee drag
  const sim = simulateFundGrowth({
    initialInvestment,
    monthlySip: requiredMonthlySipNominal,
    annualStepUpPct: 0,
    years,
    grossAnnualReturnPct,
    expenseRatioPct,
    frontEndLoadPct,
    loadConvention: inputs.loadConvention,
    inflationRatePct,
    capitalGainsTaxPct: 0,
    applyGermanTeilfreistellung: false,
  });

  return {
    targetCorpus,
    inflationAdjustedTarget,
    initialFutureValue,
    requiredMonthlySipNominal,
    requiredMonthlySipRealGoal,
    requiredLumpSumToday,
    totalOutOfPocketNominal: sim.totalGrossContributed,
    projectedFeeDragNominal: sim.totalFeeDrag,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export interface MutualFundCsvHeaders {
  year: string;
  invested: string;
  netValue: string;
  grossNoFee: string;
  feeDrag: string;
  realValue: string;
}

export function buildMutualFundCsv(result: MutualFundResult, headers: MutualFundCsvHeaders): string {
  const head = [
    headers.year,
    headers.invested,
    headers.netValue,
    headers.grossNoFee,
    headers.feeDrag,
    headers.realValue,
  ]
    .map(csvEscape)
    .join(',');

  const rows = result.yearlySchedule.map((r) =>
    [
      r.year,
      r.totalInvested.toFixed(2),
      r.netValue.toFixed(2),
      r.grossNoFeeValue.toFixed(2),
      r.feeDragCumulative.toFixed(2),
      r.realValue.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [head, ...rows].join('\r\n');
}
