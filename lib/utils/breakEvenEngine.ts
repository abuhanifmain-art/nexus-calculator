export type RegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type CurrencyCode = 'USD' | 'EUR';
export type BreakEvenMode = 'single' | 'multi' | 'sensitivity' | 'cashflow';

export interface SkuItem {
  id: string;
  name: string;
  sellingPrice: number; // net price per unit
  variableCost: number; // total variable cost per unit
  mixPct: number; // % of total revenue mix
}

export interface BreakEvenInput {
  region: RegionCode;
  currency: CurrencyCode;
  fixedCosts: number;
  sellingPrice: number; // net or VAT-inclusive depending on priceIncludesVat
  priceIncludesVat: boolean;
  vatRatePct: number;
  variableCostPerUnit: number;
  variableFeePct: number; // % of net selling price (payment/marketplace/commission)
  currentVolume: number;
  targetProfit: number;
  startupCapex: number;
  // Cash-flow adjustments
  monthlyDepreciation: number; // non-cash portion already inside fixedCosts
  monthlyDebtPrincipal: number; // cash outflow not in EBIT
  monthlyCapexReserve: number; // recurring maintenance CapEx
  // Multi-product mix
  skus: SkuItem[];
}

export interface CvpChartPoint {
  units: number;
  revenue: number;
  fixedCost: number;
  variableCost: number;
  totalCost: number;
  profit: number;
}

export interface SingleProductResult {
  netSellingPrice: number;
  grossSellingPrice: number;
  vatPerUnit: number;
  directVariableCost: number;
  feePerUnit: number;
  totalVariableCost: number;
  unitContributionMargin: number;
  contributionMarginRatioPct: number;
  unviableMargin: boolean;
  breakEvenUnitsExact: number | null;
  breakEvenUnitsCeil: number | null;
  breakEvenRevenue: number | null;
  targetProfitUnitsCeil: number | null;
  targetProfitRevenue: number | null;
  currentRevenue: number;
  currentVariableCost: number;
  currentTotalCost: number;
  currentContribution: number;
  currentEbit: number;
  marginOfSafetyUnits: number | null;
  marginOfSafetyRevenue: number | null;
  marginOfSafetyPct: number | null;
  degreeOfOperatingLeverage: number | null;
  paybackMonths: number | null;
  discountTrapExtraUnitsPct: number | null; // % extra units needed after a -10% price cut to keep same break-even
  cvpPoints: CvpChartPoint[];
}

export interface SkuBreakEvenRow {
  id: string;
  name: string;
  sellingPrice: number;
  variableCost: number;
  mixPct: number;
  normalizedMixPct: number;
  unitCm: number;
  cmRatioPct: number;
  weightedCmContributionPct: number;
  breakEvenRevenue: number | null;
  breakEvenUnits: number | null;
  targetRevenue: number | null;
  targetUnits: number | null;
}

export interface MultiProductResult {
  mixSumPct: number;
  mixWarning: boolean;
  weightedCmRatioPct: number;
  unviableMix: boolean;
  compositeBreakEvenRevenue: number | null;
  compositeTargetRevenue: number | null;
  rows: SkuBreakEvenRow[];
}

export interface SensitivityCell {
  priceDeltaPct: number;
  costDeltaPct: number;
  adjustedPrice: number;
  adjustedVariableCost: number;
  adjustedCm: number;
  breakEvenUnits: number | null;
  deltaUnitsVsBase: number | null;
  profitAtCurrentVol: number;
}

export interface SensitivityMatrix {
  priceDeltas: number[];
  costDeltas: number[];
  rows: SensitivityCell[][];
}

export interface CashFlowBreakEvenResult {
  accountingFixedCosts: number;
  cashFixedCosts: number;
  nonCashDepreciation: number;
  cashAddBacks: number; // debt principal + capex reserve
  accountingBreakEvenUnits: number | null;
  accountingBreakEvenRevenue: number | null;
  cashBreakEvenUnits: number | null;
  cashBreakEvenRevenue: number | null;
  unitGapCashMinusAccounting: number | null;
  revenueGapCashMinusAccounting: number | null;
  currentCashFlow: number;
}

export interface BreakEvenResult {
  single: SingleProductResult;
  multi: MultiProductResult;
  sensitivity: SensitivityMatrix;
  cashflow: CashFlowBreakEvenResult;
}

export interface RegionalPreset {
  region: RegionCode;
  currency: CurrencyCode;
  input: BreakEvenInput;
}

export const REGIONAL_PRESETS: Record<RegionCode, RegionalPreset> = {
  US: {
    region: 'US',
    currency: 'USD',
    input: {
      region: 'US',
      currency: 'USD',
      fixedCosts: 18000,
      sellingPrice: 75,
      priceIncludesVat: false,
      vatRatePct: 0,
      variableCostPerUnit: 27,
      variableFeePct: 4,
      currentVolume: 500,
      targetProfit: 9000,
      startupCapex: 36000,
      monthlyDepreciation: 1800,
      monthlyDebtPrincipal: 2400,
      monthlyCapexReserve: 600,
      skus: [
        { id: 'sku-1', name: 'Core Product', sellingPrice: 75, variableCost: 30, mixPct: 55 },
        { id: 'sku-2', name: 'Pro Bundle', sellingPrice: 140, variableCost: 42, mixPct: 30 },
        { id: 'sku-3', name: 'Accessory Add-On', sellingPrice: 25, variableCost: 13, mixPct: 15 },
      ],
    },
  },
  DE: {
    region: 'DE',
    currency: 'EUR',
    input: {
      region: 'DE',
      currency: 'EUR',
      fixedCosts: 18000,
      sellingPrice: 89.25, // gross inkl. 19% USt => 75.00 EUR netto
      priceIncludesVat: true,
      vatRatePct: 19,
      variableCostPerUnit: 42,
      variableFeePct: 4,
      currentVolume: 800,
      targetProfit: 9000,
      startupCapex: 48000,
      monthlyDepreciation: 2000,
      monthlyDebtPrincipal: 2600,
      monthlyCapexReserve: 900,
      skus: [
        { id: 'sku-1', name: 'Kernprodukt', sellingPrice: 75, variableCost: 45, mixPct: 60 },
        { id: 'sku-2', name: 'Premium-Set', sellingPrice: 135, variableCost: 54, mixPct: 25 },
        { id: 'sku-3', name: 'Zubehör', sellingPrice: 28, variableCost: 14, mixPct: 15 },
      ],
    },
  },
  FR: {
    region: 'FR',
    currency: 'EUR',
    input: {
      region: 'FR',
      currency: 'EUR',
      fixedCosts: 16000,
      sellingPrice: 96, // gross TTC 20% TVA => 80.00 EUR HT
      priceIncludesVat: true,
      vatRatePct: 20,
      variableCostPerUnit: 36,
      variableFeePct: 5,
      currentVolume: 550,
      targetProfit: 8000,
      startupCapex: 42000,
      monthlyDepreciation: 1600,
      monthlyDebtPrincipal: 2200,
      monthlyCapexReserve: 600,
      skus: [
        { id: 'sku-1', name: 'Offre Standard', sellingPrice: 80, variableCost: 40, mixPct: 55 },
        { id: 'sku-2', name: 'Pack Premium', sellingPrice: 150, variableCost: 52.5, mixPct: 30 },
        { id: 'sku-3', name: 'Accessoire', sellingPrice: 30, variableCost: 16.5, mixPct: 15 },
      ],
    },
  },
  ES: {
    region: 'ES',
    currency: 'EUR',
    input: {
      region: 'ES',
      currency: 'EUR',
      fixedCosts: 14400,
      sellingPrice: 72.6, // PVP con 21% IVA => 60.00 EUR sin IVA
      priceIncludesVat: true,
      vatRatePct: 21,
      variableCostPerUnit: 27.6,
      variableFeePct: 4,
      currentVolume: 640,
      targetProfit: 7200,
      startupCapex: 36000,
      monthlyDepreciation: 1500,
      monthlyDebtPrincipal: 2100,
      monthlyCapexReserve: 600,
      skus: [
        { id: 'sku-1', name: 'Producto Base', sellingPrice: 60, variableCost: 30, mixPct: 55 },
        { id: 'sku-2', name: 'Pack Profesional', sellingPrice: 120, variableCost: 42, mixPct: 30 },
        { id: 'sku-3', name: 'Complemento', sellingPrice: 24, variableCost: 13.2, mixPct: 15 },
      ],
    },
  },
};

export function localeToRegion(locale: string): RegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function calculateBreakEven(raw: BreakEvenInput): BreakEvenResult {
  const fixedCosts = clamp(raw.fixedCosts, 0, 100_000_000);
  const enteredPrice = clamp(raw.sellingPrice, 0, 10_000_000);
  const vatRatePct = raw.priceIncludesVat ? clamp(raw.vatRatePct, 0, 35) : 0;
  const netSellingPrice = raw.priceIncludesVat
    ? enteredPrice / (1 + vatRatePct / 100)
    : enteredPrice;
  const grossSellingPrice = raw.priceIncludesVat ? enteredPrice : netSellingPrice;
  const vatPerUnit = Math.max(0, grossSellingPrice - netSellingPrice);

  const directVariableCost = clamp(raw.variableCostPerUnit, 0, 10_000_000);
  const variableFeePct = clamp(raw.variableFeePct, 0, 80);
  const feePerUnit = netSellingPrice * (variableFeePct / 100);
  const totalVariableCost = directVariableCost + feePerUnit;

  const currentVolume = clamp(raw.currentVolume, 0, 100_000_000);
  const targetProfit = clamp(raw.targetProfit, 0, 100_000_000);
  const startupCapex = clamp(raw.startupCapex, 0, 500_000_000);

  const unitContributionMargin = netSellingPrice - totalVariableCost;
  const contributionMarginRatioPct =
    netSellingPrice > 0 ? (unitContributionMargin / netSellingPrice) * 100 : 0;
  const unviableMargin = netSellingPrice <= 0 || unitContributionMargin <= 0.000001;

  const breakEvenUnitsExact = unviableMargin ? null : fixedCosts / unitContributionMargin;
  const breakEvenUnitsCeil =
    breakEvenUnitsExact !== null ? Math.ceil(breakEvenUnitsExact - 1e-9) : null;
  const breakEvenRevenue =
    !unviableMargin && contributionMarginRatioPct > 0
      ? fixedCosts / (contributionMarginRatioPct / 100)
      : null;

  const targetProfitUnitsExact = unviableMargin
    ? null
    : (fixedCosts + targetProfit) / unitContributionMargin;
  const targetProfitUnitsCeil =
    targetProfitUnitsExact !== null ? Math.ceil(targetProfitUnitsExact - 1e-9) : null;
  const targetProfitRevenue =
    !unviableMargin && contributionMarginRatioPct > 0
      ? (fixedCosts + targetProfit) / (contributionMarginRatioPct / 100)
      : null;

  const currentRevenue = currentVolume * netSellingPrice;
  const currentVariableCost = currentVolume * totalVariableCost;
  const currentTotalCost = fixedCosts + currentVariableCost;
  const currentContribution = currentVolume * unitContributionMargin;
  const currentEbit = currentContribution - fixedCosts;

  const marginOfSafetyUnits =
    breakEvenUnitsExact !== null ? currentVolume - breakEvenUnitsExact : null;
  const marginOfSafetyRevenue =
    breakEvenRevenue !== null ? currentRevenue - breakEvenRevenue : null;
  const marginOfSafetyPct =
    breakEvenRevenue !== null && currentRevenue > 0
      ? ((currentRevenue - breakEvenRevenue) / currentRevenue) * 100
      : null;

  // Degree of Operating Leverage (DOL) = Contribution Margin / Operating Income (defined when EBIT > 0)
  const degreeOfOperatingLeverage =
    currentEbit > 0.01 && currentContribution > 0 ? currentContribution / currentEbit : null;

  const paybackMonths =
    startupCapex > 0 && currentEbit > 0.01 ? startupCapex / currentEbit : null;

  // Discount Trap: % extra units required to break even after a -10% net price cut
  let discountTrapExtraUnitsPct: number | null = null;
  if (!unviableMargin && breakEvenUnitsExact !== null && breakEvenUnitsExact > 0) {
    const discPrice = netSellingPrice * 0.9;
    const discVar = directVariableCost + discPrice * (variableFeePct / 100);
    const discCm = discPrice - discVar;
    if (discCm > 0.0001) {
      const discBe = fixedCosts / discCm;
      discountTrapExtraUnitsPct = ((discBe - breakEvenUnitsExact) / breakEvenUnitsExact) * 100;
    }
  }

  // CVP Curve Points (0 .. maxUnits)
  const maxAnchor = Math.max(
    breakEvenUnitsCeil ? breakEvenUnitsCeil * 1.8 : 0,
    targetProfitUnitsCeil ? targetProfitUnitsCeil * 1.25 : 0,
    currentVolume * 1.4,
    100
  );
  const steps = 10;
  const stepSize = Math.max(1, Math.ceil(maxAnchor / steps));
  const cvpPoints: CvpChartPoint[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const u = i * stepSize;
    const rev = u * netSellingPrice;
    const vc = u * totalVariableCost;
    const tc = fixedCosts + vc;
    cvpPoints.push({
      units: u,
      revenue: rev,
      fixedCost: fixedCosts,
      variableCost: vc,
      totalCost: tc,
      profit: rev - tc,
    });
  }

  const single: SingleProductResult = {
    netSellingPrice,
    grossSellingPrice,
    vatPerUnit,
    directVariableCost,
    feePerUnit,
    totalVariableCost,
    unitContributionMargin,
    contributionMarginRatioPct,
    unviableMargin,
    breakEvenUnitsExact,
    breakEvenUnitsCeil,
    breakEvenRevenue,
    targetProfitUnitsCeil,
    targetProfitRevenue,
    currentRevenue,
    currentVariableCost,
    currentTotalCost,
    currentContribution,
    currentEbit,
    marginOfSafetyUnits,
    marginOfSafetyRevenue,
    marginOfSafetyPct,
    degreeOfOperatingLeverage,
    paybackMonths,
    discountTrapExtraUnitsPct,
    cvpPoints,
  };

  // Mode 2: Multi-Product Sales Mix (Weighted Average Contribution Margin Ratio)
  const validSkus = (raw.skus || []).filter((s) => s.sellingPrice >= 0);
  const mixSumPct = validSkus.reduce((s, x) => s + Math.max(0, x.mixPct), 0);
  const mixWarning = Math.abs(mixSumPct - 100) > 0.5;
  const normDenom = mixSumPct > 0 ? mixSumPct : 1;

  let weightedCmRatio = 0;
  const interimRows = validSkus.map((sku) => {
    const sp = Math.max(0, sku.sellingPrice);
    const vc = Math.max(0, sku.variableCost);
    const unitCm = sp - vc;
    const cmRatio = sp > 0 ? unitCm / sp : 0;
    const normalizedMix = (Math.max(0, sku.mixPct) / normDenom) * 100;
    const weightedContrib = (normalizedMix / 100) * cmRatio;
    weightedCmRatio += weightedContrib;
    return { sku, sp, vc, unitCm, cmRatio, normalizedMix, weightedContrib };
  });

  const unviableMix = weightedCmRatio <= 0.000001 || mixSumPct <= 0;
  const compositeBreakEvenRevenue = unviableMix ? null : fixedCosts / weightedCmRatio;
  const compositeTargetRevenue = unviableMix
    ? null
    : (fixedCosts + targetProfit) / weightedCmRatio;

  const multiRows: SkuBreakEvenRow[] = interimRows.map((item) => {
    const share = item.normalizedMix / 100;
    const beRev = compositeBreakEvenRevenue !== null ? compositeBreakEvenRevenue * share : null;
    const beUnits = beRev !== null && item.sp > 0 ? Math.ceil(beRev / item.sp - 1e-9) : null;
    const tgtRev = compositeTargetRevenue !== null ? compositeTargetRevenue * share : null;
    const tgtUnits = tgtRev !== null && item.sp > 0 ? Math.ceil(tgtRev / item.sp - 1e-9) : null;
    return {
      id: item.sku.id,
      name: item.sku.name,
      sellingPrice: item.sp,
      variableCost: item.vc,
      mixPct: item.sku.mixPct,
      normalizedMixPct: item.normalizedMix,
      unitCm: item.unitCm,
      cmRatioPct: item.cmRatio * 100,
      weightedCmContributionPct: item.weightedContrib * 100,
      breakEvenRevenue: beRev,
      breakEvenUnits: beUnits,
      targetRevenue: tgtRev,
      targetUnits: tgtUnits,
    };
  });

  const multi: MultiProductResult = {
    mixSumPct,
    mixWarning,
    weightedCmRatioPct: weightedCmRatio * 100,
    unviableMix,
    compositeBreakEvenRevenue,
    compositeTargetRevenue,
    rows: multiRows,
  };

  // Mode 3: 5x5 Price vs Variable-Cost Sensitivity Matrix
  const priceDeltas = [-15, -10, 0, 5, 15];
  const costDeltas = [-10, -5, 0, 5, 10];
  const matrixRows: SensitivityCell[][] = priceDeltas.map((pDelta) =>
    costDeltas.map((cDelta) => {
      const adjPrice = netSellingPrice * (1 + pDelta / 100);
      const adjDirect = directVariableCost * (1 + cDelta / 100);
      const adjFee = adjPrice * (variableFeePct / 100);
      const adjVar = adjDirect + adjFee;
      const adjCm = adjPrice - adjVar;
      const beU = adjCm > 0.0001 ? Math.ceil(fixedCosts / adjCm - 1e-9) : null;
      const deltaVsBase =
        beU !== null && breakEvenUnitsCeil !== null ? beU - breakEvenUnitsCeil : null;
      const profitAtCur = currentVolume * adjCm - fixedCosts;
      return {
        priceDeltaPct: pDelta,
        costDeltaPct: cDelta,
        adjustedPrice: adjPrice,
        adjustedVariableCost: adjVar,
        adjustedCm: adjCm,
        breakEvenUnits: beU,
        deltaUnitsVsBase: deltaVsBase,
        profitAtCurrentVol: profitAtCur,
      };
    })
  );

  const sensitivity: SensitivityMatrix = {
    priceDeltas,
    costDeltas,
    rows: matrixRows,
  };

  // Mode 4: Accounting vs. Cash-Flow Break-Even
  const nonCashDepreciation = clamp(raw.monthlyDepreciation, 0, fixedCosts);
  const monthlyDebtPrincipal = clamp(raw.monthlyDebtPrincipal, 0, 100_000_000);
  const monthlyCapexReserve = clamp(raw.monthlyCapexReserve, 0, 100_000_000);
  const cashAddBacks = monthlyDebtPrincipal + monthlyCapexReserve;
  const cashFixedCosts = Math.max(0, fixedCosts - nonCashDepreciation) + cashAddBacks;

  const cashBeExact = unviableMargin ? null : cashFixedCosts / unitContributionMargin;
  const cashBreakEvenUnits = cashBeExact !== null ? Math.ceil(cashBeExact - 1e-9) : null;
  const cashBreakEvenRevenue =
    !unviableMargin && contributionMarginRatioPct > 0
      ? cashFixedCosts / (contributionMarginRatioPct / 100)
      : null;

  const unitGapCashMinusAccounting =
    cashBreakEvenUnits !== null && breakEvenUnitsCeil !== null
      ? cashBreakEvenUnits - breakEvenUnitsCeil
      : null;
  const revenueGapCashMinusAccounting =
    cashBreakEvenRevenue !== null && breakEvenRevenue !== null
      ? cashBreakEvenRevenue - breakEvenRevenue
      : null;

  const currentCashFlow = currentContribution - cashFixedCosts;

  const cashflow: CashFlowBreakEvenResult = {
    accountingFixedCosts: fixedCosts,
    cashFixedCosts,
    nonCashDepreciation,
    cashAddBacks,
    accountingBreakEvenUnits: breakEvenUnitsCeil,
    accountingBreakEvenRevenue: breakEvenRevenue,
    cashBreakEvenUnits,
    cashBreakEvenRevenue,
    unitGapCashMinusAccounting,
    revenueGapCashMinusAccounting,
    currentCashFlow,
  };

  return { single, multi, sensitivity, cashflow };
}

function csvEscape(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportBreakEvenCsv(
  points: CvpChartPoint[],
  headers: {
    units: string;
    revenue: string;
    fixedCost: string;
    variableCost: string;
    totalCost: string;
    profit: string;
  }
): string {
  const headerLine = [
    headers.units,
    headers.revenue,
    headers.fixedCost,
    headers.variableCost,
    headers.totalCost,
    headers.profit,
  ]
    .map(csvEscape)
    .join(',');

  const bodyLines = points.map((p) =>
    [
      p.units,
      p.revenue.toFixed(2),
      p.fixedCost.toFixed(2),
      p.variableCost.toFixed(2),
      p.totalCost.toFixed(2),
      p.profit.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [headerLine, ...bodyLines].join('\r\n');
}
