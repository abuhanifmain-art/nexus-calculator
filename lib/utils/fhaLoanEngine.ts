/**
 * Pure TypeScript FHA Mortgage Engine (2026 HUD Limits & Mortgagee Letter 2023-05 MIP Matrix)
 * Zero external dependencies — auto-resolves HUD 8-cell Annual MIP schedule (15-yr vs 30-yr,
 * $726,200 breakpoint, LTV tiers), 1.75% UFMIP (financed vs cash), 11-year vs life-of-loan MIP
 * duration, 2026 1–4 unit FHA statutory limits ($541,287 floor to $1,249,125 ceiling),
 * FHA vs. Conventional (3%/5% PMI) crossover comparator, 31%/43% DTI & FICO qualification,
 * and RFC-4180 CSV exporter.
 */

export type FhaMode = "payment" | "compare" | "qualify";
export type PropertyUnits = 1 | 2 | 3 | 4;

/** Official 2026 HUD/FHA Statutory Loan Limits & Mortgagee Letter 2023-05 Rules */
export const FHA_2026_LIMITS = {
  ufmipPct: 1.75,
  mipLoanBreakpoint: 726200,
  mipCancelMonthsOver10Down: 132, // 11 years when LTV <= 90%
  minFico35Down: 580,
  minFico10Down: 500,
  floorByUnits: {
    1: 541287,
    2: 693050,
    3: 837700,
    4: 1041125,
  } as Record<PropertyUnits, number>,
  ceilingByUnits: {
    1: 1249125,
    2: 1599375,
    3: 1933200,
    4: 2402625,
  } as Record<PropertyUnits, number>,
  standardFrontEndDtiPct: 31,
  standardBackEndDtiPct: 43,
  ausMaxBackEndDtiPct: 56.9,
} as const;

export interface FhaLoanInput {
  homePrice: number;
  downPaymentPct: number;
  interestRatePct: number;
  loanTermYears: number;
  financeUfmip: boolean;
  autoHudMip: boolean;
  customAnnualMipPct: number;
  annualPropertyTax: number;
  annualHomeInsurance: number;
  monthlyHoa: number;
  closingCostsPct: number;
  propertyUnits: PropertyUnits;
}

export interface FhaYearlyPoint {
  year: number;
  endingBalance: number;
  cumInterest: number;
  cumMip: number;
  cumTotalPaid: number;
  mipActive: boolean;
}

export interface FhaLoanResult {
  homePrice: number;
  downPaymentPct: number;
  downPaymentAmount: number;
  baseLoanAmount: number;
  ltvPct: number;
  upfrontMipAmount: number;
  totalFinancedLoan: number;
  closingCostsAmount: number;
  cashToClose: number;
  appliedAnnualMipPct: number;
  mipDurationMonths: number;
  mipIsLifeOfLoan: boolean;
  monthlyPI: number;
  monthlyMip: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  initialMonthlyTotal: number;
  postMipMonthlyTotal: number;
  totalMonthlyMipPaid: number;
  totalAllMipPaid: number;
  totalLoanInterest: number;
  totalLifetimeCost: number;
  floorLimit: number;
  ceilingLimit: number;
  limitStatus: "within_floor" | "high_cost_only" | "exceeds_ceiling";
  yearlySeries: FhaYearlyPoint[];
}

export interface FhaVsConvInput {
  homePrice: number;
  fhaDownPct: number;
  fhaRatePct: number;
  convDownPct: number;
  convRatePct: number;
  convPmiAnnualPct: number;
  loanTermYears: number;
  annualPropertyTax: number;
  annualHomeInsurance: number;
  monthlyHoa: number;
  closingCostsPct: number;
}

export interface FhaVsConvResult {
  fhaInitialMonthly: number;
  convInitialMonthly: number;
  fhaCashToClose: number;
  convCashToClose: number;
  convPmiDropOffMonth: number | null;
  fha5YrCost: number;
  conv5YrCost: number;
  fha10YrCost: number;
  conv10YrCost: number;
  fhaLifetimeCost: number;
  convLifetimeCost: number;
  convLifetimeSavings: number;
  crossoverMonth: number | null;
  fhaYearlyCum: number[];
  convYearlyCum: number[];
}

export interface FhaQualificationInput {
  grossAnnualIncome: number;
  monthlyOtherDebts: number;
  creditScore: number;
  fhaMonthlyHousing: number;
  interestRatePct: number;
  loanTermYears: number;
  downPaymentPct: number;
  annualPropertyTax: number;
  annualHomeInsurance: number;
  monthlyHoa: number;
}

export interface FhaQualificationResult {
  creditTier: "min_3_5" | "min_10" | "ineligible";
  minRequiredDownPct: number | null;
  frontEndDtiPct: number;
  backEndDtiPct: number;
  dtiStatus: "standard_pass" | "aus_compensating" | "high_risk";
  maxHousingAt31Pct: number;
  maxHousingAt43BackEnd: number;
  bindingMaxHousingStandard: number;
  estimatedMaxHomePriceStandard: number;
}

export interface FhaPreset {
  id: string;
  input: FhaLoanInput;
  convDownPct: number;
  convRatePct: number;
  convPmiAnnualPct: number;
  grossAnnualIncome: number;
  monthlyOtherDebts: number;
  creditScore: number;
}

export const FHA_PRESETS: FhaPreset[] = [
  {
    id: "fha_35_standard",
    input: {
      homePrice: 375000,
      downPaymentPct: 3.5,
      interestRatePct: 6.125,
      loanTermYears: 30,
      financeUfmip: true,
      autoHudMip: true,
      customAnnualMipPct: 0.55,
      annualPropertyTax: 4200,
      annualHomeInsurance: 1500,
      monthlyHoa: 0,
      closingCostsPct: 3.0,
      propertyUnits: 1,
    },
    convDownPct: 5.0,
    convRatePct: 6.625,
    convPmiAnnualPct: 0.85,
    grossAnnualIncome: 92000,
    monthlyOtherDebts: 450,
    creditScore: 660,
  },
  {
    id: "fha_10_drop11",
    input: {
      homePrice: 425000,
      downPaymentPct: 10.0,
      interestRatePct: 6.125,
      loanTermYears: 30,
      financeUfmip: true,
      autoHudMip: true,
      customAnnualMipPct: 0.5,
      annualPropertyTax: 4800,
      annualHomeInsurance: 1650,
      monthlyHoa: 50,
      closingCostsPct: 3.0,
      propertyUnits: 1,
    },
    convDownPct: 10.0,
    convRatePct: 6.625,
    convPmiAnnualPct: 0.65,
    grossAnnualIncome: 110000,
    monthlyOtherDebts: 500,
    creditScore: 620,
  },
  {
    id: "fha_15yr_lowmip",
    input: {
      homePrice: 350000,
      downPaymentPct: 10.0,
      interestRatePct: 5.625,
      loanTermYears: 15,
      financeUfmip: true,
      autoHudMip: true,
      customAnnualMipPct: 0.15,
      annualPropertyTax: 3900,
      annualHomeInsurance: 1400,
      monthlyHoa: 0,
      closingCostsPct: 3.0,
      propertyUnits: 1,
    },
    convDownPct: 10.0,
    convRatePct: 6.0,
    convPmiAnnualPct: 0.45,
    grossAnnualIncome: 125000,
    monthlyOtherDebts: 400,
    creditScore: 700,
  },
  {
    id: "fha_highcost_2026",
    input: {
      homePrice: 780000,
      downPaymentPct: 3.5,
      interestRatePct: 6.25,
      loanTermYears: 30,
      financeUfmip: true,
      autoHudMip: true,
      customAnnualMipPct: 0.75,
      annualPropertyTax: 9200,
      annualHomeInsurance: 2400,
      monthlyHoa: 150,
      closingCostsPct: 2.5,
      propertyUnits: 1,
    },
    convDownPct: 5.0,
    convRatePct: 6.75,
    convPmiAnnualPct: 0.85,
    grossAnnualIncome: 215000,
    monthlyOtherDebts: 900,
    creditScore: 680,
  },
];

export function calcMonthlyPI(principal: number, annualRatePct: number, months: number): number {
  const P = Math.max(0, principal);
  const n = Math.max(1, Math.round(months));
  if (P <= 0) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return P / n;
  const f = Math.pow(1 + r, n);
  return (P * r * f) / (f - 1);
}

/** Official HUD Mortgagee Letter 2023-05 Annual MIP Rate Lookup (Active 2026) */
export function resolveHudAnnualMipRatePct(
  baseLoanAmount: number,
  ltvPct: number,
  termYears: number
): number {
  const highBalance = baseLoanAmount > FHA_2026_LIMITS.mipLoanBreakpoint;
  if (termYears <= 15) {
    if (!highBalance) {
      return ltvPct <= 90.001 ? 0.15 : 0.4;
    }
    if (ltvPct <= 78.001) return 0.15;
    return ltvPct <= 90.001 ? 0.4 : 0.65;
  }
  // Term > 15 years (e.g. 20, 25, 30)
  if (!highBalance) {
    return ltvPct <= 95.001 ? 0.5 : 0.55;
  }
  return ltvPct <= 95.001 ? 0.7 : 0.75;
}

/**
 * Mode 1: Deterministic FHA Payment, HUD Auto-MIP, 11-Year Drop-Off & 2026 Limit Check.
 */
export function calculateFhaLoan(input: FhaLoanInput): FhaLoanResult {
  const price = Math.max(10000, input.homePrice);
  const dpPct = Math.max(0, Math.min(95, input.downPaymentPct));
  const rate = Math.max(0, Math.min(20, input.interestRatePct));
  const termYears = Math.max(5, Math.min(30, Math.round(input.loanTermYears)));
  const n = termYears * 12;

  const downPaymentAmount = price * (dpPct / 100);
  const baseLoanAmount = Math.max(0, price - downPaymentAmount);
  const ltvPct = price > 0 ? (baseLoanAmount / price) * 100 : 0;

  const upfrontMipAmount = baseLoanAmount * (FHA_2026_LIMITS.ufmipPct / 100);
  const totalFinancedLoan = input.financeUfmip ? baseLoanAmount + upfrontMipAmount : baseLoanAmount;
  const closingCostsAmount = price * (Math.max(0, Math.min(15, input.closingCostsPct)) / 100);
  const cashToClose =
    downPaymentAmount + closingCostsAmount + (input.financeUfmip ? 0 : upfrontMipAmount);

  const appliedAnnualMipPct = input.autoHudMip
    ? resolveHudAnnualMipRatePct(baseLoanAmount, ltvPct, termYears)
    : Math.max(0, Math.min(3, input.customAnnualMipPct));

  const mipIsLifeOfLoan = ltvPct > 90.001;
  const mipDurationMonths = mipIsLifeOfLoan
    ? n
    : Math.min(n, FHA_2026_LIMITS.mipCancelMonthsOver10Down);

  const monthlyPI = calcMonthlyPI(totalFinancedLoan, rate, n);
  const monthlyMip = (baseLoanAmount * (appliedAnnualMipPct / 100)) / 12;
  const monthlyTax = Math.max(0, input.annualPropertyTax) / 12;
  const monthlyInsurance = Math.max(0, input.annualHomeInsurance) / 12;
  const monthlyHoa = Math.max(0, input.monthlyHoa);

  const initialMonthlyTotal = monthlyPI + monthlyMip + monthlyTax + monthlyInsurance + monthlyHoa;
  const postMipMonthlyTotal = monthlyPI + monthlyTax + monthlyInsurance + monthlyHoa;

  const r = rate / 100 / 12;
  let bal = totalFinancedLoan;
  let cumInt = 0;
  let cumMip = upfrontMipAmount;
  let cumPaid = cashToClose;
  const yearlySeries: FhaYearlyPoint[] = [];

  for (let m = 1; m <= n; m++) {
    const interest = bal * r;
    const princ = Math.min(bal, Math.max(0, monthlyPI - interest));
    bal = Math.max(0, bal - princ);
    const activeMip = m <= mipDurationMonths ? monthlyMip : 0;
    cumInt += interest;
    cumMip += activeMip;
    cumPaid += monthlyPI + activeMip + monthlyTax + monthlyInsurance + monthlyHoa;

    if (m % 12 === 0 || m === n) {
      yearlySeries.push({
        year: Math.ceil(m / 12),
        endingBalance: bal,
        cumInterest: cumInt,
        cumMip,
        cumTotalPaid: cumPaid,
        mipActive: m <= mipDurationMonths,
      });
    }
  }

  const totalMonthlyMipPaid = monthlyMip * mipDurationMonths;
  const totalAllMipPaid = upfrontMipAmount + totalMonthlyMipPaid;
  const totalLoanInterest = cumInt;
  const totalLifetimeCost = cashToClose + monthlyPI * n + totalMonthlyMipPaid;

  const floorLimit = FHA_2026_LIMITS.floorByUnits[input.propertyUnits] ?? 541287;
  const ceilingLimit = FHA_2026_LIMITS.ceilingByUnits[input.propertyUnits] ?? 1249125;
  const limitStatus: FhaLoanResult["limitStatus"] =
    baseLoanAmount <= floorLimit
      ? "within_floor"
      : baseLoanAmount <= ceilingLimit
      ? "high_cost_only"
      : "exceeds_ceiling";

  return {
    homePrice: price,
    downPaymentPct: dpPct,
    downPaymentAmount,
    baseLoanAmount,
    ltvPct,
    upfrontMipAmount,
    totalFinancedLoan,
    closingCostsAmount,
    cashToClose,
    appliedAnnualMipPct,
    mipDurationMonths,
    mipIsLifeOfLoan,
    monthlyPI,
    monthlyMip,
    monthlyTax,
    monthlyInsurance,
    monthlyHoa,
    initialMonthlyTotal,
    postMipMonthlyTotal,
    totalMonthlyMipPaid,
    totalAllMipPaid,
    totalLoanInterest,
    totalLifetimeCost,
    floorLimit,
    ceilingLimit,
    limitStatus,
    yearlySeries,
  };
}

/**
 * Mode 2: Head-to-Head FHA vs. Conventional (PMI Auto-Drop at 78% LTV) Comparator.
 */
export function compareFhaVsConventional(input: FhaVsConvInput): FhaVsConvResult {
  const fha = calculateFhaLoan({
    homePrice: input.homePrice,
    downPaymentPct: input.fhaDownPct,
    interestRatePct: input.fhaRatePct,
    loanTermYears: input.loanTermYears,
    financeUfmip: true,
    autoHudMip: true,
    customAnnualMipPct: 0.55,
    annualPropertyTax: input.annualPropertyTax,
    annualHomeInsurance: input.annualHomeInsurance,
    monthlyHoa: input.monthlyHoa,
    closingCostsPct: input.closingCostsPct,
    propertyUnits: 1,
  });

  const price = Math.max(10000, input.homePrice);
  const termYears = Math.max(5, Math.min(30, Math.round(input.loanTermYears)));
  const n = termYears * 12;
  const convDpPct = Math.max(3, Math.min(95, input.convDownPct));
  const convDown = price * (convDpPct / 100);
  const convLoan = Math.max(0, price - convDown);
  const convCash = convDown + price * (Math.max(0, input.closingCostsPct) / 100);
  const convPI = calcMonthlyPI(convLoan, input.convRatePct, n);
  const convMonthlyPmi =
    convDpPct < 20 && input.convPmiAnnualPct > 0
      ? (convLoan * (input.convPmiAnnualPct / 100)) / 12
      : 0;
  const escrow =
    Math.max(0, input.annualPropertyTax) / 12 +
    Math.max(0, input.annualHomeInsurance) / 12 +
    Math.max(0, input.monthlyHoa);

  const convInitialMonthly = convPI + convMonthlyPmi + escrow;
  const rConv = Math.max(0, input.convRatePct) / 100 / 12;
  const dropThreshold = price * 0.78;

  let convBal = convLoan;
  let convPmiDropOffMonth: number | null = null;
  let fhaCum = fha.cashToClose;
  let convCum = convCash;
  let crossoverMonth: number | null = null;
  let fha5YrCost = 0;
  let conv5YrCost = 0;
  let fha10YrCost = 0;
  let conv10YrCost = 0;
  const fhaYearlyCum: number[] = [];
  const convYearlyCum: number[] = [];

  for (let m = 1; m <= n; m++) {
    const fhaM = fha.monthlyPI + (m <= fha.mipDurationMonths ? fha.monthlyMip : 0);
    fhaCum += fhaM;

    const pmiNow = convMonthlyPmi > 0 && convPmiDropOffMonth === null ? convMonthlyPmi : 0;
    convCum += convPI + pmiNow;

    const convInt = convBal * rConv;
    const convPrinc = Math.min(convBal, Math.max(0, convPI - convInt));
    convBal = Math.max(0, convBal - convPrinc);
    if (convMonthlyPmi > 0 && convPmiDropOffMonth === null && convBal <= dropThreshold + 0.01) {
      convPmiDropOffMonth = m;
    }

    if (crossoverMonth === null && convCum < fhaCum) {
      crossoverMonth = m;
    }
    if (m === Math.min(60, n)) {
      fha5YrCost = fhaCum;
      conv5YrCost = convCum;
    }
    if (m === Math.min(120, n)) {
      fha10YrCost = fhaCum;
      conv10YrCost = convCum;
    }
    if (m % 12 === 0 || m === n) {
      fhaYearlyCum.push(fhaCum);
      convYearlyCum.push(convCum);
    }
  }

  return {
    fhaInitialMonthly: fha.initialMonthlyTotal,
    convInitialMonthly,
    fhaCashToClose: fha.cashToClose,
    convCashToClose: convCash,
    convPmiDropOffMonth,
    fha5YrCost,
    conv5YrCost,
    fha10YrCost,
    conv10YrCost,
    fhaLifetimeCost: fhaCum,
    convLifetimeCost: convCum,
    convLifetimeSavings: fhaCum - convCum,
    crossoverMonth,
    fhaYearlyCum,
    convYearlyCum,
  };
}

/**
 * Mode 3: FHA Underwriting Qualification (FICO 580+/500–579 & 31%/43% DTI Guidelines).
 */
export function evaluateFhaQualification(input: FhaQualificationInput): FhaQualificationResult {
  const grossMonthly = Math.max(1, input.grossAnnualIncome / 12);
  const otherDebts = Math.max(0, input.monthlyOtherDebts);
  const fico = Math.round(input.creditScore);

  const creditTier: FhaQualificationResult["creditTier"] =
    fico >= FHA_2026_LIMITS.minFico35Down
      ? "min_3_5"
      : fico >= FHA_2026_LIMITS.minFico10Down
      ? "min_10"
      : "ineligible";
  const minRequiredDownPct = creditTier === "min_3_5" ? 3.5 : creditTier === "min_10" ? 10.0 : null;

  const frontEndDtiPct = (input.fhaMonthlyHousing / grossMonthly) * 100;
  const backEndDtiPct = ((input.fhaMonthlyHousing + otherDebts) / grossMonthly) * 100;

  const dtiStatus: FhaQualificationResult["dtiStatus"] =
    frontEndDtiPct <= FHA_2026_LIMITS.standardFrontEndDtiPct + 0.05 &&
    backEndDtiPct <= FHA_2026_LIMITS.standardBackEndDtiPct + 0.05
      ? "standard_pass"
      : backEndDtiPct <= FHA_2026_LIMITS.ausMaxBackEndDtiPct
      ? "aus_compensating"
      : "high_risk";

  const maxHousingAt31Pct = grossMonthly * 0.31;
  const maxHousingAt43BackEnd = Math.max(0, grossMonthly * 0.43 - otherDebts);
  const bindingMaxHousingStandard = Math.min(maxHousingAt31Pct, maxHousingAt43BackEnd);

  // Estimate max home price whose P&I + MIP + fixed tax/ins/HOA fits bindingMaxHousingStandard
  const escrow =
    Math.max(0, input.annualPropertyTax) / 12 +
    Math.max(0, input.annualHomeInsurance) / 12 +
    Math.max(0, input.monthlyHoa);
  const availableForPiMip = Math.max(0, bindingMaxHousingStandard - escrow);

  const dp = Math.max(3.5, Math.min(50, input.downPaymentPct)) / 100;
  const n = Math.max(5, Math.min(30, Math.round(input.loanTermYears))) * 12;
  const unitPiPerDollarLoan = calcMonthlyPI(1 + FHA_2026_LIMITS.ufmipPct / 100, input.interestRatePct, n);
  const estMipRate = dp >= 0.05 ? 0.005 : 0.0055;
  const monthlyPerBaseLoanDollar = unitPiPerDollarLoan + estMipRate / 12;
  const maxBaseLoan = monthlyPerBaseLoanDollar > 0 ? availableForPiMip / monthlyPerBaseLoanDollar : 0;
  const estimatedMaxHomePriceStandard = dp < 1 ? maxBaseLoan / (1 - dp) : 0;

  return {
    creditTier,
    minRequiredDownPct,
    frontEndDtiPct,
    backEndDtiPct,
    dtiStatus,
    maxHousingAt31Pct,
    maxHousingAt43BackEnd,
    bindingMaxHousingStandard,
    estimatedMaxHomePriceStandard,
  };
}

export interface FhaCsvHeaders {
  year: string;
  endingBalance: string;
  cumInterest: string;
  cumMip: string;
  cumTotalPaid: string;
  mipStatus: string;
  activeLabel: string;
  droppedLabel: string;
}

function escapeCsv(v: string | number): string {
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generateFhaCsv(result: FhaLoanResult, headers: FhaCsvHeaders): string {
  const rows: string[] = [
    [
      headers.year,
      headers.endingBalance,
      headers.cumInterest,
      headers.cumMip,
      headers.cumTotalPaid,
      headers.mipStatus,
    ]
      .map(escapeCsv)
      .join(","),
  ];

  for (const pt of result.yearlySeries) {
    rows.push(
      [
        pt.year,
        pt.endingBalance.toFixed(2),
        pt.cumInterest.toFixed(2),
        pt.cumMip.toFixed(2),
        pt.cumTotalPaid.toFixed(2),
        pt.mipActive ? headers.activeLabel : headers.droppedLabel,
      ]
        .map(escapeCsv)
        .join(",")
    );
  }
  return rows.join("\r\n");
}
