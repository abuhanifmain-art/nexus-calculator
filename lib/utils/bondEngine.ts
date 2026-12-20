export type BondSolveMode = 'price' | 'ytm';
export type BondFrequency = 1 | 2 | 4 | 12;
export type BondCurrency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';

export interface BondInput {
  solveFor: BondSolveMode;
  faceValue: number;
  couponRatePct: number; // 0 = Zero-Coupon Strip
  yearsToMaturity: number;
  frequency: BondFrequency;
  ytmInputPct: number; // used when solveFor === 'price'
  marketPriceInput: number; // Clean Price used when solveFor === 'ytm'

  // Accrued Interest (Clean vs. Dirty Settlement)
  daysSinceLastCoupon: number;

  // Callable Bond (YTC / YTW)
  isCallable: boolean;
  yearsToCall: number;
  callPricePctOfPar: number; // e.g., 102% of par

  // Tax & Municipal TEY
  taxRatePct: number; // e.g., 24% US, 26.375% DE, 30% FR, 19% ES
  exemptCapitalGainAtMaturity: boolean; // Swiss private investor discount bond advantage
}

export interface BondCashFlowRow {
  period: number;
  year: number;
  couponPayment: number;
  principalPayment: number;
  totalCashFlow: number;
  discountFactor: number;
  presentValue: number;
  pvWeightPct: number;
}

export interface BondSensitivityRow {
  shockBps: number; // -200 .. +200
  shockedYtmPct: number;
  repricedCleanPrice: number;
  priceChangeAmount: number;
  priceChangePct: number;
  isCurrent: boolean;
}

export interface BondResult {
  // Core Pricing & Yields
  cleanPrice: number;
  pricePctOfPar: number;
  tradingStatus: 'discount' | 'par' | 'premium';
  ytmNominalPct: number; // Bond-Equivalent Yield (BEY)
  effectiveAnnualYieldPct: number; // EAY = (1 + y/m)^m - 1
  currentYieldPct: number;
  annualCouponPayment: number;
  periodicCouponPayment: number;
  totalPeriods: number;

  // Clean vs. Dirty Settlement
  daysInCouponPeriod: number;
  accruedInterest: number;
  dirtyPrice: number;

  // Total Return Decomposition
  pvOfCoupons: number;
  pvOfPrincipal: number;
  totalCouponsReceived: number;
  capitalGainOrLossAtMaturity: number;
  totalDollarReturn: number;

  // Risk & Interest-Rate Sensitivity
  macaulayDurationYears: number;
  modifiedDuration: number;
  convexity: number;
  dv01: number; // Dollar change per 1 bps (+0.01%) yield shift
  priceChangeUp100BpsPct: number;
  priceChangeDown100BpsPct: number;

  // Callable Bond (YTC & YTW)
  yieldToCallPct: number | null;
  yieldToWorstPct: number;
  callPriceAmount: number;

  // After-Tax & Municipal Tax-Equivalent Yield
  afterTaxYtmPct: number;
  taxEquivalentYieldPct: number; // Muni TEY = YTM / (1 - taxRate)

  // Sensitivity Grid & Cash-Flow Table
  sensitivityMatrix: BondSensitivityRow[];
  cashFlowSchedule: BondCashFlowRow[];
}

export interface BondPresetConfig {
  id: 'us10yCorp' | 'usDeepDiscount5y' | 'usCallableMuni' | 'es4ySemi' | 'fr8yOat' | 'fr10yCad' | 'de5yEuro' | 'zeroCoupon10y';
  currency: BondCurrency;
  input: BondInput;
}

export const BOND_PRESETS: Record<BondPresetConfig['id'], BondPresetConfig> = {
  us10yCorp: {
    id: 'us10yCorp',
    currency: 'USD',
    input: {
      solveFor: 'price',
      faceValue: 1000,
      couponRatePct: 5.0,
      yearsToMaturity: 10,
      frequency: 2,
      ytmInputPct: 6.0,
      marketPriceInput: 925.61,
      daysSinceLastCoupon: 0,
      isCallable: false,
      yearsToCall: 5,
      callPricePctOfPar: 102,
      taxRatePct: 24,
      exemptCapitalGainAtMaturity: false,
    },
  },
  usDeepDiscount5y: {
    id: 'usDeepDiscount5y',
    currency: 'USD',
    input: {
      solveFor: 'ytm',
      faceValue: 1000,
      couponRatePct: 5.0,
      yearsToMaturity: 5,
      frequency: 2,
      ytmInputPct: 10.206,
      marketPriceInput: 800,
      daysSinceLastCoupon: 45,
      isCallable: false,
      yearsToCall: 3,
      callPricePctOfPar: 100,
      taxRatePct: 24,
      exemptCapitalGainAtMaturity: false,
    },
  },
  usCallableMuni: {
    id: 'usCallableMuni',
    currency: 'USD',
    input: {
      solveFor: 'ytm',
      faceValue: 1000,
      couponRatePct: 5.0,
      yearsToMaturity: 10,
      frequency: 2,
      ytmInputPct: 4.15,
      marketPriceInput: 1068,
      daysSinceLastCoupon: 30,
      isCallable: true,
      yearsToCall: 5,
      callPricePctOfPar: 100,
      taxRatePct: 32,
      exemptCapitalGainAtMaturity: false,
    },
  },
  es4ySemi: {
    id: 'es4ySemi',
    currency: 'EUR',
    input: {
      solveFor: 'price',
      faceValue: 1000,
      couponRatePct: 5.0,
      yearsToMaturity: 4,
      frequency: 2,
      ytmInputPct: 6.4,
      marketPriceInput: 951.27,
      daysSinceLastCoupon: 0,
      isCallable: false,
      yearsToCall: 2,
      callPricePctOfPar: 101,
      taxRatePct: 19,
      exemptCapitalGainAtMaturity: false,
    },
  },
  fr8yOat: {
    id: 'fr8yOat',
    currency: 'EUR',
    input: {
      solveFor: 'price',
      faceValue: 1000,
      couponRatePct: 4.0,
      yearsToMaturity: 8,
      frequency: 1,
      ytmInputPct: 5.0,
      marketPriceInput: 935.37,
      daysSinceLastCoupon: 0,
      isCallable: false,
      yearsToCall: 4,
      callPricePctOfPar: 100,
      taxRatePct: 30,
      exemptCapitalGainAtMaturity: false,
    },
  },
  fr10yCad: {
    id: 'fr10yCad',
    currency: 'CAD',
    input: {
      solveFor: 'ytm',
      faceValue: 1000,
      couponRatePct: 5.0,
      yearsToMaturity: 10,
      frequency: 2,
      ytmInputPct: 6.079,
      marketPriceInput: 920,
      daysSinceLastCoupon: 0,
      isCallable: false,
      yearsToCall: 5,
      callPricePctOfPar: 100,
      taxRatePct: 30,
      exemptCapitalGainAtMaturity: false,
    },
  },
  de5yEuro: {
    id: 'de5yEuro',
    currency: 'EUR',
    input: {
      solveFor: 'price',
      faceValue: 1000,
      couponRatePct: 3.5,
      yearsToMaturity: 5,
      frequency: 1,
      ytmInputPct: 4.5,
      marketPriceInput: 956.1,
      daysSinceLastCoupon: 0,
      isCallable: false,
      yearsToCall: 3,
      callPricePctOfPar: 100,
      taxRatePct: 26.375,
      exemptCapitalGainAtMaturity: false,
    },
  },
  zeroCoupon10y: {
    id: 'zeroCoupon10y',
    currency: 'USD',
    input: {
      solveFor: 'price',
      faceValue: 1000,
      couponRatePct: 0,
      yearsToMaturity: 10,
      frequency: 2,
      ytmInputPct: 4.75,
      marketPriceInput: 625.25,
      daysSinceLastCoupon: 0,
      isCallable: false,
      yearsToCall: 5,
      callPricePctOfPar: 100,
      taxRatePct: 24,
      exemptCapitalGainAtMaturity: false,
    },
  },
};

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(Math.max(v, min), max);
}

/**
 * Computes exact Clean Price for arbitrary periodic coupon `C`, redemption value `redemption`,
 * total periods `N`, payment frequency `m`, and nominal annual yield `ytmPct`.
 */
export function priceBondAtYield(
  periodicCoupon: number,
  redemptionValue: number,
  totalPeriods: number,
  frequency: number,
  ytmPct: number
): number {
  const N = Math.max(1, Math.round(totalPeriods));
  const m = Math.max(1, frequency);
  const r = (ytmPct / 100) / m;

  if (1 + r <= 1e-6) return Infinity;
  if (Math.abs(r) < 1e-10) {
    return periodicCoupon * N + redemptionValue;
  }

  const dfN = Math.pow(1 + r, -N);
  const pvCoupons = periodicCoupon * ((1 - dfN) / r);
  const pvRedemption = redemptionValue * dfN;
  return pvCoupons + pvRedemption;
}

/**
 * Solves exact nominal annual yield (YTM, YTC, or After-Tax YTM) via bisection,
 * supporting negative, zero, and distressed yields without clamping at 0%.
 */
export function solveBondYieldPct(
  periodicCoupon: number,
  redemptionValue: number,
  totalPeriods: number,
  frequency: number,
  targetPrice: number
): number {
  if (targetPrice <= 0 || totalPeriods <= 0 || redemptionValue < 0) return 0;
  const m = Math.max(1, frequency);

  // Lower bound strictly greater than -100% * m so (1 + r) > 0
  let lo = -Math.min(50, m * 90); // e.g., -50% nominal annual
  let hi = 250; // +250% nominal annual

  // Expand upper bound if bond is deeply distressed
  while (priceBondAtYield(periodicCoupon, redemptionValue, totalPeriods, m, hi) > targetPrice && hi < 2000) {
    hi *= 2;
  }
  // If price is even higher than lo yields, return lo safely
  if (priceBondAtYield(periodicCoupon, redemptionValue, totalPeriods, m, lo) < targetPrice) {
    return lo;
  }

  for (let i = 0; i < 90; i++) {
    const mid = (lo + hi) / 2;
    const pMid = priceBondAtYield(periodicCoupon, redemptionValue, totalPeriods, m, mid);
    if (Math.abs(pMid - targetPrice) < 1e-9) {
      return mid;
    }
    if (pMid > targetPrice) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

export function calculateBond(input: BondInput): BondResult {
  const faceValue = Math.max(0.01, Number.isFinite(input.faceValue) && input.faceValue > 0 ? input.faceValue : 1000);
  const couponRatePct = clamp(input.couponRatePct, 0, 50);
  const years = clamp(input.yearsToMaturity, 0.25, 100);
  const m: BondFrequency = [1, 2, 4, 12].includes(input.frequency) ? input.frequency : 2;
  const totalPeriods = Math.max(1, Math.round(years * m));

  const annualCouponPayment = faceValue * (couponRatePct / 100);
  const periodicCouponPayment = annualCouponPayment / m;

  let cleanPrice = 0;
  let ytmNominalPct = 0;

  if (input.solveFor === 'price') {
    ytmNominalPct = clamp(input.ytmInputPct, -25, 150);
    cleanPrice = priceBondAtYield(periodicCouponPayment, faceValue, totalPeriods, m, ytmNominalPct);
  } else {
    cleanPrice = Math.max(0.01, Number.isFinite(input.marketPriceInput) && input.marketPriceInput > 0 ? input.marketPriceInput : faceValue);
    ytmNominalPct = solveBondYieldPct(periodicCouponPayment, faceValue, totalPeriods, m, cleanPrice);
  }

  const r = (ytmNominalPct / 100) / m;
  const effectiveAnnualYieldPct = (Math.pow(1 + r, m) - 1) * 100;
  const currentYieldPct = cleanPrice > 0 ? (annualCouponPayment / cleanPrice) * 100 : 0;
  const pricePctOfPar = (cleanPrice / faceValue) * 100;

  const tradingStatus: BondResult['tradingStatus'] =
    Math.abs(cleanPrice - faceValue) <= faceValue * 0.0005
      ? 'par'
      : cleanPrice < faceValue
        ? 'discount'
        : 'premium';

  // Clean vs. Dirty Settlement Price (Accrued Interest)
  const daysInCouponPeriod = m === 1 ? 365 : m === 2 ? 182.5 : m === 4 ? 91.25 : 30.42;
  const accruedDays = clamp(input.daysSinceLastCoupon, 0, daysInCouponPeriod);
  const accruedInterest = periodicCouponPayment * (accruedDays / daysInCouponPeriod);
  const dirtyPrice = cleanPrice + accruedInterest;

  // Cash-Flow Schedule, Macaulay Duration, Modified Duration, Convexity & PV Split
  const cashFlowSchedule: BondCashFlowRow[] = [];
  let pvOfCoupons = 0;
  let pvOfPrincipal = 0;
  let weightedTimeSum = 0;
  let convexitySum = 0;

  for (let k = 1; k <= totalPeriods; k++) {
    const isFinal = k === totalPeriods;
    const principalPmt = isFinal ? faceValue : 0;
    const totalCf = periodicCouponPayment + principalPmt;
    const df = Math.pow(1 + r, -k);
    const pv = totalCf * df;

    pvOfCoupons += periodicCouponPayment * df;
    if (isFinal) pvOfPrincipal += principalPmt * df;

    weightedTimeSum += (k / m) * pv;
    convexitySum += k * (k + 1) * pv;

    cashFlowSchedule.push({
      period: k,
      year: k / m,
      couponPayment: periodicCouponPayment,
      principalPayment: principalPmt,
      totalCashFlow: totalCf,
      discountFactor: df,
      presentValue: pv,
      pvWeightPct: cleanPrice > 0 ? (pv / cleanPrice) * 100 : 0,
    });
  }

  const macaulayDurationYears = cleanPrice > 0 ? weightedTimeSum / cleanPrice : 0;
  const modifiedDuration = 1 + r > 0 ? macaulayDurationYears / (1 + r) : 0;
  const convexity =
    cleanPrice > 0 && 1 + r > 0
      ? convexitySum / (cleanPrice * m * m * Math.pow(1 + r, 2))
      : 0;

  const pDown1bp = priceBondAtYield(periodicCouponPayment, faceValue, totalPeriods, m, ytmNominalPct - 0.01);
  const pUp1bp = priceBondAtYield(periodicCouponPayment, faceValue, totalPeriods, m, ytmNominalPct + 0.01);
  const dv01 = Math.max(0, (pDown1bp - pUp1bp) / 2);

  const pUp100 = priceBondAtYield(periodicCouponPayment, faceValue, totalPeriods, m, ytmNominalPct + 1.0);
  const pDown100 = priceBondAtYield(periodicCouponPayment, faceValue, totalPeriods, m, ytmNominalPct - 1.0);
  const priceChangeUp100BpsPct = cleanPrice > 0 ? ((pUp100 - cleanPrice) / cleanPrice) * 100 : 0;
  const priceChangeDown100BpsPct = cleanPrice > 0 ? ((pDown100 - cleanPrice) / cleanPrice) * 100 : 0;

  const totalCouponsReceived = periodicCouponPayment * totalPeriods;
  const capitalGainOrLossAtMaturity = faceValue - cleanPrice;
  const totalDollarReturn = totalCouponsReceived + capitalGainOrLossAtMaturity;

  // Callable Bond: Yield to Call (YTC) & Yield to Worst (YTW)
  const callPriceAmount = faceValue * (clamp(input.callPricePctOfPar, 50, 150) / 100);
  let yieldToCallPct: number | null = null;
  if (input.isCallable && input.yearsToCall > 0 && input.yearsToCall < years) {
    const callPeriods = Math.max(1, Math.round(input.yearsToCall * m));
    yieldToCallPct = solveBondYieldPct(periodicCouponPayment, callPriceAmount, callPeriods, m, cleanPrice);
  }
  const yieldToWorstPct =
    yieldToCallPct !== null ? Math.min(ytmNominalPct, yieldToCallPct) : ytmNominalPct;

  // After-Tax Yield & Municipal Tax-Equivalent Yield (TEY)
  const taxRate = clamp(input.taxRatePct, 0, 60) / 100;
  const afterTaxCoupon = periodicCouponPayment * (1 - taxRate);
  const capGainAtMat = Math.max(0, faceValue - cleanPrice);
  const capGainTax = input.exemptCapitalGainAtMaturity ? 0 : capGainAtMat * taxRate;
  const afterTaxRedemption = faceValue - capGainTax;
  const afterTaxYtmPct = solveBondYieldPct(
    afterTaxCoupon,
    afterTaxRedemption,
    totalPeriods,
    m,
    cleanPrice
  );
  const taxEquivalentYieldPct = taxRate < 0.99 ? ytmNominalPct / (1 - taxRate) : ytmNominalPct;

  // 9-Point Rate-Shock Sensitivity Matrix (-200 bps .. +200 bps)
  const shocks = [-200, -150, -100, -50, 0, 50, 100, 150, 200];
  const sensitivityMatrix: BondSensitivityRow[] = shocks.map((bps) => {
    const shockedYtm = ytmNominalPct + bps / 100;
    const repriced = priceBondAtYield(periodicCouponPayment, faceValue, totalPeriods, m, shockedYtm);
    const diff = repriced - cleanPrice;
    const pct = cleanPrice > 0 ? (diff / cleanPrice) * 100 : 0;
    return {
      shockBps: bps,
      shockedYtmPct: shockedYtm,
      repricedCleanPrice: repriced,
      priceChangeAmount: diff,
      priceChangePct: pct,
      isCurrent: bps === 0,
    };
  });

  return {
    cleanPrice,
    pricePctOfPar,
    tradingStatus,
    ytmNominalPct,
    effectiveAnnualYieldPct,
    currentYieldPct,
    annualCouponPayment,
    periodicCouponPayment,
    totalPeriods,

    daysInCouponPeriod,
    accruedInterest,
    dirtyPrice,

    pvOfCoupons,
    pvOfPrincipal,
    totalCouponsReceived,
    capitalGainOrLossAtMaturity,
    totalDollarReturn,

    macaulayDurationYears,
    modifiedDuration,
    convexity,
    dv01,
    priceChangeUp100BpsPct,
    priceChangeDown100BpsPct,

    yieldToCallPct,
    yieldToWorstPct,
    callPriceAmount,

    afterTaxYtmPct,
    taxEquivalentYieldPct,

    sensitivityMatrix,
    cashFlowSchedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Generates a UTF-8 BOM Excel-compatible fixed-income report covering bond valuation,
 * duration/convexity/DV01, clean/dirty accrued interest, YTC/YTW, sensitivity grid, and cash flows.
 */
export function buildBondCsv(input: BondInput, result: BondResult, currencyCode: string): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number>) => lines.push(cols.map(escapeCsvCell).join(','));

  pushRow([
    'NexusCalculator Fixed-Income Bond Valuation Report',
    currencyCode,
    `${input.couponRatePct}% Coupon`,
    `${input.yearsToMaturity} Years`,
  ]);
  pushRow([]);
  pushRow(['Metric', 'Value']);
  pushRow(['Clean Price', result.cleanPrice.toFixed(2)]);
  pushRow(['Price (% of Par)', `${result.pricePctOfPar.toFixed(3)}%`]);
  pushRow(['Accrued Interest', result.accruedInterest.toFixed(2)]);
  pushRow(['Dirty Settlement Price', result.dirtyPrice.toFixed(2)]);
  pushRow(['Yield to Maturity (Nominal BEY %)', `${result.ytmNominalPct.toFixed(3)}%`]);
  pushRow(['Effective Annual Yield (EAY %)', `${result.effectiveAnnualYieldPct.toFixed(3)}%`]);
  pushRow(['Current Yield (%)', `${result.currentYieldPct.toFixed(3)}%`]);
  pushRow(['Macaulay Duration (Years)', result.macaulayDurationYears.toFixed(3)]);
  pushRow(['Modified Duration', result.modifiedDuration.toFixed(3)]);
  pushRow(['Effective Convexity', result.convexity.toFixed(2)]);
  pushRow(['DV01 (Per 1 bps)', result.dv01.toFixed(4)]);
  if (result.yieldToCallPct !== null) {
    pushRow(['Yield to Call (YTC %)', `${result.yieldToCallPct.toFixed(3)}%`]);
    pushRow(['Yield to Worst (YTW %)', `${result.yieldToWorstPct.toFixed(3)}%`]);
  }
  pushRow(['After-Tax YTM (%)', `${result.afterTaxYtmPct.toFixed(3)}%`]);
  pushRow(['Tax-Equivalent Muni Yield (%)', `${result.taxEquivalentYieldPct.toFixed(3)}%`]);

  pushRow([]);
  pushRow(['Rate Shock (bps)', 'Shocked YTM (%)', 'Clean Price', 'Price Change', 'Price Change (%)']);
  for (const s of result.sensitivityMatrix) {
    pushRow([
      s.shockBps,
      s.shockedYtmPct.toFixed(2),
      s.repricedCleanPrice.toFixed(2),
      s.priceChangeAmount.toFixed(2),
      `${s.priceChangePct.toFixed(2)}%`,
    ]);
  }

  pushRow([]);
  pushRow(['Period', 'Year', 'Coupon', 'Principal', 'Total Cash Flow', 'Discount Factor', 'Present Value', 'PV Weight (%)']);
  for (const cf of result.cashFlowSchedule) {
    pushRow([
      cf.period,
      cf.year.toFixed(2),
      cf.couponPayment.toFixed(2),
      cf.principalPayment.toFixed(2),
      cf.totalCashFlow.toFixed(2),
      cf.discountFactor.toFixed(6),
      cf.presentValue.toFixed(2),
      `${cf.pvWeightPct.toFixed(2)}%`,
    ]);
  }

  return '\uFEFF' + lines.join('\r\n');
}
