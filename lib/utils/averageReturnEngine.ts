/**
 * Pure TypeScript Average Return, Volatility Drag, Real CAGR & Money-Weighted IRR Engine
 * Zero React/DOM/Chart dependencies. Safe against NaN, total-wipeout (<= -100%), and extreme inputs.
 */

export type AverageReturnMode = 'periodic' | 'startEnd' | 'cashFlow';
export type PeriodFrequency = 'annual' | 'quarterly' | 'monthly';
export type CashFlowFrequency = 'monthly' | 'annual';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  defaultLocale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', defaultLocale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', defaultLocale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', defaultLocale: 'en-GB' },
  CAD: { code: 'CAD', symbol: 'CA$', defaultLocale: 'en-CA' },
  CHF: { code: 'CHF', symbol: 'CHF ', defaultLocale: 'de-CH' },
};

export function getDefaultCurrencyForLocale(locale: string): CurrencyCode {
  const norm = locale.toLowerCase();
  if (norm.startsWith('es') || norm.startsWith('fr') || norm.startsWith('de')) {
    return 'EUR';
  }
  return 'USD';
}

export function getPeriodsPerYear(freq: PeriodFrequency): number {
  if (freq === 'monthly') return 12;
  if (freq === 'quarterly') return 4;
  return 1;
}

export interface ReturnPeriodInput {
  id: string;
  label?: string;
  returnPct: number;
}

export interface PeriodicReturnInputs {
  initialCapital: number;
  periods: ReturnPeriodInput[];
  frequency: PeriodFrequency;
  inflationPct: number;
  annualFeePct: number;
  taxRatePct: number;
}

export interface PeriodicScheduleRow {
  periodIndex: number;
  label: string;
  returnPct: number;
  startBalance: number;
  endBalance: number;
  periodGain: number;
  cumulativeReturnPct: number;
  arithmeticBalance: number;
  netOfFeeBalance: number;
  realBalance: number;
  drawdownPct: number;
}

export interface PeriodicReturnResult {
  valid: boolean;
  isWipeout: boolean;
  periodCount: number;
  periodsPerYear: number;
  totalYears: number;
  arithmeticMeanPerPeriodPct: number;
  annualizedArithmeticPct: number;
  geometricMeanPerPeriodPct: number;
  annualizedGeometricPct: number;
  cumulativeReturnPct: number;
  volatilityDragPerPeriodPct: number;
  annualizedVolatilityDragPct: number;
  popStdDevPct: number;
  sampleStdDevPct: number;
  annualizedVolPct: number;
  varianceDrainApproxPct: number;
  annualizedVarianceDrainApproxPct: number;
  returnToRiskRatio: number;
  bestPeriodPct: number;
  worstPeriodPct: number;
  positivePeriods: number;
  negativePeriods: number;
  maxDrawdownPct: number;
  recoveryGainNeededPct: number;
  initialCapital: number;
  endingBalance: number;
  totalDollarGain: number;
  arithmeticIllusionBalance: number;
  illusionWealthGap: number;
  netOfFeeCagrPct: number;
  netOfFeeEndingBalance: number;
  feeDragAmount: number;
  afterTaxCagrPct: number;
  afterTaxEndingBalance: number;
  taxDragAmount: number;
  realCagrPct: number;
  realNetCagrPct: number;
  realEndingBalance: number;
  realGrossEndingBalance: number;
  schedule: PeriodicScheduleRow[];
}

export interface StartEndInputs {
  initialValue: number;
  finalValue: number;
  years: number;
  extraMonths: number;
  inflationPct: number;
  annualFeePct: number;
}

export interface StartEndCurvePoint {
  year: number;
  nominalBalance: number;
  netOfFeeBalance: number;
  realBalance: number;
  simpleLinearBalance: number;
}

export interface StartEndResult {
  valid: boolean;
  totalYears: number;
  initialValue: number;
  finalValue: number;
  totalGain: number;
  totalReturnPct: number;
  wealthMultiple: number;
  cagrPct: number;
  simpleAnnualizedPct: number;
  compoundingGapPct: number;
  realCagrPct: number;
  realFinalValue: number;
  netOfFeeCagrPct: number;
  netOfFeeFinalValue: number;
  feeDragAmount: number;
  exactDoublingYears: number | null;
  ruleOf72Years: number | null;
  curve: StartEndCurvePoint[];
}

export interface CashFlowInputs {
  initialValue: number;
  periodicContribution: number;
  frequency: CashFlowFrequency;
  years: number;
  endingValue: number;
  inflationPct: number;
}

export interface CashFlowCurvePoint {
  year: number;
  contributed: number;
  balance: number;
  realBalance: number;
}

export interface CashFlowResult {
  valid: boolean;
  converged: boolean;
  totalPeriods: number;
  periodsPerYear: number;
  totalYears: number;
  totalContributed: number;
  endingValue: number;
  totalGain: number;
  simpleRoiPct: number;
  gainSharePct: number;
  effectiveAnnualIrrPct: number;
  nominalAnnualRatePct: number;
  realIrrPct: number;
  realEndingValue: number;
  curve: CashFlowCurvePoint[];
}

export interface AverageReturnPreset {
  id: 'sp500_cycle' | 'volatility_trap' | 'crash_recovery' | 'balanced_60_40';
  initialCapital: number;
  frequency: PeriodFrequency;
  inflationPct: number;
  annualFeePct: number;
  taxRatePct: number;
  returns: number[];
}

export const AVERAGE_RETURN_PRESETS: AverageReturnPreset[] = [
  {
    id: 'sp500_cycle',
    initialCapital: 10000,
    frequency: 'annual',
    inflationPct: 2.5,
    annualFeePct: 0.03,
    taxRatePct: 15,
    returns: [28.7, -18.1, 26.3, 25.0, 14.2],
  },
  {
    id: 'volatility_trap',
    initialCapital: 10000,
    frequency: 'annual',
    inflationPct: 0,
    annualFeePct: 0,
    taxRatePct: 0,
    returns: [50, -50],
  },
  {
    id: 'crash_recovery',
    initialCapital: 25000,
    frequency: 'annual',
    inflationPct: 2.5,
    annualFeePct: 0.15,
    taxRatePct: 15,
    returns: [-35, 22, 18, 16, 12],
  },
  {
    id: 'balanced_60_40',
    initialCapital: 50000,
    frequency: 'annual',
    inflationPct: 2.5,
    annualFeePct: 0.1,
    taxRatePct: 15,
    returns: [11.4, -14.2, 17.6, 14.8, 8.5, 9.2],
  },
];

function safeFinite(v: number, fallback = 0): number {
  return Number.isFinite(v) ? v : fallback;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, safeFinite(v, min)));
}

/**
 * Mode 1: Periodic Returns, Volatility Drag, Max Drawdown, Real & Net-of-Fee Growth
 */
export function calculatePeriodicReturns(inputs: PeriodicReturnInputs): PeriodicReturnResult {
  const initialCapital = Math.max(0, safeFinite(inputs.initialCapital, 10000));
  const periods = (inputs.periods || []).filter((p) => Number.isFinite(p.returnPct));
  const n = periods.length;
  const k = getPeriodsPerYear(inputs.frequency);
  const inflationPct = clamp(inputs.inflationPct, -20, 100);
  const annualFeePct = clamp(inputs.annualFeePct, 0, 20);
  const taxRatePct = clamp(inputs.taxRatePct, 0, 75);

  if (n === 0) {
    return {
      valid: false,
      isWipeout: false,
      periodCount: 0,
      periodsPerYear: k,
      totalYears: 0,
      arithmeticMeanPerPeriodPct: 0,
      annualizedArithmeticPct: 0,
      geometricMeanPerPeriodPct: 0,
      annualizedGeometricPct: 0,
      cumulativeReturnPct: 0,
      volatilityDragPerPeriodPct: 0,
      annualizedVolatilityDragPct: 0,
      popStdDevPct: 0,
      sampleStdDevPct: 0,
      annualizedVolPct: 0,
      varianceDrainApproxPct: 0,
      annualizedVarianceDrainApproxPct: 0,
      returnToRiskRatio: 0,
      bestPeriodPct: 0,
      worstPeriodPct: 0,
      positivePeriods: 0,
      negativePeriods: 0,
      maxDrawdownPct: 0,
      recoveryGainNeededPct: 0,
      initialCapital,
      endingBalance: initialCapital,
      totalDollarGain: 0,
      arithmeticIllusionBalance: initialCapital,
      illusionWealthGap: 0,
      netOfFeeCagrPct: 0,
      netOfFeeEndingBalance: initialCapital,
      feeDragAmount: 0,
      afterTaxCagrPct: 0,
      afterTaxEndingBalance: initialCapital,
      taxDragAmount: 0,
      realCagrPct: 0,
      realNetCagrPct: 0,
      realEndingBalance: initialCapital,
      realGrossEndingBalance: initialCapital,
      schedule: [],
    };
  }

  const totalYears = n / k;
  const ratesPct = periods.map((p) => clamp(p.returnPct, -100, 10000));
  const sumPct = ratesPct.reduce((acc, r) => acc + r, 0);
  const arithmeticMeanPerPeriodPct = sumPct / n;
  const annualizedArithmeticPct = arithmeticMeanPerPeriodPct * k;

  // Population & sample standard deviation (in percentage points)
  const sumSqDiff = ratesPct.reduce((acc, r) => {
    const diff = r - arithmeticMeanPerPeriodPct;
    return acc + diff * diff;
  }, 0);
  const popStdDevPct = Math.sqrt(sumSqDiff / n);
  const sampleStdDevPct = n > 1 ? Math.sqrt(sumSqDiff / (n - 1)) : 0;
  const annualizedVolPct = popStdDevPct * Math.sqrt(k);

  const popStdDec = popStdDevPct / 100;
  const annVolDec = annualizedVolPct / 100;
  const varianceDrainApproxPct = ((popStdDec * popStdDec) / 2) * 100;
  const annualizedVarianceDrainApproxPct = ((annVolDec * annVolDec) / 2) * 100;

  let bestPeriodPct = ratesPct[0];
  let worstPeriodPct = ratesPct[0];
  let positivePeriods = 0;
  let negativePeriods = 0;

  const feeFactorPerPeriod = Math.pow(1 - annualFeePct / 100, 1 / k);
  const infFactorPerPeriod = Math.pow(1 + inflationPct / 100, 1 / k);

  let isWipeout = false;
  let growthFactor = 1;
  let netGrowthFactor = 1;
  let runningBalance = initialCapital;
  let runningNetBalance = initialCapital;
  let runningArithBalance = initialCapital;
  let peakBalance = initialCapital;
  let maxDrawdownPct = 0;

  const schedule: PeriodicScheduleRow[] = [];

  for (let i = 0; i < n; i++) {
    const rPct = ratesPct[i];
    if (rPct > bestPeriodPct) bestPeriodPct = rPct;
    if (rPct < worstPeriodPct) worstPeriodPct = rPct;
    if (rPct > 0) positivePeriods++;
    else if (rPct < 0) negativePeriods++;

    const rDec = rPct / 100;
    const startBal = runningBalance;

    if (rDec <= -1) {
      isWipeout = true;
      growthFactor = 0;
      netGrowthFactor = 0;
      runningBalance = 0;
      runningNetBalance = 0;
    } else if (!isWipeout) {
      growthFactor *= 1 + rDec;
      netGrowthFactor *= (1 + rDec) * feeFactorPerPeriod;
      runningBalance = initialCapital * growthFactor;
      runningNetBalance = initialCapital * netGrowthFactor;
    }

    const arithFactor = 1 + arithmeticMeanPerPeriodPct / 100;
    runningArithBalance = arithFactor <= 0 ? 0 : runningArithBalance * arithFactor;

    if (runningBalance > peakBalance) {
      peakBalance = runningBalance;
    }
    const drawdownPct =
      peakBalance > 0 ? Math.max(0, ((peakBalance - runningBalance) / peakBalance) * 100) : 0;
    if (drawdownPct > maxDrawdownPct) {
      maxDrawdownPct = drawdownPct;
    }

    const cumulativeInf = Math.pow(infFactorPerPeriod, i + 1);
    const realBalance = cumulativeInf > 0 ? runningNetBalance / cumulativeInf : runningNetBalance;

    schedule.push({
      periodIndex: i + 1,
      label: periods[i].label || `${i + 1}`,
      returnPct: rPct,
      startBalance: startBal,
      endBalance: runningBalance,
      periodGain: runningBalance - startBal,
      cumulativeReturnPct: (growthFactor - 1) * 100,
      arithmeticBalance: runningArithBalance,
      netOfFeeBalance: runningNetBalance,
      realBalance,
      drawdownPct,
    });
  }

  const cumulativeReturnPct = isWipeout ? -100 : (growthFactor - 1) * 100;
  const geometricMeanPerPeriodPct = isWipeout
    ? -100
    : (Math.pow(growthFactor, 1 / n) - 1) * 100;
  const annualizedGeometricPct = isWipeout
    ? -100
    : (Math.pow(growthFactor, k / n) - 1) * 100;

  const volatilityDragPerPeriodPct = arithmeticMeanPerPeriodPct - geometricMeanPerPeriodPct;
  const annualizedVolatilityDragPct = annualizedArithmeticPct - annualizedGeometricPct;

  const endingBalance = runningBalance;
  const totalDollarGain = endingBalance - initialCapital;
  const arithmeticIllusionBalance =
    arithmeticMeanPerPeriodPct <= -100
      ? 0
      : initialCapital * Math.pow(1 + arithmeticMeanPerPeriodPct / 100, n);
  const illusionWealthGap = arithmeticIllusionBalance - endingBalance;

  const netOfFeeEndingBalance = runningNetBalance;
  const netOfFeeCagrPct = isWipeout
    ? -100
    : (Math.pow(netGrowthFactor, k / n) - 1) * 100;
  const feeDragAmount = Math.max(0, endingBalance - netOfFeeEndingBalance);

  const netCapitalGain = netOfFeeEndingBalance - initialCapital;
  const taxDragAmount = netCapitalGain > 0 ? netCapitalGain * (taxRatePct / 100) : 0;
  const afterTaxEndingBalance = Math.max(0, netOfFeeEndingBalance - taxDragAmount);
  const afterTaxCagrPct =
    initialCapital <= 0
      ? netOfFeeCagrPct
      : afterTaxEndingBalance <= 0
        ? -100
        : (Math.pow(afterTaxEndingBalance / initialCapital, k / n) - 1) * 100;

  const infAnnualDec = inflationPct / 100;
  const realCagrPct =
    isWipeout || 1 + infAnnualDec <= 0
      ? -100
      : ((1 + annualizedGeometricPct / 100) / (1 + infAnnualDec) - 1) * 100;
  const realNetCagrPct =
    isWipeout || 1 + infAnnualDec <= 0
      ? -100
      : ((1 + netOfFeeCagrPct / 100) / (1 + infAnnualDec) - 1) * 100;

  const cumulativeInfTotal = Math.pow(1 + infAnnualDec, totalYears);
  const realEndingBalance =
    cumulativeInfTotal > 0 ? netOfFeeEndingBalance / cumulativeInfTotal : netOfFeeEndingBalance;
  const realGrossEndingBalance =
    cumulativeInfTotal > 0 ? endingBalance / cumulativeInfTotal : endingBalance;

  const recoveryGainNeededPct =
    maxDrawdownPct >= 100 ? Infinity : (maxDrawdownPct / (100 - maxDrawdownPct)) * 100;

  const returnToRiskRatio =
    annualizedVolPct > 0.0001 ? annualizedGeometricPct / annualizedVolPct : 0;

  return {
    valid: true,
    isWipeout,
    periodCount: n,
    periodsPerYear: k,
    totalYears,
    arithmeticMeanPerPeriodPct,
    annualizedArithmeticPct,
    geometricMeanPerPeriodPct,
    annualizedGeometricPct,
    cumulativeReturnPct,
    volatilityDragPerPeriodPct,
    annualizedVolatilityDragPct,
    popStdDevPct,
    sampleStdDevPct,
    annualizedVolPct,
    varianceDrainApproxPct,
    annualizedVarianceDrainApproxPct,
    returnToRiskRatio,
    bestPeriodPct,
    worstPeriodPct,
    positivePeriods,
    negativePeriods,
    maxDrawdownPct,
    recoveryGainNeededPct,
    initialCapital,
    endingBalance,
    totalDollarGain,
    arithmeticIllusionBalance,
    illusionWealthGap,
    netOfFeeCagrPct,
    netOfFeeEndingBalance,
    feeDragAmount,
    afterTaxCagrPct,
    afterTaxEndingBalance,
    taxDragAmount,
    realCagrPct,
    realNetCagrPct,
    realEndingBalance,
    realGrossEndingBalance,
    schedule,
  };
}

/**
 * Mode 2: Start & End Value (Exact CAGR, Real Fisher CAGR, Net-of-Fee CAGR, Rule of 72)
 */
export function calculateStartEndReturn(inputs: StartEndInputs): StartEndResult {
  const initialValue = safeFinite(inputs.initialValue, 0);
  const finalValue = Math.max(0, safeFinite(inputs.finalValue, 0));
  const years = Math.max(0, safeFinite(inputs.years, 0));
  const extraMonths = clamp(inputs.extraMonths, 0, 11);
  const totalYears = years + extraMonths / 12;
  const inflationPct = clamp(inputs.inflationPct, -20, 100);
  const annualFeePct = clamp(inputs.annualFeePct, 0, 20);

  if (initialValue <= 0 || totalYears <= 0) {
    return {
      valid: false,
      totalYears,
      initialValue,
      finalValue,
      totalGain: 0,
      totalReturnPct: 0,
      wealthMultiple: 0,
      cagrPct: 0,
      simpleAnnualizedPct: 0,
      compoundingGapPct: 0,
      realCagrPct: 0,
      realFinalValue: 0,
      netOfFeeCagrPct: 0,
      netOfFeeFinalValue: 0,
      feeDragAmount: 0,
      exactDoublingYears: null,
      ruleOf72Years: null,
      curve: [],
    };
  }

  const totalGain = finalValue - initialValue;
  const wealthMultiple = finalValue / initialValue;
  const totalReturnPct = (wealthMultiple - 1) * 100;
  const cagrDec = finalValue <= 0 ? -1 : Math.pow(wealthMultiple, 1 / totalYears) - 1;
  const cagrPct = cagrDec * 100;
  const simpleAnnualizedPct = totalReturnPct / totalYears;
  const compoundingGapPct = simpleAnnualizedPct - cagrPct;

  const infDec = inflationPct / 100;
  const realCagrPct =
    finalValue <= 0 || 1 + infDec <= 0
      ? -100
      : ((1 + cagrDec) / (1 + infDec) - 1) * 100;
  const realFinalValue = finalValue / Math.pow(1 + infDec, totalYears);

  const netFactor = (1 + cagrDec) * (1 - annualFeePct / 100);
  const netOfFeeCagrPct = finalValue <= 0 ? -100 : (netFactor - 1) * 100;
  const netOfFeeFinalValue =
    finalValue <= 0 ? 0 : initialValue * Math.pow(Math.max(0, netFactor), totalYears);
  const feeDragAmount = Math.max(0, finalValue - netOfFeeFinalValue);

  const exactDoublingYears = cagrPct > 0.001 ? Math.log(2) / Math.log(1 + cagrDec) : null;
  const ruleOf72Years = cagrPct > 0.001 ? 72 / cagrPct : null;

  const steps = Math.max(1, Math.min(40, Math.ceil(totalYears)));
  const curve: StartEndCurvePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i === steps ? totalYears : (totalYears * i) / steps;
    const nomBal = finalValue <= 0 && t > 0 ? 0 : initialValue * Math.pow(Math.max(0, 1 + cagrDec), t);
    const netBal = finalValue <= 0 && t > 0 ? 0 : initialValue * Math.pow(Math.max(0, netFactor), t);
    const realBal = nomBal / Math.pow(1 + infDec, t);
    const linBal = initialValue + totalGain * (t / totalYears);
    curve.push({
      year: Number(t.toFixed(2)),
      nominalBalance: nomBal,
      netOfFeeBalance: netBal,
      realBalance: realBal,
      simpleLinearBalance: linBal,
    });
  }

  return {
    valid: true,
    totalYears,
    initialValue,
    finalValue,
    totalGain,
    totalReturnPct,
    wealthMultiple,
    cagrPct,
    simpleAnnualizedPct,
    compoundingGapPct,
    realCagrPct,
    realFinalValue,
    netOfFeeCagrPct,
    netOfFeeFinalValue,
    feeDragAmount,
    exactDoublingYears,
    ruleOf72Years,
    curve,
  };
}

/**
 * Helper: End-of-period future value given initial PV, periodic contribution PMT, rate r per period, N periods
 */
function futureValueAtRate(pv: number, pmt: number, r: number, n: number): number {
  if (Math.abs(r) < 1e-10) {
    return pv + pmt * n;
  }
  const factor = Math.pow(1 + r, n);
  return pv * factor + pmt * ((factor - 1) / r);
}

/**
 * Mode 3: Cash-Flow / DCA Money-Weighted Return (Annualized IRR via Bracketing + Bisection)
 * Uses standard ordinary-annuity end-of-period cash-flow timing (identical to Excel RATE(nper, -pmt, -pv, fv, 0)).
 */
export function calculateCashFlowReturn(inputs: CashFlowInputs): CashFlowResult {
  const initialValue = Math.max(0, safeFinite(inputs.initialValue, 0));
  const periodicContribution = safeFinite(inputs.periodicContribution, 0);
  const k = inputs.frequency === 'monthly' ? 12 : 1;
  const years = clamp(inputs.years, 0.25, 60);
  const endingValue = Math.max(0, safeFinite(inputs.endingValue, 0));
  const inflationPct = clamp(inputs.inflationPct, -20, 100);

  const totalPeriods = Math.max(1, Math.round(years * k));
  const totalYears = totalPeriods / k;
  const totalContributed = initialValue + periodicContribution * totalPeriods;

  if (initialValue === 0 && periodicContribution <= 0) {
    return {
      valid: false,
      converged: false,
      totalPeriods,
      periodsPerYear: k,
      totalYears,
      totalContributed,
      endingValue,
      totalGain: 0,
      simpleRoiPct: 0,
      gainSharePct: 0,
      effectiveAnnualIrrPct: 0,
      nominalAnnualRatePct: 0,
      realIrrPct: 0,
      realEndingValue: endingValue,
      curve: [],
    };
  }

  const totalGain = endingValue - totalContributed;
  const simpleRoiPct = totalContributed > 0 ? (totalGain / totalContributed) * 100 : 0;
  const gainSharePct = endingValue > 0 ? (totalGain / endingValue) * 100 : 0;

  // Solve f(r) = FV(pv, pmt, r, N) - endingValue = 0
  const evalFn = (r: number) => futureValueAtRate(initialValue, periodicContribution, r, totalPeriods) - endingValue;

  let converged = false;
  let rPerPeriod = 0;

  // Bracket search from -0.95/k up to high positive rates
  const grid: number[] = [];
  const minR = -0.95 / k;
  for (let i = 0; i <= 120; i++) {
    const frac = i / 120;
    const candidate = minR + frac * (1.5 / k - minR);
    grid.push(candidate);
  }
  // Extend upper grid for extreme crypto/startup returns
  grid.push(2.5 / k, 5 / k, 10 / k);

  let low = grid[0];
  let high = grid[grid.length - 1];
  let bracketFound = false;

  for (let i = 0; i < grid.length - 1; i++) {
    const a = grid[i];
    const b = grid[i + 1];
    const fa = evalFn(a);
    const fb = evalFn(b);
    if (!Number.isFinite(fa) || !Number.isFinite(fb)) continue;
    if (Math.abs(fa) < 1e-7) {
      rPerPeriod = a;
      converged = true;
      bracketFound = true;
      break;
    }
    if ((fa <= 0 && fb >= 0) || (fa >= 0 && fb <= 0)) {
      low = a;
      high = b;
      bracketFound = true;
      break;
    }
  }

  if (bracketFound && !converged) {
    let fLow = evalFn(low);
    for (let iter = 0; iter < 100; iter++) {
      const mid = (low + high) / 2;
      const fMid = evalFn(mid);
      if (Math.abs(fMid) < 1e-7 || Math.abs(high - low) < 1e-11) {
        rPerPeriod = mid;
        converged = true;
        break;
      }
      if ((fLow <= 0 && fMid <= 0) || (fLow >= 0 && fMid >= 0)) {
        low = mid;
        fLow = fMid;
      } else {
        high = mid;
      }
      rPerPeriod = mid;
    }
    converged = true;
  }

  const effectiveAnnualIrrPct = converged ? (Math.pow(1 + rPerPeriod, k) - 1) * 100 : 0;
  const nominalAnnualRatePct = converged ? rPerPeriod * k * 100 : 0;
  const infDec = inflationPct / 100;
  const realIrrPct =
    converged && 1 + infDec > 0
      ? ((1 + effectiveAnnualIrrPct / 100) / (1 + infDec) - 1) * 100
      : 0;
  const realEndingValue = endingValue / Math.pow(1 + infDec, totalYears);

  // Build yearly progression curve
  const maxYearsInt = Math.max(1, Math.ceil(totalYears));
  const curve: CashFlowCurvePoint[] = [];
  for (let yr = 0; yr <= maxYearsInt; yr++) {
    const clampedYr = yr === maxYearsInt ? totalYears : yr;
    const pCount = Math.round(clampedYr * k);
    const contrib = initialValue + periodicContribution * pCount;
    const bal = converged
      ? Math.max(0, futureValueAtRate(initialValue, periodicContribution, rPerPeriod, pCount))
      : Math.max(0, contrib);
    const realBal = bal / Math.pow(1 + infDec, clampedYr);
    curve.push({
      year: Number(clampedYr.toFixed(2)),
      contributed: contrib,
      balance: bal,
      realBalance: realBal,
    });
  }

  return {
    valid: true,
    converged,
    totalPeriods,
    periodsPerYear: k,
    totalYears,
    totalContributed,
    endingValue,
    totalGain,
    simpleRoiPct,
    gainSharePct,
    effectiveAnnualIrrPct,
    nominalAnnualRatePct,
    realIrrPct,
    realEndingValue,
    curve,
  };
}

function escapeCsvCell(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generatePeriodicCsv(
  result: PeriodicReturnResult,
  headers: string[]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.label,
        row.returnPct.toFixed(2),
        row.startBalance.toFixed(2),
        row.endBalance.toFixed(2),
        row.periodGain.toFixed(2),
        row.cumulativeReturnPct.toFixed(2),
        row.arithmeticBalance.toFixed(2),
        row.netOfFeeBalance.toFixed(2),
        row.realBalance.toFixed(2),
        row.drawdownPct.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
