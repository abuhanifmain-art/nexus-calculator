/**
 * 2026 Real Estate Investment & Rental Underwriting Engine (Pure TypeScript, Zero Dependencies)
 *
 * Modes:
 *  1. Rental Deal Underwriting: EGI, NOI, Cap Rate (Price & All-In), True Cash-on-Cash
 *     (incl. Closing Costs / Kaufnebenkosten / Notaire / ITP & Rehab), DSCR (1.25x),
 *     GRM, 1% Rule, Expense Ratio, Break-Even Occupancy & Year-1 Total Return
 *  2. Multi-Year Hold Projection (1–30 yrs): Appreciation, Loan Paydown, Cumulative Cash Flow,
 *     Exit Sale Proceeds, Net Profit, Equity Multiple, Exact Annualized IRR & RFC-4180 CSV
 *  3. Strategy Comparator: Leveraged Rental vs. All-Cash Purchase vs. Index Fund Opportunity Cost
 */

export type RealEstateCurrency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type RealEstateTab = 'underwriting' | 'projection' | 'compare';
export type DownPaymentMode = 'percent' | 'amount';

export interface RealEstateInputs {
  purchasePrice: number;
  downPaymentMode: DownPaymentMode;
  downPaymentPercent: number;
  downPaymentAmount: number;
  closingCostsPct: number;
  initialRehab: number;
  interestRate: number;
  loanTermYears: number;
  grossMonthlyRent: number;
  otherMonthlyIncome: number;
  vacancyRatePct: number;
  annualPropertyTax: number;
  annualInsurance: number;
  monthlyHoa: number;
  maintenanceCapExPct: number;
  managementFeePct: number;
  // Projection & comparison parameters
  holdYears: number;
  annualRentGrowthPct: number;
  annualExpenseGrowthPct: number;
  annualAppreciationPct: number;
  sellingCostsPct: number;
  alternativeStockCagrPct: number;
}

export interface UnderwritingResult {
  purchasePrice: number;
  downPaymentDollars: number;
  downPaymentPct: number;
  closingCostsDollars: number;
  initialRehab: number;
  totalProjectCost: number;
  totalCashInvested: number;
  loanAmount: number;
  ltvPct: number;
  monthlyMortgagePI: number;
  annualDebtService: number;
  monthlyGrossScheduledIncome: number;
  annualGrossScheduledIncome: number;
  annualVacancyLoss: number;
  annualEffectiveGrossIncome: number;
  annualPropertyTax: number;
  annualInsurance: number;
  annualHoa: number;
  annualMaintenanceCapEx: number;
  annualManagement: number;
  annualOperatingExpenses: number;
  monthlyOperatingExpenses: number;
  annualNOI: number;
  monthlyNOI: number;
  annualCashFlow: number;
  monthlyCashFlow: number;
  capRatePct: number;
  allInCapRatePct: number;
  cashOnCashPct: number;
  grossYieldPct: number;
  grm: number;
  dscr: number | null;
  passesDscr125: boolean;
  expenseRatioPct: number;
  onePercentRatioPct: number;
  passesOnePercentRule: boolean;
  breakEvenOccupancyPct: number;
  year1PrincipalPaydown: number;
  year1Appreciation: number;
  year1TotalWealthGain: number;
  year1TotalReturnPct: number;
}

export interface ProjectionYearRow {
  year: number;
  propertyValue: number;
  loanBalance: number;
  equity: number;
  effectiveGrossIncome: number;
  operatingExpenses: number;
  noi: number;
  debtService: number;
  annualCashFlow: number;
  cumulativeCashFlow: number;
  principalPaidThisYear: number;
  netSaleProceeds: number;
  totalNetProfitIfSold: number;
}

export interface HoldProjectionResult {
  holdYears: number;
  totalCashInvested: number;
  endingPropertyValue: number;
  endingLoanBalance: number;
  endingEquity: number;
  netSaleProceeds: number;
  cumulativeCashFlow: number;
  totalPrincipalPaidDown: number;
  totalAppreciationGain: number;
  totalNetProfit: number;
  totalRoiPct: number;
  equityMultiple: number;
  irrPct: number | null;
  yearlyRows: ProjectionYearRow[];
}

export interface StrategySummary {
  totalCashInvested: number;
  year1MonthlyCashFlow: number;
  year1CashOnCashPct: number;
  cumulativeCashFlow: number;
  endingNetWorth: number;
  totalNetProfit: number;
  equityMultiple: number;
  annualizedReturnPct: number | null;
}

export interface StrategyCompareResult {
  holdYears: number;
  leveraged: StrategySummary;
  allCash: StrategySummary;
  indexFund: StrategySummary;
  leverageProfitAdvantageOverIndex: number;
  leverageIrrSpreadOverAllCash: number | null;
}

export interface RealEstatePreset {
  id: 'usDuplex' | 'esAlquiler' | 'frLocatif' | 'deKapitalanlage';
  currency: RealEstateCurrency;
  purchasePrice: number;
  downPaymentPercent: number;
  closingCostsPct: number;
  initialRehab: number;
  interestRate: number;
  loanTermYears: number;
  grossMonthlyRent: number;
  vacancyRatePct: number;
  annualPropertyTax: number;
  annualInsurance: number;
  monthlyHoa: number;
  maintenanceCapExPct: number;
  managementFeePct: number;
  sellingCostsPct: number;
}

export const REAL_ESTATE_PRESETS: readonly RealEstatePreset[] = [
  {
    id: 'usDuplex',
    currency: 'USD',
    purchasePrice: 400000,
    downPaymentPercent: 25,
    closingCostsPct: 3.0,
    initialRehab: 8000,
    interestRate: 6.5,
    loanTermYears: 30,
    grossMonthlyRent: 3800,
    vacancyRatePct: 5.0,
    annualPropertyTax: 4800,
    annualInsurance: 1800,
    monthlyHoa: 0,
    maintenanceCapExPct: 8.0,
    managementFeePct: 8.0,
    sellingCostsPct: 6.0,
  },
  {
    id: 'esAlquiler',
    currency: 'EUR',
    purchasePrice: 280000,
    downPaymentPercent: 20,
    closingCostsPct: 10.0,
    initialRehab: 10000,
    interestRate: 3.5,
    loanTermYears: 25,
    grossMonthlyRent: 1650,
    vacancyRatePct: 4.0,
    annualPropertyTax: 750,
    annualInsurance: 450,
    monthlyHoa: 85,
    maintenanceCapExPct: 6.0,
    managementFeePct: 5.0,
    sellingCostsPct: 5.0,
  },
  {
    id: 'frLocatif',
    currency: 'EUR',
    purchasePrice: 300000,
    downPaymentPercent: 20,
    closingCostsPct: 8.0,
    initialRehab: 8000,
    interestRate: 3.6,
    loanTermYears: 25,
    grossMonthlyRent: 1750,
    vacancyRatePct: 4.0,
    annualPropertyTax: 1400,
    annualInsurance: 480,
    monthlyHoa: 95,
    maintenanceCapExPct: 6.0,
    managementFeePct: 7.0,
    sellingCostsPct: 5.0,
  },
  {
    id: 'deKapitalanlage',
    currency: 'EUR',
    purchasePrice: 350000,
    downPaymentPercent: 20,
    closingCostsPct: 10.0,
    initialRehab: 5000,
    interestRate: 3.85,
    loanTermYears: 25,
    grossMonthlyRent: 1900,
    vacancyRatePct: 3.0,
    annualPropertyTax: 600,
    annualInsurance: 420,
    monthlyHoa: 110,
    maintenanceCapExPct: 6.0,
    managementFeePct: 5.0,
    sellingCostsPct: 4.0,
  },
] as const;

export const CURRENCY_META: Record<RealEstateCurrency, { symbol: string }> = {
  USD: { symbol: '$' },
  EUR: { symbol: '€' },
  GBP: { symbol: '£' },
  CAD: { symbol: 'CA$' },
  CHF: { symbol: 'CHF' },
};

function clampFinite(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function calcMonthlyMortgagePI(principal: number, annualRatePct: number, termMonths: number): number {
  const p = Math.max(0, Number.isFinite(principal) ? principal : 0);
  const n = Math.max(1, Math.round(Number.isFinite(termMonths) ? termMonths : 360));
  const rate = Math.max(0, Number.isFinite(annualRatePct) ? annualRatePct : 0);
  if (p <= 0) return 0;
  if (rate <= 0) return p / n;
  const r = rate / 100 / 12;
  const f = Math.pow(1 + r, n);
  return (p * r * f) / (f - 1);
}

function resolveDown(
  price: number,
  mode: DownPaymentMode,
  pct: number,
  amt: number
): { downDollars: number; downPct: number; loanAmount: number } {
  const p = clampFinite(price, 0, 200_000_000);
  if (p <= 0) return { downDollars: 0, downPct: 0, loanAmount: 0 };
  const downDollars =
    mode === 'percent' ? (p * clampFinite(pct, 0, 100)) / 100 : clampFinite(amt, 0, p);
  const downPct = (downDollars / p) * 100;
  return { downDollars, downPct, loanAmount: Math.max(0, p - downDollars) };
}

function computeIrr(cashFlows: number[]): number | null {
  if (cashFlows.length < 2) return null;
  let hasPos = false;
  let hasNeg = false;
  for (const cf of cashFlows) {
    if (cf > 0.01) hasPos = true;
    if (cf < -0.01) hasNeg = true;
  }
  if (!hasPos || !hasNeg) return null;

  const npv = (r: number): number => {
    let sum = 0;
    for (let t = 0; t < cashFlows.length; t++) {
      sum += cashFlows[t] / Math.pow(1 + r, t);
    }
    return sum;
  };

  // Bracket root on [-0.95, 5.0]
  let lo = -0.95;
  let hi = 5.0;
  let fLo = npv(lo);
  let fHi = npv(hi);

  if (fLo * fHi > 0) {
    // Expand upper bound if needed
    for (const candidate of [10, 25, 50]) {
      hi = candidate;
      fHi = npv(hi);
      if (fLo * fHi <= 0) break;
    }
    if (fLo * fHi > 0) return null;
  }

  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const fMid = npv(mid);
    if (Math.abs(fMid) < 1e-6 || Math.abs(hi - lo) < 1e-7) {
      return mid * 100;
    }
    if (fLo * fMid <= 0) {
      hi = mid;
      fHi = fMid;
    } else {
      lo = mid;
      fLo = fMid;
    }
  }
  return ((lo + hi) / 2) * 100;
}

/**
 * Mode 1: Full Year-1 Real Estate Deal Underwriting
 */
export function analyzeRentalDeal(inputs: RealEstateInputs): UnderwritingResult {
  const purchasePrice = clampFinite(inputs.purchasePrice, 0, 200_000_000);
  const closingCostsPct = clampFinite(inputs.closingCostsPct, 0, 30);
  const initialRehab = clampFinite(inputs.initialRehab, 0, 50_000_000);
  const interestRate = clampFinite(inputs.interestRate, 0, 25);
  const loanTermYears = clampFinite(inputs.loanTermYears, 1, 40);
  const grossMonthlyRent = clampFinite(inputs.grossMonthlyRent, 0, 5_000_000);
  const otherMonthlyIncome = clampFinite(inputs.otherMonthlyIncome, 0, 1_000_000);
  const vacancyRatePct = clampFinite(inputs.vacancyRatePct, 0, 80);
  const annualPropertyTax = clampFinite(inputs.annualPropertyTax, 0, 5_000_000);
  const annualInsurance = clampFinite(inputs.annualInsurance, 0, 2_000_000);
  const monthlyHoa = clampFinite(inputs.monthlyHoa, 0, 500_000);
  const maintenanceCapExPct = clampFinite(inputs.maintenanceCapExPct, 0, 50);
  const managementFeePct = clampFinite(inputs.managementFeePct, 0, 30);
  const annualAppreciationPct = clampFinite(inputs.annualAppreciationPct, -20, 30);

  const { downDollars, downPct, loanAmount } = resolveDown(
    purchasePrice,
    inputs.downPaymentMode,
    inputs.downPaymentPercent,
    inputs.downPaymentAmount
  );

  const closingCostsDollars = (purchasePrice * closingCostsPct) / 100;
  const totalProjectCost = purchasePrice + closingCostsDollars + initialRehab;
  const totalCashInvested = downDollars + closingCostsDollars + initialRehab;
  const ltvPct = purchasePrice > 0 ? (loanAmount / purchasePrice) * 100 : 0;

  const monthlyMortgagePI = calcMonthlyMortgagePI(loanAmount, interestRate, loanTermYears * 12);
  const annualDebtService = monthlyMortgagePI * 12;

  const monthlyGrossScheduledIncome = grossMonthlyRent + otherMonthlyIncome;
  const annualGrossScheduledIncome = monthlyGrossScheduledIncome * 12;
  const annualVacancyLoss = annualGrossScheduledIncome * (vacancyRatePct / 100);
  const annualEffectiveGrossIncome = annualGrossScheduledIncome - annualVacancyLoss;

  const annualHoa = monthlyHoa * 12;
  const annualMaintenanceCapEx = annualGrossScheduledIncome * (maintenanceCapExPct / 100);
  const annualManagement = annualEffectiveGrossIncome * (managementFeePct / 100);
  const annualOperatingExpenses =
    annualPropertyTax + annualInsurance + annualHoa + annualMaintenanceCapEx + annualManagement;
  const monthlyOperatingExpenses = annualOperatingExpenses / 12;

  const annualNOI = annualEffectiveGrossIncome - annualOperatingExpenses;
  const monthlyNOI = annualNOI / 12;
  const annualCashFlow = annualNOI - annualDebtService;
  const monthlyCashFlow = annualCashFlow / 12;

  const capRatePct = purchasePrice > 0 ? (annualNOI / purchasePrice) * 100 : 0;
  const allInCapRatePct = totalProjectCost > 0 ? (annualNOI / totalProjectCost) * 100 : 0;
  const cashOnCashPct = totalCashInvested > 0 ? (annualCashFlow / totalCashInvested) * 100 : 0;
  const grossYieldPct = purchasePrice > 0 ? (annualGrossScheduledIncome / purchasePrice) * 100 : 0;
  const grm = annualGrossScheduledIncome > 0 ? purchasePrice / annualGrossScheduledIncome : 0;

  const dscr = annualDebtService > 0.01 ? annualNOI / annualDebtService : null;
  const passesDscr125 = dscr === null || dscr >= 1.25;
  const expenseRatioPct =
    annualEffectiveGrossIncome > 0 ? (annualOperatingExpenses / annualEffectiveGrossIncome) * 100 : 0;
  const onePercentRatioPct = purchasePrice > 0 ? (monthlyGrossScheduledIncome / purchasePrice) * 100 : 0;
  const passesOnePercentRule = onePercentRatioPct >= 1.0 - 1e-9;
  const breakEvenOccupancyPct =
    annualGrossScheduledIncome > 0
      ? ((annualOperatingExpenses + annualDebtService) / annualGrossScheduledIncome) * 100
      : 0;

  // Exact Year-1 principal paydown via 12 monthly steps
  let bal = loanAmount;
  const r = interestRate / 100 / 12;
  let year1PrincipalPaydown = 0;
  for (let m = 1; m <= 12 && bal > 0.005; m++) {
    const intr = bal * r;
    const princ = Math.min(bal, Math.max(0, monthlyMortgagePI - intr));
    bal -= princ;
    year1PrincipalPaydown += princ;
  }

  const year1Appreciation = purchasePrice * (annualAppreciationPct / 100);
  const year1TotalWealthGain = annualCashFlow + year1PrincipalPaydown + year1Appreciation;
  const year1TotalReturnPct = totalCashInvested > 0 ? (year1TotalWealthGain / totalCashInvested) * 100 : 0;

  return {
    purchasePrice,
    downPaymentDollars: downDollars,
    downPaymentPct: downPct,
    closingCostsDollars,
    initialRehab,
    totalProjectCost,
    totalCashInvested,
    loanAmount,
    ltvPct,
    monthlyMortgagePI,
    annualDebtService,
    monthlyGrossScheduledIncome,
    annualGrossScheduledIncome,
    annualVacancyLoss,
    annualEffectiveGrossIncome,
    annualPropertyTax,
    annualInsurance,
    annualHoa,
    annualMaintenanceCapEx,
    annualManagement,
    annualOperatingExpenses,
    monthlyOperatingExpenses,
    annualNOI,
    monthlyNOI,
    annualCashFlow,
    monthlyCashFlow,
    capRatePct,
    allInCapRatePct,
    cashOnCashPct,
    grossYieldPct,
    grm,
    dscr,
    passesDscr125,
    expenseRatioPct,
    onePercentRatioPct,
    passesOnePercentRule,
    breakEvenOccupancyPct,
    year1PrincipalPaydown,
    year1Appreciation,
    year1TotalWealthGain,
    year1TotalReturnPct,
  };
}

/**
 * Mode 2: Multi-Year Hold Projection, Wealth Stack & Exact Annualized IRR
 */
export function projectRealEstateHold(inputs: RealEstateInputs): HoldProjectionResult {
  const base = analyzeRentalDeal(inputs);
  const holdYears = Math.round(clampFinite(inputs.holdYears, 1, 30));
  const rentGrowth = clampFinite(inputs.annualRentGrowthPct, -10, 20) / 100;
  const expGrowth = clampFinite(inputs.annualExpenseGrowthPct, -10, 20) / 100;
  const appreciation = clampFinite(inputs.annualAppreciationPct, -20, 30) / 100;
  const sellingCosts = clampFinite(inputs.sellingCostsPct, 0, 20) / 100;
  const vacancy = clampFinite(inputs.vacancyRatePct, 0, 80) / 100;
  const maintPct = clampFinite(inputs.maintenanceCapExPct, 0, 50) / 100;
  const mgmtPct = clampFinite(inputs.managementFeePct, 0, 30) / 100;
  const monthlyRate = clampFinite(inputs.interestRate, 0, 25) / 100 / 12;
  const totalLoanMonths = Math.round(clampFinite(inputs.loanTermYears, 1, 40) * 12);

  let loanBalance = base.loanAmount;
  let cumulativeCashFlow = 0;
  let totalPrincipalPaidDown = 0;
  const yearlyRows: ProjectionYearRow[] = [];
  const irrCashFlows: number[] = [-base.totalCashInvested];

  for (let y = 1; y <= holdYears; y++) {
    const rentFactor = Math.pow(1 + rentGrowth, y - 1);
    const expFactor = Math.pow(1 + expGrowth, y - 1);

    const gsi = base.annualGrossScheduledIncome * rentFactor;
    const egi = gsi * (1 - vacancy);
    const fixedOpex = (base.annualPropertyTax + base.annualInsurance + base.annualHoa) * expFactor;
    const varOpex = gsi * maintPct + egi * mgmtPct;
    const opex = fixedOpex + varOpex;
    const noi = egi - opex;

    let debtServiceThisYear = 0;
    let principalThisYear = 0;
    for (let m = 1; m <= 12; m++) {
      const globalMonth = (y - 1) * 12 + m;
      if (loanBalance <= 0.005 || globalMonth > totalLoanMonths) break;
      const intr = loanBalance * monthlyRate;
      let princ = base.monthlyMortgagePI - intr;
      let pmt = base.monthlyMortgagePI;
      if (princ >= loanBalance) {
        princ = loanBalance;
        pmt = princ + intr;
      }
      loanBalance = Math.max(0, loanBalance - princ);
      if (loanBalance < 0.005) loanBalance = 0;
      debtServiceThisYear += pmt;
      principalThisYear += princ;
    }

    const annualCashFlow = noi - debtServiceThisYear;
    cumulativeCashFlow += annualCashFlow;
    totalPrincipalPaidDown += principalThisYear;

    const propertyValue = base.purchasePrice * Math.pow(1 + appreciation, y);
    const equity = propertyValue - loanBalance;
    const netSaleProceeds = propertyValue * (1 - sellingCosts) - loanBalance;
    const totalNetProfitIfSold = netSaleProceeds + cumulativeCashFlow - base.totalCashInvested;

    yearlyRows.push({
      year: y,
      propertyValue,
      loanBalance,
      equity,
      effectiveGrossIncome: egi,
      operatingExpenses: opex,
      noi,
      debtService: debtServiceThisYear,
      annualCashFlow,
      cumulativeCashFlow,
      principalPaidThisYear: principalThisYear,
      netSaleProceeds,
      totalNetProfitIfSold,
    });

    if (y === holdYears) {
      irrCashFlows.push(annualCashFlow + netSaleProceeds);
    } else {
      irrCashFlows.push(annualCashFlow);
    }
  }

  const last = yearlyRows[yearlyRows.length - 1];
  const endingPropertyValue = last ? last.propertyValue : base.purchasePrice;
  const endingLoanBalance = last ? last.loanBalance : base.loanAmount;
  const endingEquity = last ? last.equity : base.downPaymentDollars;
  const netSaleProceeds = last ? last.netSaleProceeds : 0;
  const totalNetProfit = last ? last.totalNetProfitIfSold : 0;
  const totalRoiPct = base.totalCashInvested > 0 ? (totalNetProfit / base.totalCashInvested) * 100 : 0;
  const equityMultiple =
    base.totalCashInvested > 0 ? (netSaleProceeds + cumulativeCashFlow) / base.totalCashInvested : 0;
  const irrPct = base.totalCashInvested > 0 ? computeIrr(irrCashFlows) : null;
  const totalAppreciationGain = endingPropertyValue - base.purchasePrice;

  return {
    holdYears,
    totalCashInvested: base.totalCashInvested,
    endingPropertyValue,
    endingLoanBalance,
    endingEquity,
    netSaleProceeds,
    cumulativeCashFlow,
    totalPrincipalPaidDown,
    totalAppreciationGain,
    totalNetProfit,
    totalRoiPct,
    equityMultiple,
    irrPct,
    yearlyRows,
  };
}

/**
 * Mode 3: Leveraged Rental vs. All-Cash Purchase vs. Index Fund Opportunity Cost
 */
export function compareRealEstateStrategies(inputs: RealEstateInputs): StrategyCompareResult {
  const holdYears = Math.round(clampFinite(inputs.holdYears, 1, 30));
  const cagr = clampFinite(inputs.alternativeStockCagrPct, 0, 25);

  const levUnder = analyzeRentalDeal(inputs);
  const levProj = projectRealEstateHold(inputs);

  const cashInputs: RealEstateInputs = {
    ...inputs,
    downPaymentMode: 'percent',
    downPaymentPercent: 100,
    downPaymentAmount: inputs.purchasePrice,
  };
  const cashUnder = analyzeRentalDeal(cashInputs);
  const cashProj = projectRealEstateHold(cashInputs);

  const stockStart = levUnder.totalCashInvested;
  const stockEnd = stockStart * Math.pow(1 + cagr / 100, holdYears);
  const stockProfit = stockEnd - stockStart;
  const stockMultiple = stockStart > 0 ? stockEnd / stockStart : 0;

  const leveraged: StrategySummary = {
    totalCashInvested: levUnder.totalCashInvested,
    year1MonthlyCashFlow: levUnder.monthlyCashFlow,
    year1CashOnCashPct: levUnder.cashOnCashPct,
    cumulativeCashFlow: levProj.cumulativeCashFlow,
    endingNetWorth: levProj.netSaleProceeds + levProj.cumulativeCashFlow,
    totalNetProfit: levProj.totalNetProfit,
    equityMultiple: levProj.equityMultiple,
    annualizedReturnPct: levProj.irrPct,
  };

  const allCash: StrategySummary = {
    totalCashInvested: cashUnder.totalCashInvested,
    year1MonthlyCashFlow: cashUnder.monthlyCashFlow,
    year1CashOnCashPct: cashUnder.cashOnCashPct,
    cumulativeCashFlow: cashProj.cumulativeCashFlow,
    endingNetWorth: cashProj.netSaleProceeds + cashProj.cumulativeCashFlow,
    totalNetProfit: cashProj.totalNetProfit,
    equityMultiple: cashProj.equityMultiple,
    annualizedReturnPct: cashProj.irrPct,
  };

  const indexFund: StrategySummary = {
    totalCashInvested: stockStart,
    year1MonthlyCashFlow: 0,
    year1CashOnCashPct: 0,
    cumulativeCashFlow: 0,
    endingNetWorth: stockEnd,
    totalNetProfit: stockProfit,
    equityMultiple: stockMultiple,
    annualizedReturnPct: stockStart > 0 ? cagr : null,
  };

  const leverageProfitAdvantageOverIndex = leveraged.totalNetProfit - indexFund.totalNetProfit;
  const leverageIrrSpreadOverAllCash =
    leveraged.annualizedReturnPct !== null && allCash.annualizedReturnPct !== null
      ? leveraged.annualizedReturnPct - allCash.annualizedReturnPct
      : null;

  return {
    holdYears,
    leveraged,
    allCash,
    indexFund,
    leverageProfitAdvantageOverIndex,
    leverageIrrSpreadOverAllCash,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export interface RealEstateCsvHeaders {
  year: string;
  propertyValue: string;
  loanBalance: string;
  equity: string;
  noi: string;
  annualCashFlow: string;
  cumulativeCashFlow: string;
  totalNetProfit: string;
}

export function buildRealEstateCsv(proj: HoldProjectionResult, headers: RealEstateCsvHeaders): string {
  const headerLine = [
    headers.year,
    headers.propertyValue,
    headers.loanBalance,
    headers.equity,
    headers.noi,
    headers.annualCashFlow,
    headers.cumulativeCashFlow,
    headers.totalNetProfit,
  ]
    .map(csvEscape)
    .join(',');

  const rows = proj.yearlyRows.map((r) =>
    [
      r.year,
      r.propertyValue.toFixed(2),
      r.loanBalance.toFixed(2),
      r.equity.toFixed(2),
      r.noi.toFixed(2),
      r.annualCashFlow.toFixed(2),
      r.cumulativeCashFlow.toFixed(2),
      r.totalNetProfitIfSold.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [headerLine, ...rows].join('\r\n');
}
