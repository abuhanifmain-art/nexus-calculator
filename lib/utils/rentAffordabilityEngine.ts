/**
 * Rent Affordability & Housing Budget Engine
 * Pure TypeScript, zero external dependencies.
 *
 * Features:
 * - Gross <-> Net pay conversion with customizable effective tax/social rate
 * - 5 affordability benchmarks: Conservative (25% Net), Balanced (30% Net),
 *   EU 3x Net / Drittelregel (33.3% Net), US 30% Gross / 40x NYC, and Debt-Adjusted Safe Rent
 * - Base Contract Rent (Kaltmiete / Loyer HC) vs. All-In Housing Cost (Warmmiete / Utilities)
 * - Specific Apartment Stress Test: 40x NYC, 3x Net GLI, 80x Guarantor, Back-End DTI & Roommate Split
 * - True After-Tax 50/30/20 Budget (computed strictly on net take-home pay)
 * - Move-In Cash Needed (1st month + 1-3x security deposit + moving/broker fees)
 * - Multi-year rent inflation / Indexmiete / IRL escalation projection + RFC-4180 CSV export
 */

export type IncomeFrequency = 'yearly' | 'monthly';
export type IncomeBasis = 'gross' | 'net';
export type AffordabilityVerdict = 'comfortable' | 'balanced' | 'stretch' | 'burdened';

export interface RentInput {
  incomeAmount: number;
  incomeFrequency: IncomeFrequency;
  incomeBasis: IncomeBasis;
  effectiveTaxRatePct: number;
  monthlyDebts: number;
  monthlyUtilities: number;
  targetRent: number;
  roommates: number;
  depositMonths: number;
  movingAndBrokerFees: number;
  annualRentIncreasePct: number;
  projectionYears: number;
}

export interface RentTier {
  id: 'conservative_net' | 'balanced_net' | 'eu_third_net' | 'us_gross_40x' | 'debt_adjusted';
  allInMonthly: number;
  baseRentMonthly: number;
  pctOfNet: number;
  pctOfGross: number;
}

export interface RentEscalationRow {
  year: number;
  monthlyBaseRent: number;
  monthlyUtilities: number;
  monthlyAllIn: number;
  annualHousingCost: number;
  cumulativeHousingCost: number;
  shareOfCurrentNetPct: number;
}

export interface RentResult {
  // Normalized income
  annualGross: number;
  monthlyGross: number;
  annualNet: number;
  monthlyNet: number;
  effectiveTaxRatePct: number;
  monthlyTaxWithheld: number;

  // Affordability benchmarks (all-in & base rent)
  recommendedAllInNet30: number;
  recommendedBaseNet30: number;
  maxGross40xAllIn: number;
  maxGross40xBase: number;
  maxEuNetThirdAllIn: number;
  maxEuNetThirdBase: number;
  debtAdjustedAllIn: number;
  debtAdjustedBase: number;
  tiers: RentTier[];

  // True after-tax 50/30/20 budget
  needs50: number;
  wants30: number;
  savings20: number;
  remainingNeedsAfterHousingAndDebt: number;
  monthlyCashLeftAfterHousingAndDebt: number;

  // Target listing stress test (per user share after roommate split)
  roommates: number;
  totalLeaseBaseRent: number;
  yourBaseRentShare: number;
  yourUtilitiesShare: number;
  yourAllInHousing: number;
  housingPctOfNet: number;
  housingPctOfGross: number;
  backEndDtiGrossPct: number;
  backEndDtiNetPct: number;
  passes40xGross: boolean;
  passes3xNet: boolean;
  requiredAnnualGross40x: number;
  requiredMonthlyNet3x: number;
  guarantorAnnualIncome80x: number;
  verdict: AffordabilityVerdict;

  // Move-in cash estimator (user share)
  moveInFirstMonth: number;
  moveInSecurityDeposit: number;
  moveInFees: number;
  totalMoveInCash: number;

  // Multi-year rent escalation
  projectionYears: number;
  annualRentIncreasePct: number;
  totalProjectedHousingCost: number;
  finalYearMonthlyAllIn: number;
  escalationSchedule: RentEscalationRow[];
}

export const DEFAULT_RENT_INPUT: RentInput = {
  incomeAmount: 60000,
  incomeFrequency: 'yearly',
  incomeBasis: 'gross',
  effectiveTaxRatePct: 22,
  monthlyDebts: 300,
  monthlyUtilities: 180,
  targetRent: 1350,
  roommates: 1,
  depositMonths: 1,
  movingAndBrokerFees: 600,
  annualRentIncreasePct: 3.5,
  projectionYears: 5,
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * Primary Rent Affordability calculation entry point.
 */
export function calculateRentAffordability(rawInput: Partial<RentInput> = {}): RentResult {
  const merged: RentInput = { ...DEFAULT_RENT_INPUT, ...rawInput };

  const incomeAmount = clamp(merged.incomeAmount, 0, 50_000_000);
  const effectiveTaxRatePct = clamp(merged.effectiveTaxRatePct, 0, 65);
  const taxFrac = effectiveTaxRatePct / 100;
  const monthlyDebts = clamp(merged.monthlyDebts, 0, 1_000_000);
  const monthlyUtilities = clamp(merged.monthlyUtilities, 0, 500_000);
  const targetRent = clamp(merged.targetRent, 0, 1_000_000);
  const roommates = Math.round(clamp(merged.roommates, 1, 6));
  const depositMonths = clamp(merged.depositMonths, 0, 6);
  const movingAndBrokerFees = clamp(merged.movingAndBrokerFees, 0, 500_000);
  const annualRentIncreasePct = clamp(merged.annualRentIncreasePct, 0, 20);
  const projectionYears = Math.round(clamp(merged.projectionYears, 1, 10));

  const monthlyEntered =
    merged.incomeFrequency === 'yearly' ? incomeAmount / 12 : incomeAmount;

  let monthlyGross: number;
  let monthlyNet: number;
  if (merged.incomeBasis === 'gross') {
    monthlyGross = monthlyEntered;
    monthlyNet = monthlyGross * (1 - taxFrac);
  } else {
    monthlyNet = monthlyEntered;
    monthlyGross = taxFrac < 0.9 ? monthlyNet / (1 - taxFrac) : monthlyNet;
  }

  const annualGross = monthlyGross * 12;
  const annualNet = monthlyNet * 12;
  const monthlyTaxWithheld = Math.max(0, monthlyGross - monthlyNet);

  // User's share of utilities
  const yourUtilitiesShare = monthlyUtilities / roommates;

  // Affordability benchmarks (All-In housing cost vs. base rent after subtracting user utilities)
  const conservative25AllIn = monthlyNet * 0.25;
  const recommendedAllInNet30 = monthlyNet * 0.30;
  const maxEuNetThirdAllIn = monthlyNet / 3;
  const maxGross40xAllIn = annualGross / 40; // Identical to monthlyGross * 0.30

  // Debt-Adjusted Safe Rent: keeps Housing + Debts <= 36% Gross AND <= 40% Net
  const grossDebtCap = Math.max(0, monthlyGross * 0.36 - monthlyDebts);
  const netDebtCap = Math.max(0, monthlyNet * 0.40 - monthlyDebts);
  const debtAdjustedAllIn = Math.min(grossDebtCap, netDebtCap);

  const safeBase = (allIn: number) => Math.max(0, allIn - yourUtilitiesShare);
  const pctOf = (num: number, denom: number) => (denom > 0 ? (num / denom) * 100 : 0);

  const tiers: RentTier[] = [
    {
      id: 'conservative_net',
      allInMonthly: conservative25AllIn,
      baseRentMonthly: safeBase(conservative25AllIn),
      pctOfNet: pctOf(conservative25AllIn, monthlyNet),
      pctOfGross: pctOf(conservative25AllIn, monthlyGross),
    },
    {
      id: 'balanced_net',
      allInMonthly: recommendedAllInNet30,
      baseRentMonthly: safeBase(recommendedAllInNet30),
      pctOfNet: pctOf(recommendedAllInNet30, monthlyNet),
      pctOfGross: pctOf(recommendedAllInNet30, monthlyGross),
    },
    {
      id: 'eu_third_net',
      allInMonthly: maxEuNetThirdAllIn,
      baseRentMonthly: safeBase(maxEuNetThirdAllIn),
      pctOfNet: pctOf(maxEuNetThirdAllIn, monthlyNet),
      pctOfGross: pctOf(maxEuNetThirdAllIn, monthlyGross),
    },
    {
      id: 'us_gross_40x',
      allInMonthly: maxGross40xAllIn,
      baseRentMonthly: safeBase(maxGross40xAllIn),
      pctOfNet: pctOf(maxGross40xAllIn, monthlyNet),
      pctOfGross: pctOf(maxGross40xAllIn, monthlyGross),
    },
    {
      id: 'debt_adjusted',
      allInMonthly: debtAdjustedAllIn,
      baseRentMonthly: safeBase(debtAdjustedAllIn),
      pctOfNet: pctOf(debtAdjustedAllIn, monthlyNet),
      pctOfGross: pctOf(debtAdjustedAllIn, monthlyGross),
    },
  ];

  // Target listing stress test (per occupant)
  const yourBaseRentShare = targetRent / roommates;
  const yourAllInHousing = yourBaseRentShare + yourUtilitiesShare;
  const housingPctOfNet = pctOf(yourAllInHousing, monthlyNet);
  const housingPctOfGross = pctOf(yourAllInHousing, monthlyGross);
  const backEndDtiGrossPct = pctOf(yourAllInHousing + monthlyDebts, monthlyGross);
  const backEndDtiNetPct = pctOf(yourAllInHousing + monthlyDebts, monthlyNet);

  // Landlord approval checks
  const requiredAnnualGross40x = yourBaseRentShare * 40;
  const requiredMonthlyNet3x = yourAllInHousing * 3;
  const guarantorAnnualIncome80x = yourBaseRentShare * 80;
  const passes40xGross = annualGross >= requiredAnnualGross40x - 1e-6;
  const passes3xNet = monthlyNet >= requiredMonthlyNet3x - 1e-6;

  let verdict: AffordabilityVerdict = 'burdened';
  if (monthlyNet > 0) {
    if (housingPctOfNet <= 25 && backEndDtiNetPct <= 36) {
      verdict = 'comfortable';
    } else if (housingPctOfNet <= 30 && backEndDtiNetPct <= 42) {
      verdict = 'balanced';
    } else if (housingPctOfNet <= 36 && backEndDtiNetPct <= 48) {
      verdict = 'stretch';
    } else {
      verdict = 'burdened';
    }
  }

  // True After-Tax 50/30/20 Budget
  const needs50 = monthlyNet * 0.50;
  const wants30 = monthlyNet * 0.30;
  const savings20 = monthlyNet * 0.20;
  const remainingNeedsAfterHousingAndDebt = needs50 - yourAllInHousing - monthlyDebts;
  const monthlyCashLeftAfterHousingAndDebt = monthlyNet - yourAllInHousing - monthlyDebts;

  // Move-in cash needed (user's share)
  const moveInFirstMonth = yourAllInHousing;
  const moveInSecurityDeposit = yourBaseRentShare * depositMonths;
  const moveInFees = movingAndBrokerFees / roommates;
  const totalMoveInCash = moveInFirstMonth + moveInSecurityDeposit + moveInFees;

  // Multi-year rent escalation projection
  const escalationSchedule: RentEscalationRow[] = [];
  let cumulativeHousingCost = 0;
  const hike = annualRentIncreasePct / 100;
  for (let y = 1; y <= projectionYears; y++) {
    const mult = Math.pow(1 + hike, y - 1);
    const mBase = yourBaseRentShare * mult;
    const mUtil = yourUtilitiesShare * mult;
    const mAllIn = mBase + mUtil;
    const annCost = mAllIn * 12;
    cumulativeHousingCost += annCost;
    escalationSchedule.push({
      year: y,
      monthlyBaseRent: mBase,
      monthlyUtilities: mUtil,
      monthlyAllIn: mAllIn,
      annualHousingCost: annCost,
      cumulativeHousingCost,
      shareOfCurrentNetPct: pctOf(mAllIn, monthlyNet),
    });
  }

  return {
    annualGross,
    monthlyGross,
    annualNet,
    monthlyNet,
    effectiveTaxRatePct,
    monthlyTaxWithheld,

    recommendedAllInNet30,
    recommendedBaseNet30: safeBase(recommendedAllInNet30),
    maxGross40xAllIn,
    maxGross40xBase: safeBase(maxGross40xAllIn),
    maxEuNetThirdAllIn,
    maxEuNetThirdBase: safeBase(maxEuNetThirdAllIn),
    debtAdjustedAllIn,
    debtAdjustedBase: safeBase(debtAdjustedAllIn),
    tiers,

    needs50,
    wants30,
    savings20,
    remainingNeedsAfterHousingAndDebt,
    monthlyCashLeftAfterHousingAndDebt,

    roommates,
    totalLeaseBaseRent: targetRent,
    yourBaseRentShare,
    yourUtilitiesShare,
    yourAllInHousing,
    housingPctOfNet,
    housingPctOfGross,
    backEndDtiGrossPct,
    backEndDtiNetPct,
    passes40xGross,
    passes3xNet,
    requiredAnnualGross40x,
    requiredMonthlyNet3x,
    guarantorAnnualIncome80x,
    verdict,

    moveInFirstMonth,
    moveInSecurityDeposit,
    moveInFees,
    totalMoveInCash,

    projectionYears,
    annualRentIncreasePct,
    totalProjectedHousingCost: cumulativeHousingCost,
    finalYearMonthlyAllIn:
      escalationSchedule[escalationSchedule.length - 1]?.monthlyAllIn ?? yourAllInHousing,
    escalationSchedule,
  };
}

/**
 * Generates an RFC-4180 CSV export of the multi-year rent escalation schedule.
 */
export function buildRentEscalationCsv(result: RentResult): string {
  const fmt = (n: number) => n.toFixed(2);
  const header = [
    'Year',
    'Monthly Base Rent',
    'Monthly Utilities & Fees',
    'All-In Monthly Housing',
    'Annual Housing Total',
    'Cumulative Rent Paid',
    'Share of Current Net (%)',
  ].join(',');
  const rows = result.escalationSchedule.map((r) =>
    [
      r.year,
      fmt(r.monthlyBaseRent),
      fmt(r.monthlyUtilities),
      fmt(r.monthlyAllIn),
      fmt(r.annualHousingCost),
      fmt(r.cumulativeHousingCost),
      r.shareOfCurrentNetPct.toFixed(2),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}
