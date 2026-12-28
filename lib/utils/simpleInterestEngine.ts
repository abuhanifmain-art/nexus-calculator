// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Simple Interest & Day-Count Engine (I = P * r * t)
// Zero DOM / Zero React — supports 4 algebraic solve modes (Interest/Total,
// Principal, Rate, Time), 4 time units (days/weeks/months/years), 3 day-count
// conventions (Exact/365, Banker's Rule 360, Leap/366), after-tax net yield,
// Simple vs. Compound (Annual/Monthly/Daily) divergence, period schedule,
// and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type SimpleCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD';
export type SimpleSolveFor = 'interest' | 'principal' | 'rate' | 'time';
export type SimpleTimeUnit = 'years' | 'months' | 'weeks' | 'days';
export type DayCountBasis = 365 | 360 | 366;
export type SimplePresetId = 'us_note' | 'us_tbill' | 'fr_court' | 'de_30_360';
export type SimpleInterestTab = 'overview' | 'comparison' | 'daycount' | 'schedule';

export const SIMPLE_CURRENCIES: Record<SimpleCurrencyCode, { code: SimpleCurrencyCode; symbol: string }> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CAD: { code: 'CAD', symbol: 'CA$' },
};

export interface SimpleInterestInput {
  currency: SimpleCurrencyCode;
  solveFor: SimpleSolveFor;
  principal: number;
  targetTotal: number;
  annualRatePct: number;
  timeValue: number;
  timeUnit: SimpleTimeUnit;
  dayCountBasis: DayCountBasis;
  taxRatePct: number;
}

export const SIMPLE_INTEREST_PRESETS: Record<SimplePresetId, { id: SimplePresetId; input: SimpleInterestInput }> = {
  us_note: {
    id: 'us_note',
    input: {
      currency: 'USD',
      solveFor: 'interest',
      principal: 10000,
      targetTotal: 13000,
      annualRatePct: 6.0,
      timeValue: 5,
      timeUnit: 'years',
      dayCountBasis: 365,
      taxRatePct: 22,
    },
  },
  us_tbill: {
    id: 'us_tbill',
    input: {
      currency: 'USD',
      solveFor: 'interest',
      principal: 25000,
      targetTotal: 26000,
      annualRatePct: 4.75,
      timeValue: 180,
      timeUnit: 'days',
      dayCountBasis: 360,
      taxRatePct: 24,
    },
  },
  fr_court: {
    id: 'fr_court',
    input: {
      currency: 'EUR',
      solveFor: 'interest',
      principal: 15000,
      targetTotal: 17500,
      annualRatePct: 4.5,
      timeValue: 3,
      timeUnit: 'years',
      dayCountBasis: 365,
      taxRatePct: 30,
    },
  },
  de_30_360: {
    id: 'de_30_360',
    input: {
      currency: 'EUR',
      solveFor: 'interest',
      principal: 20000,
      targetTotal: 21000,
      annualRatePct: 4.25,
      timeValue: 270,
      timeUnit: 'days',
      dayCountBasis: 360,
      taxRatePct: 26.375,
    },
  },
};

export interface DayCountRow {
  basis: DayCountBasis;
  timeYears: number;
  grossInterest: number;
  finalBalance: number;
  deltaVs365: number;
}

export interface SimpleScheduleRow {
  step: number;
  timeYears: number;
  periodInterest: number;
  cumSimpleInterest: number;
  simpleBalance: number;
  netSimpleBalance: number;
  compoundMonthlyBalance: number;
  compoundGap: number;
}

export interface SimpleInterestResult {
  solveFor: SimpleSolveFor;
  principal: number;
  annualRatePct: number;
  timeYears: number;
  timeInSelectedUnit: number;
  totalDays: number;
  dayCountBasis: DayCountBasis;
  grossInterest: number;
  finalBalance: number;
  taxAmount: number;
  netInterest: number;
  netFinalBalance: number;
  effectiveAfterTaxRatePct: number;
  equivalentAnnualCagrPct: number;
  dailyInterest: number;
  monthlyInterest: number;
  annualInterest: number;
  // Simple vs. Compound comparison
  compoundAnnualTotal: number;
  compoundMonthlyTotal: number;
  compoundDailyTotal: number;
  compoundMonthlyInterest: number;
  compoundAdvantageMonthly: number;
  compoundAdvantageDaily: number;
  // Day-count comparison (365 vs 360 vs 366)
  dayCountRows: DayCountRow[];
  bankersRuleExtraVs365: number;
  // Schedule
  stepUnit: 'year' | 'month' | 'day';
  schedule: SimpleScheduleRow[];
}

function clamp(n: number, lo: number, hi: number): number {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function sanitizeInput(raw: SimpleInterestInput): SimpleInterestInput {
  const basis: DayCountBasis = raw.dayCountBasis === 360 || raw.dayCountBasis === 366 ? raw.dayCountBasis : 365;
  return {
    currency: raw.currency || 'USD',
    solveFor: raw.solveFor || 'interest',
    principal: clamp(raw.principal, 0, 100_000_000),
    targetTotal: clamp(raw.targetTotal, 0, 200_000_000),
    annualRatePct: clamp(raw.annualRatePct, 0, 100),
    timeValue: clamp(raw.timeValue, 0.01, 36500),
    timeUnit: raw.timeUnit || 'years',
    dayCountBasis: basis,
    taxRatePct: clamp(raw.taxRatePct, 0, 60),
  };
}

function toYears(val: number, unit: SimpleTimeUnit, basis: DayCountBasis): number {
  if (unit === 'years') return val;
  if (unit === 'months') return val / 12;
  if (unit === 'weeks') return (val * 7) / basis;
  return val / basis;
}

function fromYears(years: number, unit: SimpleTimeUnit, basis: DayCountBasis): number {
  if (unit === 'years') return years;
  if (unit === 'months') return years * 12;
  if (unit === 'weeks') return (years * basis) / 7;
  return years * basis;
}

export function calculateSimpleInterest(raw: SimpleInterestInput): SimpleInterestResult {
  const inp = sanitizeInput(raw);

  let P = inp.principal;
  let r = inp.annualRatePct / 100;
  let t = toYears(inp.timeValue, inp.timeUnit, inp.dayCountBasis);
  let A = inp.targetTotal;
  let I = 0;

  if (inp.solveFor === 'interest') {
    I = P * r * t;
    A = P + I;
  } else if (inp.solveFor === 'principal') {
    const denom = 1 + r * t;
    P = denom > 0 ? A / denom : A;
    I = Math.max(0, A - P);
  } else if (inp.solveFor === 'rate') {
    I = Math.max(0, A - P);
    r = P > 0 && t > 0 ? I / (P * t) : 0;
  } else {
    // solveFor === 'time'
    I = Math.max(0, A - P);
    t = P > 0 && r > 0 ? I / (P * r) : 0;
  }

  const annualRatePct = r * 100;
  const timeInSelectedUnit = fromYears(t, inp.timeUnit, inp.dayCountBasis);
  const totalDays =
    inp.solveFor !== 'time' && inp.timeUnit === 'days'
      ? inp.timeValue
      : inp.solveFor !== 'time' && inp.timeUnit === 'weeks'
      ? inp.timeValue * 7
      : t * inp.dayCountBasis;

  const taxFrac = inp.taxRatePct / 100;
  const taxAmount = I * taxFrac;
  const netInterest = I - taxAmount;
  const netFinalBalance = P + netInterest;
  const effectiveAfterTaxRatePct = annualRatePct * (1 - taxFrac);
  const equivalentAnnualCagrPct = P > 0 && t > 0 ? (Math.pow(A / P, 1 / t) - 1) * 100 : 0;

  const annualInterest = P * r;
  const monthlyInterest = annualInterest / 12;
  const dailyInterest = annualInterest / inp.dayCountBasis;

  // Simple vs. Compound Comparison over identical P, r, t
  const compoundAnnualTotal = P * Math.pow(1 + r, t);
  const compoundMonthlyTotal = P * Math.pow(1 + r / 12, 12 * t);
  const compoundDailyTotal = P * Math.pow(1 + r / 365, 365 * t);
  const compoundMonthlyInterest = Math.max(0, compoundMonthlyTotal - P);
  const compoundAdvantageMonthly = Math.max(0, compoundMonthlyTotal - A);
  const compoundAdvantageDaily = Math.max(0, compoundDailyTotal - A);

  // Day-Count Convention Comparison (Exact/365 vs Banker's 360 vs Leap/366 for identical totalDays)
  const exact365Interest = P * r * (totalDays / 365);
  const dayCountRows: DayCountRow[] = ([365, 360, 366] as DayCountBasis[]).map((b) => {
    const ty = totalDays / b;
    const gi = P * r * ty;
    return {
      basis: b,
      timeYears: ty,
      grossInterest: gi,
      finalBalance: P + gi,
      deltaVs365: gi - exact365Interest,
    };
  });
  const row360 = dayCountRows.find((d) => d.basis === 360)!;
  const bankersRuleExtraVs365 = row360.deltaVs365;

  // Period-by-Period Schedule
  let stepUnit: 'year' | 'month' | 'day' = 'year';
  let steps = 10;
  if (t >= 2) {
    stepUnit = 'year';
    steps = Math.min(50, Math.max(2, Math.ceil(t)));
  } else if (totalDays >= 60) {
    stepUnit = 'month';
    steps = Math.min(24, Math.max(2, Math.round(t * 12)));
  } else {
    stepUnit = 'day';
    steps = Math.min(30, Math.max(2, Math.round(totalDays)));
  }

  const schedule: SimpleScheduleRow[] = [];
  for (let i = 0; i <= steps; i++) {
    const frac = steps > 0 ? i / steps : 1;
    const ti = t * frac;
    const cumSimpleInterest = P * r * ti;
    const prevCum = i > 0 ? P * r * (t * ((i - 1) / steps)) : 0;
    const simpleBalance = P + cumSimpleInterest;
    const netSimpleBalance = P + cumSimpleInterest * (1 - taxFrac);
    const compoundMonthlyBalance = P * Math.pow(1 + r / 12, 12 * ti);
    schedule.push({
      step: i,
      timeYears: ti,
      periodInterest: cumSimpleInterest - prevCum,
      cumSimpleInterest,
      simpleBalance,
      netSimpleBalance,
      compoundMonthlyBalance,
      compoundGap: Math.max(0, compoundMonthlyBalance - simpleBalance),
    });
  }

  return {
    solveFor: inp.solveFor,
    principal: P,
    annualRatePct,
    timeYears: t,
    timeInSelectedUnit,
    totalDays,
    dayCountBasis: inp.dayCountBasis,
    grossInterest: I,
    finalBalance: A,
    taxAmount,
    netInterest,
    netFinalBalance,
    effectiveAfterTaxRatePct,
    equivalentAnnualCagrPct,
    dailyInterest,
    monthlyInterest,
    annualInterest,
    compoundAnnualTotal,
    compoundMonthlyTotal,
    compoundDailyTotal,
    compoundMonthlyInterest,
    compoundAdvantageMonthly,
    compoundAdvantageDaily,
    dayCountRows,
    bankersRuleExtraVs365,
    stepUnit,
    schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportSimpleInterestCsv(
  result: SimpleInterestResult,
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.step,
        Number(row.periodInterest.toFixed(2)),
        Number(row.cumSimpleInterest.toFixed(2)),
        Number(row.simpleBalance.toFixed(2)),
        Number(row.netSimpleBalance.toFixed(2)),
        Number(row.compoundMonthlyBalance.toFixed(2)),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
