// ═══════════════════════════════════════════════════════════════════════════
// lib/utils/budgetEngine.ts
// Institutional Personal Budget, 50/30/20, Zero-Based & Sinking-Fund Engine.
// Features:
//  - 4 Pay Frequencies (Monthly / Biweekly / Weekly / Annual) + 3 Income Streams
//  - True CFP Category Separation: Needs (Essential + Sinking Funds ÷ 12),
//    Wants (Discretionary), and Savings/Extra Debt Payoff (Future Wealth)
//  - 5 Budgeting Frameworks: 50/30/20, 60/20/20 (High-Cost City), 70/20/10,
//    50/20/30 (FIRE), and Zero-Based Budgeting ($0 unassigned)
//  - Zero-safe & negative-safe percentage guards (never NaN or 355000%)
//  - Emergency Fund Runway (3-mo & 6-mo targets + months to goal), Housing-to-Income
//    Ratio (30% cap), Budget Health Score (0–100), 5-Yr Compounded Savings Projection
//  - Excel-friendly UTF-8 BOM RFC-4180 CSV Exporter
// ═══════════════════════════════════════════════════════════════════════════

export type PayFrequency = 'monthly' | 'biweekly' | 'weekly' | 'annual';
export type BudgetRuleId = '50-30-20' | '60-20-20' | '70-20-10' | '50-20-30' | 'zero-based';
export type BudgetBucket = 'needs' | 'wants' | 'savings';
export type HealthTier = 'excellent' | 'good' | 'caution' | 'critical';

export interface BudgetRuleConfig {
  id: BudgetRuleId;
  needsPct: number;
  wantsPct: number;
  savingsPct: number;
  isZeroBased: boolean;
}

export const BUDGET_RULES: Record<BudgetRuleId, BudgetRuleConfig> = {
  '50-30-20': { id: '50-30-20', needsPct: 50, wantsPct: 30, savingsPct: 20, isZeroBased: false },
  '60-20-20': { id: '60-20-20', needsPct: 60, wantsPct: 20, savingsPct: 20, isZeroBased: false },
  '70-20-10': { id: '70-20-10', needsPct: 70, wantsPct: 20, savingsPct: 10, isZeroBased: false },
  '50-20-30': { id: '50-20-30', needsPct: 50, wantsPct: 20, savingsPct: 30, isZeroBased: false },
  'zero-based': { id: 'zero-based', needsPct: 50, wantsPct: 30, savingsPct: 20, isZeroBased: true },
};

export interface BudgetInput {
  payFrequency: PayFrequency;
  // Income streams (entered in the selected payFrequency unit)
  primaryIncome: number;
  partnerIncome: number;
  otherIncome: number;
  ruleId: BudgetRuleId;

  // Needs — Essential monthly obligations
  housing: number;
  groceries: number;
  utilities: number;
  transportation: number;
  insurance: number;
  healthcare: number;
  minDebt: number;

  // Wants — Discretionary monthly spending
  diningOut: number;
  subscriptions: number;
  shopping: number;
  travelLeisure: number;

  // Savings & Accelerated Debt Payoff (monthly)
  emergencyFund: number;
  retirementInvest: number;
  extraDebtPayoff: number;

  // Annual Irregular Expenses (Sinking Funds — entered as ANNUAL totals, prorated ÷ 12)
  annualCarInsuranceTax: number;
  annualHolidaysGifts: number;
  annualHomeMaintenance: number;

  // Optional financial planning parameters
  currentEmergencySavings?: number;
  expectedReturnPct?: number; // annual return/APY % for 5-year wealth projection
}

export interface BudgetLineItem {
  key: string;
  bucket: BudgetBucket;
  monthly: number;
  annual: number;
  pctOfIncome: number;
  color: string;
}

export interface BucketComparison {
  bucket: BudgetBucket;
  actualMonthly: number;
  actualPct: number;
  targetPct: number;
  targetMonthly: number;
  deltaMonthly: number; // actual - target (positive = over target)
  isHealthy: boolean;
}

export interface BudgetResult {
  payFrequency: PayFrequency;
  rule: BudgetRuleConfig;

  // Income totals
  monthlyNetIncome: number;
  annualNetIncome: number;

  // True Spending vs. Savings & Allocation
  monthlySinkingFunds: number;
  annualSinkingFunds: number;
  needsActual: number;
  wantsActual: number;
  plannedSavingsActual: number;
  totalSpending: number; // Needs + Wants (excludes Savings!)
  totalAllocated: number; // Needs + Wants + Planned Savings
  unassignedCash: number; // Net Income - Total Allocated (0 = Zero-Based)
  netCashFlowAfterSpending: number; // Net Income - Total Spending
  effectiveMonthlySavings: number; // max(0, Net Income - Total Spending)

  // Safe Percentages (0 when income <= 0)
  needsPct: number;
  wantsPct: number;
  plannedSavingsPct: number;
  effectiveSavingsRatePct: number;
  unassignedPct: number;
  housingRatioPct: number;
  debtServiceRatioPct: number;

  // Flags
  isDeficit: boolean;
  isZeroBalanced: boolean;
  housingHealthy: boolean; // <= 30%

  // Bucket breakdown vs active framework targets
  buckets: {
    needs: BucketComparison;
    wants: BucketComparison;
    savings: BucketComparison;
  };

  // Emergency Fund & 5-Year Wealth Projection
  currentEmergencySavings: number;
  emergencyTarget3Mo: number;
  emergencyTarget6Mo: number;
  monthsTo3MoEmergency: number | null;
  monthsTo6MoEmergency: number | null;
  expectedReturnPct: number;
  projected5YrPlanned: number;
  projected5YrWithSurplus: number;

  // Health Score (0–100)
  healthScore: number;
  healthTier: HealthTier;

  // Line items for charts & tables
  lineItems: BudgetLineItem[];
  donutSlices: BudgetLineItem[]; // top non-zero spending + savings slices
}

function cleanNonNeg(val: number | undefined): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, val);
}

export function normalizeToMonthly(amount: number, frequency: PayFrequency): number {
  const safe = cleanNonNeg(amount);
  switch (frequency) {
    case 'biweekly':
      return (safe * 26) / 12;
    case 'weekly':
      return (safe * 52) / 12;
    case 'annual':
      return safe / 12;
    case 'monthly':
    default:
      return safe;
  }
}

export function convertFromMonthly(monthlyAmount: number, frequency: PayFrequency): number {
  const safe = cleanNonNeg(monthlyAmount);
  switch (frequency) {
    case 'biweekly':
      return (safe * 12) / 26;
    case 'weekly':
      return (safe * 12) / 52;
    case 'annual':
      return safe * 12;
    case 'monthly':
    default:
      return safe;
  }
}

function futureValueMonthly(monthlyContribution: number, annualRatePct: number, months: number): number {
  const pmt = Math.max(0, monthlyContribution);
  if (pmt <= 0 || months <= 0) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r < 1e-9) return pmt * months;
  return pmt * ((Math.pow(1 + r, months) - 1) / r);
}

export function calculateBudget(input: BudgetInput): BudgetResult {
  const payFrequency: PayFrequency = input.payFrequency || 'monthly';
  const rule = BUDGET_RULES[input.ruleId] || BUDGET_RULES['50-30-20'];

  const rawPrimary = cleanNonNeg(input.primaryIncome);
  const rawPartner = cleanNonNeg(input.partnerIncome);
  const rawOther = cleanNonNeg(input.otherIncome);

  const monthlyNetIncome = normalizeToMonthly(rawPrimary + rawPartner + rawOther, payFrequency);
  const annualNetIncome = monthlyNetIncome * 12;

  // Needs (monthly)
  const housing = cleanNonNeg(input.housing);
  const groceries = cleanNonNeg(input.groceries);
  const utilities = cleanNonNeg(input.utilities);
  const transportation = cleanNonNeg(input.transportation);
  const insurance = cleanNonNeg(input.insurance);
  const healthcare = cleanNonNeg(input.healthcare);
  const minDebt = cleanNonNeg(input.minDebt);

  // Annual Sinking Funds -> prorated monthly (÷ 12)
  const annualSinkingFunds =
    cleanNonNeg(input.annualCarInsuranceTax) +
    cleanNonNeg(input.annualHolidaysGifts) +
    cleanNonNeg(input.annualHomeMaintenance);
  const monthlySinkingFunds = annualSinkingFunds / 12;

  // Wants (monthly)
  const diningOut = cleanNonNeg(input.diningOut);
  const subscriptions = cleanNonNeg(input.subscriptions);
  const shopping = cleanNonNeg(input.shopping);
  const travelLeisure = cleanNonNeg(input.travelLeisure);

  // Savings & Accelerated Debt Payoff (monthly)
  const emergencyFund = cleanNonNeg(input.emergencyFund);
  const retirementInvest = cleanNonNeg(input.retirementInvest);
  const extraDebtPayoff = cleanNonNeg(input.extraDebtPayoff);

  const needsActual =
    housing +
    groceries +
    utilities +
    transportation +
    insurance +
    healthcare +
    minDebt +
    monthlySinkingFunds;

  const wantsActual = diningOut + subscriptions + shopping + travelLeisure;
  const plannedSavingsActual = emergencyFund + retirementInvest + extraDebtPayoff;

  const totalSpending = needsActual + wantsActual;
  const totalAllocated = totalSpending + plannedSavingsActual;
  const unassignedCash = monthlyNetIncome - totalAllocated;
  const netCashFlowAfterSpending = monthlyNetIncome - totalSpending;
  const effectiveMonthlySavings = Math.max(0, netCashFlowAfterSpending);

  const pctOfIncome = (val: number): number =>
    monthlyNetIncome > 0 ? (val / monthlyNetIncome) * 100 : 0;

  const needsPct = pctOfIncome(needsActual);
  const wantsPct = pctOfIncome(wantsActual);
  const plannedSavingsPct = pctOfIncome(plannedSavingsActual);
  const effectiveSavingsRatePct = pctOfIncome(effectiveMonthlySavings);
  const unassignedPct = pctOfIncome(unassignedCash);
  const housingRatioPct = pctOfIncome(housing);
  const debtServiceRatioPct = pctOfIncome(minDebt + extraDebtPayoff);

  const isDeficit = unassignedCash < -0.005;
  const isZeroBalanced = monthlyNetIncome > 0 && Math.abs(unassignedCash) <= 0.5;
  const housingHealthy = monthlyNetIncome > 0 ? housingRatioPct <= 30.05 : true;

  const targetNeeds = monthlyNetIncome * (rule.needsPct / 100);
  const targetWants = monthlyNetIncome * (rule.wantsPct / 100);
  const targetSavings = monthlyNetIncome * (rule.savingsPct / 100);

  const buckets = {
    needs: {
      bucket: 'needs' as const,
      actualMonthly: needsActual,
      actualPct: needsPct,
      targetPct: rule.needsPct,
      targetMonthly: targetNeeds,
      deltaMonthly: needsActual - targetNeeds,
      isHealthy: monthlyNetIncome > 0 ? needsActual <= targetNeeds + 0.5 : true,
    },
    wants: {
      bucket: 'wants' as const,
      actualMonthly: wantsActual,
      actualPct: wantsPct,
      targetPct: rule.wantsPct,
      targetMonthly: targetWants,
      deltaMonthly: wantsActual - targetWants,
      isHealthy: monthlyNetIncome > 0 ? wantsActual <= targetWants + 0.5 : true,
    },
    savings: {
      bucket: 'savings' as const,
      actualMonthly: plannedSavingsActual,
      actualPct: plannedSavingsPct,
      targetPct: rule.savingsPct,
      targetMonthly: targetSavings,
      deltaMonthly: plannedSavingsActual - targetSavings,
      isHealthy: monthlyNetIncome > 0 ? plannedSavingsActual + 0.5 >= targetSavings : true,
    },
  };

  // Emergency Fund Targets & Runway
  const currentEmergencySavings = cleanNonNeg(input.currentEmergencySavings);
  const emergencyTarget3Mo = needsActual * 3;
  const emergencyTarget6Mo = needsActual * 6;
  const monthlyEmergencyRate =
    emergencyFund > 0 ? emergencyFund : Math.max(0, effectiveMonthlySavings);

  const calcMonthsToGoal = (target: number): number | null => {
    if (target <= 0) return 0;
    const gap = Math.max(0, target - currentEmergencySavings);
    if (gap <= 0) return 0;
    if (monthlyEmergencyRate <= 0) return null;
    return Math.ceil(gap / monthlyEmergencyRate);
  };

  const monthsTo3MoEmergency = calcMonthsToGoal(emergencyTarget3Mo);
  const monthsTo6MoEmergency = calcMonthsToGoal(emergencyTarget6Mo);

  // 5-Year Compounded Savings Projection (60 months)
  const expectedReturnPct = Math.min(20, Math.max(0, Number.isFinite(input.expectedReturnPct ?? 5) ? (input.expectedReturnPct ?? 5) : 5));
  const sustainablePlanned = isDeficit ? effectiveMonthlySavings : plannedSavingsActual;
  const projected5YrPlanned = futureValueMonthly(sustainablePlanned, expectedReturnPct, 60);
  const projected5YrWithSurplus = futureValueMonthly(
    Math.max(sustainablePlanned, effectiveMonthlySavings),
    expectedReturnPct,
    60
  );

  // Deterministic Budget Health Score (0–100)
  let healthScore = 0;
  if (monthlyNetIncome > 0) {
    let score = 100;
    if (isDeficit) {
      const deficitRatio = Math.abs(unassignedCash) / monthlyNetIncome;
      score -= Math.min(40, deficitRatio * 150);
    }
    if (needsPct > rule.needsPct) {
      score -= Math.min(20, (needsPct - rule.needsPct) * 1.0);
    }
    if (wantsPct > rule.wantsPct) {
      score -= Math.min(15, (wantsPct - rule.wantsPct) * 1.0);
    }
    if (plannedSavingsPct < rule.savingsPct) {
      score -= Math.min(20, (rule.savingsPct - plannedSavingsPct) * 1.0);
    }
    if (housingRatioPct > 30) {
      score -= Math.min(10, (housingRatioPct - 30) * 0.8);
    }
    healthScore = Math.max(0, Math.min(100, Math.round(score)));
  }

  const healthTier: HealthTier =
    healthScore >= 85
      ? 'excellent'
      : healthScore >= 70
      ? 'good'
      : healthScore >= 50
      ? 'caution'
      : 'critical';

  // Full Categorized Line Items
  const rawItems: Array<{ key: string; bucket: BudgetBucket; monthly: number; color: string }> = [
    { key: 'housing', bucket: 'needs', monthly: housing, color: '#2563eb' },
    { key: 'groceries', bucket: 'needs', monthly: groceries, color: '#0284c7' },
    { key: 'utilities', bucket: 'needs', monthly: utilities, color: '#0891b2' },
    { key: 'transportation', bucket: 'needs', monthly: transportation, color: '#4f46e5' },
    { key: 'insurance', bucket: 'needs', monthly: insurance, color: '#6366f1' },
    { key: 'healthcare', bucket: 'needs', monthly: healthcare, color: '#0ea5e9' },
    { key: 'minDebt', bucket: 'needs', monthly: minDebt, color: '#64748b' },
    { key: 'sinkingFunds', bucket: 'needs', monthly: monthlySinkingFunds, color: '#475569' },

    { key: 'diningOut', bucket: 'wants', monthly: diningOut, color: '#9333ea' },
    { key: 'subscriptions', bucket: 'wants', monthly: subscriptions, color: '#c026d3' },
    { key: 'shopping', bucket: 'wants', monthly: shopping, color: '#db2777' },
    { key: 'travelLeisure', bucket: 'wants', monthly: travelLeisure, color: '#f59e0b' },

    { key: 'emergencyFund', bucket: 'savings', monthly: emergencyFund, color: '#059669' },
    { key: 'retirementInvest', bucket: 'savings', monthly: retirementInvest, color: '#10b981' },
    { key: 'extraDebtPayoff', bucket: 'savings', monthly: extraDebtPayoff, color: '#14b8a6' },
  ];

  const lineItems: BudgetLineItem[] = rawItems.map((item) => ({
    ...item,
    annual: item.monthly * 12,
    pctOfIncome: pctOfIncome(item.monthly),
  }));

  const donutSlices = lineItems
    .filter((i) => i.monthly > 0.01)
    .sort((a, b) => b.monthly - a.monthly);

  return {
    payFrequency,
    rule,
    monthlyNetIncome,
    annualNetIncome,
    monthlySinkingFunds,
    annualSinkingFunds,
    needsActual,
    wantsActual,
    plannedSavingsActual,
    totalSpending,
    totalAllocated,
    unassignedCash,
    netCashFlowAfterSpending,
    effectiveMonthlySavings,
    needsPct,
    wantsPct,
    plannedSavingsPct,
    effectiveSavingsRatePct,
    unassignedPct,
    housingRatioPct,
    debtServiceRatioPct,
    isDeficit,
    isZeroBalanced,
    housingHealthy,
    buckets,
    currentEmergencySavings,
    emergencyTarget3Mo,
    emergencyTarget6Mo,
    monthsTo3MoEmergency,
    monthsTo6MoEmergency,
    expectedReturnPct,
    projected5YrPlanned,
    projected5YrWithSurplus,
    healthScore,
    healthTier,
    lineItems,
    donutSlices,
  };
}

// ── Curated Realistic Presets ───────────────────────────────────────────────
export const BUDGET_PRESETS: Record<'balanced' | 'highCost' | 'family' | 'debtCrusher', BudgetInput> = {
  balanced: {
    payFrequency: 'monthly',
    primaryIncome: 5000,
    partnerIncome: 0,
    otherIncome: 0,
    ruleId: '50-30-20',
    housing: 1350,
    groceries: 380,
    utilities: 180,
    transportation: 220,
    insurance: 120,
    healthcare: 80,
    minDebt: 0,
    diningOut: 320,
    subscriptions: 95,
    shopping: 385,
    travelLeisure: 350,
    emergencyFund: 350,
    retirementInvest: 650,
    extraDebtPayoff: 0,
    annualCarInsuranceTax: 600,
    annualHolidaysGifts: 600,
    annualHomeMaintenance: 240,
    currentEmergencySavings: 2000,
    expectedReturnPct: 5,
  },
  highCost: {
    payFrequency: 'monthly',
    primaryIncome: 6500,
    partnerIncome: 0,
    otherIncome: 0,
    ruleId: '60-20-20',
    housing: 2200,
    groceries: 450,
    utilities: 210,
    transportation: 280,
    insurance: 180,
    healthcare: 140,
    minDebt: 240,
    diningOut: 420,
    subscriptions: 120,
    shopping: 380,
    travelLeisure: 380,
    emergencyFund: 400,
    retirementInvest: 900,
    extraDebtPayoff: 0,
    annualCarInsuranceTax: 960,
    annualHolidaysGifts: 840,
    annualHomeMaintenance: 600,
    currentEmergencySavings: 5000,
    expectedReturnPct: 6,
  },
  family: {
    payFrequency: 'monthly',
    primaryIncome: 5000,
    partnerIncome: 3200,
    otherIncome: 300,
    ruleId: '50-30-20',
    housing: 2150,
    groceries: 820,
    utilities: 310,
    transportation: 460,
    insurance: 320,
    healthcare: 220,
    minDebt: 200,
    diningOut: 450,
    subscriptions: 150,
    shopping: 650,
    travelLeisure: 550,
    emergencyFund: 600,
    retirementInvest: 1100,
    extraDebtPayoff: 150,
    annualCarInsuranceTax: 1440,
    annualHolidaysGifts: 1560,
    annualHomeMaintenance: 1200,
    currentEmergencySavings: 10000,
    expectedReturnPct: 6,
  },
  debtCrusher: {
    payFrequency: 'monthly',
    primaryIncome: 3800,
    partnerIncome: 0,
    otherIncome: 400,
    ruleId: '50-20-30',
    housing: 1100,
    groceries: 340,
    utilities: 150,
    transportation: 190,
    insurance: 110,
    healthcare: 70,
    minDebt: 180,
    diningOut: 180,
    subscriptions: 60,
    shopping: 220,
    travelLeisure: 140,
    emergencyFund: 250,
    retirementInvest: 350,
    extraDebtPayoff: 660,
    annualCarInsuranceTax: 600,
    annualHolidaysGifts: 360,
    annualHomeMaintenance: 240,
    currentEmergencySavings: 1000,
    expectedReturnPct: 5,
  },
};

/**
 * Generates an Excel-friendly UTF-8 BOM RFC-4180 CSV export of the monthly/annual budget.
 */
export function buildBudgetCsv(
  result: BudgetResult,
  currencyCode: string,
  labels?: Record<string, string>
): string {
  const cur = currencyCode.toUpperCase();
  const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
  const getLabel = (k: string) => labels?.[k] || k;

  const header = [
    'Category',
    'Bucket',
    `Monthly (${cur})`,
    `Annual (${cur})`,
    '% of Net Income',
  ].join(',');

  const rows = result.lineItems.map((item) =>
    [
      esc(getLabel(item.key)),
      esc(item.bucket.toUpperCase()),
      item.monthly.toFixed(2),
      item.annual.toFixed(2),
      `${item.pctOfIncome.toFixed(2)}%`,
    ].join(',')
  );

  const summary = [
    '',
    'Summary KPI,Monthly,Annual,% of Income',
    `Net Income (${cur}),${result.monthlyNetIncome.toFixed(2)},${result.annualNetIncome.toFixed(2)},100.00%`,
    `Needs Actual (${cur}),${result.needsActual.toFixed(2)},${(result.needsActual * 12).toFixed(2)},${result.needsPct.toFixed(2)}%`,
    `Wants Actual (${cur}),${result.wantsActual.toFixed(2)},${(result.wantsActual * 12).toFixed(2)},${result.wantsPct.toFixed(2)}%`,
    `Total Spending (Needs + Wants) (${cur}),${result.totalSpending.toFixed(2)},${(result.totalSpending * 12).toFixed(2)},${(result.needsPct + result.wantsPct).toFixed(2)}%`,
    `Planned Savings & Extra Debt (${cur}),${result.plannedSavingsActual.toFixed(2)},${(result.plannedSavingsActual * 12).toFixed(2)},${result.plannedSavingsPct.toFixed(2)}%`,
    `Unassigned Cash Flow (${cur}),${result.unassignedCash.toFixed(2)},${(result.unassignedCash * 12).toFixed(2)},${result.unassignedPct.toFixed(2)}%`,
    `Housing-to-Income Ratio,,,${result.housingRatioPct.toFixed(2)}%`,
    `3-Month Emergency Fund Target (${cur}),${result.emergencyTarget3Mo.toFixed(2)},,`,
    `6-Month Emergency Fund Target (${cur}),${result.emergencyTarget6Mo.toFixed(2)},,`,
    `5-Year Projected Wealth @ ${result.expectedReturnPct}% (${cur}),${result.projected5YrPlanned.toFixed(2)},,`,
    `Budget Health Score,${result.healthScore}/100,,`,
  ];

  return '\uFEFF' + [header, ...rows, ...summary].join('\n');
}
