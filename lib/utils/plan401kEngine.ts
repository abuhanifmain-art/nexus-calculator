/**
 * Pure TypeScript 401(k) & Employer Retirement Engine (IRS Notice 2025-67 — Tax Year 2026)
 * Zero external dependencies — deterministic projection with official 2026 IRS caps
 * ($24,500 standard, $8,000 age 50+ catch-up, $11,250 SECURE 2.0 ages 60–63 Super Catch-Up,
 * $72,000 § 415(c) total cap, $360,000 § 401(a)(17) compensation cap, $150,000 Mandatory Roth
 * Catch-Up threshold), Traditional vs. Roth equal-paycheck optimizer, Expense Ratio (TER)
 * fee-drag analyzer, and RFC-4180 CSV exporter.
 */

export type Plan401kMode = "growth" | "tax" | "fees";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$" },
  EUR: { code: "EUR", symbol: "€" },
  GBP: { code: "GBP", symbol: "£" },
  CAD: { code: "CAD", symbol: "C$" },
};

/** Official IRS Notice 2025-67 Limits for Tax Year 2026 */
export const IRS_2026_401K_LIMITS = {
  electiveDeferral: 24500,
  catchUp50Plus: 8000,
  superCatchUp60To63: 11250,
  section415cCombined: 72000,
  compensationCap401a17: 360000,
  mandatoryRothCatchUpWages: 150000,
  hceThreshold: 160000,
} as const;

export interface Plan401kInput {
  currentAge: number;
  retirementAge: number;
  currentBalance: number;
  annualSalary: number;
  salaryGrowthPct: number;
  employeeContribPct: number;
  employerMatchPct: number;
  employerMatchCapPct: number;
  employerProfitSharePct: number;
  annualReturnPct: number;
  expenseRatioPct: number;
  inflationPct: number;
  enforceIrsCaps: boolean;
  indexIrsCapsWithInflation: boolean;
}

export interface Plan401kYearlyPoint {
  year: number;
  age: number;
  salary: number;
  employeeContribution: number;
  employerContribution: number;
  catchUpApplied: number;
  annualGrowth: number;
  nominalBalance: number;
  realBalance: number;
  cumEmployee: number;
  cumEmployer: number;
  cumGrowth: number;
  irsCapHit: boolean;
}

export interface Plan401kResult {
  years: number;
  finalNominalBalance: number;
  finalRealBalance: number;
  startingBalance: number;
  totalEmployeeContributions: number;
  totalEmployerContributions: number;
  totalCatchUpContributions: number;
  totalInvestmentGrowth: number;
  monthlyIncome4PctNominal: number;
  monthlyIncome4PctReal: number;
  year1EmployeeContribution: number;
  year1EmployerContribution: number;
  year1EmployeeCap: number;
  year1LeftOnTableMatch: number;
  mandatoryRothCatchUpApplies: boolean;
  irsCapHitYears: number;
  superCatchUpYears: number;
  yearlySeries: Plan401kYearlyPoint[];
}

export interface TradVsRothInput {
  annualDeferral: number;
  annualEmployerMatch: number;
  years: number;
  netReturnPct: number;
  inflationPct: number;
  currentMarginalTaxPct: number;
  retirementTaxPct: number;
  capitalGainsTaxPct: number;
}

export interface TradVsRothResult {
  traditionalPreTaxBalance: number;
  traditionalAfterTaxBalance: number;
  taxSavingsSideFundAfterTax: number;
  traditionalTotalAfterTaxNominal: number;
  traditionalTotalAfterTaxReal: number;
  rothBalanceNominal: number;
  employerMatchAfterTaxNominal: number;
  rothTotalAfterTaxNominal: number;
  rothTotalAfterTaxReal: number;
  winner: "roth" | "traditional" | "tie";
  afterTaxAdvantageNominal: number;
  afterTaxAdvantageReal: number;
  tradMonthly4PctAfterTax: number;
  rothMonthly4PctAfterTax: number;
  breakEvenRetirementTaxPct: number;
}

export interface FeeDragResult {
  currentFeePct: number;
  benchmarkFeePct: number;
  currentFinalNominal: number;
  benchmarkFinalNominal: number;
  lifetimeFeeDragNominal: number;
  lifetimeFeeDragReal: number;
  monthlyIncomeLostNominal: number;
  monthlyIncomeLostReal: number;
  feeDragPctOfPotential: number;
  boostedContribPct: number;
  boostedFinalNominal: number;
  boostedGainNominal: number;
  boostedMonthlyIncomeGain: number;
}

export interface Plan401kPreset {
  id: string;
  currency: CurrencyCode;
  input: Plan401kInput;
  currentMarginalTaxPct: number;
  retirementTaxPct: number;
  benchmarkFeePct: number;
}

export const PLAN401K_PRESETS: Plan401kPreset[] = [
  {
    id: "us_2026_standard",
    currency: "USD",
    input: {
      currentAge: 32,
      retirementAge: 65,
      currentBalance: 35000,
      annualSalary: 85000,
      salaryGrowthPct: 3.0,
      employeeContribPct: 10,
      employerMatchPct: 50,
      employerMatchCapPct: 6,
      employerProfitSharePct: 0,
      annualReturnPct: 7.5,
      expenseRatioPct: 0.15,
      inflationPct: 2.5,
      enforceIrsCaps: true,
      indexIrsCapsWithInflation: true,
    },
    currentMarginalTaxPct: 22,
    retirementTaxPct: 15,
    benchmarkFeePct: 0.03,
  },
  {
    id: "us_2026_catchup",
    currency: "USD",
    input: {
      currentAge: 55,
      retirementAge: 67,
      currentBalance: 320000,
      annualSalary: 165000,
      salaryGrowthPct: 2.5,
      employeeContribPct: 22,
      employerMatchPct: 100,
      employerMatchCapPct: 5,
      employerProfitSharePct: 0,
      annualReturnPct: 7.0,
      expenseRatioPct: 0.45,
      inflationPct: 2.5,
      enforceIrsCaps: true,
      indexIrsCapsWithInflation: false,
    },
    currentMarginalTaxPct: 24,
    retirementTaxPct: 22,
    benchmarkFeePct: 0.03,
  },
  {
    id: "fr_per_collectif",
    currency: "EUR",
    input: {
      currentAge: 35,
      retirementAge: 64,
      currentBalance: 20000,
      annualSalary: 55000,
      salaryGrowthPct: 2.0,
      employeeContribPct: 7,
      employerMatchPct: 100,
      employerMatchCapPct: 4,
      employerProfitSharePct: 0,
      annualReturnPct: 6.5,
      expenseRatioPct: 0.5,
      inflationPct: 2.0,
      enforceIrsCaps: false,
      indexIrsCapsWithInflation: false,
    },
    currentMarginalTaxPct: 30,
    retirementTaxPct: 15,
    benchmarkFeePct: 0.15,
  },
  {
    id: "de_bav_2026",
    currency: "EUR",
    input: {
      currentAge: 30,
      retirementAge: 67,
      currentBalance: 12000,
      annualSalary: 62000,
      salaryGrowthPct: 2.0,
      employeeContribPct: 6,
      employerMatchPct: 50,
      employerMatchCapPct: 6,
      employerProfitSharePct: 0,
      annualReturnPct: 6.5,
      expenseRatioPct: 0.6,
      inflationPct: 2.0,
      enforceIrsCaps: false,
      indexIrsCapsWithInflation: false,
    },
    currentMarginalTaxPct: 35,
    retirementTaxPct: 22,
    benchmarkFeePct: 0.15,
  },
];

export function get2026EmployeeCapForAge(age: number): { base: number; catchUp: number; total: number; isSuper: boolean } {
  const base = IRS_2026_401K_LIMITS.electiveDeferral;
  if (age >= 60 && age <= 63) {
    return {
      base,
      catchUp: IRS_2026_401K_LIMITS.superCatchUp60To63,
      total: base + IRS_2026_401K_LIMITS.superCatchUp60To63,
      isSuper: true,
    };
  }
  if (age >= 50) {
    return {
      base,
      catchUp: IRS_2026_401K_LIMITS.catchUp50Plus,
      total: base + IRS_2026_401K_LIMITS.catchUp50Plus,
      isSuper: false,
    };
  }
  return { base, catchUp: 0, total: base, isSuper: false };
}

/**
 * Mode 1: Deterministic 401(k) Accumulation with Official IRS Notice 2025-67 (2026) Caps,
 * Employer Match, Expense Ratio Drag, and Inflation-Adjusted Real Purchasing Power.
 */
export function calculate401kProjection(input: Plan401kInput): Plan401kResult {
  const currentAge = Math.max(18, Math.min(80, Math.round(input.currentAge)));
  const retirementAge = Math.max(currentAge + 1, Math.min(90, Math.round(input.retirementAge)));
  const years = retirementAge - currentAge;

  const startingBalance = Math.max(0, input.currentBalance);
  const initialSalary = Math.max(0, input.annualSalary);
  const salaryGrowth = Math.max(-5, Math.min(15, input.salaryGrowthPct)) / 100;
  const empPct = Math.max(0, Math.min(100, input.employeeContribPct)) / 100;
  const matchPct = Math.max(0, Math.min(200, input.employerMatchPct)) / 100;
  const matchCapPct = Math.max(0, Math.min(100, input.employerMatchCapPct)) / 100;
  const profitSharePct = Math.max(0, Math.min(25, input.employerProfitSharePct)) / 100;
  const grossReturn = Math.max(-10, Math.min(25, input.annualReturnPct)) / 100;
  const expenseRatio = Math.max(0, Math.min(5, input.expenseRatioPct)) / 100;
  const netReturn = Math.max(-0.5, grossReturn - expenseRatio);
  const inflation = Math.max(0, Math.min(12, input.inflationPct)) / 100;

  let balance = startingBalance;
  let salary = initialSalary;
  let cumEmployee = 0;
  let cumEmployer = 0;
  let totalCatchUpContributions = 0;
  let irsCapHitYears = 0;
  let superCatchUpYears = 0;

  let year1EmployeeContribution = 0;
  let year1EmployerContribution = 0;
  let year1LeftOnTableMatch = 0;

  const capInfoY1 = get2026EmployeeCapForAge(currentAge);
  const year1EmployeeCap = capInfoY1.total;
  const mandatoryRothCatchUpApplies =
    input.enforceIrsCaps &&
    currentAge >= 50 &&
    initialSalary > IRS_2026_401K_LIMITS.mandatoryRothCatchUpWages;

  const yearlySeries: Plan401kYearlyPoint[] = [
    {
      year: 0,
      age: currentAge,
      salary: initialSalary,
      employeeContribution: 0,
      employerContribution: 0,
      catchUpApplied: 0,
      annualGrowth: 0,
      nominalBalance: startingBalance,
      realBalance: startingBalance,
      cumEmployee: 0,
      cumEmployer: 0,
      cumGrowth: 0,
      irsCapHit: false,
    },
  ];

  for (let t = 1; t <= years; t++) {
    const contribAge = currentAge + t - 1;
    const capScale = input.indexIrsCapsWithInflation ? Math.pow(1 + inflation, t - 1) : 1;
    const compCap = input.enforceIrsCaps ? IRS_2026_401K_LIMITS.compensationCap401a17 * capScale : Infinity;
    const eligibleSalary = Math.min(salary, compCap);

    const ageCap = get2026EmployeeCapForAge(contribAge);
    const baseCap = input.enforceIrsCaps ? ageCap.base * capScale : Infinity;
    const catchUpCap = input.enforceIrsCaps ? ageCap.catchUp * capScale : 0;
    const maxEmployee = baseCap + catchUpCap;

    const desiredEmployee = eligibleSalary * empPct;
    const actualEmployee = Math.min(desiredEmployee, maxEmployee);
    const irsCapHit = input.enforceIrsCaps && desiredEmployee > maxEmployee + 0.01;
    if (irsCapHit) irsCapHitYears++;

    const catchUpApplied = input.enforceIrsCaps ? Math.max(0, actualEmployee - baseCap) : 0;
    if (catchUpApplied > 0 && ageCap.isSuper) superCatchUpYears++;

    const effectiveEmpRate = eligibleSalary > 0 ? actualEmployee / eligibleSalary : 0;
    const matchedRate = Math.min(effectiveEmpRate, matchCapPct);
    const rawMatch = eligibleSalary * matchedRate * matchPct;
    const rawProfitShare = eligibleSalary * profitSharePct;
    const rawEmployer = rawMatch + rawProfitShare;

    const maxSection415c = input.enforceIrsCaps
      ? IRS_2026_401K_LIMITS.section415cCombined * capScale + catchUpApplied
      : Infinity;
    const maxEmployerAllowed = Math.max(0, maxSection415c - actualEmployee);
    const actualEmployer = Math.min(rawEmployer, maxEmployerAllowed);

    if (t === 1) {
      year1EmployeeContribution = actualEmployee;
      year1EmployerContribution = actualEmployer;
      const maxPossibleMatch = eligibleSalary * matchCapPct * matchPct;
      year1LeftOnTableMatch = Math.max(0, maxPossibleMatch - rawMatch);
    }

    const annualGrowth = balance * netReturn + (actualEmployee + actualEmployer) * (netReturn / 2);
    balance = Math.max(0, balance + actualEmployee + actualEmployer + annualGrowth);
    cumEmployee += actualEmployee;
    cumEmployer += actualEmployer;
    totalCatchUpContributions += catchUpApplied;

    const realBalance = balance / Math.pow(1 + inflation, t);
    const cumGrowth = balance - startingBalance - cumEmployee - cumEmployer;

    yearlySeries.push({
      year: t,
      age: currentAge + t,
      salary,
      employeeContribution: actualEmployee,
      employerContribution: actualEmployer,
      catchUpApplied,
      annualGrowth,
      nominalBalance: balance,
      realBalance,
      cumEmployee,
      cumEmployer,
      cumGrowth,
      irsCapHit,
    });

    salary = salary * (1 + salaryGrowth);
  }

  const finalNominalBalance = balance;
  const finalRealBalance = yearlySeries[yearlySeries.length - 1]?.realBalance ?? balance;
  const totalInvestmentGrowth = finalNominalBalance - startingBalance - cumEmployee - cumEmployer;

  return {
    years,
    finalNominalBalance,
    finalRealBalance,
    startingBalance,
    totalEmployeeContributions: cumEmployee,
    totalEmployerContributions: cumEmployer,
    totalCatchUpContributions,
    totalInvestmentGrowth,
    monthlyIncome4PctNominal: (finalNominalBalance * 0.04) / 12,
    monthlyIncome4PctReal: (finalRealBalance * 0.04) / 12,
    year1EmployeeContribution,
    year1EmployerContribution,
    year1EmployeeCap,
    year1LeftOnTableMatch,
    mandatoryRothCatchUpApplies,
    irsCapHitYears,
    superCatchUpYears,
    yearlySeries,
  };
}

function futureValueAnnuityMidYear(annualFlow: number, rate: number, years: number): number {
  let bal = 0;
  for (let i = 0; i < years; i++) {
    bal = bal + annualFlow + bal * rate + annualFlow * (rate / 2);
  }
  return bal;
}

/**
 * Mode 2: Equal-Paycheck Traditional Pre-Tax vs. Roth 401(k) Optimizer.
 * Traditional frees up (annualDeferral * currentMarginalTax) each year, invested in a taxable
 * side-fund (subject to LTCG on gains); employer match grows pre-tax in both paths.
 */
export function compareTraditionalVsRoth401k(input: TradVsRothInput): TradVsRothResult {
  const deferral = Math.max(0, input.annualDeferral);
  const match = Math.max(0, input.annualEmployerMatch);
  const years = Math.max(1, Math.min(60, Math.round(input.years)));
  const r = Math.max(-0.2, Math.min(0.25, input.netReturnPct / 100));
  const inf = Math.max(0, Math.min(0.12, input.inflationPct / 100));
  const tNow = Math.max(0, Math.min(0.6, input.currentMarginalTaxPct / 100));
  const tRet = Math.max(0, Math.min(0.6, input.retirementTaxPct / 100));
  const cg = Math.max(0, Math.min(0.4, input.capitalGainsTaxPct / 100));

  const employeeFv = futureValueAnnuityMidYear(deferral, r, years);
  const matchFv = futureValueAnnuityMidYear(match, r, years);
  const employerMatchAfterTaxNominal = matchFv * (1 - tRet);

  // Path A: Traditional 401(k) + Reinvested Annual Tax Savings Side-Fund
  const traditionalAfterTaxBalance = employeeFv * (1 - tRet);
  const annualTaxSaved = deferral * tNow;
  const sideFundBasis = annualTaxSaved * years;
  const sideFundGross = futureValueAnnuityMidYear(annualTaxSaved, r, years);
  const sideFundGain = Math.max(0, sideFundGross - sideFundBasis);
  const taxSavingsSideFundAfterTax = sideFundBasis + sideFundGain * (1 - cg);

  const traditionalTotalAfterTaxNominal =
    traditionalAfterTaxBalance + taxSavingsSideFundAfterTax + employerMatchAfterTaxNominal;

  // Path B: Roth 401(k) (employee FV 100% tax-free + pre-tax match)
  const rothBalanceNominal = employeeFv;
  const rothTotalAfterTaxNominal = rothBalanceNominal + employerMatchAfterTaxNominal;

  const discount = Math.pow(1 + inf, years);
  const traditionalTotalAfterTaxReal = traditionalTotalAfterTaxNominal / discount;
  const rothTotalAfterTaxReal = rothTotalAfterTaxNominal / discount;

  const diffNominal = rothTotalAfterTaxNominal - traditionalTotalAfterTaxNominal;
  const winner: "roth" | "traditional" | "tie" =
    Math.abs(diffNominal) < 100 ? "tie" : diffNominal > 0 ? "roth" : "traditional";

  // Break-even retirement tax rate: employeeFv * (1 - t_be) + sideFundAfterTax = employeeFv
  // => t_be = sideFundAfterTax / employeeFv
  const breakEvenRetirementTaxPct =
    employeeFv > 0 ? Math.min(60, Math.max(0, (taxSavingsSideFundAfterTax / employeeFv) * 100)) : tNow * 100;

  return {
    traditionalPreTaxBalance: employeeFv,
    traditionalAfterTaxBalance,
    taxSavingsSideFundAfterTax,
    traditionalTotalAfterTaxNominal,
    traditionalTotalAfterTaxReal,
    rothBalanceNominal,
    employerMatchAfterTaxNominal,
    rothTotalAfterTaxNominal,
    rothTotalAfterTaxReal,
    winner,
    afterTaxAdvantageNominal: Math.abs(diffNominal),
    afterTaxAdvantageReal: Math.abs(diffNominal) / discount,
    tradMonthly4PctAfterTax: (traditionalTotalAfterTaxNominal * 0.04) / 12,
    rothMonthly4PctAfterTax: (rothTotalAfterTaxNominal * 0.04) / 12,
    breakEvenRetirementTaxPct,
  };
}

/**
 * Mode 3: Expense Ratio (TER) Fee-Drag Quantifier & +2% Contribution Accelerator.
 */
export function analyzeFeeDragAndCatchUp(
  input: Plan401kInput,
  benchmarkFeePct = 0.03,
  boostStepPct = 2
): FeeDragResult {
  const current = calculate401kProjection(input);
  const cleanBenchFee = Math.max(0, Math.min(input.expenseRatioPct, benchmarkFeePct));
  const benchmark = calculate401kProjection({
    ...input,
    expenseRatioPct: cleanBenchFee,
  });

  const lifetimeFeeDragNominal = Math.max(0, benchmark.finalNominalBalance - current.finalNominalBalance);
  const lifetimeFeeDragReal = Math.max(0, benchmark.finalRealBalance - current.finalRealBalance);
  const feeDragPctOfPotential =
    benchmark.finalNominalBalance > 0
      ? (lifetimeFeeDragNominal / benchmark.finalNominalBalance) * 100
      : 0;

  const boostedContribPct = Math.min(100, input.employeeContribPct + Math.max(0.5, boostStepPct));
  const boosted = calculate401kProjection({
    ...input,
    employeeContribPct: boostedContribPct,
  });
  const boostedGainNominal = Math.max(0, boosted.finalNominalBalance - current.finalNominalBalance);

  return {
    currentFeePct: input.expenseRatioPct,
    benchmarkFeePct: cleanBenchFee,
    currentFinalNominal: current.finalNominalBalance,
    benchmarkFinalNominal: benchmark.finalNominalBalance,
    lifetimeFeeDragNominal,
    lifetimeFeeDragReal,
    monthlyIncomeLostNominal: (lifetimeFeeDragNominal * 0.04) / 12,
    monthlyIncomeLostReal: (lifetimeFeeDragReal * 0.04) / 12,
    feeDragPctOfPotential,
    boostedContribPct,
    boostedFinalNominal: boosted.finalNominalBalance,
    boostedGainNominal,
    boostedMonthlyIncomeGain: (boostedGainNominal * 0.04) / 12,
  };
}

export interface CsvHeaders401k {
  age: string;
  salary: string;
  employee: string;
  employer: string;
  catchUp: string;
  growth: string;
  nominalBalance: string;
  realBalance: string;
}

function escapeCsv(val: string | number): string {
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generate401kCsv(result: Plan401kResult, headers: CsvHeaders401k): string {
  const rows: string[] = [
    [
      headers.age,
      headers.salary,
      headers.employee,
      headers.employer,
      headers.catchUp,
      headers.growth,
      headers.nominalBalance,
      headers.realBalance,
    ]
      .map(escapeCsv)
      .join(","),
  ];

  for (const pt of result.yearlySeries) {
    rows.push(
      [
        pt.age,
        pt.salary.toFixed(2),
        pt.employeeContribution.toFixed(2),
        pt.employerContribution.toFixed(2),
        pt.catchUpApplied.toFixed(2),
        pt.annualGrowth.toFixed(2),
        pt.nominalBalance.toFixed(2),
        pt.realBalance.toFixed(2),
      ]
        .map(escapeCsv)
        .join(",")
    );
  }
  return rows.join("\r\n");
}
