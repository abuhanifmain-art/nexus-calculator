// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Percent Off, Stacked Discount, Reverse & Margin Engine
// Zero DOM / Zero React — computes double/triple stacked discounts
// (exposing the additive illusion: 30%+20% = 44%, not 50%), US sales tax
// vs. EU VAT-inclusive extraction, reverse original-price & %-off solver,
// BOGO deal equivalence, merchant gross-margin breakeven volume lift,
// 5%-80% cheat-sheet table, and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type DiscountCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD';
export type PercentOffPresetId = 'us_stacked' | 'us_bogo' | 'fr_soldes' | 'de_rabatt';
export type PercentOffTab = 'stacked' | 'reverse' | 'margin' | 'table';

export const DISCOUNT_CURRENCIES: Record<DiscountCurrencyCode, { code: DiscountCurrencyCode; symbol: string }> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CAD: { code: 'CAD', symbol: 'CA$' },
};

export interface PercentOffInput {
  currency: DiscountCurrencyCode;
  originalPrice: number;
  primaryDiscountPct: number;
  extraDiscountPct: number;
  fixedCoupon: number;
  salesTaxPct: number;
  taxIncludedInPrice: boolean;
  quantity: number;
  reverseSalePrice: number;
  reverseDiscountPct: number;
  unitCost: number;
}

export const PERCENT_OFF_PRESETS: Record<PercentOffPresetId, { id: PercentOffPresetId; input: PercentOffInput }> = {
  us_stacked: {
    id: 'us_stacked',
    input: {
      currency: 'USD',
      originalPrice: 250,
      primaryDiscountPct: 30,
      extraDiscountPct: 20,
      fixedCoupon: 15,
      salesTaxPct: 8.25,
      taxIncludedInPrice: false,
      quantity: 1,
      reverseSalePrice: 140,
      reverseDiscountPct: 30,
      unitCost: 100,
    },
  },
  us_bogo: {
    id: 'us_bogo',
    input: {
      currency: 'USD',
      originalPrice: 120,
      primaryDiscountPct: 25,
      extraDiscountPct: 0,
      fixedCoupon: 0,
      salesTaxPct: 7.5,
      taxIncludedInPrice: false,
      quantity: 2,
      reverseSalePrice: 90,
      reverseDiscountPct: 25,
      unitCost: 60,
    },
  },
  fr_soldes: {
    id: 'fr_soldes',
    input: {
      currency: 'EUR',
      originalPrice: 200,
      primaryDiscountPct: 40,
      extraDiscountPct: 20,
      fixedCoupon: 0,
      salesTaxPct: 20,
      taxIncludedInPrice: true,
      quantity: 1,
      reverseSalePrice: 96,
      reverseDiscountPct: 40,
      unitCost: 70,
    },
  },
  de_rabatt: {
    id: 'de_rabatt',
    input: {
      currency: 'EUR',
      originalPrice: 180,
      primaryDiscountPct: 25,
      extraDiscountPct: 15,
      fixedCoupon: 10,
      salesTaxPct: 19,
      taxIncludedInPrice: true,
      quantity: 1,
      reverseSalePrice: 114.75,
      reverseDiscountPct: 25,
      unitCost: 75,
    },
  },
};

export interface ReferenceDiscountRow {
  percentOff: number;
  savingsAmount: number;
  discountedSubtotal: number;
  taxAmount: number;
  finalPrice: number;
}

export interface MarginCurvePoint {
  discountPct: number;
  postMarginPct: number;
  breakevenVolumeLiftPct: number | null;
}

export interface DealComparisonRow {
  id: 'current' | 'bogo50' | 'b2g1' | 'bogo100';
  effectivePctOff: number;
  unitFinalPrice: number;
  unitSavings: number;
}

export interface PercentOffResult {
  originalPrice: number;
  disc1Amount: number;
  priceAfterDisc1: number;
  disc2Amount: number;
  priceAfterDisc2: number;
  couponApplied: number;
  discountedSubtotal: number;
  totalUnitSavings: number;
  stackedPctOnly: number;
  naiveAdditivePct: number;
  stackingIllusionGapPct: number;
  effectiveDiscountPct: number;
  taxAmount: number;
  netExTaxPrice: number;
  finalUnitPrice: number;
  // Cart totals (× quantity)
  quantity: number;
  cartOriginalTotal: number;
  cartSavingsTotal: number;
  cartTaxTotal: number;
  cartFinalTotal: number;
  // Reverse solver
  recoveredOriginalFromSale: number;
  impliedPctOffFromPrices: number;
  impliedSavingsFromPrices: number;
  // Deal benchmarks
  dealComparisons: DealComparisonRow[];
  // Retailer margin & breakeven volume analysis
  preMarginDollars: number;
  preMarginPct: number;
  postMarginDollars: number;
  postMarginPct: number;
  profitLostPerUnit: number;
  breakevenVolumeLiftPct: number | null;
  marginCurve: MarginCurvePoint[];
  // Quick cheat sheet (5%..80%)
  referenceRows: ReferenceDiscountRow[];
}

function clamp(n: number, lo: number, hi: number): number {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function sanitizeInput(raw: PercentOffInput): PercentOffInput {
  return {
    currency: raw.currency || 'USD',
    originalPrice: clamp(raw.originalPrice, 0, 10_000_000),
    primaryDiscountPct: clamp(raw.primaryDiscountPct, 0, 100),
    extraDiscountPct: clamp(raw.extraDiscountPct, 0, 100),
    fixedCoupon: clamp(raw.fixedCoupon, 0, 10_000_000),
    salesTaxPct: clamp(raw.salesTaxPct, 0, 50),
    taxIncludedInPrice: Boolean(raw.taxIncludedInPrice),
    quantity: Math.round(clamp(raw.quantity || 1, 1, 10_000)),
    reverseSalePrice: clamp(raw.reverseSalePrice, 0, 10_000_000),
    reverseDiscountPct: clamp(raw.reverseDiscountPct, 0, 99.9),
    unitCost: clamp(raw.unitCost, 0, 10_000_000),
  };
}

export function calculatePercentOff(raw: PercentOffInput): PercentOffResult {
  const inp = sanitizeInput(raw);
  const d1 = inp.primaryDiscountPct / 100;
  const d2 = inp.extraDiscountPct / 100;
  const taxRate = inp.salesTaxPct / 100;

  const disc1Amount = inp.originalPrice * d1;
  const priceAfterDisc1 = inp.originalPrice - disc1Amount;
  const disc2Amount = priceAfterDisc1 * d2;
  const priceAfterDisc2 = priceAfterDisc1 - disc2Amount;
  const couponApplied = Math.min(priceAfterDisc2, inp.fixedCoupon);
  const discountedSubtotal = Math.max(0, priceAfterDisc2 - couponApplied);
  const totalUnitSavings = Math.max(0, inp.originalPrice - discountedSubtotal);

  const stackedPctOnly = (1 - (1 - d1) * (1 - d2)) * 100;
  const naiveAdditivePct = Math.min(100, inp.primaryDiscountPct + inp.extraDiscountPct);
  const stackingIllusionGapPct = Math.max(0, naiveAdditivePct - stackedPctOnly);
  const effectiveDiscountPct = inp.originalPrice > 0 ? (totalUnitSavings / inp.originalPrice) * 100 : 0;

  let taxAmount = 0;
  let netExTaxPrice = discountedSubtotal;
  let finalUnitPrice = discountedSubtotal;

  if (inp.taxIncludedInPrice) {
    finalUnitPrice = discountedSubtotal;
    netExTaxPrice = taxRate > 0 ? discountedSubtotal / (1 + taxRate) : discountedSubtotal;
    taxAmount = finalUnitPrice - netExTaxPrice;
  } else {
    netExTaxPrice = discountedSubtotal;
    taxAmount = discountedSubtotal * taxRate;
    finalUnitPrice = discountedSubtotal + taxAmount;
  }

  // Reverse solver
  const revD = inp.reverseDiscountPct / 100;
  const recoveredOriginalFromSale = revD < 1 ? inp.reverseSalePrice / (1 - revD) : inp.reverseSalePrice;
  const impliedSavingsFromPrices = Math.max(0, inp.originalPrice - inp.reverseSalePrice);
  const impliedPctOffFromPrices =
    inp.originalPrice > 0 ? (impliedSavingsFromPrices / inp.originalPrice) * 100 : 0;

  // Deal benchmarks (per unit final price)
  const calcFinalForPct = (pct: number) => {
    const sub = inp.originalPrice * (1 - pct / 100);
    return inp.taxIncludedInPrice ? sub : sub * (1 + taxRate);
  };
  const dealComparisons: DealComparisonRow[] = [
    {
      id: 'current',
      effectivePctOff: effectiveDiscountPct,
      unitFinalPrice: finalUnitPrice,
      unitSavings: totalUnitSavings,
    },
    {
      id: 'bogo50',
      effectivePctOff: 25,
      unitFinalPrice: calcFinalForPct(25),
      unitSavings: inp.originalPrice * 0.25,
    },
    {
      id: 'b2g1',
      effectivePctOff: 33.33,
      unitFinalPrice: calcFinalForPct(100 / 3),
      unitSavings: inp.originalPrice / 3,
    },
    {
      id: 'bogo100',
      effectivePctOff: 50,
      unitFinalPrice: calcFinalForPct(50),
      unitSavings: inp.originalPrice * 0.5,
    },
  ];

  // Merchant margin & breakeven unit volume analysis (ex-tax revenue basis)
  const netExTaxOriginal = inp.taxIncludedInPrice && taxRate > 0 ? inp.originalPrice / (1 + taxRate) : inp.originalPrice;
  const preMarginDollars = netExTaxOriginal - inp.unitCost;
  const preMarginPct = netExTaxOriginal > 0 ? (preMarginDollars / netExTaxOriginal) * 100 : 0;
  const postMarginDollars = netExTaxPrice - inp.unitCost;
  const postMarginPct = netExTaxPrice > 0 ? (postMarginDollars / netExTaxPrice) * 100 : 0;
  const profitLostPerUnit = preMarginDollars - postMarginDollars;
  const breakevenVolumeLiftPct =
    preMarginDollars > 0 && postMarginDollars > 0
      ? (preMarginDollars / postMarginDollars - 1) * 100
      : null;

  const marginCurve: MarginCurvePoint[] = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45].map((discPct) => {
    const rev = netExTaxOriginal * (1 - discPct / 100);
    const mDol = rev - inp.unitCost;
    const mPct = rev > 0 ? (mDol / rev) * 100 : 0;
    const lift = preMarginDollars > 0 && mDol > 0 ? (preMarginDollars / mDol - 1) * 100 : null;
    return {
      discountPct: discPct,
      postMarginPct: mPct,
      breakevenVolumeLiftPct: lift,
    };
  });

  // Quick 5%..80% reference cheat sheet
  const referenceRows: ReferenceDiscountRow[] = [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80].map((pct) => {
    const sav = inp.originalPrice * (pct / 100);
    const sub = inp.originalPrice - sav;
    const tx = inp.taxIncludedInPrice ? sub - (taxRate > 0 ? sub / (1 + taxRate) : sub) : sub * taxRate;
    const fin = inp.taxIncludedInPrice ? sub : sub + tx;
    return {
      percentOff: pct,
      savingsAmount: sav,
      discountedSubtotal: sub,
      taxAmount: tx,
      finalPrice: fin,
    };
  });

  return {
    originalPrice: inp.originalPrice,
    disc1Amount,
    priceAfterDisc1,
    disc2Amount,
    priceAfterDisc2,
    couponApplied,
    discountedSubtotal,
    totalUnitSavings,
    stackedPctOnly,
    naiveAdditivePct,
    stackingIllusionGapPct,
    effectiveDiscountPct,
    taxAmount,
    netExTaxPrice,
    finalUnitPrice,
    quantity: inp.quantity,
    cartOriginalTotal: inp.originalPrice * inp.quantity,
    cartSavingsTotal: totalUnitSavings * inp.quantity,
    cartTaxTotal: taxAmount * inp.quantity,
    cartFinalTotal: finalUnitPrice * inp.quantity,
    recoveredOriginalFromSale,
    impliedPctOffFromPrices,
    impliedSavingsFromPrices,
    dealComparisons,
    preMarginDollars,
    preMarginPct,
    postMarginDollars,
    postMarginPct,
    profitLostPerUnit,
    breakevenVolumeLiftPct,
    marginCurve,
    referenceRows,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportPercentOffCsv(
  result: PercentOffResult,
  headers: [string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.referenceRows) {
    lines.push(
      [
        `${row.percentOff}%`,
        Number(row.savingsAmount.toFixed(2)),
        Number(row.discountedSubtotal.toFixed(2)),
        Number(row.taxAmount.toFixed(2)),
        Number(row.finalPrice.toFixed(2)),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
