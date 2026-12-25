/**
 * 2026 Personal Net Worth, Liquidity, Age-Cohort Benchmark & Trajectory Engine
 * Pure TypeScript, Zero Dependencies
 *
 * Modes:
 *  1. Complete Personal Balance Sheet (6 Asset Buckets, 4 Liability Buckets, Liquid Net Worth,
 *     After-Tax Spendable Net Worth w/ Deferred Retirement Tax & Home Selling Haircut, Debt-to-Asset,
 *     CFPB Emergency Cash Runway & 4% FIRE Safe Withdrawal)
 *  2. 2026 Age-Cohort Benchmark & Percentile Comparator (Federal Reserve SCF US & ECB/Bundesbank PHF EU)
 *  3. Multi-Year Net Worth Growth & Debt-Payoff Trajectory (5-30 yrs + Debt-Free & Millionaire Milestones + RFC-4180 CSV)
 */

export type NetWorthCurrency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type NetWorthRegion = 'US_SCF' | 'EU_PHF';
export type NetWorthTab = 'balanceSheet' | 'benchmark' | 'projection';

export interface NetWorthInputs {
  currency: NetWorthCurrency;
  benchmarkRegion: NetWorthRegion;
  age: number;
  // 6 Asset Buckets
  cashSavings: number;
  taxableInvestments: number;
  preTaxRetirement: number;
  taxFreeRetirement: number;
  realEstateValue: number;
  vehiclesOther: number;
  // 4 Liability Buckets
  mortgageBalance: number;
  studentLoans: number;
  autoPersonalLoans: number;
  creditCardDebt: number;
  // Realism & Planning Parameters
  deferredTaxRatePct: number;
  applyHomeSellingCost: boolean;
  monthlyEssentialExpenses: number;
  // Mode 3 Projection Parameters
  monthlySavingsContribution: number;
  annualInvestmentReturnPct: number;
  annualHomeAppreciationPct: number;
  monthlyDebtPaydown: number;
  projectionYears: number;
}

export interface NetWorthSnapshot {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  liquidAssets: number;
  investableAssets: number;
  nonMortgageDebt: number;
  liquidNetWorth: number;
  homeEquity: number;
  embeddedRetirementTax: number;
  homeSellingHaircut: number;
  afterTaxSpendableNetWorth: number;
  debtToAssetRatioPct: number;
  equityRatioPct: number;
  emergencyRunwayMonths: number;
  safeWithdrawalAnnual4Pct: number;
  fireTarget25x: number;
  fireProgressPct: number;
}

export interface CohortBenchmarkRow {
  id: 'under35' | 'age35_44' | 'age45_54' | 'age55_64' | 'age65_74' | 'age75plus';
  minAge: number;
  maxAge: number;
  p25: number;
  median: number;
  p75: number;
  mean: number;
  p90: number;
}

export interface NetWorthBenchmarkResult {
  region: NetWorthRegion;
  cohort: CohortBenchmarkRow;
  allCohorts: readonly CohortBenchmarkRow[];
  userNetWorth: number;
  estimatedPercentile: number;
  diffVsMedian: number;
  multipleOfMedian: number;
  diffVsMean: number;
}

export interface NetWorthYearRow {
  year: number;
  age: number;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  investableAssets: number;
}

export interface NetWorthProjectionResult {
  years: number;
  startingNetWorth: number;
  endingAssets: number;
  endingLiabilities: number;
  endingNetWorth: number;
  totalWealthGain: number;
  debtFreeAge: number | null;
  millionaireAge: number | null;
  schedule: NetWorthYearRow[];
}

export interface NetWorthPreset {
  id: 'usHousehold38' | 'esHogar38' | 'frFoyer38' | 'deHaushalt38';
  inputs: NetWorthInputs;
}

export const NET_WORTH_CURRENCY_META: Record<NetWorthCurrency, { symbol: string }> = {
  USD: { symbol: '$' },
  EUR: { symbol: '€' },
  GBP: { symbol: '£' },
  CAD: { symbol: 'CA$' },
  CHF: { symbol: 'CHF ' },
};

// Federal Reserve Survey of Consumer Finances (SCF) US Cohorts (USD)
export const US_SCF_COHORTS: readonly CohortBenchmarkRow[] = [
  { id: 'under35', minAge: 18, maxAge: 34, p25: 8000, median: 39000, p75: 140000, mean: 183500, p90: 360000 },
  { id: 'age35_44', minAge: 35, maxAge: 44, p25: 32000, median: 135600, p75: 415000, mean: 549600, p90: 980000 },
  { id: 'age45_54', minAge: 45, maxAge: 54, p25: 68000, median: 247200, p75: 710000, mean: 975800, p90: 1750000 },
  { id: 'age55_64', minAge: 55, maxAge: 64, p25: 95000, median: 364500, p75: 1060000, mean: 1566900, p90: 2720000 },
  { id: 'age65_74', minAge: 65, maxAge: 74, p25: 118000, median: 409900, p75: 1190000, mean: 1794600, p90: 3020000 },
  { id: 'age75plus', minAge: 75, maxAge: 120, p25: 96000, median: 335600, p75: 960000, mean: 1624100, p90: 2610000 },
] as const;

// Eurozone / Bundesbank PHF & ECB HFCS Cohorts (EUR)
export const EU_PHF_COHORTS: readonly CohortBenchmarkRow[] = [
  { id: 'under35', minAge: 18, maxAge: 34, p25: 4500, median: 28000, p75: 95000, mean: 115000, p90: 235000 },
  { id: 'age35_44', minAge: 35, maxAge: 44, p25: 24000, median: 112000, p75: 290000, mean: 268000, p90: 560000 },
  { id: 'age45_54', minAge: 45, maxAge: 54, p25: 48000, median: 195000, p75: 465000, mean: 415000, p90: 860000 },
  { id: 'age55_64', minAge: 55, maxAge: 64, p25: 68000, median: 258000, p75: 610000, mean: 540000, p90: 1150000 },
  { id: 'age65_74', minAge: 65, maxAge: 74, p25: 72000, median: 245000, p75: 580000, mean: 510000, p90: 1090000 },
  { id: 'age75plus', minAge: 75, maxAge: 120, p25: 55000, median: 198000, p75: 460000, mean: 418000, p90: 890000 },
] as const;

export const NET_WORTH_PRESETS: readonly NetWorthPreset[] = [
  {
    id: 'usHousehold38',
    inputs: {
      currency: 'USD',
      benchmarkRegion: 'US_SCF',
      age: 38,
      cashSavings: 34000,
      taxableInvestments: 45000,
      preTaxRetirement: 136000,
      taxFreeRetirement: 50000,
      realEstateValue: 420000,
      vehiclesOther: 15000,
      mortgageBalance: 295000,
      studentLoans: 28000,
      autoPersonalLoans: 12000,
      creditCardDebt: 5000,
      deferredTaxRatePct: 22,
      applyHomeSellingCost: false,
      monthlyEssentialExpenses: 5500,
      monthlySavingsContribution: 1800,
      annualInvestmentReturnPct: 7.0,
      annualHomeAppreciationPct: 3.0,
      monthlyDebtPaydown: 1100,
      projectionYears: 15,
    },
  },
  {
    id: 'esHogar38',
    inputs: {
      currency: 'EUR',
      benchmarkRegion: 'EU_PHF',
      age: 38,
      cashSavings: 18000,
      taxableInvestments: 42000,
      preTaxRetirement: 25000,
      taxFreeRetirement: 0,
      realEstateValue: 260000,
      vehiclesOther: 15000,
      mortgageBalance: 162000,
      studentLoans: 0,
      autoPersonalLoans: 6000,
      creditCardDebt: 2000,
      deferredTaxRatePct: 24,
      applyHomeSellingCost: false,
      monthlyEssentialExpenses: 2400,
      monthlySavingsContribution: 800,
      annualInvestmentReturnPct: 6.5,
      annualHomeAppreciationPct: 2.5,
      monthlyDebtPaydown: 650,
      projectionYears: 15,
    },
  },
  {
    id: 'frFoyer38',
    inputs: {
      currency: 'EUR',
      benchmarkRegion: 'EU_PHF',
      age: 38,
      cashSavings: 22000,
      taxableInvestments: 48000,
      preTaxRetirement: 20000,
      taxFreeRetirement: 0,
      realEstateValue: 320000,
      vehiclesOther: 15000,
      mortgageBalance: 185000,
      studentLoans: 0,
      autoPersonalLoans: 8000,
      creditCardDebt: 2000,
      deferredTaxRatePct: 30,
      applyHomeSellingCost: false,
      monthlyEssentialExpenses: 2800,
      monthlySavingsContribution: 900,
      annualInvestmentReturnPct: 6.5,
      annualHomeAppreciationPct: 2.5,
      monthlyDebtPaydown: 850,
      projectionYears: 15,
    },
  },
  {
    id: 'deHaushalt38',
    inputs: {
      currency: 'EUR',
      benchmarkRegion: 'EU_PHF',
      age: 38,
      cashSavings: 22000,
      taxableInvestments: 65000,
      preTaxRetirement: 18000,
      taxFreeRetirement: 0,
      realEstateValue: 380000,
      vehiclesOther: 0,
      mortgageBalance: 215000,
      studentLoans: 0,
      autoPersonalLoans: 12000,
      creditCardDebt: 3000,
      deferredTaxRatePct: 26.375,
      applyHomeSellingCost: false,
      monthlyEssentialExpenses: 3100,
      monthlySavingsContribution: 1100,
      annualInvestmentReturnPct: 6.5,
      annualHomeAppreciationPct: 2.5,
      monthlyDebtPaydown: 950,
      projectionYears: 15,
    },
  },
] as const;

function clampFinite(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

/**
 * Mode 1: Personal Balance Sheet, Liquidity, After-Tax Spendable Net Worth & FIRE Metrics
 */
export function calculateNetWorthSnapshot(inputs: NetWorthInputs): NetWorthSnapshot {
  const cash = clampFinite(inputs.cashSavings, 0, 500_000_000);
  const taxable = clampFinite(inputs.taxableInvestments, 0, 500_000_000);
  const preTax = clampFinite(inputs.preTaxRetirement, 0, 500_000_000);
  const taxFree = clampFinite(inputs.taxFreeRetirement, 0, 500_000_000);
  const realEstate = clampFinite(inputs.realEstateValue, 0, 500_000_000);
  const vehicles = clampFinite(inputs.vehiclesOther, 0, 500_000_000);

  const mortgage = clampFinite(inputs.mortgageBalance, 0, 500_000_000);
  const student = clampFinite(inputs.studentLoans, 0, 500_000_000);
  const autoPersonal = clampFinite(inputs.autoPersonalLoans, 0, 500_000_000);
  const creditCards = clampFinite(inputs.creditCardDebt, 0, 500_000_000);

  const taxRate = clampFinite(inputs.deferredTaxRatePct, 0, 60);
  const monthlyExp = clampFinite(inputs.monthlyEssentialExpenses, 0, 1_000_000);

  const totalAssets = cash + taxable + preTax + taxFree + realEstate + vehicles;
  const totalLiabilities = mortgage + student + autoPersonal + creditCards;
  const netWorth = totalAssets - totalLiabilities;

  const liquidAssets = cash + taxable + taxFree;
  const investableAssets = cash + taxable + preTax + taxFree;
  const nonMortgageDebt = student + autoPersonal + creditCards;
  const liquidNetWorth = cash + taxable - nonMortgageDebt;
  const homeEquity = realEstate - mortgage;

  const embeddedRetirementTax = preTax * (taxRate / 100);
  const homeSellingHaircut = inputs.applyHomeSellingCost ? realEstate * 0.06 : 0;
  const afterTaxSpendableNetWorth = netWorth - embeddedRetirementTax - homeSellingHaircut;

  const debtToAssetRatioPct =
    totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : totalLiabilities > 0 ? 100 : 0;
  const equityRatioPct = totalAssets > 0 ? (netWorth / totalAssets) * 100 : 0;

  const emergencyRunwayMonths = monthlyExp > 0 ? cash / monthlyExp : 0;
  const spendableInvestable = Math.max(0, investableAssets - embeddedRetirementTax);
  const safeWithdrawalAnnual4Pct = spendableInvestable * 0.04;
  const fireTarget25x = monthlyExp * 12 * 25;
  const fireProgressPct =
    fireTarget25x > 0 ? Math.min(200, (spendableInvestable / fireTarget25x) * 100) : 0;

  return {
    totalAssets,
    totalLiabilities,
    netWorth,
    liquidAssets,
    investableAssets,
    nonMortgageDebt,
    liquidNetWorth,
    homeEquity,
    embeddedRetirementTax,
    homeSellingHaircut,
    afterTaxSpendableNetWorth,
    debtToAssetRatioPct,
    equityRatioPct,
    emergencyRunwayMonths,
    safeWithdrawalAnnual4Pct,
    fireTarget25x,
    fireProgressPct,
  };
}

/**
 * Mode 2: Age-Cohort Benchmark & Estimated Percentile (US Fed SCF / EU Bundesbank PHF)
 */
export function evaluateNetWorthBenchmark(inputs: NetWorthInputs): NetWorthBenchmarkResult {
  const snap = calculateNetWorthSnapshot(inputs);
  const age = Math.round(clampFinite(inputs.age, 18, 95));
  const cohorts = inputs.benchmarkRegion === 'EU_PHF' ? EU_PHF_COHORTS : US_SCF_COHORTS;
  const cohort = cohorts.find((c) => age >= c.minAge && age <= c.maxAge) || cohorts[cohorts.length - 1];

  const nw = snap.netWorth;
  let pct = 50;
  if (nw <= 0) {
    pct = Math.max(1, Math.round(12 + (nw / Math.max(1, cohort.median)) * 10));
  } else if (nw < cohort.p25) {
    pct = 12 + (nw / Math.max(1, cohort.p25)) * 13;
  } else if (nw < cohort.median) {
    pct = 25 + ((nw - cohort.p25) / Math.max(1, cohort.median - cohort.p25)) * 25;
  } else if (nw < cohort.p75) {
    pct = 50 + ((nw - cohort.median) / Math.max(1, cohort.p75 - cohort.median)) * 25;
  } else if (nw < cohort.p90) {
    pct = 75 + ((nw - cohort.p75) / Math.max(1, cohort.p90 - cohort.p75)) * 15;
  } else {
    const excessRatio = (nw - cohort.p90) / Math.max(1, cohort.p90 * 2);
    pct = Math.min(99, 90 + Math.min(9, excessRatio * 9));
  }

  const estimatedPercentile = Math.max(1, Math.min(99, Math.round(pct)));
  const diffVsMedian = nw - cohort.median;
  const multipleOfMedian = cohort.median > 0 ? nw / cohort.median : 0;
  const diffVsMean = nw - cohort.mean;

  return {
    region: inputs.benchmarkRegion,
    cohort,
    allCohorts: cohorts,
    userNetWorth: nw,
    estimatedPercentile,
    diffVsMedian,
    multipleOfMedian,
    diffVsMean,
  };
}

/**
 * Mode 3: Multi-Year Net Worth Growth & Debt-Payoff Trajectory
 */
export function projectNetWorthTrajectory(inputs: NetWorthInputs): NetWorthProjectionResult {
  const snap = calculateNetWorthSnapshot(inputs);
  const startAge = Math.round(clampFinite(inputs.age, 18, 90));
  const years = Math.round(clampFinite(inputs.projectionYears, 5, 30));
  const monthlySave = clampFinite(inputs.monthlySavingsContribution, 0, 500_000);
  const invRet = clampFinite(inputs.annualInvestmentReturnPct, -10, 20) / 100;
  const homeApp = clampFinite(inputs.annualHomeAppreciationPct, -5, 15) / 100;
  const annualDebtPay = clampFinite(inputs.monthlyDebtPaydown, 0, 500_000) * 12;

  let cash = clampFinite(inputs.cashSavings, 0, 500_000_000);
  let investments =
    clampFinite(inputs.taxableInvestments, 0, 500_000_000) +
    clampFinite(inputs.preTaxRetirement, 0, 500_000_000) +
    clampFinite(inputs.taxFreeRetirement, 0, 500_000_000);
  let realEstate = clampFinite(inputs.realEstateValue, 0, 500_000_000);
  let vehicles = clampFinite(inputs.vehiclesOther, 0, 500_000_000);
  const vehiclesFloor = vehicles * 0.2;
  let liabilities = snap.totalLiabilities;

  const schedule: NetWorthYearRow[] = [
    {
      year: 0,
      age: startAge,
      totalAssets: snap.totalAssets,
      totalLiabilities: liabilities,
      netWorth: snap.netWorth,
      investableAssets: cash + investments,
    },
  ];

  let debtFreeAge: number | null = liabilities <= 0 ? startAge : null;
  let millionaireAge: number | null = snap.netWorth >= 1_000_000 ? startAge : null;

  for (let y = 1; y <= years; y++) {
    // Compound investments monthly with savings contributions; cash earns conservative 2.5%
    const rMo = invRet / 12;
    for (let m = 0; m < 12; m++) {
      investments = Math.max(0, (investments + monthlySave) * (1 + rMo));
    }
    cash = cash * 1.025;
    realEstate = Math.max(0, realEstate * (1 + homeApp));
    vehicles = Math.max(vehiclesFloor, vehicles * 0.92);
    liabilities = Math.max(0, liabilities - annualDebtPay);

    const totalAssets = cash + investments + realEstate + vehicles;
    const netWorth = totalAssets - liabilities;
    const curAge = startAge + y;

    if (debtFreeAge === null && liabilities <= 0) debtFreeAge = curAge;
    if (millionaireAge === null && netWorth >= 1_000_000) millionaireAge = curAge;

    schedule.push({
      year: y,
      age: curAge,
      totalAssets,
      totalLiabilities: liabilities,
      netWorth,
      investableAssets: cash + investments,
    });
  }

  const last = schedule[schedule.length - 1];
  return {
    years,
    startingNetWorth: snap.netWorth,
    endingAssets: last.totalAssets,
    endingLiabilities: last.totalLiabilities,
    endingNetWorth: last.netWorth,
    totalWealthGain: last.netWorth - snap.netWorth,
    debtFreeAge,
    millionaireAge,
    schedule,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export interface NetWorthCsvHeaders {
  year: string;
  age: string;
  totalAssets: string;
  totalLiabilities: string;
  netWorth: string;
  investableAssets: string;
}

export function buildNetWorthCsv(proj: NetWorthProjectionResult, headers: NetWorthCsvHeaders): string {
  const head = [
    headers.year,
    headers.age,
    headers.totalAssets,
    headers.totalLiabilities,
    headers.netWorth,
    headers.investableAssets,
  ]
    .map(csvEscape)
    .join(',');

  const rows = proj.schedule.map((r) =>
    [
      r.year,
      r.age,
      r.totalAssets.toFixed(2),
      r.totalLiabilities.toFixed(2),
      r.netWorth.toFixed(2),
      r.investableAssets.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [head, ...rows].join('\r\n');
}
