// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 ROI, After-Tax/Real Return, ROAS vs. Net Profit & CapEx Engine
// Zero DOM / Zero React — supports US, DE, FR, ES 2026 tax presets,
// exact calendar date spans, waterfall drag, marketing ROAS vs. net ROI,
// 3-project side-by-side comparison, and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type RoiRegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type RoiMode = 'investment' | 'marketing' | 'compare' | 'waterfall';

export interface CompareProjectInput {
  id: 'B' | 'C';
  cost: number;
  returned: number;
  years: number;
}

export interface RoiInput {
  region: RoiRegionCode;
  currency: 'USD' | 'EUR';
  initialInvestment: number;
  finalValue: number;
  additionalCashFlows: number;
  upfrontAndOngoingCosts: number;
  holdingYears: number;
  useDateRange: boolean;
  startDate: string;
  endDate: string;
  taxRatePct: number;
  inflationRatePct: number;
  riskFreeRatePct: number;
  // Mode 2: Marketing ROAS vs. True Net Profit ROI
  adSpend: number;
  attributedRevenue: number;
  grossMarginPct: number;
  marketingOverhead: number;
  // Mode 3: Competing Projects B & C
  projectB: CompareProjectInput;
  projectC: CompareProjectInput;
}

export interface MarketingRoiResult {
  roas: number;
  breakEvenRoas: number;
  fullBreakEvenRoas: number;
  grossProfit: number;
  totalMarketingCost: number;
  trueNetProfit: number;
  trueMarketingRoiPct: number;
  naiveRoasRoiPct: number;
  isProfitable: boolean;
}

export interface ProjectCompareRow {
  id: 'A' | 'B' | 'C';
  totalCost: number;
  totalReturn: number;
  years: number;
  netProfit: number;
  totalRoiPct: number;
  annualizedRoiPct: number;
  moic: number;
  paybackYears: number | null;
  alphaAnnualPct: number;
  isTopAnnualized: boolean;
}

export interface WaterfallStep {
  id: 'invested' | 'grossGain' | 'fees' | 'tax' | 'inflation' | 'realNet';
  amount: number;
  runningValue: number;
  isDelta: boolean;
}

export interface RoiResult {
  effectiveYears: number;
  totalCapitalInvested: number;
  totalGrossReturned: number;
  grossGain: number;
  preTaxNetProfit: number;
  preTaxRoiPct: number;
  annualizedPreTaxRoiPct: number;
  moic: number;
  taxPaid: number;
  afterTaxNetProfit: number;
  afterTaxEndingTotal: number;
  afterTaxRoiPct: number;
  annualizedAfterTaxRoiPct: number;
  realAfterTaxEndingTotal: number;
  realAfterTaxNetProfit: number;
  realAfterTaxRoiPct: number;
  realAnnualizedAfterTaxRoiPct: number;
  inflationDragAmount: number;
  paybackYears: number | null;
  riskFreeEndingValue: number;
  riskFreeProfit: number;
  excessAlphaProfit: number;
  excessAlphaAnnualPct: number;
  marketing: MarketingRoiResult;
  comparison: ProjectCompareRow[];
  waterfall: WaterfallStep[];
}

export const REGIONAL_ROI_PRESETS: Record<
  RoiRegionCode,
  { label: string; input: RoiInput }
> = {
  US: {
    label: 'US 2026 (15% LTCG)',
    input: {
      region: 'US',
      currency: 'USD',
      initialInvestment: 50000,
      finalValue: 82500,
      additionalCashFlows: 4500,
      upfrontAndOngoingCosts: 2000,
      holdingYears: 4,
      useDateRange: false,
      startDate: '2022-01-15',
      endDate: '2026-01-15',
      taxRatePct: 15.0,
      inflationRatePct: 2.5,
      riskFreeRatePct: 3.5,
      adSpend: 25000,
      attributedRevenue: 100000,
      grossMarginPct: 55,
      marketingOverhead: 12000,
      projectB: { id: 'B', cost: 75000, returned: 128000, years: 5 },
      projectC: { id: 'C', cost: 30000, returned: 46500, years: 2.5 },
    },
  },
  DE: {
    label: 'DE 2026 (26,38% AbgSt)',
    input: {
      region: 'DE',
      currency: 'EUR',
      initialInvestment: 50000,
      finalValue: 78500,
      additionalCashFlows: 3500,
      upfrontAndOngoingCosts: 1500,
      holdingYears: 4,
      useDateRange: false,
      startDate: '2022-01-15',
      endDate: '2026-01-15',
      taxRatePct: 26.375,
      inflationRatePct: 2.0,
      riskFreeRatePct: 3.0,
      adSpend: 25000,
      attributedRevenue: 100000,
      grossMarginPct: 55,
      marketingOverhead: 12000,
      projectB: { id: 'B', cost: 75000, returned: 124000, years: 5 },
      projectC: { id: 'C', cost: 30000, returned: 45600, years: 2.5 },
    },
  },
  FR: {
    label: 'FR 2026 (30% PFU)',
    input: {
      region: 'FR',
      currency: 'EUR',
      initialInvestment: 50000,
      finalValue: 78500,
      additionalCashFlows: 3500,
      upfrontAndOngoingCosts: 1500,
      holdingYears: 4,
      useDateRange: false,
      startDate: '2022-01-15',
      endDate: '2026-01-15',
      taxRatePct: 30.0,
      inflationRatePct: 2.0,
      riskFreeRatePct: 3.0,
      adSpend: 25000,
      attributedRevenue: 100000,
      grossMarginPct: 55,
      marketingOverhead: 12000,
      projectB: { id: 'B', cost: 75000, returned: 124000, years: 5 },
      projectC: { id: 'C', cost: 30000, returned: 45600, years: 2.5 },
    },
  },
  ES: {
    label: 'ES 2026 (21% Ahorro)',
    input: {
      region: 'ES',
      currency: 'EUR',
      initialInvestment: 50000,
      finalValue: 78500,
      additionalCashFlows: 3500,
      upfrontAndOngoingCosts: 1500,
      holdingYears: 4,
      useDateRange: false,
      startDate: '2022-01-15',
      endDate: '2026-01-15',
      taxRatePct: 21.0,
      inflationRatePct: 2.0,
      riskFreeRatePct: 3.0,
      adSpend: 25000,
      attributedRevenue: 100000,
      grossMarginPct: 55,
      marketingOverhead: 12000,
      projectB: { id: 'B', cost: 75000, returned: 124000, years: 5 },
      projectC: { id: 'C', cost: 30000, returned: 45600, years: 2.5 },
    },
  },
};

export function localeToRoiRegion(locale: string): RoiRegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function computeDateSpanYears(startIso: string, endIso: string, fallback: number): number {
  const s = Date.parse(startIso);
  const e = Date.parse(endIso);
  if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) return Math.max(0.05, fallback);
  const days = (e - s) / 86_400_000;
  return Math.max(0.05, days / 365.25);
}

function annualizedRate(startVal: number, endVal: number, years: number): number {
  if (startVal <= 0) return 0;
  if (endVal <= 0) return -100;
  return (Math.pow(endVal / startVal, 1 / years) - 1) * 100;
}

export function calculateRoi(raw: RoiInput): RoiResult {
  const initialInvestment = Math.max(1, raw.initialInvestment);
  const finalValue = Math.max(0, raw.finalValue);
  const additionalCashFlows = Math.max(0, raw.additionalCashFlows);
  const upfrontAndOngoingCosts = Math.max(0, raw.upfrontAndOngoingCosts);
  const effectiveYears = raw.useDateRange
    ? computeDateSpanYears(raw.startDate, raw.endDate, raw.holdingYears)
    : Math.max(0.05, raw.holdingYears);
  const taxRate = Math.max(0, Math.min(60, raw.taxRatePct)) / 100;
  const infRate = Math.max(0, Math.min(20, raw.inflationRatePct)) / 100;
  const rfRate = Math.max(0, Math.min(15, raw.riskFreeRatePct)) / 100;

  // Mode 1: Core Investment / CapEx ROI
  const totalCapitalInvested = initialInvestment + upfrontAndOngoingCosts;
  const totalGrossReturned = finalValue + additionalCashFlows;
  const grossGain = totalGrossReturned - initialInvestment;
  const preTaxNetProfit = totalGrossReturned - totalCapitalInvested;
  const preTaxRoiPct = (preTaxNetProfit / totalCapitalInvested) * 100;
  const annualizedPreTaxRoiPct = annualizedRate(totalCapitalInvested, totalGrossReturned, effectiveYears);
  const moic = totalGrossReturned / totalCapitalInvested;

  const taxPaid = Math.max(0, preTaxNetProfit) * taxRate;
  const afterTaxNetProfit = preTaxNetProfit - taxPaid;
  const afterTaxEndingTotal = Math.max(0, totalCapitalInvested + afterTaxNetProfit);
  const afterTaxRoiPct = (afterTaxNetProfit / totalCapitalInvested) * 100;
  const annualizedAfterTaxRoiPct = annualizedRate(totalCapitalInvested, afterTaxEndingTotal, effectiveYears);

  const infFactor = Math.pow(1 + infRate, effectiveYears);
  const realAfterTaxEndingTotal = afterTaxEndingTotal / infFactor;
  const realAfterTaxNetProfit = realAfterTaxEndingTotal - totalCapitalInvested;
  const realAfterTaxRoiPct = (realAfterTaxNetProfit / totalCapitalInvested) * 100;
  const realAnnualizedAfterTaxRoiPct = annualizedRate(
    totalCapitalInvested,
    realAfterTaxEndingTotal,
    effectiveYears
  );
  const inflationDragAmount = Math.max(0, afterTaxEndingTotal - realAfterTaxEndingTotal);

  const paybackYears =
    preTaxNetProfit > 0 ? effectiveYears * (totalCapitalInvested / preTaxNetProfit) : null;

  const riskFreeEndingValue = totalCapitalInvested * Math.pow(1 + rfRate, effectiveYears);
  const riskFreeProfit = riskFreeEndingValue - totalCapitalInvested;
  const excessAlphaProfit = preTaxNetProfit - riskFreeProfit;
  const excessAlphaAnnualPct = annualizedPreTaxRoiPct - rfRate * 100;

  // Mode 2: Marketing ROAS vs. True Net Profit ROI
  const adSpend = Math.max(1, raw.adSpend);
  const attributedRevenue = Math.max(0, raw.attributedRevenue);
  const grossMarginFrac = Math.max(1, Math.min(100, raw.grossMarginPct)) / 100;
  const marketingOverhead = Math.max(0, raw.marketingOverhead);

  const roas = attributedRevenue / adSpend;
  const breakEvenRoas = 1 / grossMarginFrac;
  const totalMarketingCost = adSpend + marketingOverhead;
  const fullBreakEvenRoas = totalMarketingCost / (adSpend * grossMarginFrac);
  const grossProfit = attributedRevenue * grossMarginFrac;
  const trueNetProfit = grossProfit - totalMarketingCost;
  const trueMarketingRoiPct = (trueNetProfit / totalMarketingCost) * 100;
  const naiveRoasRoiPct = ((attributedRevenue - adSpend) / adSpend) * 100;

  const marketing: MarketingRoiResult = {
    roas,
    breakEvenRoas,
    fullBreakEvenRoas,
    grossProfit,
    totalMarketingCost,
    trueNetProfit,
    trueMarketingRoiPct,
    naiveRoasRoiPct,
    isProfitable: trueNetProfit > 0,
  };

  // Mode 3: 3-Project Comparison
  const buildCompareRow = (
    id: 'A' | 'B' | 'C',
    cost: number,
    returned: number,
    yrs: number
  ): ProjectCompareRow => {
    const c = Math.max(1, cost);
    const ret = Math.max(0, returned);
    const y = Math.max(0.1, yrs);
    const np = ret - c;
    const totRoi = (np / c) * 100;
    const annRoi = annualizedRate(c, ret, y);
    return {
      id,
      totalCost: c,
      totalReturn: ret,
      years: y,
      netProfit: np,
      totalRoiPct: totRoi,
      annualizedRoiPct: annRoi,
      moic: ret / c,
      paybackYears: np > 0 ? y * (c / np) : null,
      alphaAnnualPct: annRoi - rfRate * 100,
      isTopAnnualized: false,
    };
  };

  const rows: ProjectCompareRow[] = [
    buildCompareRow('A', totalCapitalInvested, totalGrossReturned, effectiveYears),
    buildCompareRow('B', raw.projectB.cost, raw.projectB.returned, raw.projectB.years),
    buildCompareRow('C', raw.projectC.cost, raw.projectC.returned, raw.projectC.years),
  ];
  const bestAnn = Math.max(...rows.map((r) => r.annualizedRoiPct));
  for (const r of rows) {
    if (Math.abs(r.annualizedRoiPct - bestAnn) < 1e-6) {
      r.isTopAnnualized = true;
      break;
    }
  }

  // Mode 4: Capital & Profit Waterfall
  const afterGross = initialInvestment + grossGain;
  const afterFees = afterGross - upfrontAndOngoingCosts;
  const afterTaxRun = afterFees - taxPaid;
  const waterfall: WaterfallStep[] = [
    { id: 'invested', amount: initialInvestment, runningValue: initialInvestment, isDelta: false },
    { id: 'grossGain', amount: grossGain, runningValue: afterGross, isDelta: true },
    { id: 'fees', amount: -upfrontAndOngoingCosts, runningValue: afterFees, isDelta: true },
    { id: 'tax', amount: -taxPaid, runningValue: afterTaxRun, isDelta: true },
    { id: 'inflation', amount: -inflationDragAmount, runningValue: realAfterTaxEndingTotal, isDelta: true },
    { id: 'realNet', amount: realAfterTaxEndingTotal, runningValue: realAfterTaxEndingTotal, isDelta: false },
  ];

  return {
    effectiveYears,
    totalCapitalInvested,
    totalGrossReturned,
    grossGain,
    preTaxNetProfit,
    preTaxRoiPct,
    annualizedPreTaxRoiPct,
    moic,
    taxPaid,
    afterTaxNetProfit,
    afterTaxEndingTotal,
    afterTaxRoiPct,
    annualizedAfterTaxRoiPct,
    realAfterTaxEndingTotal,
    realAfterTaxNetProfit,
    realAfterTaxRoiPct,
    realAnnualizedAfterTaxRoiPct,
    inflationDragAmount,
    paybackYears,
    riskFreeEndingValue,
    riskFreeProfit,
    excessAlphaProfit,
    excessAlphaAnnualPct,
    marketing,
    comparison: rows,
    waterfall,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportRoiCsv(
  comparison: ProjectCompareRow[],
  headers: [string, string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const r of comparison) {
    lines.push(
      [
        `Option ${r.id}`,
        Math.round(r.totalCost),
        Math.round(r.totalReturn),
        r.years.toFixed(2),
        Math.round(r.netProfit),
        `${r.totalRoiPct.toFixed(2)}%`,
        `${r.annualizedRoiPct.toFixed(2)}%`,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
