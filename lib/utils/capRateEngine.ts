/**
 * Pure TypeScript 3-Mode Real Estate Cap Rate & NOI Underwriting Engine (Track B #32)
 * Supports:
 *  - Mode 1: Cap Rate, NOI, Effective Gross Income, Simple/Itemized OpEx, All-In Cap Rate
 *            (including acquisition/closing costs), GRM / Kaufpreisfaktor, 1% Rule & ±100 bps Valuation Matrix
 *  - Mode 2: Reverse Property Valuation & Maximum Offer Price Solver (Value = NOI / Target Cap Rate)
 *  - Mode 3: Financing, Leverage Spread (Cap Rate vs. Loan Constant), DSCR (1.25x lender check),
 *            Cash-on-Cash Return & Break-Even Occupancy Ratio
 *  - RFC-4180 CSV Underwriting Summary Exporter
 */

export type OpexInputMode = "simple" | "itemized";
export type LeverageStatus = "positive" | "neutral" | "negative" | "all_cash";

export interface ItemizedOpexInputs {
  propertyTaxes: number;
  insurance: number;
  managementPctOfEgi: number;
  maintenanceRepairs: number;
  utilitiesHoa: number;
  capexReserves: number;
}

export interface CapRateInputs {
  purchasePrice: number;
  closingCostsPct: number;
  monthlyGrossRent: number;
  monthlyOtherIncome: number;
  vacancyRatePct: number;
  opexMode: OpexInputMode;
  simpleAnnualOpex: number;
  itemizedOpex: ItemizedOpexInputs;
}

export interface ValuationSensitivityRow {
  bpsDelta: number;
  capRatePct: number;
  impliedValue: number;
  valueDelta: number;
  deltaPct: number;
}

export interface CapRateAnalysisResult {
  purchasePrice: number;
  closingCostsAmount: number;
  totalAcquisitionCost: number;
  grossPotentialRent: number;
  annualOtherIncome: number;
  vacancyLoss: number;
  effectiveGrossIncome: number;
  managementFeeAnnual: number;
  opexBreakdown: {
    propertyTaxes: number;
    insurance: number;
    management: number;
    maintenance: number;
    utilitiesHoa: number;
    capexReserves: number;
  };
  totalAnnualOpex: number;
  annualNoi: number;
  monthlyNoi: number;
  headlineCapRatePct: number;
  allInCapRatePct: number;
  grossRentalYieldPct: number;
  opexRatioPct: number;
  grm: number;
  onePercentRulePct: number;
  sensitivityMatrix: ValuationSensitivityRow[];
}

export interface ReverseValuationInputs {
  annualNoi: number;
  targetCapRatePct: number;
  upsideNoiDelta: number;
}

export interface ReverseValuationResult {
  isValid: boolean;
  annualNoi: number;
  targetCapRatePct: number;
  impliedValue: number;
  valuePer1kNoi: number;
  upsideValueAdded: number;
  stabilizedImpliedValue: number;
  ladder: Array<{
    capRatePct: number;
    impliedValue: number;
  }>;
}

export interface LeverageInputs {
  purchasePrice: number;
  closingCostsPct: number;
  grossPotentialRent: number;
  totalAnnualOpex: number;
  annualNoi: number;
  downPaymentPct: number;
  mortgageAprPct: number;
  loanTermYears: number;
}

export interface LeverageAnalysisResult {
  downPaymentAmount: number;
  closingCostsAmount: number;
  totalCashInvested: number;
  loanAmount: number;
  ltvPct: number;
  monthlyDebtService: number;
  annualDebtService: number;
  loanConstantPct: number;
  headlineCapRatePct: number;
  leverageSpreadPct: number;
  leverageStatus: LeverageStatus;
  annualCashFlow: number;
  monthlyCashFlow: number;
  cashOnCashPct: number;
  dscr: number;
  isBankableDscr: boolean;
  breakEvenOccupancyPct: number;
}

export interface CapRateCsvLabels {
  metric: string;
  value: string;
  purchasePrice: string;
  closingCosts: string;
  totalAcquisition: string;
  grossPotentialRent: string;
  otherIncome: string;
  vacancyLoss: string;
  effectiveGrossIncome: string;
  totalOpex: string;
  annualNoi: string;
  headlineCapRate: string;
  allInCapRate: string;
  grossYield: string;
  opexRatio: string;
  grm: string;
  annualDebtService: string;
  annualCashFlow: string;
  cashOnCash: string;
  dscr: string;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

/**
 * Mode 1: Cap Rate, NOI, Effective Gross Income, All-In Cap Rate & Sensitivity Matrix
 */
export function calculateCapRateAnalysis(
  inputs: CapRateInputs
): CapRateAnalysisResult {
  const purchasePrice = clamp(inputs.purchasePrice, 1, 1_000_000_000);
  const closingCostsPct = clamp(inputs.closingCostsPct, 0, 30);
  const closingCostsAmount = purchasePrice * (closingCostsPct / 100);
  const totalAcquisitionCost = purchasePrice + closingCostsAmount;

  const monthlyGrossRent = clamp(inputs.monthlyGrossRent, 0, 100_000_000);
  const monthlyOtherIncome = clamp(inputs.monthlyOtherIncome, 0, 100_000_000);
  const vacancyRatePct = clamp(inputs.vacancyRatePct, 0, 95);

  const grossPotentialRent = monthlyGrossRent * 12;
  const annualOtherIncome = monthlyOtherIncome * 12;
  const vacancyLoss = grossPotentialRent * (vacancyRatePct / 100);
  const effectiveGrossIncome = Math.max(
    0,
    grossPotentialRent - vacancyLoss + annualOtherIncome
  );

  const taxes = clamp(inputs.itemizedOpex.propertyTaxes, 0, 100_000_000);
  const insurance = clamp(inputs.itemizedOpex.insurance, 0, 100_000_000);
  const mgmtPct = clamp(inputs.itemizedOpex.managementPctOfEgi, 0, 50);
  const managementFeeAnnual = effectiveGrossIncome * (mgmtPct / 100);
  const maintenance = clamp(inputs.itemizedOpex.maintenanceRepairs, 0, 100_000_000);
  const utilitiesHoa = clamp(inputs.itemizedOpex.utilitiesHoa, 0, 100_000_000);
  const capexReserves = clamp(inputs.itemizedOpex.capexReserves, 0, 100_000_000);

  const totalAnnualOpex =
    inputs.opexMode === "simple"
      ? clamp(inputs.simpleAnnualOpex, 0, 100_000_000)
      : taxes + insurance + managementFeeAnnual + maintenance + utilitiesHoa + capexReserves;

  const annualNoi = effectiveGrossIncome - totalAnnualOpex;
  const monthlyNoi = annualNoi / 12;

  const headlineCapRatePct = (annualNoi / purchasePrice) * 100;
  const allInCapRatePct = (annualNoi / totalAcquisitionCost) * 100;
  const grossRentalYieldPct = (grossPotentialRent / purchasePrice) * 100;
  const opexRatioPct =
    effectiveGrossIncome > 0 ? (totalAnnualOpex / effectiveGrossIncome) * 100 : 0;
  const grm = grossPotentialRent > 0 ? purchasePrice / grossPotentialRent : 0;
  const onePercentRulePct = (monthlyGrossRent / purchasePrice) * 100;

  // ±100 bps Valuation Sensitivity around Headline Cap Rate
  const baseCap = Math.max(1.5, headlineCapRatePct);
  const sensitivityMatrix: ValuationSensitivityRow[] = [-100, -50, 0, 50, 100].map(
    (bps) => {
      const cap = Math.max(0.5, baseCap + bps / 100);
      const impliedValue = annualNoi > 0 ? annualNoi / (cap / 100) : 0;
      const valueDelta = impliedValue - purchasePrice;
      const deltaPct = purchasePrice > 0 ? (valueDelta / purchasePrice) * 100 : 0;
      return {
        bpsDelta: bps,
        capRatePct: cap,
        impliedValue,
        valueDelta,
        deltaPct,
      };
    }
  );

  return {
    purchasePrice,
    closingCostsAmount,
    totalAcquisitionCost,
    grossPotentialRent,
    annualOtherIncome,
    vacancyLoss,
    effectiveGrossIncome,
    managementFeeAnnual,
    opexBreakdown: {
      propertyTaxes: taxes,
      insurance,
      management: managementFeeAnnual,
      maintenance,
      utilitiesHoa,
      capexReserves,
    },
    totalAnnualOpex,
    annualNoi,
    monthlyNoi,
    headlineCapRatePct,
    allInCapRatePct,
    grossRentalYieldPct,
    opexRatioPct,
    grm,
    onePercentRulePct,
    sensitivityMatrix,
  };
}

/**
 * Mode 2: Reverse Valuation & Max Offer Price Solver (Value = NOI / Target Cap Rate)
 */
export function solveReverseValuation(
  inputs: ReverseValuationInputs
): ReverseValuationResult {
  const annualNoi = clamp(inputs.annualNoi, -100_000_000, 1_000_000_000);
  const targetCapRatePct = clamp(inputs.targetCapRatePct, 0, 50);
  const upsideNoiDelta = clamp(inputs.upsideNoiDelta, -100_000_000, 100_000_000);

  if (targetCapRatePct <= 1e-6 || annualNoi <= 0) {
    return {
      isValid: false,
      annualNoi,
      targetCapRatePct,
      impliedValue: 0,
      valuePer1kNoi: 0,
      upsideValueAdded: 0,
      stabilizedImpliedValue: 0,
      ladder: [],
    };
  }

  const rateDec = targetCapRatePct / 100;
  const impliedValue = annualNoi / rateDec;
  const valuePer1kNoi = 1000 / rateDec;
  const upsideValueAdded = upsideNoiDelta / rateDec;
  const stabilizedImpliedValue = Math.max(0, impliedValue + upsideValueAdded);

  const ladder = [-1.0, -0.5, 0, 0.5, 1.0]
    .map((delta) => Number((targetCapRatePct + delta).toFixed(2)))
    .filter((cap) => cap >= 0.5)
    .map((capRatePct) => ({
      capRatePct,
      impliedValue: annualNoi / (capRatePct / 100),
    }));

  return {
    isValid: true,
    annualNoi,
    targetCapRatePct,
    impliedValue,
    valuePer1kNoi,
    upsideValueAdded,
    stabilizedImpliedValue,
    ladder,
  };
}

/**
 * Mode 3: Financing, Leverage Spread, DSCR & Cash-on-Cash Return Analyzer
 */
export function analyzeLeverageAndDscr(
  inputs: LeverageInputs
): LeverageAnalysisResult {
  const purchasePrice = clamp(inputs.purchasePrice, 1, 1_000_000_000);
  const closingCostsPct = clamp(inputs.closingCostsPct, 0, 30);
  const downPaymentPct = clamp(inputs.downPaymentPct, 0, 100);
  const mortgageAprPct = clamp(inputs.mortgageAprPct, 0, 30);
  const loanTermYears = Math.round(clamp(inputs.loanTermYears, 1, 40));

  const downPaymentAmount = purchasePrice * (downPaymentPct / 100);
  const closingCostsAmount = purchasePrice * (closingCostsPct / 100);
  const totalCashInvested = downPaymentAmount + closingCostsAmount;
  const loanAmount = Math.max(0, purchasePrice - downPaymentAmount);
  const ltvPct = (loanAmount / purchasePrice) * 100;

  let monthlyDebtService = 0;
  if (loanAmount > 0) {
    const n = loanTermYears * 12;
    const r = mortgageAprPct / 100 / 12;
    monthlyDebtService =
      r <= 1e-12
        ? loanAmount / n
        : (loanAmount * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
  }

  const annualDebtService = monthlyDebtService * 12;
  const loanConstantPct = loanAmount > 0 ? (annualDebtService / loanAmount) * 100 : 0;
  const headlineCapRatePct = (inputs.annualNoi / purchasePrice) * 100;
  const leverageSpreadPct =
    loanAmount > 0 ? headlineCapRatePct - loanConstantPct : 0;

  let leverageStatus: LeverageStatus = "all_cash";
  if (loanAmount > 0) {
    if (leverageSpreadPct > 0.05) leverageStatus = "positive";
    else if (leverageSpreadPct < -0.05) leverageStatus = "negative";
    else leverageStatus = "neutral";
  }

  const annualCashFlow = inputs.annualNoi - annualDebtService;
  const monthlyCashFlow = annualCashFlow / 12;
  const cashOnCashPct =
    totalCashInvested > 0 ? (annualCashFlow / totalCashInvested) * 100 : 0;
  const dscr = annualDebtService > 0 ? inputs.annualNoi / annualDebtService : 0;
  const isBankableDscr = loanAmount === 0 || dscr >= 1.25;
  const breakEvenOccupancyPct =
    inputs.grossPotentialRent > 0
      ? ((inputs.totalAnnualOpex + annualDebtService) / inputs.grossPotentialRent) * 100
      : 0;

  return {
    downPaymentAmount,
    closingCostsAmount,
    totalCashInvested,
    loanAmount,
    ltvPct,
    monthlyDebtService,
    annualDebtService,
    loanConstantPct,
    headlineCapRatePct,
    leverageSpreadPct,
    leverageStatus,
    annualCashFlow,
    monthlyCashFlow,
    cashOnCashPct,
    dscr,
    isBankableDscr,
    breakEvenOccupancyPct,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  const isNumeric = /^-?\d+(?:\.\d+)?$/.test(s);
  const safe = !isNumeric && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * RFC-4180 CSV Builder for Real Estate Cap Rate & Leverage Underwriting Report
 */
export function buildCapRateCsv(
  analysis: CapRateAnalysisResult,
  leverage: LeverageAnalysisResult,
  labels: CapRateCsvLabels
): string {
  const rows: Array<[string, string]> = [
    [labels.purchasePrice, analysis.purchasePrice.toFixed(2)],
    [labels.closingCosts, analysis.closingCostsAmount.toFixed(2)],
    [labels.totalAcquisition, analysis.totalAcquisitionCost.toFixed(2)],
    [labels.grossPotentialRent, analysis.grossPotentialRent.toFixed(2)],
    [labels.otherIncome, analysis.annualOtherIncome.toFixed(2)],
    [labels.vacancyLoss, (-analysis.vacancyLoss).toFixed(2)],
    [labels.effectiveGrossIncome, analysis.effectiveGrossIncome.toFixed(2)],
    [labels.totalOpex, (-analysis.totalAnnualOpex).toFixed(2)],
    [labels.annualNoi, analysis.annualNoi.toFixed(2)],
    [labels.headlineCapRate, `${analysis.headlineCapRatePct.toFixed(2)}%`],
    [labels.allInCapRate, `${analysis.allInCapRatePct.toFixed(2)}%`],
    [labels.grossYield, `${analysis.grossRentalYieldPct.toFixed(2)}%`],
    [labels.opexRatio, `${analysis.opexRatioPct.toFixed(2)}%`],
    [labels.grm, `${analysis.grm.toFixed(2)}x`],
    [labels.annualDebtService, leverage.annualDebtService.toFixed(2)],
    [labels.annualCashFlow, leverage.annualCashFlow.toFixed(2)],
    [labels.cashOnCash, `${leverage.cashOnCashPct.toFixed(2)}%`],
    [labels.dscr, `${leverage.dscr.toFixed(2)}x`],
  ];

  const header = [csvEscape(labels.metric), csvEscape(labels.value)].join(",");
  const body = rows.map(([k, v]) => [csvEscape(k), csvEscape(v)].join(","));
  return [header, ...body].join("\r\n");
}
