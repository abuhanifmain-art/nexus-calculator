/**
 * Pure TypeScript Roth IRA Engine (IRS Notice 2025-67 — Tax Year 2026)
 * Zero external dependencies — deterministic monthly compounding with automatic Age 50+ Catch-Up,
 * Nominal vs Inflation-Adjusted (Real) balances, Roth vs Traditional IRA (with reinvested tax savings)
 * vs Taxable Brokerage (US / DE Teilfreistellung / FR PFU / ES Ahorro), exact IRS Pub 590-A 2026 MAGI
 * phase-out + Backdoor Roth Pro-Rata checker, and RFC-4180 CSV export.
 */

export type RothMode = "growth" | "compare" | "eligibility";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "CHF";
export type FilingStatus = "single" | "mfj" | "mfs";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$" },
  EUR: { code: "EUR", symbol: "€" },
  GBP: { code: "GBP", symbol: "£" },
  CHF: { code: "CHF", symbol: "CHF " },
};

/** Official IRS Notice 2025-67 (Tax Year 2026) Constants */
export const IRS_2026 = {
  baseLimit: 7500,
  catchUpAmount: 1100,
  catchUpLimit: 8600,
  catchUpAge: 50,
  qualifiedAge: 59.5,
  fiveYearRule: 5,
  phaseOut: {
    single: { start: 153000, end: 168000 },
    mfj: { start: 242000, end: 252000 },
    mfs: { start: 0, end: 10000 },
  },
} as const;

export interface RothPreset {
  id: string;
  currency: CurrencyCode;
  currentAge: number;
  retirementAge: number;
  currentBalance: number;
  annualContribution: number;
  autoCatchUp50: boolean;
  expectedReturnPct: number;
  inflationRatePct: number;
  currentTaxRatePct: number;
  retirementTaxRatePct: number;
  taxableCapGainsTaxPct: number;
  annualTaxDragPct: number;
  filingStatus: FilingStatus;
  magi: number;
  existingPreTaxIra: number;
}

export const ROTH_PRESETS: RothPreset[] = [
  {
    id: "us_starter_30",
    currency: "USD",
    currentAge: 30,
    retirementAge: 65,
    currentBalance: 10000,
    annualContribution: 7500,
    autoCatchUp50: true,
    expectedReturnPct: 8.0,
    inflationRatePct: 2.5,
    currentTaxRatePct: 22,
    retirementTaxRatePct: 24,
    taxableCapGainsTaxPct: 15.0,
    annualTaxDragPct: 0.4,
    filingStatus: "single",
    magi: 125000,
    existingPreTaxIra: 0,
  },
  {
    id: "us_catchup_50",
    currency: "USD",
    currentAge: 50,
    retirementAge: 67,
    currentBalance: 120000,
    annualContribution: 8600,
    autoCatchUp50: true,
    expectedReturnPct: 7.5,
    inflationRatePct: 2.5,
    currentTaxRatePct: 24,
    retirementTaxRatePct: 22,
    taxableCapGainsTaxPct: 15.0,
    annualTaxDragPct: 0.4,
    filingStatus: "mfj",
    magi: 245000,
    existingPreTaxIra: 0,
  },
  {
    id: "de_etf_benchmark",
    currency: "EUR",
    currentAge: 35,
    retirementAge: 65,
    currentBalance: 15000,
    annualContribution: 7500,
    autoCatchUp50: true,
    expectedReturnPct: 7.5,
    inflationRatePct: 2.2,
    currentTaxRatePct: 35,
    retirementTaxRatePct: 28,
    taxableCapGainsTaxPct: 18.46, // 26.375% Abgeltungsteuer+Soli x 70% (30% Equity ETF Teilfreistellung)
    annualTaxDragPct: 0.35,
    filingStatus: "single",
    magi: 95000,
    existingPreTaxIra: 0,
  },
  {
    id: "fr_es_benchmark",
    currency: "EUR",
    currentAge: 32,
    retirementAge: 65,
    currentBalance: 12000,
    annualContribution: 7500,
    autoCatchUp50: true,
    expectedReturnPct: 7.5,
    inflationRatePct: 2.2,
    currentTaxRatePct: 30,
    retirementTaxRatePct: 25,
    taxableCapGainsTaxPct: 30.0, // FR PFU 30% flat tax benchmark
    annualTaxDragPct: 0.45,
    filingStatus: "single",
    magi: 85000,
    existingPreTaxIra: 0,
  },
];

export interface RothGrowthInput {
  currentAge: number;
  retirementAge: number;
  currentBalance: number;
  annualContribution: number;
  autoCatchUp50: boolean;
  expectedReturnPct: number;
  inflationRatePct: number;
  taxableCapGainsTaxPct: number;
  annualTaxDragPct: number;
}

export interface RothYearlyPoint {
  yearIndex: number;
  age: number;
  annualContribution: number;
  cumulativeContributions: number;
  rothNominal: number;
  rothReal: number;
  taxFreeEarningsNominal: number;
  taxableAfterTaxNominal: number;
  taxableAfterTaxReal: number;
  taxSavedNominal: number;
}

export interface RothGrowthResult {
  yearsToGrow: number;
  currentAge: number;
  retirementAge: number;
  endBalanceNominal: number;
  endBalanceReal: number;
  totalContributions: number;
  totalEarningsNominal: number;
  totalEarningsReal: number;
  earningsSharePct: number;
  taxableAfterTaxNominal: number;
  taxableAfterTaxReal: number;
  taxSavedVsBrokerageNominal: number;
  taxSavedVsBrokerageReal: number;
  safeAnnualIncomeNominal: number;
  safeMonthlyIncomeNominal: number;
  safeAnnualIncomeReal: number;
  safeMonthlyIncomeReal: number;
  catchUpYearsCount: number;
  extraCatchUpContributed: number;
  qualifiedAgeMet: boolean;
  fiveYearRuleMet: boolean;
  yearlySeries: RothYearlyPoint[];
}

export interface AccountCompareInput extends RothGrowthInput {
  currentTaxRatePct: number;
  retirementTaxRatePct: number;
}

export interface AccountCompareResult {
  rothNetNominal: number;
  rothNetReal: number;
  traditionalIraGrossNominal: number;
  traditionalIraOnlyNetNominal: number;
  traditionalIraOnlyNetReal: number;
  sideFundNetNominal: number;
  traditionalCombinedNetNominal: number;
  traditionalCombinedNetReal: number;
  taxableNetNominal: number;
  taxableNetReal: number;
  rothAdvantageVsTradCombinedNominal: number;
  rothAdvantageVsTradOnlyNominal: number;
  rothAdvantageVsTaxableNominal: number;
  breakEvenRetirementTaxRatePct: number;
  winner: "roth" | "traditional" | "tie";
}

export interface MagiEligibilityInput {
  filingStatus: FilingStatus;
  age: number;
  magi: number;
  existingPreTaxIra: number;
  currentTaxRatePct: number;
}

export interface MagiEligibilityResult {
  maxStatutoryLimit: number;
  phaseOutStart: number;
  phaseOutEnd: number;
  allowedDirectContribution: number;
  status: "full" | "partial" | "ineligible";
  backdoorRecommended: boolean;
  backdoorContributionAmount: number;
  proRataTaxFreePct: number;
  proRataTaxableConversion: number;
  proRataEstimatedTax: number;
  proRataClean: boolean;
}

function effectiveYearlyContribution(
  baseAnnual: number,
  startAge: number,
  ageAtYear: number,
  autoCatchUp50: boolean
): number {
  const base = Math.max(0, baseAnnual);
  if (autoCatchUp50 && startAge < IRS_2026.catchUpAge && ageAtYear >= IRS_2026.catchUpAge) {
    return base + IRS_2026.catchUpAmount;
  }
  return base;
}

/**
 * Mode 1: Deterministic monthly-compounded Roth IRA projection with automatic Age-50 Catch-Up (+$1,100),
 * inflation adjustment, 4% safe tax-free income, and Taxable Brokerage after-tax comparison.
 */
export function calculateRothGrowth(input: RothGrowthInput): RothGrowthResult {
  const currentAge = Math.max(18, Math.min(85, Math.round(input.currentAge)));
  const retirementAge = Math.max(currentAge + 1, Math.min(95, Math.round(input.retirementAge)));
  const yearsToGrow = retirementAge - currentAge;
  const startingBalance = Math.max(0, input.currentBalance);
  const baseContrib = Math.max(0, input.annualContribution);
  const annualReturn = Math.max(0, Math.min(25, input.expectedReturnPct)) / 100;
  const inflation = Math.max(0, Math.min(12, input.inflationRatePct)) / 100;
  const capGainsTax = Math.max(0, Math.min(55, input.taxableCapGainsTaxPct)) / 100;
  const taxDrag = Math.max(0, Math.min(5, input.annualTaxDragPct)) / 100;

  const monthlyRothRate = annualReturn / 12;
  const monthlyTaxableRate = Math.max(0, annualReturn - taxDrag) / 12;

  let rothBal = startingBalance;
  let taxableGross = startingBalance;
  let cumContribs = startingBalance;
  let catchUpYearsCount = 0;
  let extraCatchUpContributed = 0;

  const yearlySeries: RothYearlyPoint[] = [
    {
      yearIndex: 0,
      age: currentAge,
      annualContribution: 0,
      cumulativeContributions: startingBalance,
      rothNominal: startingBalance,
      rothReal: startingBalance,
      taxFreeEarningsNominal: 0,
      taxableAfterTaxNominal: startingBalance,
      taxableAfterTaxReal: startingBalance,
      taxSavedNominal: 0,
    },
  ];

  for (let y = 1; y <= yearsToGrow; y++) {
    const ageDuringYear = currentAge + y - 1;
    const yrContrib = effectiveYearlyContribution(
      baseContrib,
      currentAge,
      ageDuringYear,
      input.autoCatchUp50
    );
    if (yrContrib > baseContrib) {
      catchUpYearsCount++;
      extraCatchUpContributed += yrContrib - baseContrib;
    }

    const monthlyContrib = yrContrib / 12;
    for (let m = 0; m < 12; m++) {
      rothBal = rothBal * (1 + monthlyRothRate) + monthlyContrib;
      taxableGross = taxableGross * (1 + monthlyTaxableRate) + monthlyContrib;
    }
    cumContribs += yrContrib;

    const deflate = Math.pow(1 + inflation, y);
    const taxableGain = Math.max(0, taxableGross - cumContribs);
    const taxableAfterTax = cumContribs + taxableGain * (1 - capGainsTax);

    yearlySeries.push({
      yearIndex: y,
      age: currentAge + y,
      annualContribution: yrContrib,
      cumulativeContributions: cumContribs,
      rothNominal: rothBal,
      rothReal: rothBal / deflate,
      taxFreeEarningsNominal: Math.max(0, rothBal - cumContribs),
      taxableAfterTaxNominal: taxableAfterTax,
      taxableAfterTaxReal: taxableAfterTax / deflate,
      taxSavedNominal: rothBal - taxableAfterTax,
    });
  }

  const finalPt = yearlySeries[yearlySeries.length - 1];
  const finalDeflate = Math.pow(1 + inflation, yearsToGrow);
  const totalEarningsNominal = Math.max(0, finalPt.rothNominal - finalPt.cumulativeContributions);
  const totalEarningsReal = totalEarningsNominal / finalDeflate;
  const earningsSharePct =
    finalPt.rothNominal > 0 ? (totalEarningsNominal / finalPt.rothNominal) * 100 : 0;

  const safeAnnualIncomeNominal = finalPt.rothNominal * 0.04;
  const safeAnnualIncomeReal = finalPt.rothReal * 0.04;

  return {
    yearsToGrow,
    currentAge,
    retirementAge,
    endBalanceNominal: finalPt.rothNominal,
    endBalanceReal: finalPt.rothReal,
    totalContributions: finalPt.cumulativeContributions,
    totalEarningsNominal,
    totalEarningsReal,
    earningsSharePct,
    taxableAfterTaxNominal: finalPt.taxableAfterTaxNominal,
    taxableAfterTaxReal: finalPt.taxableAfterTaxReal,
    taxSavedVsBrokerageNominal: finalPt.rothNominal - finalPt.taxableAfterTaxNominal,
    taxSavedVsBrokerageReal: finalPt.rothReal - finalPt.taxableAfterTaxReal,
    safeAnnualIncomeNominal,
    safeMonthlyIncomeNominal: safeAnnualIncomeNominal / 12,
    safeAnnualIncomeReal,
    safeMonthlyIncomeReal: safeAnnualIncomeReal / 12,
    catchUpYearsCount,
    extraCatchUpContributed,
    qualifiedAgeMet: retirementAge >= IRS_2026.qualifiedAge,
    fiveYearRuleMet: yearsToGrow >= IRS_2026.fiveYearRule,
    yearlySeries,
  };
}

/**
 * Mode 2: Equal-Budget Roth IRA vs Traditional IRA (with Reinvested Tax Deduction Side-Fund)
 * vs Taxable Brokerage Account comparison, plus exact Break-Even Retirement Tax Rate.
 */
export function compareRetirementAccounts(input: AccountCompareInput): AccountCompareResult {
  const growth = calculateRothGrowth(input);
  const currentTax = Math.max(0, Math.min(60, input.currentTaxRatePct)) / 100;
  const retireTax = Math.max(0, Math.min(60, input.retirementTaxRatePct)) / 100;
  const capGainsTax = Math.max(0, Math.min(55, input.taxableCapGainsTaxPct)) / 100;
  const annualReturn = Math.max(0, Math.min(25, input.expectedReturnPct)) / 100;
  const taxDrag = Math.max(0, Math.min(5, input.annualTaxDragPct)) / 100;
  const inflation = Math.max(0, Math.min(12, input.inflationRatePct)) / 100;
  const deflate = Math.pow(1 + inflation, growth.yearsToGrow);

  // Starting balance and annual IRA contributions grow identically pre-tax inside Traditional IRA
  const tradGross = growth.endBalanceNominal;
  const tradOnlyNet = tradGross * (1 - retireTax);

  // Equal after-tax budget: Traditional IRA saves `yrContrib * currentTax` in taxes each year;
  // model investing those annual tax savings in a taxable brokerage side-fund (plus starting tax-deduction equivalent).
  const monthlySideRate = Math.max(0, annualReturn - taxDrag) / 12;
  let sideFundGross = Math.max(0, input.currentBalance) * currentTax;
  let sideFundBasis = sideFundGross;

  for (let y = 1; y <= growth.yearsToGrow; y++) {
    const pt = growth.yearlySeries[y];
    const annualTaxSavings = pt.annualContribution * currentTax;
    const monthlyTaxSavings = annualTaxSavings / 12;
    for (let m = 0; m < 12; m++) {
      sideFundGross = sideFundGross * (1 + monthlySideRate) + monthlyTaxSavings;
    }
    sideFundBasis += annualTaxSavings;
  }

  const sideFundGain = Math.max(0, sideFundGross - sideFundBasis);
  const sideFundNet = sideFundBasis + sideFundGain * (1 - capGainsTax);
  const tradCombinedNet = tradOnlyNet + sideFundNet;

  const rothNet = growth.endBalanceNominal;
  const advVsCombined = rothNet - tradCombinedNet;
  const advVsOnly = rothNet - tradOnlyNet;
  const advVsTaxable = rothNet - growth.taxableAfterTaxNominal;

  // Solve exact retirement tax rate t_ret where tradGross * (1 - t_ret) + sideFundNet === rothNet
  const rawBreakEven =
    tradGross > 0 ? (1 - (rothNet - sideFundNet) / tradGross) * 100 : input.currentTaxRatePct;
  const breakEvenRetirementTaxRatePct = Math.max(0, Math.min(100, rawBreakEven));

  let winner: "roth" | "traditional" | "tie" = "tie";
  if (advVsCombined > 500) winner = "roth";
  else if (advVsCombined < -500) winner = "traditional";

  return {
    rothNetNominal: rothNet,
    rothNetReal: rothNet / deflate,
    traditionalIraGrossNominal: tradGross,
    traditionalIraOnlyNetNominal: tradOnlyNet,
    traditionalIraOnlyNetReal: tradOnlyNet / deflate,
    sideFundNetNominal: sideFundNet,
    traditionalCombinedNetNominal: tradCombinedNet,
    traditionalCombinedNetReal: tradCombinedNet / deflate,
    taxableNetNominal: growth.taxableAfterTaxNominal,
    taxableNetReal: growth.taxableAfterTaxReal,
    rothAdvantageVsTradCombinedNominal: advVsCombined,
    rothAdvantageVsTradOnlyNominal: advVsOnly,
    rothAdvantageVsTaxableNominal: advVsTaxable,
    breakEvenRetirementTaxRatePct,
    winner,
  };
}

/**
 * Mode 3: Official IRS Notice 2025-67 (Tax Year 2026) MAGI Phase-Out Calculator
 * implementing exact IRS Pub 590-A $10-rounding and $200-minimum partial contribution rules
 * plus Backdoor Roth IRA Pro-Rata taxability check.
 */
export function calculate2026MagiEligibility(input: MagiEligibilityInput): MagiEligibilityResult {
  const age = Math.max(18, Math.min(100, Math.round(input.age)));
  const magi = Math.max(0, input.magi);
  const maxStatutoryLimit =
    age >= IRS_2026.catchUpAge ? IRS_2026.catchUpLimit : IRS_2026.baseLimit;
  const { start, end } = IRS_2026.phaseOut[input.filingStatus];

  let allowedDirectContribution = 0;
  let status: "full" | "partial" | "ineligible" = "ineligible";

  if (magi <= start) {
    allowedDirectContribution = maxStatutoryLimit;
    status = "full";
  } else if (magi >= end) {
    allowedDirectContribution = 0;
    status = "ineligible";
  } else {
    const remainingFraction = (end - magi) / (end - start);
    const raw = maxStatutoryLimit * remainingFraction;
    // IRS Pub 590-A: round UP to the next multiple of $10; minimum $200 if > $0
    const roundedUp10 = Math.ceil(raw / 10) * 10;
    allowedDirectContribution = Math.min(maxStatutoryLimit, Math.max(200, roundedUp10));
    status = "partial";
  }

  const backdoorRecommended = status !== "full";
  const backdoorContributionAmount = Math.max(0, maxStatutoryLimit - allowedDirectContribution);

  // Backdoor Roth Pro-Rata Rule across all Traditional/SEP/SIMPLE IRAs
  const existingPreTax = Math.max(0, input.existingPreTaxIra);
  const conversionBasis = backdoorContributionAmount > 0 ? backdoorContributionAmount : maxStatutoryLimit;
  const totalIraPool = existingPreTax + conversionBasis;
  const proRataTaxFreePct = totalIraPool > 0 ? (conversionBasis / totalIraPool) * 100 : 100;
  const proRataTaxableConversion = conversionBasis * (1 - proRataTaxFreePct / 100);
  const proRataEstimatedTax =
    proRataTaxableConversion * (Math.max(0, Math.min(60, input.currentTaxRatePct)) / 100);

  return {
    maxStatutoryLimit,
    phaseOutStart: start,
    phaseOutEnd: end,
    allowedDirectContribution,
    status,
    backdoorRecommended,
    backdoorContributionAmount,
    proRataTaxFreePct,
    proRataTaxableConversion,
    proRataEstimatedTax,
    proRataClean: existingPreTax <= 0,
  };
}

function csvEscape(val: string | number): string {
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * RFC-4180 compliant CSV exporter for year-by-year Roth IRA vs Taxable Brokerage projection.
 */
export function generateRothIraCsv(
  result: RothGrowthResult,
  headers: {
    year: string;
    age: string;
    annualContribution: string;
    cumulativeContributions: string;
    rothNominal: string;
    rothReal: string;
    taxFreeEarnings: string;
    taxableAfterTax: string;
    taxSaved: string;
  }
): string {
  const rows: string[] = [
    [
      headers.year,
      headers.age,
      headers.annualContribution,
      headers.cumulativeContributions,
      headers.rothNominal,
      headers.rothReal,
      headers.taxFreeEarnings,
      headers.taxableAfterTax,
      headers.taxSaved,
    ]
      .map(csvEscape)
      .join(","),
  ];

  for (const pt of result.yearlySeries) {
    rows.push(
      [
        pt.yearIndex,
        pt.age,
        pt.annualContribution.toFixed(2),
        pt.cumulativeContributions.toFixed(2),
        pt.rothNominal.toFixed(2),
        pt.rothReal.toFixed(2),
        pt.taxFreeEarningsNominal.toFixed(2),
        pt.taxableAfterTaxNominal.toFixed(2),
        pt.taxSavedNominal.toFixed(2),
      ]
        .map(csvEscape)
        .join(",")
    );
  }

  return rows.join("\r\n");
}
