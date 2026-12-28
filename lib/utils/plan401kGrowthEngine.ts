// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 401(k) Growth & Milestone Trajectory Engine
// Zero DOM / Zero React — implements IRS Notice 2025-67 (Tax Year 2026):
// $24,500 base elective deferral, $8,000 age 50+ catch-up, $11,250 SECURE 2.0
// ages 60-63 Super Catch-Up, $72,000 § 415(c) combined cap, $150,000 Mandatory
// Roth Catch-Up wage threshold, vesting schedules, per-paycheck true-up risk,
// millionaire milestone finder, contribution boost ladder, 3-regime market
// stress curves, delay cost analyzer, and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type GrowthCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD';
export type Growth401kPresetId = 'us_career' | 'us_catchup' | 'fr_per' | 'de_bav';
export type Growth401kTab = 'trajectory' | 'ladder' | 'stress' | 'ledger';
export type VestingScheduleId = 'immediate' | 'cliff3' | 'graded6';

export const IRS_2026_GROWTH_CAPS = {
  electiveDeferral: 24500,
  catchUp50Plus: 8000,
  superCatchUp60To63: 11250,
  section415cCombined: 72000,
  mandatoryRothCatchUpWages: 150000,
} as const;

export const GROWTH_CURRENCIES: Record<GrowthCurrencyCode, { code: GrowthCurrencyCode; symbol: string }> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CAD: { code: 'CAD', symbol: 'CA$' },
};

export interface Growth401kInput {
  currency: GrowthCurrencyCode;
  currentAge: number;
  retirementAge: number;
  currentBalance: number;
  annualSalary: number;
  salaryGrowthPct: number;
  employeeContribPct: number;
  employerMatchPct: number;
  employerMatchCapPct: number;
  annualReturnPct: number;
  expenseRatioPct: number;
  inflationPct: number;
  enforceIrsCaps: boolean;
  indexIrsCaps: boolean;
  vestingSchedule: VestingScheduleId;
  payPeriodsPerYear: number;
  hasTrueUp: boolean;
}

export interface Growth401kPreset {
  id: Growth401kPresetId;
  input: Growth401kInput;
}

export const GROWTH_401K_PRESETS: Record<Growth401kPresetId, Growth401kPreset> = {
  us_career: {
    id: 'us_career',
    input: {
      currency: 'USD',
      currentAge: 28,
      retirementAge: 65,
      currentBalance: 25000,
      annualSalary: 85000,
      salaryGrowthPct: 2.5,
      employeeContribPct: 9,
      employerMatchPct: 50,
      employerMatchCapPct: 6,
      annualReturnPct: 8.0,
      expenseRatioPct: 0.06,
      inflationPct: 2.5,
      enforceIrsCaps: true,
      indexIrsCaps: true,
      vestingSchedule: 'graded6',
      payPeriodsPerYear: 26,
      hasTrueUp: true,
    },
  },
  us_catchup: {
    id: 'us_catchup',
    input: {
      currency: 'USD',
      currentAge: 52,
      retirementAge: 65,
      currentBalance: 350000,
      annualSalary: 165000,
      salaryGrowthPct: 2.0,
      employeeContribPct: 24,
      employerMatchPct: 100,
      employerMatchCapPct: 5,
      annualReturnPct: 7.5,
      expenseRatioPct: 0.08,
      inflationPct: 2.5,
      enforceIrsCaps: true,
      indexIrsCaps: true,
      vestingSchedule: 'immediate',
      payPeriodsPerYear: 26,
      hasTrueUp: false,
    },
  },
  fr_per: {
    id: 'fr_per',
    input: {
      currency: 'EUR',
      currentAge: 32,
      retirementAge: 64,
      currentBalance: 20000,
      annualSalary: 55000,
      salaryGrowthPct: 2.0,
      employeeContribPct: 6,
      employerMatchPct: 100,
      employerMatchCapPct: 3,
      annualReturnPct: 6.5,
      expenseRatioPct: 0.2,
      inflationPct: 2.0,
      enforceIrsCaps: false,
      indexIrsCaps: false,
      vestingSchedule: 'immediate',
      payPeriodsPerYear: 12,
      hasTrueUp: true,
    },
  },
  de_bav: {
    id: 'de_bav',
    input: {
      currency: 'EUR',
      currentAge: 30,
      retirementAge: 67,
      currentBalance: 15000,
      annualSalary: 65000,
      salaryGrowthPct: 2.0,
      employeeContribPct: 6,
      employerMatchPct: 25,
      employerMatchCapPct: 6,
      annualReturnPct: 7.0,
      expenseRatioPct: 0.25,
      inflationPct: 2.0,
      enforceIrsCaps: false,
      indexIrsCaps: false,
      vestingSchedule: 'cliff3',
      payPeriodsPerYear: 12,
      hasTrueUp: true,
    },
  },
};

export interface Growth401kYearlyRow {
  year: number;
  age: number;
  salary: number;
  employeeContribution: number;
  employerMatch: number;
  catchUpApplied: number;
  annualGrowth: number;
  nominalBalance: number;
  realBalance: number;
  cumEmployee: number;
  cumEmployer: number;
  cumGrowth: number;
  irsCapHit: boolean;
  isSuperCatchUpYear: boolean;
}

export interface MilestoneHit {
  target: number;
  reached: boolean;
  age: number | null;
  year: number | null;
}

export interface RateLadderRow {
  id: 'current' | 'plus1' | 'plus2' | 'plus3' | 'max_irs';
  contribPct: number;
  year1MonthlyExtra: number;
  finalNominal: number;
  finalReal: number;
  extraWealthNominal: number;
  millionaireAge: number | null;
}

export interface StressCurveSet {
  conservativeReturnPct: number;
  baselineReturnPct: number;
  aggressiveReturnPct: number;
  conservativeFinalNominal: number;
  baselineFinalNominal: number;
  aggressiveFinalNominal: number;
  conservativeFinalReal: number;
  baselineFinalReal: number;
  aggressiveFinalReal: number;
  points: {
    age: number;
    conservative: number;
    baseline: number;
    aggressive: number;
  }[];
}

export interface DelayCostRow {
  delayYears: number;
  startAge: number;
  finalNominal: number;
  wealthLostNominal: number;
  monthlyIncomeLost4Pct: number;
}

export interface TrueUpAnalysis {
  year1DesiredDeferral: number;
  year1AllowedDeferral: number;
  maxesOutEarly: boolean;
  paycheckCapHitNumber: number | null;
  missedPaychecksWithoutTrueUp: number;
  forfeitedMatchWithoutTrueUp: number;
}

export interface Growth401kResult {
  years: number;
  netReturnPct: number;
  startingBalance: number;
  finalNominalBalance: number;
  finalRealBalance: number;
  totalEmployeeContributions: number;
  totalEmployerMatch: number;
  totalCatchUpContributions: number;
  totalInvestmentGrowth: number;
  monthlyIncome4PctNominal: number;
  monthlyIncome4PctReal: number;
  year1EmployeeContribution: number;
  year1EmployerMatch: number;
  year1EmployeeCap: number;
  year1LeftOnTableMatch: number;
  effectiveMatchRatePct: number;
  mandatoryRothCatchUpApplies: boolean;
  irsCapHitYears: number;
  superCatchUpYears: number;
  withoutMatchFinalNominal: number;
  matchWealthAddedNominal: number;
  vestedPctAtYear2: number;
  unvestedMatchAtYear2: number;
  milestones: MilestoneHit[];
  millionaireAge: number | null;
  trueUp: TrueUpAnalysis;
  rateLadder: RateLadderRow[];
  stress: StressCurveSet;
  delayCosts: DelayCostRow[];
  schedule: Growth401kYearlyRow[];
}

function clamp(n: number, lo: number, hi: number): number {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function sanitizeInput(raw: Growth401kInput): Growth401kInput {
  const currentAge = Math.round(clamp(raw.currentAge, 18, 75));
  const retirementAge = Math.round(clamp(raw.retirementAge, currentAge + 1, 80));
  return {
    currency: raw.currency || 'USD',
    currentAge,
    retirementAge,
    currentBalance: clamp(raw.currentBalance, 0, 50_000_000),
    annualSalary: clamp(raw.annualSalary, 0, 5_000_000),
    salaryGrowthPct: clamp(raw.salaryGrowthPct, 0, 15),
    employeeContribPct: clamp(raw.employeeContribPct, 0, 100),
    employerMatchPct: clamp(raw.employerMatchPct, 0, 200),
    employerMatchCapPct: clamp(raw.employerMatchCapPct, 0, 50),
    annualReturnPct: clamp(raw.annualReturnPct, 0, 20),
    expenseRatioPct: clamp(raw.expenseRatioPct, 0, 3),
    inflationPct: clamp(raw.inflationPct, 0, 10),
    enforceIrsCaps: Boolean(raw.enforceIrsCaps),
    indexIrsCaps: Boolean(raw.indexIrsCaps),
    vestingSchedule: raw.vestingSchedule || 'immediate',
    payPeriodsPerYear: Math.round(clamp(raw.payPeriodsPerYear || 26, 12, 52)),
    hasTrueUp: Boolean(raw.hasTrueUp),
  };
}

function vestedFractionAtYears(schedule: VestingScheduleId, serviceYears: number): number {
  if (schedule === 'immediate') return 1;
  if (schedule === 'cliff3') return serviceYears >= 3 ? 1 : 0;
  // 2-to-6 year graded: 0% yr1, 20% yr2, 40% yr3, 60% yr4, 80% yr5, 100% yr6+
  if (serviceYears < 2) return 0;
  return Math.min(1, (serviceYears - 1) * 0.2);
}

interface CoreRunOutput {
  schedule: Growth401kYearlyRow[];
  finalNominal: number;
  finalReal: number;
  totalEmp: number;
  totalMatch: number;
  totalCatchUp: number;
  totalGrowth: number;
  irsCapHitYears: number;
  superCatchUpYears: number;
  year1EmployeeCap: number;
  year1DesiredEmp: number;
  year1Emp: number;
  year1Match: number;
  year1LeftOnTableMatch: number;
  millionaireAge: number | null;
}

function runCoreSimulation(inp: Growth401kInput): CoreRunOutput {
  const years = inp.retirementAge - inp.currentAge;
  const netReturn = Math.max(-0.5, (inp.annualReturnPct - inp.expenseRatioPct) / 100);
  const salaryG = inp.salaryGrowthPct / 100;
  const infl = inp.inflationPct / 100;
  const empPct = inp.employeeContribPct / 100;
  const matchRate = inp.employerMatchPct / 100;
  const matchCap = inp.employerMatchCapPct / 100;

  let balance = inp.currentBalance;
  let cumEmp = 0;
  let cumMatch = 0;
  let cumGrowth = 0;
  let totalCatchUp = 0;
  let irsCapHitYears = 0;
  let superCatchUpYears = 0;
  let year1EmployeeCap = 0;
  let year1DesiredEmp = 0;
  let year1Emp = 0;
  let year1Match = 0;
  let year1LeftOnTableMatch = 0;
  let millionaireAge: number | null = balance >= 1_000_000 ? inp.currentAge : null;

  const schedule: Growth401kYearlyRow[] = [
    {
      year: 0,
      age: inp.currentAge,
      salary: inp.annualSalary,
      employeeContribution: 0,
      employerMatch: 0,
      catchUpApplied: 0,
      annualGrowth: 0,
      nominalBalance: balance,
      realBalance: balance,
      cumEmployee: 0,
      cumEmployer: 0,
      cumGrowth: 0,
      irsCapHit: false,
      isSuperCatchUpYear: false,
    },
  ];

  for (let k = 1; k <= years; k++) {
    const contribAge = inp.currentAge + k - 1;
    const endAge = inp.currentAge + k;
    const salary = inp.annualSalary * Math.pow(1 + salaryG, k - 1);
    const capMult = inp.indexIrsCaps ? Math.pow(1 + infl, k - 1) : 1;

    const baseCap = IRS_2026_GROWTH_CAPS.electiveDeferral * capMult;
    const isSuper = contribAge >= 60 && contribAge <= 63;
    const catchUpAllowance = isSuper
      ? IRS_2026_GROWTH_CAPS.superCatchUp60To63 * capMult
      : contribAge >= 50
      ? IRS_2026_GROWTH_CAPS.catchUp50Plus * capMult
      : 0;
    const maxEmp = baseCap + catchUpAllowance;
    const rawEmp = salary * empPct;

    let empContrib = rawEmp;
    let catchUpApplied = 0;
    let irsCapHit = false;

    if (inp.enforceIrsCaps) {
      empContrib = Math.min(rawEmp, maxEmp);
      catchUpApplied = Math.max(0, empContrib - baseCap);
      irsCapHit = rawEmp > maxEmp + 0.01;
    }

    const effectiveEmpPct = salary > 0 ? empContrib / salary : 0;
    const matchedPct = Math.min(effectiveEmpPct, matchCap);
    let empMatch = salary * matchedPct * matchRate;

    if (inp.enforceIrsCaps) {
      const combinedCap = IRS_2026_GROWTH_CAPS.section415cCombined * capMult + catchUpApplied;
      empMatch = Math.max(0, Math.min(empMatch, combinedCap - empContrib));
    }

    const maxPossibleYearMatch = salary * matchCap * matchRate;
    const annualGrowth = balance * netReturn + (empContrib + empMatch) * (netReturn / 2);
    balance = balance + empContrib + empMatch + annualGrowth;
    const realBalance = balance / Math.pow(1 + infl, k);

    cumEmp += empContrib;
    cumMatch += empMatch;
    cumGrowth += annualGrowth;
    totalCatchUp += catchUpApplied;
    if (irsCapHit) irsCapHitYears++;
    if (isSuper && catchUpApplied > 0) superCatchUpYears++;

    if (k === 1) {
      year1EmployeeCap = inp.enforceIrsCaps ? maxEmp : 0;
      year1DesiredEmp = rawEmp;
      year1Emp = empContrib;
      year1Match = empMatch;
      year1LeftOnTableMatch = Math.max(0, maxPossibleYearMatch - empMatch);
    }

    if (millionaireAge === null && balance >= 1_000_000) {
      millionaireAge = endAge;
    }

    schedule.push({
      year: k,
      age: endAge,
      salary,
      employeeContribution: empContrib,
      employerMatch: empMatch,
      catchUpApplied,
      annualGrowth,
      nominalBalance: balance,
      realBalance,
      cumEmployee: cumEmp,
      cumEmployer: cumMatch,
      cumGrowth,
      irsCapHit,
      isSuperCatchUpYear: isSuper && catchUpApplied > 0,
    });
  }

  const last = schedule[schedule.length - 1];
  return {
    schedule,
    finalNominal: last.nominalBalance,
    finalReal: last.realBalance,
    totalEmp: cumEmp,
    totalMatch: cumMatch,
    totalCatchUp,
    totalGrowth: cumGrowth,
    irsCapHitYears,
    superCatchUpYears,
    year1EmployeeCap,
    year1DesiredEmp,
    year1Emp,
    year1Match,
    year1LeftOnTableMatch,
    millionaireAge,
  };
}

export function calculate401kGrowth(raw: Growth401kInput): Growth401kResult {
  const inp = sanitizeInput(raw);
  const base = runCoreSimulation(inp);
  const noMatch = runCoreSimulation({ ...inp, employerMatchPct: 0 });

  // Milestones
  const milestoneTargets = [100_000, 250_000, 500_000, 1_000_000, 2_000_000, 3_000_000];
  const milestones: MilestoneHit[] = milestoneTargets.map((target) => {
    const hit = base.schedule.find((r) => r.nominalBalance >= target);
    return {
      target,
      reached: Boolean(hit),
      age: hit ? hit.age : null,
      year: hit ? hit.year : null,
    };
  });

  // Vesting snapshot at Year 2 (illustrative early job-change risk)
  const vestedFracY2 = vestedFractionAtYears(inp.vestingSchedule, 2);
  const y2Row = base.schedule[Math.min(2, base.schedule.length - 1)];
  const unvestedMatchAtYear2 = y2Row ? y2Row.cumEmployer * (1 - vestedFracY2) : 0;

  // Per-Paycheck True-Up Risk Analysis
  const payPeriods = inp.payPeriodsPerYear;
  const year1Allowed = inp.enforceIrsCaps ? base.year1EmployeeCap : base.year1DesiredEmp;
  const maxesOutEarly = inp.enforceIrsCaps && base.year1DesiredEmp > year1Allowed + 1;
  let paycheckCapHitNumber: number | null = null;
  let missedPaychecksWithoutTrueUp = 0;
  let forfeitedMatchWithoutTrueUp = 0;

  if (maxesOutEarly && base.year1DesiredEmp > 0) {
    const perPayDesired = base.year1DesiredEmp / payPeriods;
    paycheckCapHitNumber = Math.min(payPeriods, Math.ceil(year1Allowed / perPayDesired));
    missedPaychecksWithoutTrueUp = Math.max(0, payPeriods - paycheckCapHitNumber);
    const maxPerPayMatch =
      (inp.annualSalary / payPeriods) * (inp.employerMatchCapPct / 100) * (inp.employerMatchPct / 100);
    forfeitedMatchWithoutTrueUp = missedPaychecksWithoutTrueUp * maxPerPayMatch;
  }

  // Contribution Rate Boost Ladder (+1%, +2%, +3%, Max IRS)
  const maxIrsPct =
    inp.annualSalary > 0 && base.year1EmployeeCap > 0
      ? Math.min(100, Number(((base.year1EmployeeCap / inp.annualSalary) * 100).toFixed(1)))
      : Math.min(100, inp.employeeContribPct + 5);

  const ladderDefs: { id: RateLadderRow['id']; pct: number }[] = [
    { id: 'current', pct: inp.employeeContribPct },
    { id: 'plus1', pct: Math.min(100, inp.employeeContribPct + 1) },
    { id: 'plus2', pct: Math.min(100, inp.employeeContribPct + 2) },
    { id: 'plus3', pct: Math.min(100, inp.employeeContribPct + 3) },
    { id: 'max_irs', pct: Math.max(inp.employeeContribPct, maxIrsPct) },
  ];

  const rateLadder: RateLadderRow[] = ladderDefs.map((def) => {
    const sim = def.id === 'current' ? base : runCoreSimulation({ ...inp, employeeContribPct: def.pct });
    const year1MonthlyExtra = Math.max(0, (sim.year1Emp - base.year1Emp) / 12);
    return {
      id: def.id,
      contribPct: def.pct,
      year1MonthlyExtra,
      finalNominal: sim.finalNominal,
      finalReal: sim.finalReal,
      extraWealthNominal: sim.finalNominal - base.finalNominal,
      millionaireAge: sim.millionaireAge,
    };
  });

  // 3-Regime Market Stress Test
  const conservativeReturnPct = Math.max(2.0, Number((inp.annualReturnPct - 2.5).toFixed(2)));
  const aggressiveReturnPct = Math.min(14.0, Number((inp.annualReturnPct + 2.0).toFixed(2)));
  const consRun = runCoreSimulation({ ...inp, annualReturnPct: conservativeReturnPct });
  const aggRun = runCoreSimulation({ ...inp, annualReturnPct: aggressiveReturnPct });

  const stress: StressCurveSet = {
    conservativeReturnPct,
    baselineReturnPct: inp.annualReturnPct,
    aggressiveReturnPct,
    conservativeFinalNominal: consRun.finalNominal,
    baselineFinalNominal: base.finalNominal,
    aggressiveFinalNominal: aggRun.finalNominal,
    conservativeFinalReal: consRun.finalReal,
    baselineFinalReal: base.finalReal,
    aggressiveFinalReal: aggRun.finalReal,
    points: base.schedule.map((row, idx) => ({
      age: row.age,
      conservative: consRun.schedule[idx]?.nominalBalance ?? row.nominalBalance,
      baseline: row.nominalBalance,
      aggressive: aggRun.schedule[idx]?.nominalBalance ?? row.nominalBalance,
    })),
  };

  // Cost of Delaying Enrollment (3, 5, 10 years)
  const delayCosts: DelayCostRow[] = [3, 5, 10].map((d) => {
    const startAge = Math.min(inp.retirementAge - 1, inp.currentAge + d);
    const actualDelay = Math.max(0, startAge - inp.currentAge);
    const delayedRun = runCoreSimulation({
      ...inp,
      currentAge: startAge,
    });
    const lost = Math.max(0, base.finalNominal - delayedRun.finalNominal);
    return {
      delayYears: actualDelay,
      startAge,
      finalNominal: delayedRun.finalNominal,
      wealthLostNominal: lost,
      monthlyIncomeLost4Pct: (lost * 0.04) / 12,
    };
  });

  const mandatoryRothCatchUpApplies =
    inp.enforceIrsCaps &&
    inp.annualSalary > IRS_2026_GROWTH_CAPS.mandatoryRothCatchUpWages &&
    inp.retirementAge > 50;

  const effectiveMatchRatePct =
    (Math.min(inp.employeeContribPct, inp.employerMatchCapPct) * inp.employerMatchPct) / 100;

  return {
    years: inp.retirementAge - inp.currentAge,
    netReturnPct: Number((inp.annualReturnPct - inp.expenseRatioPct).toFixed(2)),
    startingBalance: inp.currentBalance,
    finalNominalBalance: base.finalNominal,
    finalRealBalance: base.finalReal,
    totalEmployeeContributions: base.totalEmp,
    totalEmployerMatch: base.totalMatch,
    totalCatchUpContributions: base.totalCatchUp,
    totalInvestmentGrowth: base.totalGrowth,
    monthlyIncome4PctNominal: (base.finalNominal * 0.04) / 12,
    monthlyIncome4PctReal: (base.finalReal * 0.04) / 12,
    year1EmployeeContribution: base.year1Emp,
    year1EmployerMatch: base.year1Match,
    year1EmployeeCap: base.year1EmployeeCap,
    year1LeftOnTableMatch: base.year1LeftOnTableMatch,
    effectiveMatchRatePct,
    mandatoryRothCatchUpApplies,
    irsCapHitYears: base.irsCapHitYears,
    superCatchUpYears: base.superCatchUpYears,
    withoutMatchFinalNominal: noMatch.finalNominal,
    matchWealthAddedNominal: base.finalNominal - noMatch.finalNominal,
    vestedPctAtYear2: Math.round(vestedFracY2 * 100),
    unvestedMatchAtYear2,
    milestones,
    millionaireAge: base.millionaireAge,
    trueUp: {
      year1DesiredDeferral: base.year1DesiredEmp,
      year1AllowedDeferral: year1Allowed,
      maxesOutEarly,
      paycheckCapHitNumber,
      missedPaychecksWithoutTrueUp,
      forfeitedMatchWithoutTrueUp,
    },
    rateLadder,
    stress,
    delayCosts,
    schedule: base.schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function export401kGrowthCsv(
  result: Growth401kResult,
  headers: [string, string, string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.year,
        row.age,
        Math.round(row.salary),
        Math.round(row.employeeContribution),
        Math.round(row.employerMatch),
        Math.round(row.annualGrowth),
        Math.round(row.nominalBalance),
        Math.round(row.realBalance),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
