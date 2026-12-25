/**
 * Pure TypeScript Rental Property Cash Flow, DSCR, Multi-Year IRR, Depreciation Shield & BRRRR Engine
 * Zero React/DOM/Chart dependencies. Fixes closing/rehab total-cash-invested and EGI management fee basis.
 */

export type RentalMode = 'cashflow' | 'projection' | 'brrrr';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CHF' | 'CAD';
export type DscrTier = 'strong' | 'tight' | 'negative';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CHF: { code: 'CHF', symbol: 'CHF ' },
  CAD: { code: 'CAD', symbol: 'CA$' },
};

export interface RentalPreset {
  id: 'us_sfh' | 'us_brrrr' | 'dach_afa' | 'fr_lmnp';
  currency: CurrencyCode;
  purchasePrice: number;
  closingCostsPct: number;
  rehabCosts: number;
  downPaymentPct: number;
  interestRatePct: number;
  loanTermYears: number;
  monthlyRent: number;
  otherMonthlyIncome: number;
  vacancyRatePct: number;
  annualPropertyTax: number;
  annualInsurance: number;
  maintenancePctEgi: number;
  capExPctEgi: number;
  managementPctEgi: number;
  monthlyHoaAndUtils: number;
  holdYears: number;
  rentGrowthPct: number;
  expenseGrowthPct: number;
  appreciationPct: number;
  sellingCostsPct: number;
  buildingValueSharePct: number;
  depreciationYears: number;
  marginalTaxRatePct: number;
  arv: number;
  refiLtvPct: number;
  refiRatePct: number;
  refiClosingPct: number;
}

export const RENTAL_PRESETS: RentalPreset[] = [
  {
    id: 'us_sfh',
    currency: 'USD',
    purchasePrice: 300000,
    closingCostsPct: 3.0,
    rehabCosts: 5000,
    downPaymentPct: 20,
    interestRatePct: 6.5,
    loanTermYears: 30,
    monthlyRent: 2600,
    otherMonthlyIncome: 0,
    vacancyRatePct: 5.0,
    annualPropertyTax: 3600,
    annualInsurance: 1400,
    maintenancePctEgi: 5.0,
    capExPctEgi: 5.0,
    managementPctEgi: 8.0,
    monthlyHoaAndUtils: 0,
    holdYears: 10,
    rentGrowthPct: 3.0,
    expenseGrowthPct: 2.5,
    appreciationPct: 3.5,
    sellingCostsPct: 6.0,
    buildingValueSharePct: 80,
    depreciationYears: 27.5,
    marginalTaxRatePct: 24,
    arv: 335000,
    refiLtvPct: 75,
    refiRatePct: 6.5,
    refiClosingPct: 2.0,
  },
  {
    id: 'us_brrrr',
    currency: 'USD',
    purchasePrice: 200000,
    closingCostsPct: 3.0,
    rehabCosts: 45000,
    downPaymentPct: 20,
    interestRatePct: 7.0,
    loanTermYears: 30,
    monthlyRent: 2500,
    otherMonthlyIncome: 0,
    vacancyRatePct: 5.0,
    annualPropertyTax: 3000,
    annualInsurance: 1200,
    maintenancePctEgi: 5.0,
    capExPctEgi: 5.0,
    managementPctEgi: 8.0,
    monthlyHoaAndUtils: 0,
    holdYears: 10,
    rentGrowthPct: 3.0,
    expenseGrowthPct: 2.5,
    appreciationPct: 3.5,
    sellingCostsPct: 6.0,
    buildingValueSharePct: 80,
    depreciationYears: 27.5,
    marginalTaxRatePct: 24,
    arv: 325000,
    refiLtvPct: 75,
    refiRatePct: 6.5,
    refiClosingPct: 2.0,
  },
  {
    id: 'dach_afa',
    currency: 'EUR',
    purchasePrice: 320000,
    closingCostsPct: 10.0,
    rehabCosts: 5000,
    downPaymentPct: 20,
    interestRatePct: 3.85,
    loanTermYears: 30,
    monthlyRent: 1650,
    otherMonthlyIncome: 50,
    vacancyRatePct: 3.0,
    annualPropertyTax: 450,
    annualInsurance: 300,
    maintenancePctEgi: 5.0,
    capExPctEgi: 4.0,
    managementPctEgi: 3.0,
    monthlyHoaAndUtils: 60,
    holdYears: 10,
    rentGrowthPct: 2.5,
    expenseGrowthPct: 2.0,
    appreciationPct: 2.5,
    sellingCostsPct: 3.5,
    buildingValueSharePct: 80,
    depreciationYears: 50,
    marginalTaxRatePct: 35,
    arv: 350000,
    refiLtvPct: 75,
    refiRatePct: 3.85,
    refiClosingPct: 1.5,
  },
  {
    id: 'fr_lmnp',
    currency: 'EUR',
    purchasePrice: 240000,
    closingCostsPct: 8.0,
    rehabCosts: 8000,
    downPaymentPct: 20,
    interestRatePct: 3.6,
    loanTermYears: 25,
    monthlyRent: 1350,
    otherMonthlyIncome: 0,
    vacancyRatePct: 4.0,
    annualPropertyTax: 1100,
    annualInsurance: 360,
    maintenancePctEgi: 5.0,
    capExPctEgi: 4.0,
    managementPctEgi: 7.0,
    monthlyHoaAndUtils: 50,
    holdYears: 10,
    rentGrowthPct: 2.5,
    expenseGrowthPct: 2.0,
    appreciationPct: 2.5,
    sellingCostsPct: 5.0,
    buildingValueSharePct: 85,
    depreciationYears: 30,
    marginalTaxRatePct: 30,
    arv: 270000,
    refiLtvPct: 75,
    refiRatePct: 3.6,
    refiClosingPct: 1.5,
  },
];

export interface RentalInputs {
  purchasePrice: number;
  closingCostsPct: number;
  rehabCosts: number;
  downPaymentPct: number;
  interestRatePct: number;
  loanTermYears: number;
  monthlyRent: number;
  otherMonthlyIncome: number;
  vacancyRatePct: number;
  annualPropertyTax: number;
  annualInsurance: number;
  maintenancePctEgi: number;
  capExPctEgi: number;
  managementPctEgi: number;
  monthlyHoaAndUtils: number;
  holdYears: number;
  rentGrowthPct: number;
  expenseGrowthPct: number;
  appreciationPct: number;
  sellingCostsPct: number;
  buildingValueSharePct: number;
  depreciationYears: number;
  marginalTaxRatePct: number;
  arv: number;
  refiLtvPct: number;
  refiRatePct: number;
  refiClosingPct: number;
}

export interface RentalYearRow {
  year: number;
  egi: number;
  opEx: number;
  noi: number;
  debtService: number;
  cashFlow: number;
  cumCashFlow: number;
  principalPaydown: number;
  interestPaid: number;
  loanBalance: number;
  propertyValue: number;
  netEquity: number;
  depreciationDeduction: number;
  taxImpact: number; // positive = tax shield saved, negative = tax owed
  totalWealthCreated: number;
}

export interface BrrrrResult {
  arv: number;
  refiLoanAmount: number;
  refiClosingCosts: number;
  cashOutNet: number;
  cashLeftInDeal: number;
  excessCashPulledOut: number;
  postRefiMonthlyPI: number;
  postRefiMonthlyCashFlow: number;
  postRefiDscr: number;
  postRefiCoCPct: number; // Infinity when cashLeftInDeal === 0 and positive CF
  isInfiniteReturn: boolean;
}

export interface RentalAnalysisResult {
  valid: boolean;
  purchasePrice: number;
  closingCosts: number;
  rehabCosts: number;
  downPayment: number;
  loanAmount: number;
  totalCashInvested: number;
  allInBasis: number;
  grossScheduledMonthly: number;
  vacancyLossMonthly: number;
  egiMonthly: number;
  monthlyPropertyTax: number;
  monthlyInsurance: number;
  monthlyMaintenance: number;
  monthlyCapEx: number;
  monthlyManagement: number;
  monthlyHoaAndUtils: number;
  totalOpExMonthly: number;
  opExRatioPct: number;
  noiMonthly: number;
  noiAnnual: number;
  monthlyMortgagePI: number;
  annualDebtService: number;
  cashFlowMonthly: number;
  cashFlowAnnual: number;
  capRatePurchasePct: number;
  capRateAllInPct: number;
  cashOnCashPct: number;
  dscr: number;
  dscrTier: DscrTier;
  grm: number;
  onePercentRulePct: number;
  breakEvenOccupancyPct: number;
  annualDepreciation: number;
  year1TaxImpact: number;
  // Multi-Year Projection Summary
  holdYears: number;
  exitPropertyValue: number;
  exitLoanBalance: number;
  exitSellingCosts: number;
  netSaleProceeds: number;
  totalCumCashFlow: number;
  totalPrincipalPaidDown: number;
  totalAppreciationGain: number;
  totalProfit: number;
  equityMultiple: number;
  annualizedIrrPct: number;
  schedule: RentalYearRow[];
  brrrr: BrrrrResult;
}

function clamp(v: number, min: number, max: number): number {
  const n = Number.isFinite(v) ? v : min;
  return Math.min(max, Math.max(min, n));
}

function calcMonthlyPI(principal: number, ratePct: number, years: number): number {
  const n = Math.round(years * 12);
  if (principal <= 0 || n <= 0) return 0;
  const r = ratePct / 100 / 12;
  if (r <= 1e-10) return principal / n;
  const f = Math.pow(1 + r, n);
  return (principal * (r * f)) / (f - 1);
}

function solveAnnualIrr(cashFlows: number[]): number {
  // NPV(r) = sum CF_t / (1 + r)^t
  const npv = (r: number) => {
    let sum = 0;
    for (let t = 0; t < cashFlows.length; t++) {
      sum += cashFlows[t] / Math.pow(1 + r, t);
    }
    return sum;
  };
  let low = -0.85;
  let high = 3.0;
  // Bracket search
  const steps = 120;
  let found = false;
  for (let i = 0; i < steps; i++) {
    const a = -0.85 + (3.85 * i) / steps;
    const b = -0.85 + (3.85 * (i + 1)) / steps;
    const fa = npv(a);
    const fb = npv(b);
    if (!Number.isFinite(fa) || !Number.isFinite(fb)) continue;
    if ((fa >= 0 && fb <= 0) || (fa <= 0 && fb >= 0)) {
      low = a;
      high = b;
      found = true;
      break;
    }
  }
  if (!found) return 0;
  let fLow = npv(low);
  for (let iter = 0; iter < 80; iter++) {
    const mid = (low + high) / 2;
    const fMid = npv(mid);
    if (Math.abs(fMid) < 1e-5 || Math.abs(high - low) < 1e-9) return mid * 100;
    if ((fLow >= 0 && fMid >= 0) || (fLow <= 0 && fMid <= 0)) {
      low = mid;
      fLow = fMid;
    } else {
      high = mid;
    }
  }
  return ((low + high) / 2) * 100;
}

export function analyzeRentalProperty(inputs: RentalInputs): RentalAnalysisResult {
  const purchasePrice = clamp(inputs.purchasePrice, 0, 1e9);
  const closingCostsPct = clamp(inputs.closingCostsPct, 0, 25);
  const rehabCosts = clamp(inputs.rehabCosts, 0, 1e8);
  const downPaymentPct = clamp(inputs.downPaymentPct, 0, 100);
  const interestRatePct = clamp(inputs.interestRatePct, 0, 25);
  const loanTermYears = Math.round(clamp(inputs.loanTermYears, 5, 40));
  const monthlyRent = clamp(inputs.monthlyRent, 0, 1e7);
  const otherMonthlyIncome = clamp(inputs.otherMonthlyIncome, 0, 1e6);
  const vacancyRatePct = clamp(inputs.vacancyRatePct, 0, 50);
  const annualPropertyTax = clamp(inputs.annualPropertyTax, 0, 1e7);
  const annualInsurance = clamp(inputs.annualInsurance, 0, 1e6);
  const maintenancePctEgi = clamp(inputs.maintenancePctEgi, 0, 40);
  const capExPctEgi = clamp(inputs.capExPctEgi, 0, 40);
  const managementPctEgi = clamp(inputs.managementPctEgi, 0, 30);
  const monthlyHoaAndUtils = clamp(inputs.monthlyHoaAndUtils, 0, 1e5);

  const holdYears = Math.round(clamp(inputs.holdYears, 1, 30));
  const rentGrowthPct = clamp(inputs.rentGrowthPct, -10, 20);
  const expenseGrowthPct = clamp(inputs.expenseGrowthPct, -10, 20);
  const appreciationPct = clamp(inputs.appreciationPct, -10, 20);
  const sellingCostsPct = clamp(inputs.sellingCostsPct, 0, 15);
  const buildingValueSharePct = clamp(inputs.buildingValueSharePct, 0, 100);
  const depreciationYears = clamp(inputs.depreciationYears, 5, 60);
  const marginalTaxRatePct = clamp(inputs.marginalTaxRatePct, 0, 60);

  const arv = clamp(inputs.arv, 0, 1e9);
  const refiLtvPct = clamp(inputs.refiLtvPct, 10, 95);
  const refiRatePct = clamp(inputs.refiRatePct, 0, 25);
  const refiClosingPct = clamp(inputs.refiClosingPct, 0, 10);

  if (purchasePrice <= 0) {
    return {
      valid: false,
      purchasePrice: 0, closingCosts: 0, rehabCosts: 0, downPayment: 0, loanAmount: 0,
      totalCashInvested: 0, allInBasis: 0, grossScheduledMonthly: 0, vacancyLossMonthly: 0,
      egiMonthly: 0, monthlyPropertyTax: 0, monthlyInsurance: 0, monthlyMaintenance: 0,
      monthlyCapEx: 0, monthlyManagement: 0, monthlyHoaAndUtils: 0, totalOpExMonthly: 0,
      opExRatioPct: 0, noiMonthly: 0, noiAnnual: 0, monthlyMortgagePI: 0, annualDebtService: 0,
      cashFlowMonthly: 0, cashFlowAnnual: 0, capRatePurchasePct: 0, capRateAllInPct: 0,
      cashOnCashPct: 0, dscr: 0, dscrTier: 'negative', grm: 0, onePercentRulePct: 0,
      breakEvenOccupancyPct: 0, annualDepreciation: 0, year1TaxImpact: 0,
      holdYears, exitPropertyValue: 0, exitLoanBalance: 0, exitSellingCosts: 0,
      netSaleProceeds: 0, totalCumCashFlow: 0, totalPrincipalPaidDown: 0,
      totalAppreciationGain: 0, totalProfit: 0, equityMultiple: 0, annualizedIrrPct: 0,
      schedule: [],
      brrrr: {
        arv: 0, refiLoanAmount: 0, refiClosingCosts: 0, cashOutNet: 0, cashLeftInDeal: 0,
        excessCashPulledOut: 0, postRefiMonthlyPI: 0, postRefiMonthlyCashFlow: 0,
        postRefiDscr: 0, postRefiCoCPct: 0, isInfiniteReturn: false,
      },
    };
  }

  const downPayment = (purchasePrice * downPaymentPct) / 100;
  const loanAmount = Math.max(0, purchasePrice - downPayment);
  const closingCosts = (purchasePrice * closingCostsPct) / 100;
  const totalCashInvested = downPayment + closingCosts + rehabCosts;
  const allInBasis = purchasePrice + closingCosts + rehabCosts;

  const grossScheduledMonthly = monthlyRent + otherMonthlyIncome;
  const vacancyLossMonthly = grossScheduledMonthly * (vacancyRatePct / 100);
  const egiMonthly = grossScheduledMonthly - vacancyLossMonthly;

  const monthlyPropertyTax = annualPropertyTax / 12;
  const monthlyInsurance = annualInsurance / 12;
  // Institutional standard: percentage reserves & management fee apply to Effective Gross Income (collected rent)
  const monthlyMaintenance = egiMonthly * (maintenancePctEgi / 100);
  const monthlyCapEx = egiMonthly * (capExPctEgi / 100);
  const monthlyManagement = egiMonthly * (managementPctEgi / 100);

  const totalOpExMonthly =
    monthlyPropertyTax +
    monthlyInsurance +
    monthlyMaintenance +
    monthlyCapEx +
    monthlyManagement +
    monthlyHoaAndUtils;

  const opExRatioPct = egiMonthly > 0 ? (totalOpExMonthly / egiMonthly) * 100 : 0;
  const noiMonthly = egiMonthly - totalOpExMonthly;
  const noiAnnual = noiMonthly * 12;

  const monthlyMortgagePI = calcMonthlyPI(loanAmount, interestRatePct, loanTermYears);
  const annualDebtService = monthlyMortgagePI * 12;

  const cashFlowMonthly = noiMonthly - monthlyMortgagePI;
  const cashFlowAnnual = cashFlowMonthly * 12;

  const capRatePurchasePct = (noiAnnual / purchasePrice) * 100;
  const capRateAllInPct = allInBasis > 0 ? (noiAnnual / allInBasis) * 100 : capRatePurchasePct;
  const cashOnCashPct = totalCashInvested > 0 ? (cashFlowAnnual / totalCashInvested) * 100 : 0;

  const dscr = annualDebtService > 0 ? noiAnnual / annualDebtService : 9.99;
  const dscrTier: DscrTier = dscr >= 1.25 ? 'strong' : dscr >= 1.0 ? 'tight' : 'negative';

  const grossScheduledAnnual = grossScheduledMonthly * 12;
  const grm = grossScheduledAnnual > 0 ? purchasePrice / grossScheduledAnnual : 0;
  const onePercentRulePct = (monthlyRent / purchasePrice) * 100;
  const breakEvenOccupancyPct =
    grossScheduledAnnual > 0 ? ((totalOpExMonthly * 12 + annualDebtService) / grossScheduledAnnual) * 100 : 0;

  const depreciableBasis = (purchasePrice * buildingValueSharePct) / 100 + rehabCosts;
  const annualDepreciation = depreciationYears > 0 ? depreciableBasis / depreciationYears : 0;

  // Multi-Year Projection (exact month-by-month mortgage amortization + growth)
  const rMonth = interestRatePct / 100 / 12;
  let bal = loanAmount;
  let cumCashFlow = 0;
  let totalPrincipalPaidDown = 0;
  let year1TaxImpact = 0;

  const schedule: RentalYearRow[] = [];
  const irrCashFlows: number[] = [-totalCashInvested];

  for (let yr = 1; yr <= holdYears; yr++) {
    const rentFactor = Math.pow(1 + rentGrowthPct / 100, yr - 1);
    const expFactor = Math.pow(1 + expenseGrowthPct / 100, yr - 1);

    const yrEgi = egiMonthly * 12 * rentFactor;
    const fixedExpYr = (annualPropertyTax + annualInsurance + monthlyHoaAndUtils * 12) * expFactor;
    const pctExpYr = yrEgi * ((maintenancePctEgi + capExPctEgi + managementPctEgi) / 100);
    const yrOpEx = fixedExpYr + pctExpYr;
    const yrNoi = yrEgi - yrOpEx;

    let yrPrin = 0;
    let yrInt = 0;
    let yrDebt = 0;
    for (let m = 0; m < 12; m++) {
      if (bal > 0.01 && (yr - 1) * 12 + m < loanTermYears * 12) {
        const interest = bal * rMonth;
        const pmt = Math.min(bal + interest, monthlyMortgagePI);
        const prin = Math.max(0, pmt - interest);
        bal = Math.max(0, bal - prin);
        yrInt += interest;
        yrPrin += prin;
        yrDebt += pmt;
      }
    }

    const yrCf = yrNoi - yrDebt;
    cumCashFlow += yrCf;
    totalPrincipalPaidDown += yrPrin;

    const propertyValue = purchasePrice * Math.pow(1 + appreciationPct / 100, yr);
    const netEquity = propertyValue - bal;
    const depThisYear = yr <= depreciationYears ? annualDepreciation : 0;
    const taxableIncome = yrNoi - yrInt - depThisYear;
    // Negative taxable income = paper loss tax shield (positive cash tax benefit); positive = tax owed (negative)
    const taxImpact = -taxableIncome * (marginalTaxRatePct / 100);
    if (yr === 1) year1TaxImpact = taxImpact;

    const estNetExit = propertyValue * (1 - sellingCostsPct / 100) - bal;
    const totalWealthCreated = cumCashFlow + estNetExit - totalCashInvested;

    schedule.push({
      year: yr,
      egi: yrEgi,
      opEx: yrOpEx,
      noi: yrNoi,
      debtService: yrDebt,
      cashFlow: yrCf,
      cumCashFlow,
      principalPaydown: yrPrin,
      interestPaid: yrInt,
      loanBalance: bal,
      propertyValue,
      netEquity,
      depreciationDeduction: depThisYear,
      taxImpact,
      totalWealthCreated,
    });

    if (yr < holdYears) {
      irrCashFlows.push(yrCf);
    } else {
      const sellCost = propertyValue * (sellingCostsPct / 100);
      const netSale = propertyValue - sellCost - bal;
      irrCashFlows.push(yrCf + netSale);
    }
  }

  const lastRow = schedule[schedule.length - 1];
  const exitPropertyValue = lastRow.propertyValue;
  const exitLoanBalance = lastRow.loanBalance;
  const exitSellingCosts = exitPropertyValue * (sellingCostsPct / 100);
  const netSaleProceeds = exitPropertyValue - exitSellingCosts - exitLoanBalance;
  const totalAppreciationGain = exitPropertyValue - purchasePrice;
  const totalProfit = cumCashFlow + netSaleProceeds - totalCashInvested;
  const equityMultiple = totalCashInvested > 0 ? (cumCashFlow + netSaleProceeds) / totalCashInvested : 0;
  const annualizedIrrPct = totalCashInvested > 0 ? solveAnnualIrr(irrCashFlows) : 0;

  // Mode 3: BRRRR Cash-Out Refinance Analysis
  const refiLoanAmount = arv * (refiLtvPct / 100);
  const refiClosingCosts = refiLoanAmount * (refiClosingPct / 100);
  const cashOutNet = refiLoanAmount - loanAmount - refiClosingCosts;
  const cashLeftInDeal = Math.max(0, totalCashInvested - cashOutNet);
  const excessCashPulledOut = Math.max(0, cashOutNet - totalCashInvested);
  const postRefiMonthlyPI = calcMonthlyPI(refiLoanAmount, refiRatePct, loanTermYears);
  const postRefiMonthlyCashFlow = noiMonthly - postRefiMonthlyPI;
  const postRefiAnnualDebt = postRefiMonthlyPI * 12;
  const postRefiDscr = postRefiAnnualDebt > 0 ? noiAnnual / postRefiAnnualDebt : 9.99;
  const isInfiniteReturn = cashLeftInDeal <= 0.01 && postRefiMonthlyCashFlow > 0;
  const postRefiCoCPct = isInfiniteReturn
    ? Infinity
    : cashLeftInDeal > 0
      ? ((postRefiMonthlyCashFlow * 12) / cashLeftInDeal) * 100
      : 0;

  return {
    valid: true,
    purchasePrice,
    closingCosts,
    rehabCosts,
    downPayment,
    loanAmount,
    totalCashInvested,
    allInBasis,
    grossScheduledMonthly,
    vacancyLossMonthly,
    egiMonthly,
    monthlyPropertyTax,
    monthlyInsurance,
    monthlyMaintenance,
    monthlyCapEx,
    monthlyManagement,
    monthlyHoaAndUtils,
    totalOpExMonthly,
    opExRatioPct,
    noiMonthly,
    noiAnnual,
    monthlyMortgagePI,
    annualDebtService,
    cashFlowMonthly,
    cashFlowAnnual,
    capRatePurchasePct,
    capRateAllInPct,
    cashOnCashPct,
    dscr,
    dscrTier,
    grm,
    onePercentRulePct,
    breakEvenOccupancyPct,
    annualDepreciation,
    year1TaxImpact,
    holdYears,
    exitPropertyValue,
    exitLoanBalance,
    exitSellingCosts,
    netSaleProceeds,
    totalCumCashFlow: cumCashFlow,
    totalPrincipalPaidDown,
    totalAppreciationGain,
    totalProfit,
    equityMultiple,
    annualizedIrrPct,
    schedule,
    brrrr: {
      arv,
      refiLoanAmount,
      refiClosingCosts,
      cashOutNet,
      cashLeftInDeal,
      excessCashPulledOut,
      postRefiMonthlyPI,
      postRefiMonthlyCashFlow,
      postRefiDscr,
      postRefiCoCPct,
      isInfiniteReturn,
    },
  };
}

function escapeCsvCell(v: string | number): string {
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function generateRentalCsv(result: RentalAnalysisResult, headers: string[]): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.year,
        row.egi.toFixed(2),
        row.opEx.toFixed(2),
        row.noi.toFixed(2),
        row.debtService.toFixed(2),
        row.cashFlow.toFixed(2),
        row.principalPaydown.toFixed(2),
        row.loanBalance.toFixed(2),
        row.propertyValue.toFixed(2),
        row.netEquity.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
