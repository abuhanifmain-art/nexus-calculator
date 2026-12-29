export type VaLoanTab = 'purchase' | 'irrrl' | 'concessions' | 'bah';
export type VaUsage = 'first' | 'subsequent';
export type VaRegion = 'northeast' | 'midwest' | 'south' | 'west';

export interface VaLoanInput {
  // Purchase / Funding Fee
  homePrice: number;
  downPaymentPct: number;
  interestRatePct: number;
  loanTermYears: number;
  usage: VaUsage;
  isDisabilityExempt: boolean;
  rollFundingFee: boolean;
  propertyTaxRatePct: number;
  annualInsurance: number;
  monthlyHoa: number;
  closingCostsPct: number;
  // VA IRRRL Streamline Refinance
  currentLoanBalance: number;
  currentRatePct: number;
  irrrlNewRatePct: number;
  irrrlClosingCosts: number;
  irrrlRollCosts: boolean;
  // VA 4% Seller Concessions & 2-1 Buydown
  sellerConcessionPct: number;
  sellerPaysClosingCosts: number;
  use21Buydown: boolean;
  // BAH Purchasing Power & 4-Region VA Residual Income
  monthlyBah: number;
  grossMonthlyIncome: number;
  monthlyOtherDebts: number;
  region: VaRegion;
  familySize: number;
  homeSqFt: number;
}

export interface VaLoanComparisonRow {
  id: 'va' | 'va_exempt' | 'fha' | 'conv5';
  downPayment: number;
  upfrontFee: number;
  monthlyPi: number;
  monthlyMi: number;
  monthlyPiti: number;
  total5YrCost: number;
  lifetimeInterestAndFees: number;
}

export interface IrrrlCurvePoint {
  month: number;
  cumulativeNetSavings: number;
}

export interface VaLoanResult {
  // Purchase
  downPayment: number;
  baseLoanAmount: number;
  fundingFeeRatePct: number;
  fundingFeeAmount: number;
  totalLoanAmount: number;
  monthlyPi: number;
  monthlyTax: number;
  monthlyIns: number;
  monthlyHoa: number;
  totalMonthlyPiti: number;
  closingCostsAmount: number;
  cashToClose: number;
  totalInterest: number;
  // IRRRL Streamline Refinance (VA Circular 26-19-22 36-month recoupment rule)
  irrrlFundingFeeRatePct: number;
  irrrlFundingFeeAmount: number;
  irrrlTotalRefiCost: number;
  irrrlNewLoanAmount: number;
  irrrlOldMonthlyPi: number;
  irrrlNewMonthlyPi: number;
  irrrlMonthlySavings: number;
  irrrlRateDropPct: number;
  irrrlRecoupmentMonths: number | null;
  irrrlPasses36MoRule: boolean;
  irrrlPassesNtbHalfPct: boolean;
  irrrl5YrNetSavings: number;
  irrrlCurve: IrrrlCurvePoint[];
  // 4% Seller Concessions & 2-1 Buydown
  maxSellerConcessions4Pct: number;
  requestedSellerConcessions: number;
  concessionsExceed4PctCap: boolean;
  buydownYr1Payment: number;
  buydownYr2Payment: number;
  buydownYr3To30Payment: number;
  buydownSubsidyCost: number;
  netBuyerCashAfterConcessions: number;
  // BAH & Residual Income
  bahMaxLoanAmount: number;
  bahCoveragePct: number;
  vaResidualRequired: number;
  estimatedResidualIncome: number;
  passesResidualTest: boolean;
  dtiPct: number;
  // Loan Comparison
  comparisons: VaLoanComparisonRow[];
}

export interface VaLoanPreset {
  id: string;
  tab: VaLoanTab;
  input: Partial<VaLoanInput>;
}

const r2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;
const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));

function calcMonthlyPi(principal: number, annualRatePct: number, years: number): number {
  const n = Math.max(1, Math.round(years * 12));
  const r = annualRatePct / 100 / 12;
  if (principal <= 0) return 0;
  if (r <= 0) return principal / n;
  const f = Math.pow(1 + r, n);
  return (principal * (r * f)) / (f - 1);
}

/** Official 2026 38 U.S.C. § 3729 VA Purchase Funding Fee schedule */
export function get2026VaPurchaseFundingFeePct(
  downPct: number,
  usage: VaUsage,
  isDisabilityExempt: boolean
): number {
  if (isDisabilityExempt) return 0;
  if (downPct >= 10) return 1.25;
  if (downPct >= 5) return 1.5;
  return usage === 'first' ? 2.15 : 3.3;
}

/** Official VA Residual Income table (loans >= $80,000, VA Pamphlet 26-7) */
const RESIDUAL_TABLE: Record<VaRegion, [number, number, number, number, number]> = {
  northeast: [450, 755, 909, 1025, 1062],
  midwest: [441, 738, 889, 1003, 1039],
  south: [441, 738, 889, 1003, 1039],
  west: [491, 823, 990, 1117, 1158],
};

export const VA_LOAN_PRESETS: VaLoanPreset[] = [
  {
    id: 'first_zero_down',
    tab: 'purchase',
    input: {
      homePrice: 425000,
      downPaymentPct: 0,
      interestRatePct: 5.875,
      loanTermYears: 30,
      usage: 'first',
      isDisabilityExempt: false,
      rollFundingFee: true,
    },
  },
  {
    id: 'disabled_exempt',
    tab: 'purchase',
    input: {
      homePrice: 450000,
      downPaymentPct: 0,
      interestRatePct: 5.75,
      loanTermYears: 30,
      usage: 'first',
      isDisabilityExempt: true,
      rollFundingFee: true,
    },
  },
  {
    id: 'irrrl_streamline',
    tab: 'irrrl',
    input: {
      currentLoanBalance: 380000,
      currentRatePct: 6.875,
      irrrlNewRatePct: 5.75,
      irrrlClosingCosts: 3200,
      irrrlRollCosts: true,
      isDisabilityExempt: false,
    },
  },
  {
    id: 'seller_4pct_buydown',
    tab: 'concessions',
    input: {
      homePrice: 425000,
      downPaymentPct: 0,
      interestRatePct: 6.0,
      sellerConcessionPct: 4.0,
      sellerPaysClosingCosts: 6500,
      use21Buydown: true,
      isDisabilityExempt: false,
    },
  },
  {
    id: 'bah_e6_west',
    tab: 'bah',
    input: {
      monthlyBah: 3150,
      grossMonthlyIncome: 8200,
      monthlyOtherDebts: 550,
      region: 'west',
      familySize: 3,
      homeSqFt: 1900,
      interestRatePct: 5.875,
    },
  },
];

export function calculateVaLoan(raw: VaLoanInput): VaLoanResult {
  const homePrice = clamp(raw.homePrice, 50000, 5000000);
  const downPaymentPct = clamp(raw.downPaymentPct, 0, 50);
  const interestRatePct = clamp(raw.interestRatePct, 0.5, 15);
  const loanTermYears = clamp(raw.loanTermYears, 10, 30);
  const propertyTaxRatePct = clamp(raw.propertyTaxRatePct, 0, 5);
  const annualInsurance = clamp(raw.annualInsurance, 0, 20000);
  const monthlyHoa = clamp(raw.monthlyHoa, 0, 3000);
  const closingCostsPct = clamp(raw.closingCostsPct, 0, 6);

  const downPayment = homePrice * (downPaymentPct / 100);
  const baseLoanAmount = homePrice - downPayment;
  const fundingFeeRatePct = get2026VaPurchaseFundingFeePct(
    downPaymentPct,
    raw.usage,
    raw.isDisabilityExempt
  );
  const fundingFeeAmount = baseLoanAmount * (fundingFeeRatePct / 100);
  const totalLoanAmount = raw.rollFundingFee
    ? baseLoanAmount + fundingFeeAmount
    : baseLoanAmount;

  const monthlyPi = calcMonthlyPi(totalLoanAmount, interestRatePct, loanTermYears);
  const monthlyTax = (homePrice * (propertyTaxRatePct / 100)) / 12;
  const monthlyIns = annualInsurance / 12;
  const totalMonthlyPiti = monthlyPi + monthlyTax + monthlyIns + monthlyHoa;

  const closingCostsAmount = homePrice * (closingCostsPct / 100);
  const cashToClose =
    downPayment + closingCostsAmount + (raw.rollFundingFee ? 0 : fundingFeeAmount);
  const totalInterest = monthlyPi * loanTermYears * 12 - totalLoanAmount;

  // VA IRRRL Streamline Refinance
  const curBal = clamp(raw.currentLoanBalance, 50000, 5000000);
  const curRate = clamp(raw.currentRatePct, 1, 15);
  const newRate = clamp(raw.irrrlNewRatePct, 0.5, 15);
  const irrrlClosing = clamp(raw.irrrlClosingCosts, 0, 30000);
  const irrrlFundingFeeRatePct = raw.isDisabilityExempt ? 0 : 0.5;
  const irrrlFundingFeeAmount = curBal * (irrrlFundingFeeRatePct / 100);
  const irrrlTotalRefiCost = irrrlClosing + irrrlFundingFeeAmount;
  const irrrlNewLoanAmount = raw.irrrlRollCosts ? curBal + irrrlTotalRefiCost : curBal;

  const irrrlOldMonthlyPi = calcMonthlyPi(curBal, curRate, loanTermYears);
  const irrrlNewMonthlyPi = calcMonthlyPi(irrrlNewLoanAmount, newRate, loanTermYears);
  const irrrlMonthlySavings = irrrlOldMonthlyPi - irrrlNewMonthlyPi;
  const irrrlRateDropPct = curRate - newRate;
  const irrrlRecoupmentMonths =
    irrrlMonthlySavings > 0 ? irrrlTotalRefiCost / irrrlMonthlySavings : null;
  const irrrlPasses36MoRule =
    irrrlRecoupmentMonths !== null && irrrlRecoupmentMonths <= 36;
  const irrrlPassesNtbHalfPct = irrrlRateDropPct >= 0.5;
  const irrrl5YrNetSavings = irrrlMonthlySavings * 60 - irrrlTotalRefiCost;

  const irrrlCurve: IrrrlCurvePoint[] = [];
  for (let m = 0; m <= 60; m += 6) {
    irrrlCurve.push({
      month: m,
      cumulativeNetSavings: r2(irrrlMonthlySavings * m - irrrlTotalRefiCost),
    });
  }

  // VA 4% Seller Concessions & 2-1 Temporary Buydown
  const maxSellerConcessions4Pct = homePrice * 0.04;
  const requestedSellerConcessions =
    homePrice * (clamp(raw.sellerConcessionPct, 0, 8) / 100);
  const concessionsExceed4PctCap = requestedSellerConcessions > maxSellerConcessions4Pct + 0.01;
  const buydownYr1Payment = calcMonthlyPi(
    totalLoanAmount,
    Math.max(0.5, interestRatePct - 2),
    loanTermYears
  );
  const buydownYr2Payment = calcMonthlyPi(
    totalLoanAmount,
    Math.max(0.5, interestRatePct - 1),
    loanTermYears
  );
  const buydownYr3To30Payment = monthlyPi;
  const buydownSubsidyCost = raw.use21Buydown
    ? (monthlyPi - buydownYr1Payment) * 12 + (monthlyPi - buydownYr2Payment) * 12
    : 0;
  const allowedConcessions = Math.min(requestedSellerConcessions, maxSellerConcessions4Pct);
  const concessionRemainingAfterBuydown = Math.max(0, allowedConcessions - buydownSubsidyCost);
  const sellerClosingCredit = clamp(raw.sellerPaysClosingCosts, 0, closingCostsAmount);
  const netBuyerCashAfterConcessions = Math.max(
    0,
    cashToClose - sellerClosingCredit - concessionRemainingAfterBuydown
  );

  // BAH Purchasing Power & 4-Region VA Residual Income
  const bah = clamp(raw.monthlyBah, 500, 12000);
  const grossInc = clamp(raw.grossMonthlyIncome, 1500, 50000);
  const otherDebts = clamp(raw.monthlyOtherDebts, 0, 15000);
  const sqFt = clamp(raw.homeSqFt, 400, 10000);
  const fam = clamp(Math.round(raw.familySize), 1, 8);

  // Solve max loan affordable strictly from BAH covering P&I + tax + ins + HOA
  const monthlyRate = interestRatePct / 100 / 12;
  const nMonths = loanTermYears * 12;
  const piFactor =
    monthlyRate > 0
      ? (monthlyRate * Math.pow(1 + monthlyRate, nMonths)) /
        (Math.pow(1 + monthlyRate, nMonths) - 1)
      : 1 / nMonths;
  const taxFactor = propertyTaxRatePct / 100 / 12;
  const availForPiAndTax = Math.max(0, bah - monthlyIns - monthlyHoa);
  const bahMaxLoanAmount =
    availForPiAndTax / (piFactor * (1 + fundingFeeRatePct / 100) + taxFactor);
  const bahCoveragePct = totalMonthlyPiti > 0 ? (bah / totalMonthlyPiti) * 100 : 0;

  const baseIdx = Math.min(5, fam) - 1;
  const extraFamilyAddon = fam > 5 ? (fam - 5) * 80 : 0;
  const vaResidualRequired = RESIDUAL_TABLE[raw.region][baseIdx] + extraFamilyAddon;
  // VA estimated monthly maintenance ($0.14/sqft) + federal/state/FICA tax (~18% of gross)
  const maintenanceEst = sqFt * 0.14;
  const payrollTaxEst = grossInc * 0.18;
  const estimatedResidualIncome =
    grossInc - payrollTaxEst - totalMonthlyPiti - otherDebts - maintenanceEst;
  const passesResidualTest = estimatedResidualIncome >= vaResidualRequired;
  const dtiPct = grossInc > 0 ? ((totalMonthlyPiti + otherDebts) / grossInc) * 100 : 0;

  // 4-Loan Comparison (VA Standard, VA Exempt, FHA 3.5% Down, Conventional 5% Down)
  const vaStdFee = homePrice * (get2026VaPurchaseFundingFeePct(downPaymentPct, raw.usage, false) / 100);
  const vaStdLoan = baseLoanAmount + vaStdFee;
  const vaStdPi = calcMonthlyPi(vaStdLoan, interestRatePct, loanTermYears);
  const vaStdPiti = vaStdPi + monthlyTax + monthlyIns + monthlyHoa;

  const vaExPi = calcMonthlyPi(baseLoanAmount, interestRatePct, loanTermYears);
  const vaExPiti = vaExPi + monthlyTax + monthlyIns + monthlyHoa;

  const fhaDown = homePrice * 0.035;
  const fhaBase = homePrice - fhaDown;
  const fhaUfmip = fhaBase * 0.0175;
  const fhaLoan = fhaBase + fhaUfmip;
  const fhaRate = interestRatePct + 0.15;
  const fhaPi = calcMonthlyPi(fhaLoan, fhaRate, loanTermYears);
  const fhaMip = (fhaBase * 0.0055) / 12;
  const fhaPiti = fhaPi + fhaMip + monthlyTax + monthlyIns + monthlyHoa;

  const convDown = homePrice * 0.05;
  const convLoan = homePrice - convDown;
  const convRate = interestRatePct + 0.45;
  const convPi = calcMonthlyPi(convLoan, convRate, loanTermYears);
  const convPmi = (convLoan * 0.0075) / 12;
  const convPiti = convPi + convPmi + monthlyTax + monthlyIns + monthlyHoa;

  const comparisons: VaLoanComparisonRow[] = [
    {
      id: 'va',
      downPayment: r2(downPayment),
      upfrontFee: r2(vaStdFee),
      monthlyPi: r2(vaStdPi),
      monthlyMi: 0,
      monthlyPiti: r2(vaStdPiti),
      total5YrCost: r2(downPayment + vaStdPiti * 60),
      lifetimeInterestAndFees: r2(vaStdPi * nMonths - baseLoanAmount),
    },
    {
      id: 'va_exempt',
      downPayment: r2(downPayment),
      upfrontFee: 0,
      monthlyPi: r2(vaExPi),
      monthlyMi: 0,
      monthlyPiti: r2(vaExPiti),
      total5YrCost: r2(downPayment + vaExPiti * 60),
      lifetimeInterestAndFees: r2(vaExPi * nMonths - baseLoanAmount),
    },
    {
      id: 'fha',
      downPayment: r2(fhaDown),
      upfrontFee: r2(fhaUfmip),
      monthlyPi: r2(fhaPi),
      monthlyMi: r2(fhaMip),
      monthlyPiti: r2(fhaPiti),
      total5YrCost: r2(fhaDown + fhaPiti * 60),
      lifetimeInterestAndFees: r2(fhaPi * nMonths - fhaBase + fhaMip * nMonths),
    },
    {
      id: 'conv5',
      downPayment: r2(convDown),
      upfrontFee: 0,
      monthlyPi: r2(convPi),
      monthlyMi: r2(convPmi),
      monthlyPiti: r2(convPiti),
      total5YrCost: r2(convDown + convPiti * 60),
      lifetimeInterestAndFees: r2(convPi * nMonths - convLoan + convPmi * 108),
    },
  ];

  return {
    downPayment: r2(downPayment),
    baseLoanAmount: r2(baseLoanAmount),
    fundingFeeRatePct: r2(fundingFeeRatePct),
    fundingFeeAmount: r2(fundingFeeAmount),
    totalLoanAmount: r2(totalLoanAmount),
    monthlyPi: r2(monthlyPi),
    monthlyTax: r2(monthlyTax),
    monthlyIns: r2(monthlyIns),
    monthlyHoa: r2(monthlyHoa),
    totalMonthlyPiti: r2(totalMonthlyPiti),
    closingCostsAmount: r2(closingCostsAmount),
    cashToClose: r2(cashToClose),
    totalInterest: r2(totalInterest),
    irrrlFundingFeeRatePct: r2(irrrlFundingFeeRatePct),
    irrrlFundingFeeAmount: r2(irrrlFundingFeeAmount),
    irrrlTotalRefiCost: r2(irrrlTotalRefiCost),
    irrrlNewLoanAmount: r2(irrrlNewLoanAmount),
    irrrlOldMonthlyPi: r2(irrrlOldMonthlyPi),
    irrrlNewMonthlyPi: r2(irrrlNewMonthlyPi),
    irrrlMonthlySavings: r2(irrrlMonthlySavings),
    irrrlRateDropPct: r2(irrrlRateDropPct),
    irrrlRecoupmentMonths: irrrlRecoupmentMonths !== null ? r2(irrrlRecoupmentMonths) : null,
    irrrlPasses36MoRule,
    irrrlPassesNtbHalfPct,
    irrrl5YrNetSavings: r2(irrrl5YrNetSavings),
    irrrlCurve,
    maxSellerConcessions4Pct: r2(maxSellerConcessions4Pct),
    requestedSellerConcessions: r2(requestedSellerConcessions),
    concessionsExceed4PctCap,
    buydownYr1Payment: r2(buydownYr1Payment),
    buydownYr2Payment: r2(buydownYr2Payment),
    buydownYr3To30Payment: r2(buydownYr3To30Payment),
    buydownSubsidyCost: r2(buydownSubsidyCost),
    netBuyerCashAfterConcessions: r2(netBuyerCashAfterConcessions),
    bahMaxLoanAmount: r2(bahMaxLoanAmount),
    bahCoveragePct: r2(bahCoveragePct),
    vaResidualRequired: r2(vaResidualRequired),
    estimatedResidualIncome: r2(estimatedResidualIncome),
    passesResidualTest,
    dtiPct: r2(dtiPct),
    comparisons,
  };
}

function escapeCsv(v: string | number): string {
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function generateVaLoanCsv(res: VaLoanResult): string {
  const rows: Array<Array<string | number>> = [
    ['Program', 'Down Payment', 'Upfront Fee', 'Monthly P&I', 'Monthly MI', 'Total PITI', '5-Year Total Outlay', 'Lifetime Interest + Fees'],
    ...res.comparisons.map((c) => [
      c.id.toUpperCase(),
      c.downPayment,
      c.upfrontFee,
      c.monthlyPi,
      c.monthlyMi,
      c.monthlyPiti,
      c.total5YrCost,
      c.lifetimeInterestAndFees,
    ]),
  ];
  return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
}
