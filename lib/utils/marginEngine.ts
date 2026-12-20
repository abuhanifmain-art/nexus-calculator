/**
 * Profit Margin, Markup, EU VAT & Unit Economics Engine
 * Pure TypeScript, zero external dependencies.
 *
 * 3 Complete Commercial Pricing Modes:
 * 1. 3-Way Gross Margin, Markup & Price Solver:
 *    - Solve from (A) Cost + Selling Price, (B) Cost + Target Margin %, or (C) Cost + Markup %
 *    - Optional Sales Tax / VAT (MwSt 19%, TVA 20%, IVA 21%, VAT 20%, or 0% US Ex-Tax)
 *      separating Net Ex-VAT Revenue from Gross Retail Shelf Price
 *    - Live Discount / Markdown Erosion Matrix (5%..25% sale -> new margin, profit drop,
 *      and required extra unit volume to keep total gross profit unchanged)
 * 2. E-Commerce / SaaS Unit Economics & Net Margin:
 *    - Product COGS, Platform/Payment Fee %, Fulfillment/Shipping, Ad CAC, Fixed Monthly OpEx
 *    - Gross Margin %, Contribution Margin %, Net Profit & Net Margin %,
 *      Break-Even Units/Revenue, Max Allowable CPA & Break-Even ROAS, CSV export
 * 3. Margin <-> Markup Converter & Wholesale-to-Retail Price Ladder:
 *    - Bidirectional Margin % <-> Markup % <-> Multiplier converter
 *    - 15%..80% target margin price ladder (Ex-VAT & Incl-VAT) with CSV export
 */

export type MarginSolveBy = 'cost_and_price' | 'cost_and_margin' | 'cost_and_markup';

export interface GrossMarginInput {
  solveBy: MarginSolveBy;
  cost: number;
  sellingPrice: number;
  targetMarginPct: number;
  targetMarkupPct: number;
  vatRatePct: number;
  priceIncludesVat: boolean;
}

export interface DiscountErosionRow {
  discountPct: number;
  discountedNetPrice: number;
  discountedGrossPrice: number;
  newProfit: number;
  newMarginPct: number;
  profitDropPct: number;
  requiredVolumeLiftPct: number | null; // null if selling at/below cost
}

export interface GrossMarginResult {
  status: 'ok' | 'invalid_margin' | 'invalid_inputs';
  solveBy: MarginSolveBy;
  cost: number;
  vatRatePct: number;
  netRevenue: number;
  vatAmount: number;
  grossShelfPrice: number;
  grossProfit: number;
  grossMarginPct: number;
  markupPct: number;
  multiplier: number;
  isLoss: boolean;
  discountMatrix: DiscountErosionRow[];
}

export interface UnitEconomicsInput {
  sellingPriceNet: number;
  productCost: number;
  platformFeePct: number;
  fulfillmentAndShipping: number;
  adSpendPerUnit: number;
  monthlyFixedOpex: number;
  monthlyUnits: number;
}

export interface UnitEconomicsResult {
  status: 'ok' | 'invalid';
  sellingPriceNet: number;
  productCost: number;
  platformFeeCost: number;
  fulfillmentAndShipping: number;
  adSpendPerUnit: number;
  fixedOpexPerUnit: number;

  grossProfitPerUnit: number;
  grossMarginPct: number;
  totalVariableCostPerUnit: number;
  contributionProfitPerUnit: number;
  contributionMarginPct: number;
  netProfitPerUnit: number;

  preAdContributionPerUnit: number;
  preAdContributionMarginPct: number;
  maxAllowableCpa: number;
  breakEvenRoas: number | null;

  monthlyUnits: number;
  monthlyRevenue: number;
  monthlyCogs: number;
  monthlyPlatformFees: number;
  monthlyFulfillment: number;
  monthlyAdSpend: number;
  monthlyFixedOpex: number;
  monthlyGrossProfit: number;
  monthlyContributionProfit: number;
  monthlyNetProfit: number;
  netMarginPct: number;

  breakEvenUnits: number | null;
  breakEvenRevenue: number | null;
}

export interface MarginLadderInput {
  direction: 'margin_to_markup' | 'markup_to_margin';
  inputPct: number;
  baseCost: number;
  vatRatePct: number;
}

export interface MarginLadderRow {
  marginPct: number;
  markupPct: number;
  multiplier: number;
  netPrice: number;
  grossShelfPrice: number;
  profit: number;
}

export interface MarginLadderResult {
  status: 'ok' | 'invalid';
  direction: 'margin_to_markup' | 'markup_to_margin';
  marginPct: number;
  markupPct: number;
  multiplier: number;
  baseCost: number;
  vatRatePct: number;
  netPrice: number;
  grossShelfPrice: number;
  profit: number;
  ladder: MarginLadderRow[];
}

export const DEFAULT_GROSS_MARGIN_INPUT: GrossMarginInput = {
  solveBy: 'cost_and_price',
  cost: 60,
  sellingPrice: 100,
  targetMarginPct: 50,
  targetMarkupPct: 100,
  vatRatePct: 0,
  priceIncludesVat: false,
};

export const DEFAULT_UNIT_ECON_INPUT: UnitEconomicsInput = {
  sellingPriceNet: 50,
  productCost: 14,
  platformFeePct: 2.9,
  fulfillmentAndShipping: 6.55,
  adSpendPerUnit: 12,
  monthlyFixedOpex: 3500,
  monthlyUnits: 500,
};

export const DEFAULT_LADDER_INPUT: MarginLadderInput = {
  direction: 'margin_to_markup',
  inputPct: 50,
  baseCost: 25,
  vatRatePct: 0,
};

const DISCOUNT_STEPS = [5, 10, 15, 20, 25];
const LADDER_MARGINS = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80];

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * Mode 1: 3-Way Gross Margin, Markup & Price Solver + EU VAT + Discount Erosion
 */
export function solveGrossMargin(raw: GrossMarginInput): GrossMarginResult {
  const solveBy: MarginSolveBy =
    raw.solveBy === 'cost_and_margin' || raw.solveBy === 'cost_and_markup'
      ? raw.solveBy
      : 'cost_and_price';
  const cost = clamp(raw.cost, 0, 1e9);
  const sellingPrice = clamp(raw.sellingPrice, 0, 1e9);
  const targetMarginPct = Number.isFinite(raw.targetMarginPct) ? raw.targetMarginPct : 0;
  const targetMarkupPct = clamp(raw.targetMarkupPct, -100, 10000);
  const vatRatePct = clamp(raw.vatRatePct, 0, 50);
  const vatDec = vatRatePct / 100;
  const priceIncludesVat = Boolean(raw.priceIncludesVat);

  const empty = (status: 'invalid_margin' | 'invalid_inputs'): GrossMarginResult => ({
    status,
    solveBy,
    cost,
    vatRatePct,
    netRevenue: 0,
    vatAmount: 0,
    grossShelfPrice: 0,
    grossProfit: 0,
    grossMarginPct: 0,
    markupPct: 0,
    multiplier: 0,
    isLoss: false,
    discountMatrix: [],
  });

  if (solveBy === 'cost_and_margin') {
    if (targetMarginPct >= 100 || targetMarginPct < 0) {
      return empty('invalid_margin');
    }
    if (cost <= 0) return empty('invalid_inputs');
  } else if (solveBy === 'cost_and_markup') {
    if (cost <= 0) return empty('invalid_inputs');
  } else {
    if (sellingPrice <= 0) return empty('invalid_inputs');
  }

  let netRevenue = 0;
  let grossShelfPrice = 0;

  if (solveBy === 'cost_and_price') {
    if (priceIncludesVat) {
      grossShelfPrice = sellingPrice;
      netRevenue = sellingPrice / (1 + vatDec);
    } else {
      netRevenue = sellingPrice;
      grossShelfPrice = sellingPrice * (1 + vatDec);
    }
  } else if (solveBy === 'cost_and_margin') {
    netRevenue = cost / (1 - targetMarginPct / 100);
    grossShelfPrice = netRevenue * (1 + vatDec);
  } else {
    netRevenue = cost * (1 + targetMarkupPct / 100);
    grossShelfPrice = netRevenue * (1 + vatDec);
  }

  const vatAmount = grossShelfPrice - netRevenue;
  const grossProfit = netRevenue - cost;
  const grossMarginPct = netRevenue > 0 ? (grossProfit / netRevenue) * 100 : 0;
  const markupPct = cost > 0 ? (grossProfit / cost) * 100 : 0;
  const multiplier = cost > 0 ? netRevenue / cost : 0;
  const isLoss = grossProfit < -1e-6;

  const discountMatrix: DiscountErosionRow[] = DISCOUNT_STEPS.map((discountPct) => {
    const factor = 1 - discountPct / 100;
    const discountedNetPrice = netRevenue * factor;
    const discountedGrossPrice = grossShelfPrice * factor;
    const newProfit = discountedNetPrice - cost;
    const newMarginPct = discountedNetPrice > 0 ? (newProfit / discountedNetPrice) * 100 : 0;
    const profitDropPct =
      grossProfit > 1e-6 ? ((grossProfit - newProfit) / grossProfit) * 100 : 0;
    const requiredVolumeLiftPct =
      grossProfit > 1e-6 && newProfit > 1e-6
        ? (grossProfit / newProfit - 1) * 100
        : null;
    return {
      discountPct,
      discountedNetPrice,
      discountedGrossPrice,
      newProfit,
      newMarginPct,
      profitDropPct,
      requiredVolumeLiftPct,
    };
  });

  return {
    status: 'ok',
    solveBy,
    cost,
    vatRatePct,
    netRevenue,
    vatAmount,
    grossShelfPrice,
    grossProfit,
    grossMarginPct,
    markupPct,
    multiplier,
    isLoss,
    discountMatrix,
  };
}

/**
 * Mode 2: E-Commerce / SaaS Unit Economics & Net Profit Margin
 */
export function solveUnitEconomics(raw: UnitEconomicsInput): UnitEconomicsResult {
  const sellingPriceNet = clamp(raw.sellingPriceNet, 0, 1e9);
  const productCost = clamp(raw.productCost, 0, 1e9);
  const platformFeePct = clamp(raw.platformFeePct, 0, 95);
  const fulfillmentAndShipping = clamp(raw.fulfillmentAndShipping, 0, 1e8);
  const adSpendPerUnit = clamp(raw.adSpendPerUnit, 0, 1e8);
  const monthlyFixedOpex = clamp(raw.monthlyFixedOpex, 0, 1e9);
  const monthlyUnits = Math.round(clamp(raw.monthlyUnits, 0, 1e8));

  if (sellingPriceNet <= 0 || monthlyUnits <= 0) {
    return {
      status: 'invalid',
      sellingPriceNet,
      productCost,
      platformFeeCost: 0,
      fulfillmentAndShipping,
      adSpendPerUnit,
      fixedOpexPerUnit: 0,
      grossProfitPerUnit: 0,
      grossMarginPct: 0,
      totalVariableCostPerUnit: 0,
      contributionProfitPerUnit: 0,
      contributionMarginPct: 0,
      netProfitPerUnit: 0,
      preAdContributionPerUnit: 0,
      preAdContributionMarginPct: 0,
      maxAllowableCpa: 0,
      breakEvenRoas: null,
      monthlyUnits,
      monthlyRevenue: 0,
      monthlyCogs: 0,
      monthlyPlatformFees: 0,
      monthlyFulfillment: 0,
      monthlyAdSpend: 0,
      monthlyFixedOpex,
      monthlyGrossProfit: 0,
      monthlyContributionProfit: 0,
      monthlyNetProfit: 0,
      netMarginPct: 0,
      breakEvenUnits: null,
      breakEvenRevenue: null,
    };
  }

  const platformFeeCost = sellingPriceNet * (platformFeePct / 100);
  const grossProfitPerUnit = sellingPriceNet - productCost;
  const grossMarginPct = (grossProfitPerUnit / sellingPriceNet) * 100;

  const preAdContributionPerUnit =
    sellingPriceNet - productCost - platformFeeCost - fulfillmentAndShipping;
  const preAdContributionMarginPct = (preAdContributionPerUnit / sellingPriceNet) * 100;
  const maxAllowableCpa = Math.max(0, preAdContributionPerUnit);
  const breakEvenRoas =
    preAdContributionPerUnit > 1e-6 ? sellingPriceNet / preAdContributionPerUnit : null;

  const totalVariableCostPerUnit =
    productCost + platformFeeCost + fulfillmentAndShipping + adSpendPerUnit;
  const contributionProfitPerUnit = sellingPriceNet - totalVariableCostPerUnit;
  const contributionMarginPct = (contributionProfitPerUnit / sellingPriceNet) * 100;

  const monthlyRevenue = sellingPriceNet * monthlyUnits;
  const monthlyCogs = productCost * monthlyUnits;
  const monthlyPlatformFees = platformFeeCost * monthlyUnits;
  const monthlyFulfillment = fulfillmentAndShipping * monthlyUnits;
  const monthlyAdSpend = adSpendPerUnit * monthlyUnits;
  const monthlyGrossProfit = grossProfitPerUnit * monthlyUnits;
  const monthlyContributionProfit = contributionProfitPerUnit * monthlyUnits;
  const monthlyNetProfit = monthlyContributionProfit - monthlyFixedOpex;
  const netMarginPct = (monthlyNetProfit / monthlyRevenue) * 100;

  const fixedOpexPerUnit = monthlyFixedOpex / monthlyUnits;
  const netProfitPerUnit = contributionProfitPerUnit - fixedOpexPerUnit;

  const breakEvenUnits =
    contributionProfitPerUnit > 1e-6
      ? Math.ceil(monthlyFixedOpex / contributionProfitPerUnit)
      : null;
  const breakEvenRevenue =
    breakEvenUnits !== null ? breakEvenUnits * sellingPriceNet : null;

  return {
    status: 'ok',
    sellingPriceNet,
    productCost,
    platformFeeCost,
    fulfillmentAndShipping,
    adSpendPerUnit,
    fixedOpexPerUnit,
    grossProfitPerUnit,
    grossMarginPct,
    totalVariableCostPerUnit,
    contributionProfitPerUnit,
    contributionMarginPct,
    netProfitPerUnit,
    preAdContributionPerUnit,
    preAdContributionMarginPct,
    maxAllowableCpa,
    breakEvenRoas,
    monthlyUnits,
    monthlyRevenue,
    monthlyCogs,
    monthlyPlatformFees,
    monthlyFulfillment,
    monthlyAdSpend,
    monthlyFixedOpex,
    monthlyGrossProfit,
    monthlyContributionProfit,
    monthlyNetProfit,
    netMarginPct,
    breakEvenUnits,
    breakEvenRevenue,
  };
}

/**
 * Mode 3: Bidirectional Margin <-> Markup Converter & Wholesale-to-Retail Price Ladder
 */
export function solveMarginMarkupLadder(raw: MarginLadderInput): MarginLadderResult {
  const direction =
    raw.direction === 'markup_to_margin' ? 'markup_to_margin' : 'margin_to_markup';
  const inputPct = Number.isFinite(raw.inputPct) ? raw.inputPct : 0;
  const baseCost = clamp(raw.baseCost, 0, 1e9);
  const vatRatePct = clamp(raw.vatRatePct, 0, 50);
  const vatDec = vatRatePct / 100;

  if (
    (direction === 'margin_to_markup' && (inputPct < 0 || inputPct >= 100)) ||
    (direction === 'markup_to_margin' && inputPct < 0)
  ) {
    return {
      status: 'invalid',
      direction,
      marginPct: 0,
      markupPct: 0,
      multiplier: 0,
      baseCost,
      vatRatePct,
      netPrice: 0,
      grossShelfPrice: 0,
      profit: 0,
      ladder: [],
    };
  }

  let marginPct = 0;
  let markupPct = 0;
  if (direction === 'margin_to_markup') {
    marginPct = inputPct;
    const mDec = marginPct / 100;
    markupPct = (mDec / (1 - mDec)) * 100;
  } else {
    markupPct = inputPct;
    const uDec = markupPct / 100;
    marginPct = (uDec / (1 + uDec)) * 100;
  }

  const multiplier = 1 + markupPct / 100;
  const netPrice = baseCost * multiplier;
  const grossShelfPrice = netPrice * (1 + vatDec);
  const profit = netPrice - baseCost;

  const ladder: MarginLadderRow[] = LADDER_MARGINS.map((m) => {
    const mDec = m / 100;
    const u = (mDec / (1 - mDec)) * 100;
    const mult = 1 / (1 - mDec);
    const nPrice = baseCost * mult;
    return {
      marginPct: m,
      markupPct: u,
      multiplier: mult,
      netPrice: nPrice,
      grossShelfPrice: nPrice * (1 + vatDec),
      profit: nPrice - baseCost,
    };
  });

  return {
    status: 'ok',
    direction,
    marginPct,
    markupPct,
    multiplier,
    baseCost,
    vatRatePct,
    netPrice,
    grossShelfPrice,
    profit,
    ladder,
  };
}

/**
 * RFC-4180 CSV export for Mode 2 (Unit Economics P&L Summary)
 */
export function buildUnitEconomicsCsv(res: UnitEconomicsResult): string {
  const f = (n: number) => n.toFixed(2);
  const rows = [
    ['Metric', 'Per Unit', `Monthly (${res.monthlyUnits} units)`, '% of Net Revenue'],
    ['Net Revenue', f(res.sellingPriceNet), f(res.monthlyRevenue), '100.00%'],
    ['Product COGS', f(res.productCost), f(res.monthlyCogs), `${((res.productCost / res.sellingPriceNet) * 100).toFixed(2)}%`],
    ['Gross Profit', f(res.grossProfitPerUnit), f(res.monthlyGrossProfit), `${res.grossMarginPct.toFixed(2)}%`],
    ['Platform & Payment Fees', f(res.platformFeeCost), f(res.monthlyPlatformFees), `${((res.platformFeeCost / res.sellingPriceNet) * 100).toFixed(2)}%`],
    ['Fulfillment & Shipping', f(res.fulfillmentAndShipping), f(res.monthlyFulfillment), `${((res.fulfillmentAndShipping / res.sellingPriceNet) * 100).toFixed(2)}%`],
    ['Ad Spend / CAC', f(res.adSpendPerUnit), f(res.monthlyAdSpend), `${((res.adSpendPerUnit / res.sellingPriceNet) * 100).toFixed(2)}%`],
    ['Contribution Profit', f(res.contributionProfitPerUnit), f(res.monthlyContributionProfit), `${res.contributionMarginPct.toFixed(2)}%`],
    ['Fixed Operating Expenses', f(res.fixedOpexPerUnit), f(res.monthlyFixedOpex), `${((res.monthlyFixedOpex / res.monthlyRevenue) * 100).toFixed(2)}%`],
    ['Net Operating Profit', f(res.netProfitPerUnit), f(res.monthlyNetProfit), `${res.netMarginPct.toFixed(2)}%`],
  ];
  return rows.map((r) => r.join(',')).join('\n');
}

/**
 * RFC-4180 CSV export for Mode 3 (Wholesale-to-Retail Price Ladder)
 */
export function buildPriceLadderCsv(res: MarginLadderResult): string {
  const f = (n: number) => n.toFixed(2);
  const header = [
    'Target Margin (%)',
    'Markup (%)',
    'Multiplier (x)',
    'Cost (COGS)',
    'Net Price (Ex-VAT)',
    `Gross Shelf Price (${res.vatRatePct}% VAT)`,
    'Gross Profit',
  ].join(',');
  const rows = res.ladder.map((r) =>
    [
      r.marginPct.toFixed(1),
      r.markupPct.toFixed(2),
      r.multiplier.toFixed(2),
      f(res.baseCost),
      f(r.netPrice),
      f(r.grossShelfPrice),
      f(r.profit),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}
