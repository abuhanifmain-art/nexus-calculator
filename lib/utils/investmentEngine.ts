// ═══════════════════════════════════════════════════════════════════════════
// lib/utils/investmentEngine.ts
// Institutional Investment Growth, Inflation-Adjusted Purchasing Power,
// Fee Drag (TER/MER), After-Tax & 4% Rule Retirement Income Engine.
// Features:
//  - Exact Monthly-Granularity Simulation supporting:
//      • Compounding Frequencies: Monthly (12), Quarterly (4), Semiannual (2), Annual (1)
//      • Contribution Frequencies: Monthly, Quarterly, Annual
//      • Contribution Timing: End of Period (Ordinary) vs Beginning (Annuity Due)
//      • Annual Contribution Step-Up (%/yr)
//  - True Fee Drag (TER/MER expense ratio compounding loss vs zero-fee portfolio)
//  - Real Inflation-Adjusted Purchasing Power (Nominal vs Today's Money)
//  - Optional Capital Gains Exit Tax -> After-Tax Balance (Nominal & Real)
//  - 4% Rule Safe Monthly Passive Retirement Income + Rule of 72 Doubling Years
//  - 3-Scenario Sensitivity Band (Conservative -2% / Base / Optimistic +2%)
//  - Full Year-by-Year Schedule + Excel-friendly UTF-8 BOM CSV Exporter
// ═══════════════════════════════════════════════════════════════════════════

export type ContributionFrequency = 'monthly' | 'quarterly' | 'annually';
export type ContributionTiming = 'end' | 'beginning';
export type CompoundingFrequency = 'monthly' | 'quarterly' | 'semiannually' | 'annually';

export interface InvestmentInput {
  startingAmount: number;
  additionalContribution: number;
  contributionFrequency: ContributionFrequency;
  contributionTiming: ContributionTiming;
  annualStepUpPct: number; // annual % growth in recurring contributions
  expectedReturnPct: number; // gross annual return %
  compoundingFrequency: CompoundingFrequency;
  expenseRatioPct: number; // annual fund/ETF fee TER/MER %
  inflationRatePct: number; // expected annual CPI %
  capitalGainsTaxPct: number; // % tax on realized gains at end
  yearsToGrow: number; // 1–60 years
}

export interface InvestmentYearRow {
  year: number;
  startingBalance: number;
  annualContribution: number;
  annualInterest: number;
  endingBalance: number;
  realEndingBalance: number;
  cumulativePrincipal: number; // startingAmount + cumulative contributions
  cumulativeInterest: number;
  cumulativeFeeDrag: number;
}

export interface ReturnScenario {
  id: 'conservative' | 'base' | 'optimistic';
  returnPct: number;
  endBalance: number;
  afterTaxBalance: number;
  realEndBalance: number;
  totalInterest: number;
  monthlyPassive4PctReal: number;
}

export interface InvestmentResult {
  yearsToGrow: number;
  netAnnualReturnPct: number;
  effectiveAnnualRatePct: number;
  realAnnualReturnPct: number;

  // Core Ending Totals
  startingAmount: number;
  totalOngoingContributions: number;
  totalCapitalPutIn: number; // startingAmount + totalOngoingContributions
  totalInterest: number; // net compound gains
  endBalance: number; // nominal net-of-fees balance
  grossEndBalance: number; // zero-fee balance
  lifetimeFeeDrag: number; // gross - net (lost to expense ratio + compounding)

  // Tax & Inflation-Adjusted Metrics
  estimatedTax: number;
  afterTaxBalance: number;
  realEndBalance: number; // inflation-adjusted pre-tax
  realAfterTaxBalance: number; // inflation-adjusted after-tax

  // Wealth Multipliers & Retirement KPIs
  moneyMultiple: number; // endBalance / totalCapitalPutIn
  totalRoiPct: number;
  ruleOf72Years: number | null;
  monthlyPassive4PctNominal: number;
  monthlyPassive4PctReal: number;

  // Composition Shares (% of nominal endBalance)
  startingSharePct: number;
  contributionsSharePct: number;
  gainsSharePct: number;

  // Tables & Scenario Bands
  scenarios: ReturnScenario[];
  yearlySchedule: InvestmentYearRow[];
}

function cleanNonNeg(val: number | undefined): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, val);
}

function cleanFinite(val: number | undefined, fallback = 0): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return val;
}

function getCompoundingPeriods(freq: CompoundingFrequency): number {
  switch (freq) {
    case 'monthly':
      return 12;
    case 'quarterly':
      return 4;
    case 'semiannually':
      return 2;
    case 'annually':
    default:
      return 1;
  }
}

function getMonthlyGrowthFactor(annualRatePct: number, freq: CompoundingFrequency): number {
  const r = annualRatePct / 100;
  const m = getCompoundingPeriods(freq);
  const perPeriod = 1 + r / m;
  if (perPeriod <= 0.0001) return 0.5;
  const ear = Math.pow(perPeriod, m) - 1;
  return Math.pow(1 + ear, 1 / 12);
}

function isContributionMonth(
  monthInYear: number,
  freq: ContributionFrequency,
  timing: ContributionTiming
): boolean {
  if (freq === 'monthly') return true;
  if (freq === 'quarterly') {
    return timing === 'beginning'
      ? monthInYear === 1 || monthInYear === 4 || monthInYear === 7 || monthInYear === 10
      : monthInYear === 3 || monthInYear === 6 || monthInYear === 9 || monthInYear === 12;
  }
  // annually
  return timing === 'beginning' ? monthInYear === 1 : monthInYear === 12;
}

function simulatePortfolio(
  input: InvestmentInput,
  overrideGrossReturnPct?: number
): {
  endBalance: number;
  grossEndBalance: number;
  totalOngoingContributions: number;
  yearlySchedule: InvestmentYearRow[];
} {
  const start = cleanNonNeg(input.startingAmount);
  const baseContrib = cleanNonNeg(input.additionalContribution);
  const stepUpPct = Math.min(25, cleanNonNeg(input.annualStepUpPct));
  const years = Math.max(1, Math.min(60, Math.round(cleanNonNeg(input.yearsToGrow) || 1)));
  const grossReturnPct = Math.max(
    -20,
    Math.min(50, cleanFinite(overrideGrossReturnPct ?? input.expectedReturnPct, 7))
  );
  const feePct = Math.min(5, cleanNonNeg(input.expenseRatioPct));
  const netReturnPct = grossReturnPct - feePct;
  const inflationPct = Math.min(25, cleanNonNeg(input.inflationRatePct));

  const netFactor = getMonthlyGrowthFactor(netReturnPct, input.compoundingFrequency);
  const grossFactor = getMonthlyGrowthFactor(grossReturnPct, input.compoundingFrequency);

  let netBal = start;
  let grossBal = start;
  let cumOngoing = 0;

  const yearlySchedule: InvestmentYearRow[] = [];

  for (let yr = 1; yr <= years; yr++) {
    const startOfYearBal = netBal;
    const periodContrib = baseContrib * Math.pow(1 + stepUpPct / 100, yr - 1);
    let yearContrib = 0;

    for (let m = 1; m <= 12; m++) {
      const contributes =
        periodContrib > 0 &&
        isContributionMonth(m, input.contributionFrequency, input.contributionTiming);

      if (input.contributionTiming === 'beginning') {
        if (contributes) {
          netBal += periodContrib;
          grossBal += periodContrib;
          yearContrib += periodContrib;
        }
        netBal *= netFactor;
        grossBal *= grossFactor;
      } else {
        netBal *= netFactor;
        grossBal *= grossFactor;
        if (contributes) {
          netBal += periodContrib;
          grossBal += periodContrib;
          yearContrib += periodContrib;
        }
      }
    }

    cumOngoing += yearContrib;
    const cumPrincipal = start + cumOngoing;
    const yearInterest = netBal - startOfYearBal - yearContrib;
    const inflFactor = Math.pow(1 + inflationPct / 100, yr);

    yearlySchedule.push({
      year: yr,
      startingBalance: startOfYearBal,
      annualContribution: yearContrib,
      annualInterest: yearInterest,
      endingBalance: netBal,
      realEndingBalance: netBal / inflFactor,
      cumulativePrincipal: cumPrincipal,
      cumulativeInterest: netBal - cumPrincipal,
      cumulativeFeeDrag: Math.max(0, grossBal - netBal),
    });
  }

  return {
    endBalance: netBal,
    grossEndBalance: grossBal,
    totalOngoingContributions: cumOngoing,
    yearlySchedule,
  };
}

export function calculateInvestment(input: InvestmentInput): InvestmentResult {
  const start = cleanNonNeg(input.startingAmount);
  const years = Math.max(1, Math.min(60, Math.round(cleanNonNeg(input.yearsToGrow) || 1)));
  const grossReturnPct = Math.max(-20, Math.min(50, cleanFinite(input.expectedReturnPct, 7)));
  const feePct = Math.min(5, cleanNonNeg(input.expenseRatioPct));
  const netAnnualReturnPct = grossReturnPct - feePct;
  const inflationPct = Math.min(25, cleanNonNeg(input.inflationRatePct));
  const taxPct = Math.min(55, cleanNonNeg(input.capitalGainsTaxPct));

  const m = getCompoundingPeriods(input.compoundingFrequency);
  const effectiveAnnualRatePct =
    (Math.pow(1 + netAnnualReturnPct / 100 / m, m) - 1) * 100;
  const realAnnualReturnPct =
    ((1 + effectiveAnnualRatePct / 100) / (1 + inflationPct / 100) - 1) * 100;

  const baseSim = simulatePortfolio(input);
  const totalCapitalPutIn = start + baseSim.totalOngoingContributions;
  const totalInterest = baseSim.endBalance - totalCapitalPutIn;
  const lifetimeFeeDrag = Math.max(0, baseSim.grossEndBalance - baseSim.endBalance);

  const estimatedTax = totalInterest > 0 ? totalInterest * (taxPct / 100) : 0;
  const afterTaxBalance = baseSim.endBalance - estimatedTax;
  const inflationFactor = Math.pow(1 + inflationPct / 100, years);
  const realEndBalance = baseSim.endBalance / inflationFactor;
  const realAfterTaxBalance = afterTaxBalance / inflationFactor;

  const moneyMultiple = totalCapitalPutIn > 0 ? baseSim.endBalance / totalCapitalPutIn : 0;
  const totalRoiPct =
    totalCapitalPutIn > 0 ? (totalInterest / totalCapitalPutIn) * 100 : 0;
  const ruleOf72Years = netAnnualReturnPct > 0.1 ? 72 / netAnnualReturnPct : null;

  const monthlyPassive4PctNominal = Math.max(0, (afterTaxBalance * 0.04) / 12);
  const monthlyPassive4PctReal = Math.max(0, (realAfterTaxBalance * 0.04) / 12);

  const denom = baseSim.endBalance > 0 ? baseSim.endBalance : 1;
  const startingSharePct = Math.max(0, Math.min(100, (start / denom) * 100));
  const contributionsSharePct = Math.max(
    0,
    Math.min(100, (baseSim.totalOngoingContributions / denom) * 100)
  );
  const gainsSharePct = Math.max(0, Math.min(100, (Math.max(0, totalInterest) / denom) * 100));

  // 3-Scenario Sensitivity Band (-2%, Base, +2%)
  const scenarioDefs: Array<{ id: ReturnScenario['id']; delta: number }> = [
    { id: 'conservative', delta: -2 },
    { id: 'base', delta: 0 },
    { id: 'optimistic', delta: 2 },
  ];

  const scenarios: ReturnScenario[] = scenarioDefs.map(({ id, delta }) => {
    const scRate = Math.max(-15, Math.min(50, grossReturnPct + delta));
    const sim = delta === 0 ? baseSim : simulatePortfolio(input, scRate);
    const scGains = sim.endBalance - totalCapitalPutIn;
    const scTax = scGains > 0 ? scGains * (taxPct / 100) : 0;
    const scAfterTax = sim.endBalance - scTax;
    const scReal = sim.endBalance / inflationFactor;
    const scRealAfterTax = scAfterTax / inflationFactor;
    return {
      id,
      returnPct: scRate,
      endBalance: sim.endBalance,
      afterTaxBalance: scAfterTax,
      realEndBalance: scReal,
      totalInterest: scGains,
      monthlyPassive4PctReal: Math.max(0, (scRealAfterTax * 0.04) / 12),
    };
  });

  return {
    yearsToGrow: years,
    netAnnualReturnPct,
    effectiveAnnualRatePct,
    realAnnualReturnPct,
    startingAmount: start,
    totalOngoingContributions: baseSim.totalOngoingContributions,
    totalCapitalPutIn,
    totalInterest,
    endBalance: baseSim.endBalance,
    grossEndBalance: baseSim.grossEndBalance,
    lifetimeFeeDrag,
    estimatedTax,
    afterTaxBalance,
    realEndBalance,
    realAfterTaxBalance,
    moneyMultiple,
    totalRoiPct,
    ruleOf72Years,
    monthlyPassive4PctNominal,
    monthlyPassive4PctReal,
    startingSharePct,
    contributionsSharePct,
    gainsSharePct,
    scenarios,
    yearlySchedule: baseSim.yearlySchedule,
  };
}

// ── Curated Realistic Investment Presets ────────────────────────────────────
export const INVESTMENT_PRESETS: Record<'sp500' | 'fire' | 'euEtf' | 'starter', InvestmentInput> = {
  sp500: {
    startingAmount: 10000,
    additionalContribution: 500,
    contributionFrequency: 'monthly',
    contributionTiming: 'end',
    annualStepUpPct: 0,
    expectedReturnPct: 7,
    compoundingFrequency: 'monthly',
    expenseRatioPct: 0,
    inflationRatePct: 3,
    capitalGainsTaxPct: 0,
    yearsToGrow: 20,
  },
  fire: {
    startingAmount: 50000,
    additionalContribution: 2000,
    contributionFrequency: 'monthly',
    contributionTiming: 'beginning',
    annualStepUpPct: 3,
    expectedReturnPct: 8,
    compoundingFrequency: 'monthly',
    expenseRatioPct: 0.05,
    inflationRatePct: 2.5,
    capitalGainsTaxPct: 15,
    yearsToGrow: 15,
  },
  euEtf: {
    startingAmount: 5000,
    additionalContribution: 300,
    contributionFrequency: 'monthly',
    contributionTiming: 'beginning',
    annualStepUpPct: 2,
    expectedReturnPct: 7,
    compoundingFrequency: 'monthly',
    expenseRatioPct: 0.2,
    inflationRatePct: 2,
    capitalGainsTaxPct: 18.46,
    yearsToGrow: 20,
  },
  starter: {
    startingAmount: 1000,
    additionalContribution: 200,
    contributionFrequency: 'monthly',
    contributionTiming: 'end',
    annualStepUpPct: 0,
    expectedReturnPct: 8,
    compoundingFrequency: 'monthly',
    expenseRatioPct: 0.05,
    inflationRatePct: 2.5,
    capitalGainsTaxPct: 0,
    yearsToGrow: 30,
  },
};

/**
 * Generates an Excel-friendly UTF-8 BOM RFC-4180 CSV export of the investment projection.
 */
export function buildInvestmentCsv(result: InvestmentResult, currencyCode: string): string {
  const cur = currencyCode.toUpperCase();
  const header = [
    'Year',
    `Starting Balance (${cur})`,
    `Annual Contribution (${cur})`,
    `Annual Interest (${cur})`,
    `Nominal Ending Balance (${cur})`,
    `Inflation-Adjusted Real Balance (${cur})`,
    `Cumulative Principal (${cur})`,
    `Cumulative Interest (${cur})`,
    `Cumulative Fee Drag (${cur})`,
  ].join(',');

  const rows = result.yearlySchedule.map((r) =>
    [
      r.year,
      r.startingBalance.toFixed(2),
      r.annualContribution.toFixed(2),
      r.annualInterest.toFixed(2),
      r.endingBalance.toFixed(2),
      r.realEndingBalance.toFixed(2),
      r.cumulativePrincipal.toFixed(2),
      r.cumulativeInterest.toFixed(2),
      r.cumulativeFeeDrag.toFixed(2),
    ].join(',')
  );

  const summary = [
    '',
    'Summary Metric,Value',
    `Nominal End Balance (${cur}),${result.endBalance.toFixed(2)}`,
    `After-Tax End Balance (${cur}),${result.afterTaxBalance.toFixed(2)}`,
    `Inflation-Adjusted Real Balance (${cur}),${result.realEndBalance.toFixed(2)}`,
    `Real After-Tax Purchasing Power (${cur}),${result.realAfterTaxBalance.toFixed(2)}`,
    `Total Capital Invested (${cur}),${result.totalCapitalPutIn.toFixed(2)}`,
    `Total Compound Gains (${cur}),${result.totalInterest.toFixed(2)}`,
    `Lifetime Fee Drag (${cur}),${result.lifetimeFeeDrag.toFixed(2)}`,
    `4% Rule Safe Monthly Income Real (${cur}),${result.monthlyPassive4PctReal.toFixed(2)}`,
    `Money Multiple (x),${result.moneyMultiple.toFixed(2)}x`,
    `Rule of 72 Doubling Years,${result.ruleOf72Years !== null ? result.ruleOf72Years.toFixed(1) : 'N/A'}`,
  ];

  return '\uFEFF' + [header, ...rows, ...summary].join('\n');
}
