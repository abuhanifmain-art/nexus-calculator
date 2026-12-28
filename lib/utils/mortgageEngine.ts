// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Mortgage PITI, PMI Auto-Drop, Payoff & Comparison Engine
// Zero DOM / Zero React — models US (PITI + HPA 78% LTV PMI auto-drop)
// and EU (DE Kaufnebenkosten, FR HCSF 25y, ES ITP/IBI) mortgages, extra
// monthly / annual / biweekly acceleration, 15/20/30-yr term comparison,
// +/-0.75% rate sensitivity, income guidelines, and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type MortgageRegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type MortgageMode = 'payment' | 'compare' | 'payoff' | 'schedule';

export interface MortgageInput {
  region: MortgageRegionCode;
  currency: 'USD' | 'EUR';
  homePrice: number;
  downPaymentPct: number;
  interestRatePct: number;
  loanTermYears: number;
  propertyTaxRatePct: number; // % of home price per year
  annualInsurance: number;
  hoaMonthly: number;
  pmiRatePct: number; // % of loan per year if LTV > 80%
  closingCostsPct: number; // % of home price
  extraMonthly: number;
  extraAnnual: number;
  biweeklyEnabled: boolean;
}

export interface MortgageScheduleRow {
  year: number;
  annualPrincipal: number;
  annualInterest: number;
  annualEscrowAndHoa: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
  endBalanceBase: number;
  endBalanceAccel: number;
  homeEquityBase: number;
}

export interface TermCompareRow {
  termYears: number;
  monthlyPI: number;
  totalMonthlyPiti: number;
  totalInterest: number;
  interestDeltaVs30: number;
}

export interface RateStressRow {
  offsetPct: number;
  ratePct: number;
  monthlyPI: number;
  totalMonthlyPiti: number;
  totalInterest: number;
}

export interface MortgageResult {
  loanAmount: number;
  downPaymentAmount: number;
  ltvPct: number;
  closingCostsAmount: number;
  cashToClose: number;
  // Monthly PITI breakdown
  monthlyPI: number;
  monthlyPropertyTax: number;
  monthlyInsurance: number;
  monthlyPmiInitial: number;
  monthlyHoa: number;
  totalMonthlyPayment: number;
  // Lifetime totals (base)
  totalInterestBase: number;
  totalPmiBase: number;
  totalCostBase: number;
  pmiDropMonthBase: number | null; // null if no PMI
  // Accelerated payoff (extra monthly + annual + optional biweekly)
  hasAcceleration: boolean;
  baseMonths: number;
  accelMonths: number;
  monthsSaved: number;
  totalInterestAccel: number;
  interestSaved: number;
  // Built-in Biweekly preview (1 extra P&I payment per year)
  biweeklyMonthsSaved: number;
  biweeklyInterestSaved: number;
  // Income Guidelines
  requiredAnnualIncome28: number;
  requiredAnnualIncome35: number;
  // Comparison & Schedule
  termComparison: TermCompareRow[];
  rateStress: RateStressRow[];
  schedule: MortgageScheduleRow[];
}

export const REGIONAL_MORTGAGE_PRESETS: Record<
  MortgageRegionCode,
  { label: string; input: MortgageInput }
> = {
  US: {
    label: 'US 2026 (30-Yr Fixed)',
    input: {
      region: 'US',
      currency: 'USD',
      homePrice: 425000,
      downPaymentPct: 20,
      interestRatePct: 6.35,
      loanTermYears: 30,
      propertyTaxRatePct: 1.15,
      annualInsurance: 1800,
      hoaMonthly: 150,
      pmiRatePct: 0.65,
      closingCostsPct: 3.0,
      extraMonthly: 0,
      extraAnnual: 0,
      biweeklyEnabled: false,
    },
  },
  DE: {
    label: 'DE 2026 (Baufinanzierung)',
    input: {
      region: 'DE',
      currency: 'EUR',
      homePrice: 420000,
      downPaymentPct: 20,
      interestRatePct: 3.6,
      loanTermYears: 25,
      propertyTaxRatePct: 0.15,
      annualInsurance: 480,
      hoaMonthly: 240,
      pmiRatePct: 0,
      closingCostsPct: 10.5,
      extraMonthly: 0,
      extraAnnual: 0,
      biweeklyEnabled: false,
    },
  },
  FR: {
    label: 'FR 2026 (Crédit Immo 25a)',
    input: {
      region: 'FR',
      currency: 'EUR',
      homePrice: 340000,
      downPaymentPct: 15,
      interestRatePct: 3.45,
      loanTermYears: 25,
      propertyTaxRatePct: 0.4,
      annualInsurance: 1300,
      hoaMonthly: 120,
      pmiRatePct: 0,
      closingCostsPct: 8.0,
      extraMonthly: 0,
      extraAnnual: 0,
      biweeklyEnabled: false,
    },
  },
  ES: {
    label: 'ES 2026 (Hipoteca Fija)',
    input: {
      region: 'ES',
      currency: 'EUR',
      homePrice: 290000,
      downPaymentPct: 20,
      interestRatePct: 3.15,
      loanTermYears: 30,
      propertyTaxRatePct: 0.35,
      annualInsurance: 420,
      hoaMonthly: 85,
      pmiRatePct: 0,
      closingCostsPct: 10.0,
      extraMonthly: 0,
      extraAnnual: 0,
      biweeklyEnabled: false,
    },
  },
};

export function localeToMortgageRegion(locale: string): MortgageRegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

export function calcMonthlyPI(
  principal: number,
  annualRatePct: number,
  termYears: number
): number {
  const L = Math.max(0, principal);
  const n = Math.max(12, Math.round(termYears * 12));
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (L === 0) return 0;
  if (r === 0) return L / n;
  const pow = Math.pow(1 + r, n);
  return (L * (r * pow)) / (pow - 1);
}

interface LoanRun {
  months: number;
  totalInterest: number;
  totalPmi: number;
  pmiDropMonth: number | null;
  yearlyEndBalance: number[];
  yearlyPrincipal: number[];
  yearlyInterest: number[];
}

function simulateAmortization(
  homePrice: number,
  loanAmount: number,
  annualRatePct: number,
  termYears: number,
  pmiRatePct: number,
  extraMonthly: number,
  extraAnnual: number
): LoanRun {
  const n = Math.max(12, Math.round(termYears * 12));
  const r = Math.max(0, annualRatePct) / 100 / 12;
  const pi = calcMonthlyPI(loanAmount, annualRatePct, termYears);
  const initialLtv = homePrice > 0 ? (loanAmount / homePrice) * 100 : 0;
  const needsPmi = initialLtv > 80.01 && pmiRatePct > 0;
  const pmiMonthlyAmt = needsPmi ? (loanAmount * (pmiRatePct / 100)) / 12 : 0;
  const pmiDropThreshold = homePrice * 0.78;

  let bal = loanAmount;
  let totalInterest = 0;
  let totalPmi = 0;
  let pmiDropMonth: number | null = null;
  let months = 0;

  const yearlyEndBalance: number[] = [loanAmount];
  const yearlyPrincipal: number[] = [0];
  const yearlyInterest: number[] = [0];

  let yrPrinc = 0;
  let yrInt = 0;

  for (let m = 1; m <= n && bal > 0.01; m++) {
    months = m;
    const interest = bal * r;
    let principalPay = Math.max(0, pi - interest);
    const annualBonus = m % 12 === 0 ? Math.max(0, extraAnnual) : 0;
    const totalExtra = Math.max(0, extraMonthly) + annualBonus;
    principalPay = Math.min(bal, principalPay + totalExtra);

    // PMI check before balance drops below 78% of original value
    if (needsPmi && pmiDropMonth === null) {
      if (bal <= pmiDropThreshold) {
        pmiDropMonth = m;
      } else {
        totalPmi += pmiMonthlyAmt;
      }
    }

    bal = Math.max(0, bal - principalPay);
    totalInterest += interest;
    yrPrinc += principalPay;
    yrInt += interest;

    if (m % 12 === 0 || bal <= 0.01) {
      if (m % 12 === 0) {
        yearlyEndBalance.push(bal);
        yearlyPrincipal.push(yrPrinc);
        yearlyInterest.push(yrInt);
        yrPrinc = 0;
        yrInt = 0;
      } else if (bal <= 0.01) {
        yearlyEndBalance.push(0);
        yearlyPrincipal.push(yrPrinc);
        yearlyInterest.push(yrInt);
        yrPrinc = 0;
        yrInt = 0;
      }
    }
  }

  // Pad remaining years with 0 balance for chart alignment
  while (yearlyEndBalance.length <= termYears) {
    yearlyEndBalance.push(0);
    yearlyPrincipal.push(0);
    yearlyInterest.push(0);
  }

  return {
    months,
    totalInterest,
    totalPmi,
    pmiDropMonth,
    yearlyEndBalance,
    yearlyPrincipal,
    yearlyInterest,
  };
}

export function calculateMortgage(raw: MortgageInput): MortgageResult {
  const homePrice = Math.max(10000, raw.homePrice);
  const downPct = Math.max(0, Math.min(95, raw.downPaymentPct));
  const downPaymentAmount = homePrice * (downPct / 100);
  const loanAmount = Math.max(0, homePrice - downPaymentAmount);
  const ltvPct = homePrice > 0 ? (loanAmount / homePrice) * 100 : 0;
  const termYears = Math.max(5, Math.min(40, Math.round(raw.loanTermYears)));
  const closingCostsAmount = homePrice * (Math.max(0, raw.closingCostsPct) / 100);
  const cashToClose = downPaymentAmount + closingCostsAmount;

  const monthlyPI = calcMonthlyPI(loanAmount, raw.interestRatePct, termYears);
  const monthlyPropertyTax = (homePrice * (Math.max(0, raw.propertyTaxRatePct) / 100)) / 12;
  const monthlyInsurance = Math.max(0, raw.annualInsurance) / 12;
  const monthlyHoa = Math.max(0, raw.hoaMonthly);
  const monthlyPmiInitial =
    ltvPct > 80.01 && raw.pmiRatePct > 0 ? (loanAmount * (raw.pmiRatePct / 100)) / 12 : 0;
  const totalMonthlyPayment =
    monthlyPI + monthlyPropertyTax + monthlyInsurance + monthlyPmiInitial + monthlyHoa;

  const baseRun = simulateAmortization(
    homePrice,
    loanAmount,
    raw.interestRatePct,
    termYears,
    raw.pmiRatePct,
    0,
    0
  );

  const biweeklyExtraMonthly = raw.biweeklyEnabled ? monthlyPI / 12 : 0;
  const effectiveExtraMonthly = Math.max(0, raw.extraMonthly) + biweeklyExtraMonthly;
  const effectiveExtraAnnual = Math.max(0, raw.extraAnnual);
  const hasAcceleration = effectiveExtraMonthly > 0 || effectiveExtraAnnual > 0;

  const accelRun = hasAcceleration
    ? simulateAmortization(
        homePrice,
        loanAmount,
        raw.interestRatePct,
        termYears,
        raw.pmiRatePct,
        effectiveExtraMonthly,
        effectiveExtraAnnual
      )
    : baseRun;

  // Built-in Biweekly Preview (even if toggle is off)
  const biweeklyPreview = simulateAmortization(
    homePrice,
    loanAmount,
    raw.interestRatePct,
    termYears,
    raw.pmiRatePct,
    monthlyPI / 12,
    0
  );

  const escrowAndHoaAnnual = (monthlyPropertyTax + monthlyInsurance + monthlyHoa) * 12;
  const schedule: MortgageScheduleRow[] = [];
  let cumP = 0;
  let cumI = 0;
  for (let y = 0; y <= termYears; y++) {
    cumP += baseRun.yearlyPrincipal[y] || 0;
    cumI += baseRun.yearlyInterest[y] || 0;
    const endBase = baseRun.yearlyEndBalance[y] ?? 0;
    const endAccel = accelRun.yearlyEndBalance[y] ?? 0;
    schedule.push({
      year: y,
      annualPrincipal: baseRun.yearlyPrincipal[y] || 0,
      annualInterest: baseRun.yearlyInterest[y] || 0,
      annualEscrowAndHoa: y === 0 ? 0 : escrowAndHoaAnnual,
      cumulativePrincipal: cumP,
      cumulativeInterest: cumI,
      endBalanceBase: endBase,
      endBalanceAccel: endAccel,
      homeEquityBase: Math.max(0, homePrice - endBase),
    });
  }

  // Term comparison (15 / 20 / 30 yrs at same rate)
  const run30 = simulateAmortization(
    homePrice,
    loanAmount,
    raw.interestRatePct,
    30,
    raw.pmiRatePct,
    0,
    0
  );
  const termComparison: TermCompareRow[] = [15, 20, 30].map((tYrs) => {
    const piT = calcMonthlyPI(loanAmount, raw.interestRatePct, tYrs);
    const simT =
      tYrs === 30
        ? run30
        : simulateAmortization(homePrice, loanAmount, raw.interestRatePct, tYrs, raw.pmiRatePct, 0, 0);
    return {
      termYears: tYrs,
      monthlyPI: piT,
      totalMonthlyPiti: piT + monthlyPropertyTax + monthlyInsurance + monthlyPmiInitial + monthlyHoa,
      totalInterest: simT.totalInterest,
      interestDeltaVs30: simT.totalInterest - run30.totalInterest,
    };
  });

  // Rate Stress (-0.75%, Base, +0.75%)
  const rateStress: RateStressRow[] = [-0.75, 0, 0.75].map((offset) => {
    const rPct = Math.max(0.5, Number((raw.interestRatePct + offset).toFixed(2)));
    const piR = calcMonthlyPI(loanAmount, rPct, termYears);
    const simR =
      offset === 0
        ? baseRun
        : simulateAmortization(homePrice, loanAmount, rPct, termYears, raw.pmiRatePct, 0, 0);
    return {
      offsetPct: offset,
      ratePct: rPct,
      monthlyPI: piR,
      totalMonthlyPiti: piR + monthlyPropertyTax + monthlyInsurance + monthlyPmiInitial + monthlyHoa,
      totalInterest: simR.totalInterest,
    };
  });

  const totalCostBase =
    loanAmount +
    baseRun.totalInterest +
    baseRun.totalPmi +
    escrowAndHoaAnnual * termYears +
    downPaymentAmount;

  return {
    loanAmount,
    downPaymentAmount,
    ltvPct,
    closingCostsAmount,
    cashToClose,
    monthlyPI,
    monthlyPropertyTax,
    monthlyInsurance,
    monthlyPmiInitial,
    monthlyHoa,
    totalMonthlyPayment,
    totalInterestBase: baseRun.totalInterest,
    totalPmiBase: baseRun.totalPmi,
    totalCostBase,
    pmiDropMonthBase: baseRun.pmiDropMonth,
    hasAcceleration,
    baseMonths: baseRun.months,
    accelMonths: accelRun.months,
    monthsSaved: Math.max(0, baseRun.months - accelRun.months),
    totalInterestAccel: accelRun.totalInterest,
    interestSaved: Math.max(0, baseRun.totalInterest - accelRun.totalInterest),
    biweeklyMonthsSaved: Math.max(0, baseRun.months - biweeklyPreview.months),
    biweeklyInterestSaved: Math.max(0, baseRun.totalInterest - biweeklyPreview.totalInterest),
    requiredAnnualIncome28: (totalMonthlyPayment / 0.28) * 12,
    requiredAnnualIncome35: (totalMonthlyPayment / 0.35) * 12,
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

export function exportMortgageCsv(
  result: MortgageResult,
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
        Math.round(row.endBalanceBase),
        Math.round(row.homeEquityBase),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
