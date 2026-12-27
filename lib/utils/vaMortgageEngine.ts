// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 VA Mortgage, Funding Fee, Entitlement & Residual Income Engine
// Zero DOM / Zero React — official 2026 38 U.S.C. § 3729 VA Funding Fee
// schedule (2.15% / 3.30% / 1.50% / 1.25% / 0.50% IRRRL / 0% Exempt),
// 2026 FHFA $832,750 Partial Entitlement solver, VA Residual Income test,
// VA vs. FHA vs. Conventional 4-loan comparison & RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type VaPresetId = 'first_zero' | 'exempt_zero' | 'subsequent' | 'partial_entitlement';
export type VaMode = 'payment' | 'compare' | 'entitlement' | 'schedule';
export type VaLoanPurpose = 'purchase' | 'irrrl' | 'cashout';
export type VaUsageTier = 'first' | 'subsequent';

export interface VaMortgageInput {
  presetId: VaPresetId;
  homePrice: number;
  downPaymentPct: number;
  interestRatePct: number;
  loanTermYears: number;
  loanPurpose: VaLoanPurpose;
  usageTier: VaUsageTier;
  isDisabilityExempt: boolean;
  rollFundingFee: boolean;
  propertyTaxRatePct: number;
  annualHomeInsurance: number;
  monthlyHoa: number;
  closingCostPct: number;
  extraMonthlyPrincipal: number;
  // Entitlement & Residual Income
  priorActiveVaLoanBalance: number;
  countyLoanLimit: number;
  grossMonthlyIncome: number;
  monthlyOtherDebts: number;
  homeSquareFeet: number;
  familySize: number;
}

export interface VaScheduleRow {
  year: number;
  annualPrincipal: number;
  annualInterest: number;
  endingBalanceBase: number;
  endingBalanceExtra: number;
  cumulativeInterestExtra: number;
}

export interface VaComparisonOption {
  id: 'va_std' | 'va_exempt' | 'fha' | 'conv5';
  ratePct: number;
  downPayment: number;
  upfrontFee: number;
  cashToClose: number;
  monthlyPi: number;
  monthlyMi: number;
  totalMonthlyPiti: number;
  totalCost5Yr: number;
  totalInterestAndMiLifetime: number;
}

export interface VaMortgageResult {
  downPaymentAmount: number;
  baseLoanAmount: number;
  fundingFeeRatePct: number;
  fundingFeeDollar: number;
  financedLoanAmount: number;
  monthlyPi: number;
  monthlyPropertyTax: number;
  monthlyHomeInsurance: number;
  monthlyHoa: number;
  totalMonthlyPiti: number;
  closingCostsDollar: number;
  cashToClose: number;
  fundingFeeInterestCostIfRolled: number;
  totalInterestBase: number;
  totalInterestExtra: number;
  interestSavedByExtra: number;
  monthsSavedByExtra: number;
  // Entitlement & Residual Income
  hasFullEntitlement: boolean;
  maxCountyGuaranty: number;
  usedGuaranty: number;
  remainingGuaranty: number;
  maxZeroDownPricePartial: number;
  minRequiredDownPartial: number;
  backEndDtiPct: number;
  maintenanceUtilitiesEst: number;
  estimatedResidualIncome: number;
  vaResidualGuideline: number;
  residualSurplus: number;
  passesResidualGuideline: boolean;
  // Matrices
  comparison: VaComparisonOption[];
  schedule: VaScheduleRow[];
}

export const US_2026_FHFA_BASELINE = 832750;

export const VA_PRESETS: Record<
  VaPresetId,
  { labelKey: string; input: VaMortgageInput }
> = {
  first_zero: {
    labelKey: 'presetFirstZero',
    input: {
      presetId: 'first_zero',
      homePrice: 450000,
      downPaymentPct: 0,
      interestRatePct: 5.95,
      loanTermYears: 30,
      loanPurpose: 'purchase',
      usageTier: 'first',
      isDisabilityExempt: false,
      rollFundingFee: true,
      propertyTaxRatePct: 1.15,
      annualHomeInsurance: 1800,
      monthlyHoa: 0,
      closingCostPct: 2.0,
      extraMonthlyPrincipal: 0,
      priorActiveVaLoanBalance: 0,
      countyLoanLimit: US_2026_FHFA_BASELINE,
      grossMonthlyIncome: 9000,
      monthlyOtherDebts: 450,
      homeSquareFeet: 2000,
      familySize: 3,
    },
  },
  exempt_zero: {
    labelKey: 'presetExemptZero',
    input: {
      presetId: 'exempt_zero',
      homePrice: 450000,
      downPaymentPct: 0,
      interestRatePct: 5.95,
      loanTermYears: 30,
      loanPurpose: 'purchase',
      usageTier: 'first',
      isDisabilityExempt: true,
      rollFundingFee: true,
      propertyTaxRatePct: 1.15,
      annualHomeInsurance: 1800,
      monthlyHoa: 0,
      closingCostPct: 2.0,
      extraMonthlyPrincipal: 0,
      priorActiveVaLoanBalance: 0,
      countyLoanLimit: US_2026_FHFA_BASELINE,
      grossMonthlyIncome: 9000,
      monthlyOtherDebts: 450,
      homeSquareFeet: 2000,
      familySize: 3,
    },
  },
  subsequent: {
    labelKey: 'presetSubsequent',
    input: {
      presetId: 'subsequent',
      homePrice: 550000,
      downPaymentPct: 0,
      interestRatePct: 5.95,
      loanTermYears: 30,
      loanPurpose: 'purchase',
      usageTier: 'subsequent',
      isDisabilityExempt: false,
      rollFundingFee: true,
      propertyTaxRatePct: 1.15,
      annualHomeInsurance: 2100,
      monthlyHoa: 50,
      closingCostPct: 2.0,
      extraMonthlyPrincipal: 0,
      priorActiveVaLoanBalance: 0,
      countyLoanLimit: US_2026_FHFA_BASELINE,
      grossMonthlyIncome: 11500,
      monthlyOtherDebts: 500,
      homeSquareFeet: 2400,
      familySize: 4,
    },
  },
  partial_entitlement: {
    labelKey: 'presetPartial',
    input: {
      presetId: 'partial_entitlement',
      homePrice: 650000,
      downPaymentPct: 5,
      interestRatePct: 5.95,
      loanTermYears: 30,
      loanPurpose: 'purchase',
      usageTier: 'subsequent',
      isDisabilityExempt: false,
      rollFundingFee: true,
      propertyTaxRatePct: 1.15,
      annualHomeInsurance: 2400,
      monthlyHoa: 75,
      closingCostPct: 2.0,
      extraMonthlyPrincipal: 0,
      priorActiveVaLoanBalance: 300000,
      countyLoanLimit: US_2026_FHFA_BASELINE,
      grossMonthlyIncome: 13500,
      monthlyOtherDebts: 600,
      homeSquareFeet: 2600,
      familySize: 4,
    },
  },
};

export function getVaFundingFeeRatePct(
  purpose: VaLoanPurpose,
  usageTier: VaUsageTier,
  downPaymentPct: number,
  isExempt: boolean
): number {
  if (isExempt) return 0;
  if (purpose === 'irrrl') return 0.5;
  if (purpose === 'cashout') return usageTier === 'first' ? 2.15 : 3.3;
  // Purchase / Construction (38 U.S.C. § 3729)
  if (downPaymentPct >= 10) return 1.25;
  if (downPaymentPct >= 5) return 1.5;
  return usageTier === 'first' ? 2.15 : 3.3;
}

function calcMonthlyPmt(principal: number, annualRatePct: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return principal / months;
  const pow = Math.pow(1 + r, months);
  return (principal * r * pow) / (pow - 1);
}

function getResidualGuideline(familySize: number): number {
  // Official VA Residual Income benchmark (Midwest/South baseline for loans >= $80,000)
  const sz = Math.max(1, Math.min(6, Math.round(familySize)));
  const table: Record<number, number> = {
    1: 441,
    2: 738,
    3: 889,
    4: 1003,
    5: 1039,
    6: 1119,
  };
  return table[sz] ?? 1003;
}

export function calculateVaMortgage(raw: VaMortgageInput): VaMortgageResult {
  const homePrice = Math.max(25000, raw.homePrice);
  const downPaymentPct = Math.max(0, Math.min(80, raw.downPaymentPct));
  const ratePct = Math.max(0, Math.min(18, raw.interestRatePct));
  const termYears = Math.max(5, Math.min(30, Math.round(raw.loanTermYears)));
  const totalMonths = termYears * 12;
  const extraMonthly = Math.max(0, raw.extraMonthlyPrincipal);

  const downPaymentAmount = homePrice * (downPaymentPct / 100);
  const baseLoanAmount = Math.max(0, homePrice - downPaymentAmount);
  const fundingFeeRatePct = getVaFundingFeeRatePct(
    raw.loanPurpose,
    raw.usageTier,
    downPaymentPct,
    raw.isDisabilityExempt
  );
  const fundingFeeDollar = baseLoanAmount * (fundingFeeRatePct / 100);
  const financedLoanAmount = raw.rollFundingFee ? baseLoanAmount + fundingFeeDollar : baseLoanAmount;

  const monthlyPi = calcMonthlyPmt(financedLoanAmount, ratePct, totalMonths);
  const monthlyPiWithoutFee = calcMonthlyPmt(baseLoanAmount, ratePct, totalMonths);
  const fundingFeeInterestCostIfRolled = raw.rollFundingFee
    ? Math.max(0, (monthlyPi - monthlyPiWithoutFee) * totalMonths - fundingFeeDollar)
    : 0;

  const monthlyPropertyTax = (homePrice * (Math.max(0, raw.propertyTaxRatePct) / 100)) / 12;
  const monthlyHomeInsurance = Math.max(0, raw.annualHomeInsurance) / 12;
  const monthlyHoa = Math.max(0, raw.monthlyHoa);
  const totalMonthlyPiti = monthlyPi + monthlyPropertyTax + monthlyHomeInsurance + monthlyHoa;

  const closingCostsDollar = homePrice * (Math.max(0, raw.closingCostPct) / 100);
  const cashToClose =
    downPaymentAmount + closingCostsDollar + (raw.rollFundingFee ? 0 : fundingFeeDollar);

  // Full Amortization: Baseline vs. Extra Monthly Principal
  const r = ratePct / 100 / 12;
  let balBase = financedLoanAmount;
  let balExtra = financedLoanAmount;
  let totalInterestBase = 0;
  let totalInterestExtra = 0;
  let monthsUsedExtra = 0;
  const schedule: VaScheduleRow[] = [];

  for (let yr = 1; yr <= termYears; yr++) {
    let yrPrin = 0;
    let yrInt = 0;
    for (let m = 0; m < 12; m++) {
      // Base track
      if (balBase > 0.005) {
        const iB = balBase * r;
        const pB = Math.min(balBase, Math.max(0, monthlyPi - iB));
        balBase = Math.max(0, balBase - pB);
        totalInterestBase += iB;
      }
      // Extra track
      if (balExtra > 0.005) {
        monthsUsedExtra++;
        const iE = balExtra * r;
        const pE = Math.min(balExtra, Math.max(0, monthlyPi - iE) + extraMonthly);
        balExtra = Math.max(0, balExtra - pE);
        totalInterestExtra += iE;
        yrInt += iE;
        yrPrin += pE;
      }
    }
    schedule.push({
      year: yr,
      annualPrincipal: yrPrin,
      annualInterest: yrInt,
      endingBalanceBase: balBase,
      endingBalanceExtra: balExtra,
      cumulativeInterestExtra: totalInterestExtra,
    });
  }

  const interestSavedByExtra = Math.max(0, totalInterestBase - totalInterestExtra);
  const monthsSavedByExtra = extraMonthly > 0 ? Math.max(0, totalMonths - monthsUsedExtra) : 0;

  // 2026 Partial Entitlement & VA Residual Income
  const priorBal = Math.max(0, raw.priorActiveVaLoanBalance);
  const countyLimit = Math.max(US_2026_FHFA_BASELINE, raw.countyLoanLimit);
  const hasFullEntitlement = priorBal <= 0;
  const maxCountyGuaranty = countyLimit * 0.25;
  const usedGuaranty = priorBal * 0.25;
  const remainingGuaranty = Math.max(0, maxCountyGuaranty - usedGuaranty);
  const maxZeroDownPricePartial = remainingGuaranty * 4;
  const minRequiredDownPartial = hasFullEntitlement
    ? 0
    : Math.max(0, (homePrice - maxZeroDownPricePartial) * 0.25);

  const grossMo = Math.max(0, raw.grossMonthlyIncome);
  const otherDebts = Math.max(0, raw.monthlyOtherDebts);
  const backEndDtiPct = grossMo > 0 ? ((totalMonthlyPiti + otherDebts) / grossMo) * 100 : 0;
  const maintenanceUtilitiesEst = Math.max(0, raw.homeSquareFeet) * 0.14;
  // Standard VA underwriting estimates ~22% federal/state/FICA withholding on gross income
  const estNetIncome = grossMo * 0.78;
  const estimatedResidualIncome = estNetIncome - totalMonthlyPiti - otherDebts - maintenanceUtilitiesEst;
  const vaResidualGuideline = getResidualGuideline(raw.familySize);
  const residualSurplus = estimatedResidualIncome - vaResidualGuideline;
  const passesResidualGuideline = estimatedResidualIncome >= vaResidualGuideline;

  // Mode 2: 4-Loan Comparison (VA Standard vs VA Exempt vs FHA 3.5% vs Conv 5%)
  const buildComp = (
    id: 'va_std' | 'va_exempt' | 'fha' | 'conv5',
    dpPct: number,
    adjRatePct: number,
    upfrontFeePct: number,
    annualMiPct: number,
    dropMiAt78: boolean
  ): VaComparisonOption => {
    const dp = homePrice * (dpPct / 100);
    const base = homePrice - dp;
    const uFee = base * (upfrontFeePct / 100);
    const fin = base + uFee;
    const pi = calcMonthlyPmt(fin, adjRatePct, totalMonths);
    const moMiStart = (base * (annualMiPct / 100)) / 12;
    const moPiti = pi + monthlyPropertyTax + monthlyHomeInsurance + monthlyHoa + moMiStart;
    const ctc = dp + closingCostsDollar;

    // Simulate MI + Interest over 5 yrs & lifetime (Conventional PMI drops at 78% original LTV)
    let bal = fin;
    const mr = adjRatePct / 100 / 12;
    let totalInt = 0;
    let totalMi = 0;
    let out5Yr = ctc;
    for (let m = 1; m <= totalMonths; m++) {
      const i = bal * mr;
      const p = Math.min(bal, Math.max(0, pi - i));
      const miNow = dropMiAt78 && bal <= homePrice * 0.78 ? 0 : moMiStart;
      bal = Math.max(0, bal - p);
      totalInt += i;
      totalMi += miNow;
      if (m <= 60) {
        out5Yr += pi + monthlyPropertyTax + monthlyHomeInsurance + monthlyHoa + miNow;
      }
    }

    return {
      id,
      ratePct: adjRatePct,
      downPayment: dp,
      upfrontFee: uFee,
      cashToClose: ctc,
      monthlyPi: pi,
      monthlyMi: moMiStart,
      totalMonthlyPiti: moPiti,
      totalCost5Yr: out5Yr,
      totalInterestAndMiLifetime: totalInt + totalMi + uFee,
    };
  };

  const stdVaFee = getVaFundingFeeRatePct(raw.loanPurpose, raw.usageTier, downPaymentPct, false);
  const comparison: VaComparisonOption[] = [
    buildComp('va_std', downPaymentPct, ratePct, stdVaFee, 0, false),
    buildComp('va_exempt', downPaymentPct, ratePct, 0, 0, false),
    buildComp('fha', Math.max(3.5, downPaymentPct), ratePct + 0.15, 1.75, 0.55, false),
    buildComp('conv5', Math.max(5.0, downPaymentPct), ratePct + 0.4, 0, 0.7, true),
  ];

  return {
    downPaymentAmount,
    baseLoanAmount,
    fundingFeeRatePct,
    fundingFeeDollar,
    financedLoanAmount,
    monthlyPi,
    monthlyPropertyTax,
    monthlyHomeInsurance,
    monthlyHoa,
    totalMonthlyPiti,
    closingCostsDollar,
    cashToClose,
    fundingFeeInterestCostIfRolled,
    totalInterestBase,
    totalInterestExtra,
    interestSavedByExtra,
    monthsSavedByExtra,
    hasFullEntitlement,
    maxCountyGuaranty,
    usedGuaranty,
    remainingGuaranty,
    maxZeroDownPricePartial,
    minRequiredDownPartial,
    backEndDtiPct,
    maintenanceUtilitiesEst,
    estimatedResidualIncome,
    vaResidualGuideline,
    residualSurplus,
    passesResidualGuideline,
    comparison,
    schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportVaScheduleCsv(
  schedule: VaScheduleRow[],
  headers: [string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const r of schedule) {
    lines.push(
      [
        r.year,
        Math.round(r.annualPrincipal),
        Math.round(r.annualInterest),
        Math.round(r.endingBalanceExtra),
        Math.round(r.cumulativeInterestExtra),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
