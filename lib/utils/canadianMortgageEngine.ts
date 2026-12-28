// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Canadian Mortgage Engine (Semi-Annual Compounding, CMHC,
// OSFI B-20 Stress Test, Accelerated Biweekly & 5-Year Term Renewal)
// Zero DOM / Zero React — implements Canada Interest Act semi-annual
// compounding, 2026 CA$1.5M tiered minimum down payment, CMHC premiums +
// provincial PST, ON/QC/BC/AB land transfer taxes, 39% GDS stress test,
// 4 Canadian payment frequencies, and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type CanadianProvinceCode = 'ON' | 'QC' | 'BC' | 'AB';
export type CanadianPayFreq =
  | 'monthly'
  | 'biweekly'
  | 'accel_biweekly'
  | 'accel_weekly';
export type CanadianMortgageMode = 'payment' | 'stress' | 'frequencies' | 'schedule';

export interface CanadianMortgageInput {
  province: CanadianProvinceCode;
  homePrice: number;
  downPaymentPct: number;
  contractRatePct: number;
  amortizationYears: number;
  termYears: number;
  payFreq: CanadianPayFreq;
  propertyTaxRatePct: number;
  monthlyHeatCondo: number;
}

export interface CanadianFreqRow {
  id: CanadianPayFreq;
  paymentsPerYear: number;
  paymentAmount: number;
  payoffYears: number;
  totalInterest: number;
  interestSavedVsMonthly: number;
  yearsSavedVsMonthly: number;
}

export interface CanadianScheduleRow {
  year: number;
  annualPrincipal: number;
  annualInterest: number;
  cumulativeInterest: number;
  endBalanceMonthly: number;
  endBalanceAccelBiweekly: number;
}

export interface CanadianMortgageResult {
  downPaymentAmount: number;
  minDownPaymentRequired: number;
  meetsMinDown: boolean;
  baseLoanAmount: number;
  cmhcRatePct: number;
  cmhcPremiumAmount: number;
  cmhcPstPct: number;
  cmhcPstCash: number;
  totalMortgagePrincipal: number;
  landTransferTaxEstimate: number;
  cashToClose: number;
  // Semi-Annual vs US Monthly Compounding
  effectiveAnnualRatePct: number;
  monthlySemiAnnualRatePct: number;
  monthlyPI: number;
  selectedPeriodicPayment: number;
  monthlyPropertyTax: number;
  monthlyHeatCondo: number;
  totalMonthlyHousing: number;
  lifetimeSavingsVsUsMonthly: number;
  // Term Renewal Snapshot (e.g., end of Year 5)
  termYears: number;
  termPrincipalPaid: number;
  termInterestPaid: number;
  balanceAtRenewal: number;
  // OSFI B-20 Stress Test
  stressTestRatePct: number;
  stressTestMonthlyPI: number;
  stressTestTotalHousing: number;
  requiredGrossIncomeGds39: number;
  // Totals & Comparisons
  totalInterestMonthly: number;
  frequencyComparison: CanadianFreqRow[];
  schedule: CanadianScheduleRow[];
}

export const CANADIAN_PROVINCE_PRESETS: Record<
  CanadianProvinceCode,
  { label: string; cmhcPstPct: number; input: CanadianMortgageInput }
> = {
  ON: {
    label: 'Ontario (ON)',
    cmhcPstPct: 8.0,
    input: {
      province: 'ON',
      homePrice: 750000,
      downPaymentPct: 10,
      contractRatePct: 4.49,
      amortizationYears: 25,
      termYears: 5,
      payFreq: 'monthly',
      propertyTaxRatePct: 0.85,
      monthlyHeatCondo: 250,
    },
  },
  QC: {
    label: 'Québec (QC)',
    cmhcPstPct: 9.0,
    input: {
      province: 'QC',
      homePrice: 550000,
      downPaymentPct: 10,
      contractRatePct: 4.49,
      amortizationYears: 25,
      termYears: 5,
      payFreq: 'monthly',
      propertyTaxRatePct: 0.8,
      monthlyHeatCondo: 200,
    },
  },
  BC: {
    label: 'British Columbia (BC)',
    cmhcPstPct: 0,
    input: {
      province: 'BC',
      homePrice: 950000,
      downPaymentPct: 15,
      contractRatePct: 4.49,
      amortizationYears: 25,
      termYears: 5,
      payFreq: 'monthly',
      propertyTaxRatePct: 0.55,
      monthlyHeatCondo: 300,
    },
  },
  AB: {
    label: 'Alberta (AB)',
    cmhcPstPct: 0,
    input: {
      province: 'AB',
      homePrice: 525000,
      downPaymentPct: 10,
      contractRatePct: 4.49,
      amortizationYears: 25,
      termYears: 5,
      payFreq: 'monthly',
      propertyTaxRatePct: 0.68,
      monthlyHeatCondo: 220,
    },
  },
};

export function localeToCanadianProvince(locale: string): CanadianProvinceCode {
  if (locale === 'fr') return 'QC';
  return 'ON';
}

export function calcCanadianMinDownPayment(homePrice: number): number {
  const p = Math.max(0, homePrice);
  if (p >= 1500000) return p * 0.2;
  if (p <= 500000) return p * 0.05;
  return 500000 * 0.05 + (p - 500000) * 0.1;
}

export function estimateProvincialLtt(
  province: CanadianProvinceCode,
  homePrice: number
): number {
  const p = Math.max(0, homePrice);
  if (province === 'AB') return 0; // Alberta has no provincial LTT (only nominal registration fee)
  if (province === 'ON') {
    let tax = 0;
    tax += Math.min(p, 55000) * 0.005;
    if (p > 55000) tax += Math.min(p - 55000, 195000) * 0.01;
    if (p > 250000) tax += Math.min(p - 250000, 150000) * 0.015;
    if (p > 400000) tax += Math.min(p - 400000, 1600000) * 0.02;
    if (p > 2000000) tax += (p - 2000000) * 0.025;
    return tax;
  }
  if (province === 'BC') {
    let tax = 0;
    tax += Math.min(p, 200000) * 0.01;
    if (p > 200000) tax += Math.min(p - 200000, 1800000) * 0.02;
    if (p > 2000000) tax += (p - 2000000) * 0.03;
    return tax;
  }
  // QC Taxe de bienvenue standard brackets
  let tax = 0;
  tax += Math.min(p, 58900) * 0.005;
  if (p > 58900) tax += Math.min(p - 58900, 294600 - 58900) * 0.01;
  if (p > 294600) tax += Math.min(p - 294600, 500000 - 294600) * 0.015;
  if (p > 500000) tax += (p - 500000) * 0.02;
  return tax;
}

export function semiAnnualPeriodicRate(
  contractRatePct: number,
  paymentsPerYear: number
): number {
  const r = Math.max(0, contractRatePct) / 100;
  if (r === 0) return 0;
  return Math.pow(1 + r / 2, 2 / paymentsPerYear) - 1;
}

function calcPayment(principal: number, perRate: number, n: number): number {
  if (principal <= 0 || n <= 0) return 0;
  if (perRate === 0) return principal / n;
  const pow = Math.pow(1 + perRate, n);
  return (principal * (perRate * pow)) / (pow - 1);
}

interface SimFreqRun {
  periodsUsed: number;
  totalInterest: number;
  yearlyEndBal: number[];
  yearlyPrinc: number[];
  yearlyInt: number[];
  termPrincipal: number;
  termInterest: number;
  termEndBal: number;
}

function simulateFixedPayment(
  principal: number,
  perRate: number,
  payment: number,
  payPerYr: number,
  maxYears: number,
  termYears: number
): SimFreqRun {
  const maxPeriods = maxYears * payPerYr + payPerYr;
  const termPeriods = termYears * payPerYr;
  let bal = principal;
  let totalInterest = 0;
  let periodsUsed = 0;
  let termPrincipal = 0;
  let termInterest = 0;
  let termEndBal = principal;

  const yearlyEndBal: number[] = [principal];
  const yearlyPrinc: number[] = [0];
  const yearlyInt: number[] = [0];
  let yrP = 0;
  let yrI = 0;

  for (let k = 1; k <= maxPeriods && bal > 0.01; k++) {
    periodsUsed = k;
    const interest = bal * perRate;
    const princ = Math.min(bal, Math.max(0, payment - interest));
    bal = Math.max(0, bal - princ);
    totalInterest += interest;
    yrP += princ;
    yrI += interest;

    if (k <= termPeriods) {
      termPrincipal += princ;
      termInterest += interest;
      if (k === termPeriods || bal <= 0.01) {
        termEndBal = bal;
      }
    }

    if (k % payPerYr === 0 || bal <= 0.01) {
      const yrIdx = Math.ceil(k / payPerYr);
      while (yearlyEndBal.length < yrIdx) {
        yearlyEndBal.push(bal);
        yearlyPrinc.push(0);
        yearlyInt.push(0);
      }
      if (yearlyEndBal.length === yrIdx) {
        yearlyEndBal.push(bal);
        yearlyPrinc.push(yrP);
        yearlyInt.push(yrI);
        yrP = 0;
        yrI = 0;
      }
    }
  }

  while (yearlyEndBal.length <= maxYears) {
    yearlyEndBal.push(0);
    yearlyPrinc.push(0);
    yearlyInt.push(0);
  }

  return {
    periodsUsed,
    totalInterest,
    yearlyEndBal,
    yearlyPrinc,
    yearlyInt,
    termPrincipal,
    termInterest,
    termEndBal: periodsUsed < termPeriods ? 0 : termEndBal,
  };
}

export function calculateCanadianMortgage(
  raw: CanadianMortgageInput
): CanadianMortgageResult {
  const homePrice = Math.max(50000, raw.homePrice);
  const downPct = Math.max(5, Math.min(90, raw.downPaymentPct));
  const downPaymentAmount = homePrice * (downPct / 100);
  const minDownPaymentRequired = calcCanadianMinDownPayment(homePrice);
  const meetsMinDown = downPaymentAmount + 1 >= minDownPaymentRequired;

  const baseLoanAmount = Math.max(0, homePrice - downPaymentAmount);
  const amortYrs = Math.max(5, Math.min(30, Math.round(raw.amortizationYears)));
  const termYrs = Math.max(1, Math.min(10, Math.min(amortYrs, Math.round(raw.termYears))));

  // 2026 CMHC default insurance matrix
  let cmhcRatePct = 0;
  if (downPct < 20 && homePrice < 1500000) {
    if (downPct >= 15) cmhcRatePct = 2.8;
    else if (downPct >= 10) cmhcRatePct = 3.1;
    else cmhcRatePct = 4.0;
    if (amortYrs > 25) cmhcRatePct += 0.2;
  }
  const cmhcPremiumAmount = baseLoanAmount * (cmhcRatePct / 100);
  const cmhcPstPct = CANADIAN_PROVINCE_PRESETS[raw.province].cmhcPstPct;
  const cmhcPstCash = cmhcPremiumAmount * (cmhcPstPct / 100);
  const totalMortgagePrincipal = baseLoanAmount + cmhcPremiumAmount;

  const landTransferTaxEstimate = estimateProvincialLtt(raw.province, homePrice);
  const cashToClose = downPaymentAmount + cmhcPstCash + landTransferTaxEstimate;

  // Statutory Semi-Annual Compounding
  const rDec = Math.max(0, raw.contractRatePct) / 100;
  const earPct = (Math.pow(1 + rDec / 2, 2) - 1) * 100;
  const rMonthSemi = semiAnnualPeriodicRate(raw.contractRatePct, 12);
  const rBiweekSemi = semiAnnualPeriodicRate(raw.contractRatePct, 26);
  const rWeekSemi = semiAnnualPeriodicRate(raw.contractRatePct, 52);

  const monthlyPI = calcPayment(totalMortgagePrincipal, rMonthSemi, amortYrs * 12);
  const biweeklyStdPmt = calcPayment(totalMortgagePrincipal, rBiweekSemi, amortYrs * 26);
  const accelBiweeklyPmt = monthlyPI / 2;
  const accelWeeklyPmt = monthlyPI / 4;

  // Compare against US monthly compounding
  const usMonthlyPI = calcPayment(totalMortgagePrincipal, rDec / 12, amortYrs * 12);
  const lifetimeSavingsVsUsMonthly = Math.max(
    0,
    (usMonthlyPI - monthlyPI) * amortYrs * 12
  );

  // Run all 4 payment frequencies
  const runMonthly = simulateFixedPayment(totalMortgagePrincipal, rMonthSemi, monthlyPI, 12, amortYrs, termYrs);
  const runBiweekly = simulateFixedPayment(totalMortgagePrincipal, rBiweekSemi, biweeklyStdPmt, 26, amortYrs, termYrs);
  const runAccelBw = simulateFixedPayment(totalMortgagePrincipal, rBiweekSemi, accelBiweeklyPmt, 26, amortYrs, termYrs);
  const runAccelWk = simulateFixedPayment(totalMortgagePrincipal, rWeekSemi, accelWeeklyPmt, 52, amortYrs, termYrs);

  const frequencyComparison: CanadianFreqRow[] = [
    {
      id: 'monthly',
      paymentsPerYear: 12,
      paymentAmount: monthlyPI,
      payoffYears: Number((runMonthly.periodsUsed / 12).toFixed(2)),
      totalInterest: runMonthly.totalInterest,
      interestSavedVsMonthly: 0,
      yearsSavedVsMonthly: 0,
    },
    {
      id: 'biweekly',
      paymentsPerYear: 26,
      paymentAmount: biweeklyStdPmt,
      payoffYears: Number((runBiweekly.periodsUsed / 26).toFixed(2)),
      totalInterest: runBiweekly.totalInterest,
      interestSavedVsMonthly: Math.max(0, runMonthly.totalInterest - runBiweekly.totalInterest),
      yearsSavedVsMonthly: Number(Math.max(0, runMonthly.periodsUsed / 12 - runBiweekly.periodsUsed / 26).toFixed(2)),
    },
    {
      id: 'accel_biweekly',
      paymentsPerYear: 26,
      paymentAmount: accelBiweeklyPmt,
      payoffYears: Number((runAccelBw.periodsUsed / 26).toFixed(2)),
      totalInterest: runAccelBw.totalInterest,
      interestSavedVsMonthly: Math.max(0, runMonthly.totalInterest - runAccelBw.totalInterest),
      yearsSavedVsMonthly: Number(Math.max(0, runMonthly.periodsUsed / 12 - runAccelBw.periodsUsed / 26).toFixed(2)),
    },
    {
      id: 'accel_weekly',
      paymentsPerYear: 52,
      paymentAmount: accelWeeklyPmt,
      payoffYears: Number((runAccelWk.periodsUsed / 52).toFixed(2)),
      totalInterest: runAccelWk.totalInterest,
      interestSavedVsMonthly: Math.max(0, runMonthly.totalInterest - runAccelWk.totalInterest),
      yearsSavedVsMonthly: Number(Math.max(0, runMonthly.periodsUsed / 12 - runAccelWk.periodsUsed / 52).toFixed(2)),
    },
  ];

  const selectedRow =
    frequencyComparison.find((f) => f.id === raw.payFreq) || frequencyComparison[0];
  const selectedRun =
    raw.payFreq === 'accel_biweekly'
      ? runAccelBw
      : raw.payFreq === 'accel_weekly'
      ? runAccelWk
      : raw.payFreq === 'biweekly'
      ? runBiweekly
      : runMonthly;

  const monthlyPropertyTax = (homePrice * (Math.max(0, raw.propertyTaxRatePct) / 100)) / 12;
  const monthlyHeatCondo = Math.max(0, raw.monthlyHeatCondo);
  const totalMonthlyHousing = monthlyPI + monthlyPropertyTax + monthlyHeatCondo;

  // OSFI B-20 Stress Test
  const stressTestRatePct = Math.max(5.25, Number((raw.contractRatePct + 2.0).toFixed(2)));
  const rStressMonth = semiAnnualPeriodicRate(stressTestRatePct, 12);
  const stressTestMonthlyPI = calcPayment(totalMortgagePrincipal, rStressMonth, amortYrs * 12);
  const stressTestTotalHousing = stressTestMonthlyPI + monthlyPropertyTax + monthlyHeatCondo;
  const requiredGrossIncomeGds39 = (stressTestTotalHousing / 0.39) * 12;

  // Schedule
  const schedule: CanadianScheduleRow[] = [];
  let cumInt = 0;
  for (let y = 0; y <= amortYrs; y++) {
    cumInt += runMonthly.yearlyInt[y] || 0;
    schedule.push({
      year: y,
      annualPrincipal: runMonthly.yearlyPrinc[y] || 0,
      annualInterest: runMonthly.yearlyInt[y] || 0,
      cumulativeInterest: cumInt,
      endBalanceMonthly: runMonthly.yearlyEndBal[y] ?? 0,
      endBalanceAccelBiweekly: runAccelBw.yearlyEndBal[y] ?? 0,
    });
  }

  return {
    downPaymentAmount,
    minDownPaymentRequired,
    meetsMinDown,
    baseLoanAmount,
    cmhcRatePct,
    cmhcPremiumAmount,
    cmhcPstPct,
    cmhcPstCash,
    totalMortgagePrincipal,
    landTransferTaxEstimate,
    cashToClose,
    effectiveAnnualRatePct: earPct,
    monthlySemiAnnualRatePct: rMonthSemi * 100,
    monthlyPI,
    selectedPeriodicPayment: selectedRow.paymentAmount,
    monthlyPropertyTax,
    monthlyHeatCondo,
    totalMonthlyHousing,
    lifetimeSavingsVsUsMonthly,
    termYears: termYrs,
    termPrincipalPaid: selectedRun.termPrincipal,
    termInterestPaid: selectedRun.termInterest,
    balanceAtRenewal: selectedRun.termEndBal,
    stressTestRatePct,
    stressTestMonthlyPI,
    stressTestTotalHousing,
    requiredGrossIncomeGds39,
    totalInterestMonthly: runMonthly.totalInterest,
    frequencyComparison,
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

export function exportCanadianMortgageCsv(
  result: CanadianMortgageResult,
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.year,
        Math.round(row.annualPrincipal),
        Math.round(row.annualInterest),
        Math.round(row.cumulativeInterest),
        Math.round(row.endBalanceMonthly),
        Math.round(row.endBalanceAccelBiweekly),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
