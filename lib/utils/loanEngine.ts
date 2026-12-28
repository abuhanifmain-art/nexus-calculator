// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Multi-Structure Loan, True APR (TAE/TAEG/Effektivzins) &
// Amortization Engine — Zero DOM / Zero React.
// Models Amortized Installment Loans (monthly/biweekly/weekly payments,
// origination fees, True APR solver, extra-principal acceleration),
// Deferred Payment Lump-Sum Loans, Zero-Coupon Discount Bonds, 3/5/7/10-yr
// comparisons, +/-1.5% rate stress, and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type LoanRegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type LoanMode = 'amortized' | 'deferred' | 'bond' | 'schedule';
export type LoanCompoundFreq = 'monthly' | 'quarterly' | 'semiannual' | 'annual';
export type LoanPayFreq = 'monthly' | 'biweekly' | 'weekly';

export interface LoanInput {
  region: LoanRegionCode;
  currency: 'USD' | 'EUR';
  loanAmount: number;
  termYears: number;
  termMonths: number;
  nominalRatePct: number;
  compoundFreq: LoanCompoundFreq;
  payFreq: LoanPayFreq;
  originationFeePct: number;
  extraPerPayment: number;
}

export interface LoanScheduleRow {
  year: number;
  annualPrincipal: number;
  annualInterest: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
  endBalanceBase: number;
  endBalanceAccel: number;
}

export interface LoanTermCompareRow {
  termYears: number;
  monthlyPayment: number;
  totalInterest: number;
  totalCost: number;
  trueAprPct: number;
}

export interface LoanRateStressRow {
  offsetPct: number;
  ratePct: number;
  periodicPayment: number;
  totalInterest: number;
}

export interface LoanResult {
  totalTermYears: number;
  paymentsPerYear: number;
  totalPaymentsCount: number;
  originationFeeAmount: number;
  netDisbursedAmount: number;
  // Amortized Loan
  periodicPayment: number;
  monthlyEquivalentPayment: number;
  totalPaidBase: number;
  totalInterestBase: number;
  totalCostIncludingFee: number;
  trueNominalAprPct: number; // US Reg-Z APR (nominal annual)
  effectiveAnnualAprPct: number; // EU TAE / TAEG / Effektivzins
  // Extra-Payment Acceleration
  hasAcceleration: boolean;
  accelPaymentsCount: number;
  monthsSaved: number;
  interestSaved: number;
  totalInterestAccel: number;
  // Deferred Payment Loan (Lump Sum at Maturity)
  deferredMaturityDue: number;
  deferredTotalInterest: number;
  deferredEffectiveApyPct: number;
  // Zero-Coupon Bond / Discount Note (Face Value = loanAmount)
  bondPresentValueReceived: number;
  bondTotalDiscountInterest: number;
  // Comparisons & Schedule
  termComparison: LoanTermCompareRow[];
  rateStress: LoanRateStressRow[];
  schedule: LoanScheduleRow[];
}

export const REGIONAL_LOAN_PRESETS: Record<
  LoanRegionCode,
  { label: string; input: LoanInput }
> = {
  US: {
    label: 'US 2026 (APR + Fee)',
    input: {
      region: 'US',
      currency: 'USD',
      loanAmount: 25000,
      termYears: 5,
      termMonths: 0,
      nominalRatePct: 8.5,
      compoundFreq: 'monthly',
      payFreq: 'monthly',
      originationFeePct: 2.0,
      extraPerPayment: 0,
    },
  },
  DE: {
    label: 'DE 2026 (Ratenkredit)',
    input: {
      region: 'DE',
      currency: 'EUR',
      loanAmount: 20000,
      termYears: 5,
      termMonths: 0,
      nominalRatePct: 5.9,
      compoundFreq: 'monthly',
      payFreq: 'monthly',
      originationFeePct: 0,
      extraPerPayment: 0,
    },
  },
  FR: {
    label: 'FR 2026 (Prêt TAEG)',
    input: {
      region: 'FR',
      currency: 'EUR',
      loanAmount: 20000,
      termYears: 5,
      termMonths: 0,
      nominalRatePct: 5.8,
      compoundFreq: 'monthly',
      payFreq: 'monthly',
      originationFeePct: 1.0,
      extraPerPayment: 0,
    },
  },
  ES: {
    label: 'ES 2026 (Préstamo TAE)',
    input: {
      region: 'ES',
      currency: 'EUR',
      loanAmount: 18000,
      termYears: 5,
      termMonths: 0,
      nominalRatePct: 6.8,
      compoundFreq: 'monthly',
      payFreq: 'monthly',
      originationFeePct: 1.5,
      extraPerPayment: 0,
    },
  },
};

export function localeToLoanRegion(locale: string): LoanRegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function compoundPeriods(freq: LoanCompoundFreq): number {
  switch (freq) {
    case 'annual':
      return 1;
    case 'semiannual':
      return 2;
    case 'quarterly':
      return 4;
    case 'monthly':
      return 12;
  }
}

function payPeriodsPerYear(freq: LoanPayFreq): number {
  switch (freq) {
    case 'monthly':
      return 12;
    case 'biweekly':
      return 26;
    case 'weekly':
      return 52;
  }
}

function periodicRateFromNominal(
  nominalRatePct: number,
  compFreq: LoanCompoundFreq,
  payFreq: LoanPayFreq
): { ear: number; perRate: number } {
  const r = Math.max(0, nominalRatePct) / 100;
  const c = compoundPeriods(compFreq);
  const p = payPeriodsPerYear(payFreq);
  if (r === 0) return { ear: 0, perRate: 0 };
  const ear = Math.pow(1 + r / c, c) - 1;
  const perRate = Math.pow(1 + ear, 1 / p) - 1;
  return { ear, perRate };
}

function calcPayment(principal: number, perRate: number, n: number): number {
  if (principal <= 0 || n <= 0) return 0;
  if (perRate === 0) return principal / n;
  const pow = Math.pow(1 + perRate, n);
  return (principal * (perRate * pow)) / (pow - 1);
}

function solvePeriodicEffectiveRate(
  netProceeds: number,
  pmt: number,
  n: number
): number {
  if (netProceeds <= 0 || pmt <= 0 || n <= 0) return 0;
  if (pmt * n <= netProceeds) return 0;
  let lo = 0;
  let hi = 1.0; // 100% per period upper bound
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const pv = pmt * ((1 - Math.pow(1 + mid, -n)) / mid);
    if (pv > netProceeds) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

interface AmortRun {
  periodsUsed: number;
  totalInterest: number;
  yearlyEndBal: number[];
  yearlyPrinc: number[];
  yearlyInt: number[];
}

function runAmortization(
  principal: number,
  perRate: number,
  pmt: number,
  n: number,
  payPerYr: number,
  extraPerPay: number,
  maxDisplayYears: number
): AmortRun {
  let bal = principal;
  let totalInterest = 0;
  let periodsUsed = 0;
  const yearlyEndBal: number[] = [principal];
  const yearlyPrinc: number[] = [0];
  const yearlyInt: number[] = [0];

  let yrP = 0;
  let yrI = 0;

  for (let k = 1; k <= n && bal > 0.01; k++) {
    periodsUsed = k;
    const interest = bal * perRate;
    const princ = Math.min(bal, Math.max(0, pmt - interest) + Math.max(0, extraPerPay));
    bal = Math.max(0, bal - princ);
    totalInterest += interest;
    yrP += princ;
    yrI += interest;

    if (k % payPerYr === 0 || k === n || bal <= 0.01) {
      if (k % payPerYr === 0 || bal <= 0.01 || k === n) {
        const expectedYear = Math.ceil(k / payPerYr);
        while (yearlyEndBal.length < expectedYear) {
          yearlyEndBal.push(bal);
          yearlyPrinc.push(0);
          yearlyInt.push(0);
        }
        if (yearlyEndBal.length === expectedYear) {
          yearlyEndBal.push(bal);
          yearlyPrinc.push(yrP);
          yearlyInt.push(yrI);
          yrP = 0;
          yrI = 0;
        }
      }
    }
  }

  while (yearlyEndBal.length <= maxDisplayYears) {
    yearlyEndBal.push(0);
    yearlyPrinc.push(0);
    yearlyInt.push(0);
  }

  return { periodsUsed, totalInterest, yearlyEndBal, yearlyPrinc, yearlyInt };
}

export function calculateLoan(raw: LoanInput): LoanResult {
  const loanAmount = Math.max(100, raw.loanAmount);
  const totalTermYears = Math.max(1 / 12, Math.min(40, Math.max(0, raw.termYears) + Math.max(0, raw.termMonths) / 12));
  const payPerYr = payPeriodsPerYear(raw.payFreq);
  const totalPaymentsCount = Math.max(1, Math.round(totalTermYears * payPerYr));
  const maxDisplayYears = Math.max(1, Math.ceil(totalTermYears));

  const feePct = Math.max(0, Math.min(15, raw.originationFeePct));
  const originationFeeAmount = loanAmount * (feePct / 100);
  const netDisbursedAmount = Math.max(1, loanAmount - originationFeeAmount);

  const { ear, perRate } = periodicRateFromNominal(
    raw.nominalRatePct,
    raw.compoundFreq,
    raw.payFreq
  );

  const periodicPayment = calcPayment(loanAmount, perRate, totalPaymentsCount);
  const monthlyEquivalentPayment = (periodicPayment * payPerYr) / 12;

  const baseRun = runAmortization(
    loanAmount,
    perRate,
    periodicPayment,
    totalPaymentsCount,
    payPerYr,
    0,
    maxDisplayYears
  );

  const extra = Math.max(0, raw.extraPerPayment);
  const hasAcceleration = extra > 0;
  const accelRun = hasAcceleration
    ? runAmortization(
        loanAmount,
        perRate,
        periodicPayment,
        totalPaymentsCount,
        payPerYr,
        extra,
        maxDisplayYears
      )
    : baseRun;

  const totalPaidBase = loanAmount + baseRun.totalInterest;
  const totalCostIncludingFee = totalPaidBase + originationFeeAmount;

  const effPerRate = solvePeriodicEffectiveRate(
    netDisbursedAmount,
    periodicPayment,
    totalPaymentsCount
  );
  const trueNominalAprPct = effPerRate * payPerYr * 100;
  const effectiveAnnualAprPct = (Math.pow(1 + effPerRate, payPerYr) - 1) * 100;

  const monthsSaved = Math.max(
    0,
    Math.round(((baseRun.periodsUsed - accelRun.periodsUsed) / payPerYr) * 12)
  );
  const interestSaved = Math.max(0, baseRun.totalInterest - accelRun.totalInterest);

  // Deferred Payment Loan (Lump Sum at Maturity)
  const c = compoundPeriods(raw.compoundFreq);
  const rDec = Math.max(0, raw.nominalRatePct) / 100;
  const compoundFactor = Math.pow(1 + rDec / c, c * totalTermYears);
  const deferredMaturityDue = loanAmount * compoundFactor;
  const deferredTotalInterest = Math.max(0, deferredMaturityDue - loanAmount);
  const deferredEffectiveApyPct = ear * 100;

  // Zero-Coupon Bond / Discount Note (Face value = loanAmount)
  const bondPresentValueReceived = compoundFactor > 0 ? loanAmount / compoundFactor : loanAmount;
  const bondTotalDiscountInterest = Math.max(0, loanAmount - bondPresentValueReceived);

  // Term comparison (3 / 5 / 7 / 10 yrs, monthly equivalent)
  const monthlyRate = periodicRateFromNominal(raw.nominalRatePct, raw.compoundFreq, 'monthly').perRate;
  const termComparison: LoanTermCompareRow[] = [3, 5, 7, 10].map((yr) => {
    const nM = yr * 12;
    const pmtM = calcPayment(loanAmount, monthlyRate, nM);
    const totInt = Math.max(0, pmtM * nM - loanAmount);
    const effM = solvePeriodicEffectiveRate(netDisbursedAmount, pmtM, nM);
    return {
      termYears: yr,
      monthlyPayment: pmtM,
      totalInterest: totInt,
      totalCost: loanAmount + totInt + originationFeeAmount,
      trueAprPct: (Math.pow(1 + effM, 12) - 1) * 100,
    };
  });

  // Rate stress (-1.5%, Base, +1.5%)
  const rateStress: LoanRateStressRow[] = [-1.5, 0, 1.5].map((off) => {
    const rPct = Math.max(0.5, Number((raw.nominalRatePct + off).toFixed(2)));
    const { perRate: pR } = periodicRateFromNominal(rPct, raw.compoundFreq, raw.payFreq);
    const pmtR = calcPayment(loanAmount, pR, totalPaymentsCount);
    return {
      offsetPct: off,
      ratePct: rPct,
      periodicPayment: pmtR,
      totalInterest: Math.max(0, pmtR * totalPaymentsCount - loanAmount),
    };
  });

  // Schedule
  const schedule: LoanScheduleRow[] = [];
  let cumP = 0;
  let cumI = 0;
  for (let y = 0; y <= maxDisplayYears; y++) {
    cumP += baseRun.yearlyPrinc[y] || 0;
    cumI += baseRun.yearlyInt[y] || 0;
    schedule.push({
      year: y,
      annualPrincipal: baseRun.yearlyPrinc[y] || 0,
      annualInterest: baseRun.yearlyInt[y] || 0,
      cumulativePrincipal: cumP,
      cumulativeInterest: cumI,
      endBalanceBase: baseRun.yearlyEndBal[y] ?? 0,
      endBalanceAccel: accelRun.yearlyEndBal[y] ?? 0,
    });
  }

  return {
    totalTermYears,
    paymentsPerYear: payPerYr,
    totalPaymentsCount,
    originationFeeAmount,
    netDisbursedAmount,
    periodicPayment,
    monthlyEquivalentPayment,
    totalPaidBase,
    totalInterestBase: baseRun.totalInterest,
    totalCostIncludingFee,
    trueNominalAprPct,
    effectiveAnnualAprPct,
    hasAcceleration,
    accelPaymentsCount: accelRun.periodsUsed,
    monthsSaved,
    interestSaved,
    totalInterestAccel: accelRun.totalInterest,
    deferredMaturityDue,
    deferredTotalInterest,
    deferredEffectiveApyPct,
    bondPresentValueReceived,
    bondTotalDiscountInterest,
    termComparison,
    rateStress,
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

export function exportLoanCsv(
  result: LoanResult,
  headers: [string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.year,
        Math.round(row.annualPrincipal),
        Math.round(row.annualInterest),
        Math.round(row.cumulativeInterest),
        Math.round(row.endBalanceBase),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
