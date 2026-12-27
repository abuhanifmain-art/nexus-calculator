export type RegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type CurrencyCode = 'USD' | 'EUR';
export type RetirementMode = 'lifecycle' | 'gap_solver' | 'timing' | 'stress';

export interface RetirementInput {
  region: RegionCode;
  currency: CurrencyCode;
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  currentSavings: number;
  monthlyContribution: number;
  annualContributionGrowthPct: number;
  preRetirementReturnPct: number;
  postRetirementReturnPct: number;
  inflationRatePct: number;
  desiredMonthlyIncomeToday: number;
  publicPensionMonthlyToday: number;
  withdrawalTaxRatePct: number;
  safeWithdrawalRatePct: number;
}

export interface LifecycleYearRow {
  age: number;
  yearOffset: number;
  phase: 'accumulation' | 'drawdown';
  annualContribution: number;
  annualGrossWithdrawal: number;
  annualNetWithdrawalReal: number;
  annualPensionReal: number;
  endingNominalBalance: number;
  endingRealBalance: number;
}

export interface LifecycleSummary {
  yearsToRetirement: number;
  yearsInRetirement: number;
  nominalNestEggAtRetirement: number;
  realNestEggAtRetirement: number;
  totalPrincipalContributed: number;
  totalNominalGrowthAtRetirement: number;
  monthlyPensionGapToday: number;
  swrNetMonthlyPortfolioReal: number;
  totalSustainableMonthlyReal: number;
  monthlySurplusOrShortfallReal: number;
  depletionAge: number | null;
  survivesPlan: boolean;
  finalLegacyNominal: number;
  finalLegacyReal: number;
  rows: LifecycleYearRow[];
}

export interface GoalSolverResult {
  monthlyGapNetToday: number;
  monthlyGapGrossToday: number;
  requiredRealNestEggFinite: number;
  requiredNominalNestEggFinite: number;
  requiredRealNestEggSwr: number;
  requiredNominalNestEggSwr: number;
  requiredMonthlySavingsFinite: number;
  requiredMonthlySavingsSwr: number;
  monthlyDeltaVsCurrentFinite: number;
  monthlyDeltaVsCurrentSwr: number;
  fundedRatioFinitePct: number;
  fundedRatioSwrPct: number;
}

export interface TimingScenario {
  labelKey: 'timingEarly3' | 'timingBase' | 'timingDelay3' | 'timingDelay5';
  retirementAge: number;
  realNestEgg: number;
  nominalNestEgg: number;
  sustainableMonthlyReal: number;
  depletionAge: number | null;
  survivesPlan: boolean;
  finalLegacyReal: number;
}

export interface StressScenario {
  id: 'base' | 'bear' | 'high_inflation' | 'sorr_crash' | 'bull';
  realNestEggAtRetirement: number;
  depletionAge: number | null;
  survivesPlan: boolean;
  finalLegacyReal: number;
}

export interface RetirementResult {
  lifecycle: LifecycleSummary;
  goalSolver: GoalSolverResult;
  timing: TimingScenario[];
  stress: StressScenario[];
}

export interface RegionalPreset {
  region: RegionCode;
  currency: CurrencyCode;
  input: RetirementInput;
}

export const REGIONAL_PRESETS: Record<RegionCode, RegionalPreset> = {
  US: {
    region: 'US',
    currency: 'USD',
    input: {
      region: 'US',
      currency: 'USD',
      currentAge: 35,
      retirementAge: 67,
      lifeExpectancy: 92,
      currentSavings: 65000,
      monthlyContribution: 900,
      annualContributionGrowthPct: 2.0,
      preRetirementReturnPct: 7.0,
      postRetirementReturnPct: 5.0,
      inflationRatePct: 2.5,
      desiredMonthlyIncomeToday: 5500,
      publicPensionMonthlyToday: 2071, // 2026 SSA avg retired worker (2.8% COLA)
      withdrawalTaxRatePct: 12,
      safeWithdrawalRatePct: 4.0,
    },
  },
  DE: {
    region: 'DE',
    currency: 'EUR',
    input: {
      region: 'DE',
      currency: 'EUR',
      currentAge: 35,
      retirementAge: 67, // Regelaltersgrenze 67
      lifeExpectancy: 92,
      currentSavings: 45000,
      monthlyContribution: 650,
      annualContributionGrowthPct: 2.0,
      preRetirementReturnPct: 6.5,
      postRetirementReturnPct: 4.5,
      inflationRatePct: 2.2,
      desiredMonthlyIncomeToday: 3400,
      publicPensionMonthlyToday: 1650, // ~40 EP x 42.52 EUR (July 2026) net est.
      withdrawalTaxRatePct: 10, // effective avg on ETF withdrawal after 30% Teilfreistellung + basis
      safeWithdrawalRatePct: 4.0,
    },
  },
  FR: {
    region: 'FR',
    currency: 'EUR',
    input: {
      region: 'FR',
      currency: 'EUR',
      currentAge: 35,
      retirementAge: 64, // Âge légal 64 ans
      lifeExpectancy: 92,
      currentSavings: 40000,
      monthlyContribution: 600,
      annualContributionGrowthPct: 2.0,
      preRetirementReturnPct: 6.5,
      postRetirementReturnPct: 4.5,
      inflationRatePct: 2.1,
      desiredMonthlyIncomeToday: 3200,
      publicPensionMonthlyToday: 1850,
      withdrawalTaxRatePct: 12,
      safeWithdrawalRatePct: 4.0,
    },
  },
  ES: {
    region: 'ES',
    currency: 'EUR',
    input: {
      region: 'ES',
      currency: 'EUR',
      currentAge: 35,
      retirementAge: 67, // 66y 10m in 2026 -> 67 by 2027
      lifeExpectancy: 92,
      currentSavings: 35000,
      monthlyContribution: 550,
      annualContributionGrowthPct: 2.0,
      preRetirementReturnPct: 6.5,
      postRetirementReturnPct: 4.5,
      inflationRatePct: 2.2,
      desiredMonthlyIncomeToday: 2900,
      publicPensionMonthlyToday: 1600,
      withdrawalTaxRatePct: 10,
      safeWithdrawalRatePct: 4.0,
    },
  },
};

export function localeToRegion(locale: string): RegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

function simulateLifecycle(
  inp: RetirementInput,
  opts?: {
    retireAgeOverride?: number;
    monthlyContributionOverride?: number;
    returnDeltaPct?: number;
    inflationDeltaPct?: number;
    firstRetireYearCrashPct?: number; // e.g., -20 means -20% instant shock in retirement year 1
  }
): LifecycleSummary {
  const currentAge = Math.round(clamp(inp.currentAge, 18, 82));
  const rawRetire = opts?.retireAgeOverride ?? inp.retirementAge;
  const retirementAge = Math.round(clamp(rawRetire, currentAge + 1, 88));
  const lifeExpectancy = Math.round(clamp(inp.lifeExpectancy, retirementAge + 2, 105));
  const yearsToRetirement = retirementAge - currentAge;
  const yearsInRetirement = lifeExpectancy - retirementAge;

  const currentSavings = clamp(inp.currentSavings, 0, 100_000_000);
  const baseMonthlyContrib = clamp(
    opts?.monthlyContributionOverride ?? inp.monthlyContribution,
    0,
    500_000
  );
  const contribGrowth = clamp(inp.annualContributionGrowthPct, 0, 12) / 100;
  const rPreAnnual = clamp(inp.preRetirementReturnPct + (opts?.returnDeltaPct ?? 0), -5, 20) / 100;
  const rPostAnnual = clamp(inp.postRetirementReturnPct + (opts?.returnDeltaPct ?? 0), -5, 18) / 100;
  const infAnnual = clamp(inp.inflationRatePct + (opts?.inflationDeltaPct ?? 0), 0, 15) / 100;
  const desiredMonthlyToday = clamp(inp.desiredMonthlyIncomeToday, 0, 500_000);
  const pensionMonthlyToday = clamp(inp.publicPensionMonthlyToday, 0, 500_000);
  const taxRate = clamp(inp.withdrawalTaxRatePct, 0, 55) / 100;
  const swr = clamp(inp.safeWithdrawalRatePct, 1, 10) / 100;

  const rPreMonthly = rPreAnnual / 12;
  const rPostMonthly = rPostAnnual / 12;
  const monthlyGapToday = Math.max(0, desiredMonthlyToday - pensionMonthlyToday);

  let balance = currentSavings;
  let totalContributed = currentSavings;
  const rows: LifecycleYearRow[] = [
    {
      age: currentAge,
      yearOffset: 0,
      phase: 'accumulation',
      annualContribution: 0,
      annualGrossWithdrawal: 0,
      annualNetWithdrawalReal: 0,
      annualPensionReal: 0,
      endingNominalBalance: balance,
      endingRealBalance: balance,
    },
  ];

  // Phase 1: Accumulation
  for (let yr = 1; yr <= yearsToRetirement; yr += 1) {
    const monthlyC = baseMonthlyContrib * Math.pow(1 + contribGrowth, yr - 1);
    let annualC = 0;
    for (let m = 1; m <= 12; m += 1) {
      balance = balance * (1 + rPreMonthly) + monthlyC;
      annualC += monthlyC;
    }
    totalContributed += annualC;
    const deflator = Math.pow(1 + infAnnual, yr);
    rows.push({
      age: currentAge + yr,
      yearOffset: yr,
      phase: 'accumulation',
      annualContribution: annualC,
      annualGrossWithdrawal: 0,
      annualNetWithdrawalReal: 0,
      annualPensionReal: 0,
      endingNominalBalance: balance,
      endingRealBalance: balance / deflator,
    });
  }

  const nominalNestEggAtRetirement = balance;
  const retireDeflator = Math.pow(1 + infAnnual, yearsToRetirement);
  const realNestEggAtRetirement = nominalNestEggAtRetirement / retireDeflator;
  const totalNominalGrowthAtRetirement = nominalNestEggAtRetirement - totalContributed;

  const swrGrossMonthlyReal = (realNestEggAtRetirement * swr) / 12;
  const swrNetMonthlyPortfolioReal = swrGrossMonthlyReal * (1 - taxRate);
  const totalSustainableMonthlyReal = swrNetMonthlyPortfolioReal + pensionMonthlyToday;
  const monthlySurplusOrShortfallReal = totalSustainableMonthlyReal - desiredMonthlyToday;

  // Phase 2: Drawdown
  let depletionAge: number | null = null;
  for (let k = 1; k <= yearsInRetirement; k += 1) {
    const yearOffset = yearsToRetirement + k;
    const age = retirementAge + k;
    const deflator = Math.pow(1 + infAnnual, yearOffset);

    // Optional Year-1 Sequence-of-Returns Crash shock
    if (k === 1 && opts?.firstRetireYearCrashPct) {
      balance = Math.max(0, balance * (1 + opts.firstRetireYearCrashPct / 100));
    }

    const inflationFactorStart = Math.pow(1 + infAnnual, yearsToRetirement + k - 1);
    const monthlyNetGapNominal = monthlyGapToday * inflationFactorStart;
    const monthlyGrossNeed = taxRate < 0.95 ? monthlyNetGapNominal / (1 - taxRate) : monthlyNetGapNominal;

    let annualGrossW = 0;
    for (let m = 1; m <= 12; m += 1) {
      if (balance <= 0) break;
      balance = balance * (1 + rPostMonthly);
      const actualW = Math.min(balance, monthlyGrossNeed);
      balance = Math.max(0, balance - actualW);
      annualGrossW += actualW;
    }

    if (balance <= 0.01 && depletionAge === null && monthlyGrossNeed > 0) {
      depletionAge = age;
    }

    rows.push({
      age,
      yearOffset,
      phase: 'drawdown',
      annualContribution: 0,
      annualGrossWithdrawal: annualGrossW,
      annualNetWithdrawalReal: (annualGrossW * (1 - taxRate)) / deflator,
      annualPensionReal: pensionMonthlyToday * 12,
      endingNominalBalance: balance,
      endingRealBalance: balance / deflator,
    });
  }

  const finalRow = rows[rows.length - 1];
  return {
    yearsToRetirement,
    yearsInRetirement,
    nominalNestEggAtRetirement,
    realNestEggAtRetirement,
    totalPrincipalContributed: totalContributed,
    totalNominalGrowthAtRetirement,
    monthlyPensionGapToday: monthlyGapToday,
    swrNetMonthlyPortfolioReal,
    totalSustainableMonthlyReal,
    monthlySurplusOrShortfallReal,
    depletionAge,
    survivesPlan: depletionAge === null,
    finalLegacyNominal: finalRow ? finalRow.endingNominalBalance : 0,
    finalLegacyReal: finalRow ? finalRow.endingRealBalance : 0,
    rows,
  };
}

function solveMonthlyForTargetRealNestEgg(
  inp: RetirementInput,
  targetRealNestEgg: number
): number {
  if (targetRealNestEgg <= 0) return 0;
  const zeroCheck = simulateLifecycle(inp, { monthlyContributionOverride: 0 });
  if (zeroCheck.realNestEggAtRetirement >= targetRealNestEgg) return 0;

  let lo = 0;
  let hi = 250_000;
  for (let iter = 0; iter < 42; iter += 1) {
    const mid = (lo + hi) / 2;
    const sim = simulateLifecycle(inp, { monthlyContributionOverride: mid });
    if (sim.realNestEggAtRetirement >= targetRealNestEgg) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return hi;
}

export function calculateRetirement(raw: RetirementInput): RetirementResult {
  const lifecycle = simulateLifecycle(raw);

  // Mode 2: Reverse Monthly Savings Goal Solver (Finite Horizon + SWR Benchmark)
  const taxRate = clamp(raw.withdrawalTaxRatePct, 0, 55) / 100;
  const swr = clamp(raw.safeWithdrawalRatePct, 1, 10) / 100;
  const inf = clamp(raw.inflationRatePct, 0, 15) / 100;
  const rPost = clamp(raw.postRetirementReturnPct, -5, 18) / 100;

  const monthlyGapNetToday = lifecycle.monthlyPensionGapToday;
  const monthlyGapGrossToday = taxRate < 0.95 ? monthlyGapNetToday / (1 - taxRate) : monthlyGapNetToday;
  const annualGapGrossToday = monthlyGapGrossToday * 12;

  // Real post-retirement monthly rate
  const rRealAnnual = (1 + rPost) / (1 + inf) - 1;
  const rRealMonthly = rRealAnnual / 12;
  const nRetireMonths = lifecycle.yearsInRetirement * 12;

  let requiredRealNestEggFinite = 0;
  if (monthlyGapGrossToday > 0 && nRetireMonths > 0) {
    if (Math.abs(rRealMonthly) < 1e-7) {
      requiredRealNestEggFinite = monthlyGapGrossToday * nRetireMonths;
    } else {
      requiredRealNestEggFinite =
        monthlyGapGrossToday * ((1 - Math.pow(1 + rRealMonthly, -nRetireMonths)) / rRealMonthly);
    }
  }

  const requiredRealNestEggSwr = swr > 0 ? annualGapGrossToday / swr : 0;
  const deflatorAtRetire = Math.pow(1 + inf, lifecycle.yearsToRetirement);
  const requiredNominalNestEggFinite = requiredRealNestEggFinite * deflatorAtRetire;
  const requiredNominalNestEggSwr = requiredRealNestEggSwr * deflatorAtRetire;

  const requiredMonthlySavingsFinite = solveMonthlyForTargetRealNestEgg(raw, requiredRealNestEggFinite);
  const requiredMonthlySavingsSwr = solveMonthlyForTargetRealNestEgg(raw, requiredRealNestEggSwr);

  const curC = clamp(raw.monthlyContribution, 0, 500_000);
  const goalSolver: GoalSolverResult = {
    monthlyGapNetToday,
    monthlyGapGrossToday,
    requiredRealNestEggFinite,
    requiredNominalNestEggFinite,
    requiredRealNestEggSwr,
    requiredNominalNestEggSwr,
    requiredMonthlySavingsFinite,
    requiredMonthlySavingsSwr,
    monthlyDeltaVsCurrentFinite: requiredMonthlySavingsFinite - curC,
    monthlyDeltaVsCurrentSwr: requiredMonthlySavingsSwr - curC,
    fundedRatioFinitePct:
      requiredRealNestEggFinite > 0
        ? (lifecycle.realNestEggAtRetirement / requiredRealNestEggFinite) * 100
        : 100,
    fundedRatioSwrPct:
      requiredRealNestEggSwr > 0
        ? (lifecycle.realNestEggAtRetirement / requiredRealNestEggSwr) * 100
        : 100,
  };

  // Mode 3: Retire Early vs Delay Sensitivity
  const baseAge = Math.round(clamp(raw.retirementAge, raw.currentAge + 1, 88));
  const timingSpecs: Array<{
    labelKey: TimingScenario['labelKey'];
    offset: number;
  }> = [
    { labelKey: 'timingEarly3', offset: -3 },
    { labelKey: 'timingBase', offset: 0 },
    { labelKey: 'timingDelay3', offset: 3 },
    { labelKey: 'timingDelay5', offset: 5 },
  ];

  const timing: TimingScenario[] = timingSpecs.map((sp) => {
    const targetAge = Math.round(clamp(baseAge + sp.offset, raw.currentAge + 1, raw.lifeExpectancy - 2));
    const sim = sp.offset === 0 ? lifecycle : simulateLifecycle(raw, { retireAgeOverride: targetAge });
    return {
      labelKey: sp.labelKey,
      retirementAge: targetAge,
      realNestEgg: sim.realNestEggAtRetirement,
      nominalNestEgg: sim.nominalNestEggAtRetirement,
      sustainableMonthlyReal: sim.totalSustainableMonthlyReal,
      depletionAge: sim.depletionAge,
      survivesPlan: sim.survivesPlan,
      finalLegacyReal: sim.finalLegacyReal,
    };
  });

  // Mode 4: Market & Sequence-of-Returns Stress Test
  const bearSim = simulateLifecycle(raw, { returnDeltaPct: -1.5 });
  const infSim = simulateLifecycle(raw, { inflationDeltaPct: 1.5 });
  const sorrSim = simulateLifecycle(raw, { firstRetireYearCrashPct: -20 });
  const bullSim = simulateLifecycle(raw, { returnDeltaPct: 1.5 });

  const stress: StressScenario[] = [
    {
      id: 'base',
      realNestEggAtRetirement: lifecycle.realNestEggAtRetirement,
      depletionAge: lifecycle.depletionAge,
      survivesPlan: lifecycle.survivesPlan,
      finalLegacyReal: lifecycle.finalLegacyReal,
    },
    {
      id: 'bear',
      realNestEggAtRetirement: bearSim.realNestEggAtRetirement,
      depletionAge: bearSim.depletionAge,
      survivesPlan: bearSim.survivesPlan,
      finalLegacyReal: bearSim.finalLegacyReal,
    },
    {
      id: 'high_inflation',
      realNestEggAtRetirement: infSim.realNestEggAtRetirement,
      depletionAge: infSim.depletionAge,
      survivesPlan: infSim.survivesPlan,
      finalLegacyReal: infSim.finalLegacyReal,
    },
    {
      id: 'sorr_crash',
      realNestEggAtRetirement: sorrSim.realNestEggAtRetirement,
      depletionAge: sorrSim.depletionAge,
      survivesPlan: sorrSim.survivesPlan,
      finalLegacyReal: sorrSim.finalLegacyReal,
    },
    {
      id: 'bull',
      realNestEggAtRetirement: bullSim.realNestEggAtRetirement,
      depletionAge: bullSim.depletionAge,
      survivesPlan: bullSim.survivesPlan,
      finalLegacyReal: bullSim.finalLegacyReal,
    },
  ];

  return { lifecycle, goalSolver, timing, stress };
}

function csvEscape(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportRetirementScheduleCsv(
  rows: LifecycleYearRow[],
  headers: {
    age: string;
    phase: string;
    contribution: string;
    withdrawal: string;
    nominalBalance: string;
    realBalance: string;
  }
): string {
  const head = [
    headers.age,
    headers.phase,
    headers.contribution,
    headers.withdrawal,
    headers.nominalBalance,
    headers.realBalance,
  ]
    .map(csvEscape)
    .join(',');

  const body = rows.map((r) =>
    [
      r.age,
      r.phase,
      r.annualContribution.toFixed(2),
      r.annualGrossWithdrawal.toFixed(2),
      r.endingNominalBalance.toFixed(2),
      r.endingRealBalance.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [head, ...body].join('\r\n');
}
