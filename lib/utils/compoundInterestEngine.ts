// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Compound Interest, APY, Tax Drag & Real Wealth Engine
// Zero DOM / Zero React — models 6 compounding frequencies (including
// continuous e^(rt)), start/end-of-month contributions, annual step-ups,
// regional tax drag, inflation-adjusted real purchasing power, Simple vs.
// Compound bonus, Rule of 72 vs. exact doubling, Reverse Goal Solver,
// sensitivity comparisons, and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type CompoundRegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type CompoundFrequency =
  | 'annual'
  | 'semiannual'
  | 'quarterly'
  | 'monthly'
  | 'daily'
  | 'continuous';
export type ContributionTiming = 'end' | 'start';
export type CompoundMode = 'growth' | 'compare' | 'goal' | 'schedule';

export interface CompoundInterestInput {
  region: CompoundRegionCode;
  currency: 'USD' | 'EUR';
  initialPrincipal: number;
  monthlyContribution: number;
  annualRatePct: number;
  years: number;
  frequency: CompoundFrequency;
  timing: ContributionTiming;
  annualContribStepUpPct: number;
  inflationRatePct: number;
  taxDragPct: number;
  targetGoal: number;
}

export interface CompoundScheduleRow {
  year: number;
  annualContribution: number;
  cumulativeContributions: number;
  cumulativePrincipal: number; // initial + cumulative contributions
  annualInterestNet: number;
  cumulativeInterestNet: number;
  cumulativeTaxDrag: number;
  endBalanceGross: number;
  endBalanceAfterTax: number;
  endBalanceReal: number;
}

export interface FrequencyCompareRow {
  id: 'simple' | CompoundFrequency;
  apyPct: number;
  endBalanceGross: number;
  deltaVsAnnual: number;
}

export interface RateSensitivityRow {
  offsetPct: number; // -2, 0, +2
  ratePct: number;
  endBalanceAfterTax: number;
  endBalanceReal: number;
}

export interface CompoundInterestResult {
  apyPct: number;
  afterTaxApyPct: number;
  realApyPct: number;
  endBalanceGross: number;
  endBalanceAfterTax: number;
  endBalanceReal: number;
  initialPrincipal: number;
  totalContributions: number;
  totalDeposited: number;
  totalInterestGross: number;
  totalInterestNet: number;
  totalTaxDrag: number;
  simpleInterestFutureValue: number;
  compoundingBonus: number;
  ruleOf72Years: number;
  exactDoublingYears: number;
  // Reverse Goal Solver
  targetGoal: number;
  goalGap: number; // positive = shortfall, <= 0 = surpassed
  requiredMonthlyForGoal: number;
  yearsToGoalAtCurrentPace: number | null; // null if > 80 yrs
  // Comparisons & Schedule
  frequencyComparison: FrequencyCompareRow[];
  rateSensitivity: RateSensitivityRow[];
  schedule: CompoundScheduleRow[];
}

export const REGIONAL_COMPOUND_PRESETS: Record<
  CompoundRegionCode,
  { label: string; input: CompoundInterestInput }
> = {
  US: {
    label: 'US 2026 (401k / Brokerage)',
    input: {
      region: 'US',
      currency: 'USD',
      initialPrincipal: 10000,
      monthlyContribution: 500,
      annualRatePct: 7.0,
      years: 20,
      frequency: 'monthly',
      timing: 'end',
      annualContribStepUpPct: 0,
      inflationRatePct: 2.5,
      taxDragPct: 0,
      targetGoal: 1000000,
    },
  },
  DE: {
    label: 'DE 2026 (ETF-Sparplan)',
    input: {
      region: 'DE',
      currency: 'EUR',
      initialPrincipal: 10000,
      monthlyContribution: 400,
      annualRatePct: 6.5,
      years: 20,
      frequency: 'monthly',
      timing: 'end',
      annualContribStepUpPct: 0,
      inflationRatePct: 2.2,
      taxDragPct: 18.5,
      targetGoal: 500000,
    },
  },
  FR: {
    label: 'FR 2026 (PEA / Assurance-Vie)',
    input: {
      region: 'FR',
      currency: 'EUR',
      initialPrincipal: 10000,
      monthlyContribution: 400,
      annualRatePct: 6.5,
      years: 20,
      frequency: 'monthly',
      timing: 'end',
      annualContribStepUpPct: 0,
      inflationRatePct: 2.1,
      taxDragPct: 17.2,
      targetGoal: 500000,
    },
  },
  ES: {
    label: 'ES 2026 (Fondos / Ahorro)',
    input: {
      region: 'ES',
      currency: 'EUR',
      initialPrincipal: 10000,
      monthlyContribution: 350,
      annualRatePct: 6.5,
      years: 20,
      frequency: 'monthly',
      timing: 'end',
      annualContribStepUpPct: 0,
      inflationRatePct: 2.3,
      taxDragPct: 19.0,
      targetGoal: 400000,
    },
  },
};

export function localeToCompoundRegion(locale: string): CompoundRegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function frequencyPeriods(freq: CompoundFrequency): number {
  switch (freq) {
    case 'annual':
      return 1;
    case 'semiannual':
      return 2;
    case 'quarterly':
      return 4;
    case 'monthly':
      return 12;
    case 'daily':
      return 365;
    case 'continuous':
      return Infinity;
  }
}

export function computeEffectiveAnnualRate(
  nominalRateDec: number,
  freq: CompoundFrequency
): number {
  if (nominalRateDec <= 0) return 0;
  if (freq === 'continuous') {
    return Math.exp(nominalRateDec) - 1;
  }
  const n = frequencyPeriods(freq);
  return Math.pow(1 + nominalRateDec / n, n) - 1;
}

interface SimOutcome {
  endBalanceGross: number;
  endBalanceAfterTax: number;
  endBalanceReal: number;
  totalContributions: number;
  simpleInterestFutureValue: number;
  schedule: CompoundScheduleRow[];
}

function simulateCompound(
  principal: number,
  monthlyContrib: number,
  nominalRatePct: number,
  years: number,
  freq: CompoundFrequency,
  timing: ContributionTiming,
  stepUpPct: number,
  inflationPct: number,
  taxDragPct: number,
  buildSchedule: boolean
): SimOutcome {
  const safePrincipal = Math.max(0, principal);
  const safeContrib = Math.max(0, monthlyContrib);
  const safeYears = Math.max(1, Math.min(80, Math.round(years)));
  const rNom = Math.max(0, nominalRatePct) / 100;
  const taxFrac = Math.max(0, Math.min(60, taxDragPct)) / 100;
  const infl = Math.max(0, Math.min(25, inflationPct)) / 100;
  const stepUp = Math.max(0, Math.min(25, stepUpPct)) / 100;

  const earGross = computeEffectiveAnnualRate(rNom, freq);
  const mRateGross = earGross > 0 ? Math.pow(1 + earGross, 1 / 12) - 1 : 0;
  const mRateNet = mRateGross * (1 - taxFrac);

  let balGross = safePrincipal;
  let balNet = safePrincipal;
  let cumContrib = 0;
  let cumInterestNet = 0;

  // Simple interest tracks exact non-compounded interest on principal + each deposit
  const totalMonths = safeYears * 12;
  let simpleInterestAccum = safePrincipal * rNom * safeYears;

  const schedule: CompoundScheduleRow[] = [];
  if (buildSchedule) {
    schedule.push({
      year: 0,
      annualContribution: 0,
      cumulativeContributions: 0,
      cumulativePrincipal: safePrincipal,
      annualInterestNet: 0,
      cumulativeInterestNet: 0,
      cumulativeTaxDrag: 0,
      endBalanceGross: safePrincipal,
      endBalanceAfterTax: safePrincipal,
      endBalanceReal: safePrincipal,
    });
  }

  for (let y = 1; y <= safeYears; y++) {
    const yearContribMonthly = safeContrib * Math.pow(1 + stepUp, y - 1);
    let yrContrib = 0;
    let yrIntNet = 0;

    for (let m = 1; m <= 12; m++) {
      const globalMonth = (y - 1) * 12 + m;
      const monthsRemainingForSimple =
        timing === 'start' ? totalMonths - globalMonth + 1 : totalMonths - globalMonth;

      if (timing === 'start') {
        balGross += yearContribMonthly;
        balNet += yearContribMonthly;
        yrContrib += yearContribMonthly;
        cumContrib += yearContribMonthly;
      }

      const intG = balGross * mRateGross;
      const intN = balNet * mRateNet;
      balGross += intG;
      balNet += intN;
      yrIntNet += intN;
      cumInterestNet += intN;

      if (timing === 'end') {
        balGross += yearContribMonthly;
        balNet += yearContribMonthly;
        yrContrib += yearContribMonthly;
        cumContrib += yearContribMonthly;
      }

      if (monthsRemainingForSimple > 0) {
        simpleInterestAccum += yearContribMonthly * (rNom / 12) * monthsRemainingForSimple;
      }
    }

    if (buildSchedule) {
      const deflator = Math.pow(1 + infl, y);
      schedule.push({
        year: y,
        annualContribution: yrContrib,
        cumulativeContributions: cumContrib,
        cumulativePrincipal: safePrincipal + cumContrib,
        annualInterestNet: yrIntNet,
        cumulativeInterestNet: cumInterestNet,
        cumulativeTaxDrag: Math.max(0, balGross - balNet),
        endBalanceGross: balGross,
        endBalanceAfterTax: balNet,
        endBalanceReal: deflator > 0 ? balNet / deflator : balNet,
      });
    }
  }

  const finalDeflator = Math.pow(1 + infl, safeYears);
  return {
    endBalanceGross: balGross,
    endBalanceAfterTax: balNet,
    endBalanceReal: finalDeflator > 0 ? balNet / finalDeflator : balNet,
    totalContributions: cumContrib,
    simpleInterestFutureValue: safePrincipal + cumContrib + simpleInterestAccum,
    schedule,
  };
}

function solveMonthlyForGoal(raw: CompoundInterestInput): number {
  const goal = Math.max(0, raw.targetGoal);
  const zeroContrib = simulateCompound(
    raw.initialPrincipal,
    0,
    raw.annualRatePct,
    raw.years,
    raw.frequency,
    raw.timing,
    raw.annualContribStepUpPct,
    raw.inflationRatePct,
    raw.taxDragPct,
    false
  );
  if (zeroContrib.endBalanceAfterTax >= goal) return 0;

  let lo = 0;
  let hi = Math.max(1000, goal / Math.max(1, raw.years * 12) * 2);
  while (
    simulateCompound(
      raw.initialPrincipal,
      hi,
      raw.annualRatePct,
      raw.years,
      raw.frequency,
      raw.timing,
      raw.annualContribStepUpPct,
      raw.inflationRatePct,
      raw.taxDragPct,
      false
    ).endBalanceAfterTax < goal &&
    hi < 1e9
  ) {
    hi *= 2;
  }

  for (let iter = 0; iter < 48; iter++) {
    const mid = (lo + hi) / 2;
    const sim = simulateCompound(
      raw.initialPrincipal,
      mid,
      raw.annualRatePct,
      raw.years,
      raw.frequency,
      raw.timing,
      raw.annualContribStepUpPct,
      raw.inflationRatePct,
      raw.taxDragPct,
      false
    );
    if (sim.endBalanceAfterTax >= goal) hi = mid;
    else lo = mid;
  }
  return hi;
}

function solveYearsToGoal(raw: CompoundInterestInput): number | null {
  const goal = Math.max(0, raw.targetGoal);
  if (raw.initialPrincipal >= goal) return 0;

  const rNom = Math.max(0, raw.annualRatePct) / 100;
  const taxFrac = Math.max(0, Math.min(60, raw.taxDragPct)) / 100;
  const stepUp = Math.max(0, Math.min(25, raw.annualContribStepUpPct)) / 100;
  const earGross = computeEffectiveAnnualRate(rNom, raw.frequency);
  const mRateGross = earGross > 0 ? Math.pow(1 + earGross, 1 / 12) - 1 : 0;
  const mRateNet = mRateGross * (1 - taxFrac);

  let balNet = Math.max(0, raw.initialPrincipal);
  const maxMonths = 80 * 12;
  for (let gm = 1; gm <= maxMonths; gm++) {
    const yearIdx = Math.floor((gm - 1) / 12);
    const contrib = Math.max(0, raw.monthlyContribution) * Math.pow(1 + stepUp, yearIdx);
    if (raw.timing === 'start') balNet += contrib;
    balNet += balNet * mRateNet;
    if (raw.timing === 'end') balNet += contrib;
    if (balNet >= goal) {
      return Number((gm / 12).toFixed(1));
    }
  }
  return null;
}

export function calculateCompoundInterest(
  raw: CompoundInterestInput
): CompoundInterestResult {
  const main = simulateCompound(
    raw.initialPrincipal,
    raw.monthlyContribution,
    raw.annualRatePct,
    raw.years,
    raw.frequency,
    raw.timing,
    raw.annualContribStepUpPct,
    raw.inflationRatePct,
    raw.taxDragPct,
    true
  );

  const rNom = Math.max(0, raw.annualRatePct) / 100;
  const taxFrac = Math.max(0, Math.min(60, raw.taxDragPct)) / 100;
  const infl = Math.max(0, Math.min(25, raw.inflationRatePct)) / 100;

  const earGross = computeEffectiveAnnualRate(rNom, raw.frequency);
  const mRateGross = earGross > 0 ? Math.pow(1 + earGross, 1 / 12) - 1 : 0;
  const earAfterTax = Math.pow(1 + mRateGross * (1 - taxFrac), 12) - 1;
  const realApy = (1 + earAfterTax) / (1 + infl) - 1;

  const totalDeposited = Math.max(0, raw.initialPrincipal) + main.totalContributions;
  const totalInterestGross = Math.max(0, main.endBalanceGross - totalDeposited);
  const totalInterestNet = Math.max(0, main.endBalanceAfterTax - totalDeposited);
  const totalTaxDrag = Math.max(0, main.endBalanceGross - main.endBalanceAfterTax);
  const compoundingBonus = Math.max(0, main.endBalanceGross - main.simpleInterestFutureValue);

  const ruleOf72Years = raw.annualRatePct > 0 ? 72 / raw.annualRatePct : 0;
  const exactDoublingYears = earGross > 0 ? Math.log(2) / Math.log(1 + earGross) : 0;

  // Frequency Comparison Matrix
  const annualSim = simulateCompound(
    raw.initialPrincipal,
    raw.monthlyContribution,
    raw.annualRatePct,
    raw.years,
    'annual',
    raw.timing,
    raw.annualContribStepUpPct,
    raw.inflationRatePct,
    0,
    false
  );
  const freqIds: CompoundFrequency[] = [
    'annual',
    'semiannual',
    'quarterly',
    'monthly',
    'daily',
    'continuous',
  ];
  const frequencyComparison: FrequencyCompareRow[] = [
    {
      id: 'simple',
      apyPct: raw.annualRatePct,
      endBalanceGross: main.simpleInterestFutureValue,
      deltaVsAnnual: main.simpleInterestFutureValue - annualSim.endBalanceGross,
    },
    ...freqIds.map((f) => {
      const sim = simulateCompound(
        raw.initialPrincipal,
        raw.monthlyContribution,
        raw.annualRatePct,
        raw.years,
        f,
        raw.timing,
        raw.annualContribStepUpPct,
        raw.inflationRatePct,
        0,
        false
      );
      return {
        id: f,
        apyPct: computeEffectiveAnnualRate(rNom, f) * 100,
        endBalanceGross: sim.endBalanceGross,
        deltaVsAnnual: sim.endBalanceGross - annualSim.endBalanceGross,
      };
    }),
  ];

  // Rate Sensitivity (-2%, Base, +2%)
  const rateSensitivity: RateSensitivityRow[] = [-2, 0, 2].map((offset) => {
    const ratePct = Math.max(0.5, raw.annualRatePct + offset);
    const sim = simulateCompound(
      raw.initialPrincipal,
      raw.monthlyContribution,
      ratePct,
      raw.years,
      raw.frequency,
      raw.timing,
      raw.annualContribStepUpPct,
      raw.inflationRatePct,
      raw.taxDragPct,
      false
    );
    return {
      offsetPct: offset,
      ratePct,
      endBalanceAfterTax: sim.endBalanceAfterTax,
      endBalanceReal: sim.endBalanceReal,
    };
  });

  const requiredMonthlyForGoal = solveMonthlyForGoal(raw);
  const yearsToGoalAtCurrentPace = solveYearsToGoal(raw);

  return {
    apyPct: earGross * 100,
    afterTaxApyPct: earAfterTax * 100,
    realApyPct: realApy * 100,
    endBalanceGross: main.endBalanceGross,
    endBalanceAfterTax: main.endBalanceAfterTax,
    endBalanceReal: main.endBalanceReal,
    initialPrincipal: Math.max(0, raw.initialPrincipal),
    totalContributions: main.totalContributions,
    totalDeposited,
    totalInterestGross,
    totalInterestNet,
    totalTaxDrag,
    simpleInterestFutureValue: main.simpleInterestFutureValue,
    compoundingBonus,
    ruleOf72Years,
    exactDoublingYears,
    targetGoal: Math.max(0, raw.targetGoal),
    goalGap: Math.max(0, raw.targetGoal) - main.endBalanceAfterTax,
    requiredMonthlyForGoal,
    yearsToGoalAtCurrentPace,
    frequencyComparison,
    rateSensitivity,
    schedule: main.schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportCompoundInterestCsv(
  result: CompoundInterestResult,
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.year,
        Math.round(row.annualContribution),
        Math.round(row.cumulativePrincipal),
        Math.round(row.cumulativeInterestNet),
        Math.round(row.endBalanceAfterTax),
        Math.round(row.endBalanceReal),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
