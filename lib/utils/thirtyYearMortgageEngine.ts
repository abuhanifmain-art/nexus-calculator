/**
 * Pure TypeScript 30-Year Fixed Mortgage, PITI/PMI, Zinsbindung & Discount Points Engine
 * Zero React/DOM/Chart dependencies. Supports US FHFA 2026 limits, HPA PMI cancellation,
 * DACH Zinsbindung / Anschlussfinanzierung stress testing, and RFC-4180 CSV export.
 */

export type ThirtyYearMode = 'payment' | 'compare' | 'zinsbindung';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CHF' | 'CAD';
export type ConformingTier = 'conforming' | 'high_cost' | 'jumbo';

export const FHFA_2026_BASELINE = 832750;
export const FHFA_2026_HIGH_COST = 1249125;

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

export function getDefaultCurrencyForLocale(locale: string): CurrencyCode {
  const l = locale.toLowerCase();
  if (l.startsWith('de') || l.startsWith('fr') || l.startsWith('es')) return 'EUR';
  return 'USD';
}

export interface ThirtyYearPreset {
  id: 'us_conforming' | 'us_low_down' | 'dach_baufi' | 'eu_fixed';
  currency: CurrencyCode;
  homePrice: number;
  downPaymentPct: number;
  interestRatePct: number;
  annualPropertyTax: number;
  annualInsurance: number;
  monthlyHoa: number;
  pmiAnnualRatePct: number;
  extraMonthlyPrincipal: number;
  annualSondertilgung: number;
  fixedYears: number;
  refiRatePct: number;
}

export const THIRTY_YEAR_PRESETS: ThirtyYearPreset[] = [
  {
    id: 'us_conforming',
    currency: 'USD',
    homePrice: 425000,
    downPaymentPct: 20,
    interestRatePct: 6.5,
    annualPropertyTax: 4800,
    annualInsurance: 1200,
    monthlyHoa: 0,
    pmiAnnualRatePct: 0.75,
    extraMonthlyPrincipal: 0,
    annualSondertilgung: 0,
    fixedYears: 10,
    refiRatePct: 7.5,
  },
  {
    id: 'us_low_down',
    currency: 'USD',
    homePrice: 425000,
    downPaymentPct: 10,
    interestRatePct: 6.65,
    annualPropertyTax: 4800,
    annualInsurance: 1200,
    monthlyHoa: 150,
    pmiAnnualRatePct: 0.85,
    extraMonthlyPrincipal: 200,
    annualSondertilgung: 0,
    fixedYears: 10,
    refiRatePct: 7.65,
  },
  {
    id: 'dach_baufi',
    currency: 'EUR',
    homePrice: 425000,
    downPaymentPct: 20,
    interestRatePct: 4.0,
    annualPropertyTax: 600,
    annualInsurance: 480,
    monthlyHoa: 0,
    pmiAnnualRatePct: 0,
    extraMonthlyPrincipal: 0,
    annualSondertilgung: 3000,
    fixedYears: 10,
    refiRatePct: 5.5,
  },
  {
    id: 'eu_fixed',
    currency: 'EUR',
    homePrice: 350000,
    downPaymentPct: 20,
    interestRatePct: 3.6,
    annualPropertyTax: 900,
    annualInsurance: 420,
    monthlyHoa: 0,
    pmiAnnualRatePct: 0,
    extraMonthlyPrincipal: 150,
    annualSondertilgung: 0,
    fixedYears: 15,
    refiRatePct: 5.0,
  },
];

export interface ThirtyYearInputs {
  homePrice: number;
  downPayment: number;
  interestRatePct: number;
  annualPropertyTax: number;
  annualInsurance: number;
  monthlyHoa: number;
  pmiAnnualRatePct: number;
  extraMonthlyPrincipal: number;
  annualSondertilgung: number;
}

export interface ThirtyYearYearRow {
  year: number;
  baseBalance: number;
  accelBalance: number;
  yearPrincipalBase: number;
  yearInterestBase: number;
  cumInterestBase: number;
  cumPrincipalBase: number;
  homeEquityBase: number;
  pmiPaidYear: number;
}

export interface ThirtyYearResult {
  valid: boolean;
  homePrice: number;
  downPayment: number;
  downPaymentPct: number;
  loanAmount: number;
  ltvPct: number;
  interestRatePct: number;
  monthlyPI: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  month1Pmi: number;
  totalMonthlyPiti: number;
  totalMonthlyWithExtra: number;
  month1Interest: number;
  month1Principal: number;
  month1InterestSharePct: number;
  initialTilgungPct: number;
  crossoverMonth: number;
  year10BaseBalance: number;
  year10AccelBalance: number;
  baseTotalInterest: number;
  baseTotalPaidPI: number;
  accelTotalInterest: number;
  interestSaved: number;
  basePayoffMonths: number;
  accelPayoffMonths: number;
  monthsShaved: number;
  pmiCancel80Month: number | null;
  pmiAutoDrop78Month: number | null;
  totalPmiPaid: number;
  conformingTier: ConformingTier;
  yearlySchedule: ThirtyYearYearRow[];
}

export interface TermComparisonRow {
  termYears: number;
  ratePct: number;
  monthlyPI: number;
  monthlyDeltaVs30: number;
  year10Balance: number;
  crossoverMonth: number;
  totalInterest: number;
  interestSavedVs30: number;
}

export interface RateSensitivityRow {
  deltaPct: number;
  ratePct: number;
  monthlyPI: number;
  totalMonthlyPiti: number;
  year10Balance: number;
  totalInterest: number;
  interestDiffVsBase: number;
}

export interface CompareTermsResult {
  valid: boolean;
  terms: TermComparisonRow[];
  rateMatrix: RateSensitivityRow[];
}

export interface ZinsbindungPointsInputs {
  loanAmount: number;
  baseRatePct: number;
  fixedYears: number;
  refiRatePct: number;
  extraMonthlyPrincipal: number;
  annualSondertilgung: number;
  pointsCount: number;
  rateReductionPerPointPct: number;
}

export interface ZinsbindungPointsResult {
  valid: boolean;
  fixedYears: number;
  remainingYears: number;
  baseMonthlyPI: number;
  restschuldBase: number;
  restschuldAccel: number;
  newMonthlyPIBase: number;
  newMonthlyPIAccel: number;
  monthlyShockBase: number;
  extraInterestFromShock: number;
  pointsCost: number;
  pointsNewRatePct: number;
  pointsNewMonthlyPI: number;
  pointsMonthlySavings: number;
  pointsBreakEvenMonths: number | null;
  pointsNetLifetimeSavings30Yr: number;
}

function clamp(v: number, min: number, max: number): number {
  const n = Number.isFinite(v) ? v : min;
  return Math.min(max, Math.max(min, n));
}

export function calcMonthlyPI(principal: number, annualRatePct: number, termMonths: number): number {
  if (principal <= 0 || termMonths <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r <= 1e-10) return principal / termMonths;
  const factor = Math.pow(1 + r, termMonths);
  return (principal * (r * factor)) / (factor - 1);
}

export function calcRemainingBalance(principal: number, annualRatePct: number, totalMonths: number, elapsedMonths: number): number {
  if (principal <= 0 || elapsedMonths >= totalMonths) return 0;
  if (elapsedMonths <= 0) return principal;
  const r = annualRatePct / 100 / 12;
  if (r <= 1e-10) return principal * (1 - elapsedMonths / totalMonths);
  const fN = Math.pow(1 + r, totalMonths);
  const fK = Math.pow(1 + r, elapsedMonths);
  return Math.max(0, principal * ((fN - fK) / (fN - 1)));
}

/**
 * Mode 1: Full 360-Month 30-Year Fixed Mortgage, PITI, HPA PMI Drop-off & Prepayment Engine
 */
export function calculateThirtyYearMortgage(inputs: ThirtyYearInputs): ThirtyYearResult {
  const homePrice = clamp(inputs.homePrice, 0, 1e9);
  const downPayment = clamp(inputs.downPayment, 0, homePrice);
  const loanAmount = Math.max(0, homePrice - downPayment);
  const interestRatePct = clamp(inputs.interestRatePct, 0, 25);
  const annualPropertyTax = clamp(inputs.annualPropertyTax, 0, 1e7);
  const annualInsurance = clamp(inputs.annualInsurance, 0, 1e6);
  const monthlyHoa = clamp(inputs.monthlyHoa, 0, 1e5);
  const pmiAnnualRatePct = clamp(inputs.pmiAnnualRatePct, 0, 5);
  const extraMonthlyPrincipal = clamp(inputs.extraMonthlyPrincipal, 0, 1e6);
  const annualSondertilgung = clamp(inputs.annualSondertilgung, 0, 1e7);

  if (loanAmount <= 0 || homePrice <= 0) {
    return {
      valid: false,
      homePrice,
      downPayment,
      downPaymentPct: 0,
      loanAmount: 0,
      ltvPct: 0,
      interestRatePct,
      monthlyPI: 0,
      monthlyTax: 0,
      monthlyInsurance: 0,
      monthlyHoa,
      month1Pmi: 0,
      totalMonthlyPiti: 0,
      totalMonthlyWithExtra: 0,
      month1Interest: 0,
      month1Principal: 0,
      month1InterestSharePct: 0,
      initialTilgungPct: 0,
      crossoverMonth: 0,
      year10BaseBalance: 0,
      year10AccelBalance: 0,
      baseTotalInterest: 0,
      baseTotalPaidPI: 0,
      accelTotalInterest: 0,
      interestSaved: 0,
      basePayoffMonths: 360,
      accelPayoffMonths: 360,
      monthsShaved: 0,
      pmiCancel80Month: null,
      pmiAutoDrop78Month: null,
      totalPmiPaid: 0,
      conformingTier: 'conforming',
      yearlySchedule: [],
    };
  }

  const N = 360;
  const r = interestRatePct / 100 / 12;
  const downPaymentPct = (downPayment / homePrice) * 100;
  const ltvPct = (loanAmount / homePrice) * 100;
  const monthlyPI = calcMonthlyPI(loanAmount, interestRatePct, N);
  const monthlyTax = annualPropertyTax / 12;
  const monthlyInsurance = annualInsurance / 12;
  const hasPmiInitially = ltvPct > 80.0001 && pmiAnnualRatePct > 0;
  const monthlyPmiAmount = hasPmiInitially ? (loanAmount * (pmiAnnualRatePct / 100)) / 12 : 0;

  const month1Interest = loanAmount * r;
  const month1Principal = Math.min(loanAmount, monthlyPI - month1Interest);
  const month1InterestSharePct = monthlyPI > 0 ? (month1Interest / monthlyPI) * 100 : 0;
  const initialTilgungPct = (month1Principal * 12 / loanAmount) * 100;

  const totalMonthlyPiti = monthlyPI + monthlyTax + monthlyInsurance + monthlyHoa + monthlyPmiAmount;
  const totalMonthlyWithExtra = totalMonthlyPiti + extraMonthlyPrincipal;

  const conformingTier: ConformingTier =
    loanAmount <= FHFA_2026_BASELINE
      ? 'conforming'
      : loanAmount <= FHFA_2026_HIGH_COST
        ? 'high_cost'
        : 'jumbo';

  // Run exact 360-month baseline and accelerated simulations
  let baseBal = loanAmount;
  let accelBal = loanAmount;
  let cumInterestBase = 0;
  let cumPrincipalBase = 0;
  let accelTotalInterest = 0;
  let crossoverMonth = 0;
  let pmiCancel80Month: number | null = null;
  let pmiAutoDrop78Month: number | null = null;
  let totalPmiPaid = 0;
  let accelPayoffMonths = N;
  let accelPaidOff = false;
  let year10BaseBalance = 0;
  let year10AccelBalance = 0;

  const threshold80 = homePrice * 0.8;
  const threshold78 = homePrice * 0.78;

  const yearlySchedule: ThirtyYearYearRow[] = [];

  for (let yr = 1; yr <= 30; yr++) {
    let yearPrincipalBase = 0;
    let yearInterestBase = 0;
    let pmiPaidYear = 0;

    for (let m = 1; m <= 12; m++) {
      const monthIdx = (yr - 1) * 12 + m;

      // Baseline month
      if (baseBal > 0.005) {
        const interest = baseBal * r;
        const principal = Math.min(baseBal, monthlyPI - interest);
        baseBal = Math.max(0, baseBal - principal);
        yearInterestBase += interest;
        yearPrincipalBase += principal;
        cumInterestBase += interest;
        cumPrincipalBase += principal;
        if (crossoverMonth === 0 && principal > interest) {
          crossoverMonth = monthIdx;
        }
      }

      // Accelerated month (extra monthly + annual Sondertilgung in month 12)
      if (!accelPaidOff && accelBal > 0.005) {
        const pmiActive = hasPmiInitially && accelBal > threshold78;
        if (pmiActive) {
          pmiPaidYear += monthlyPmiAmount;
          totalPmiPaid += monthlyPmiAmount;
        }
        const interestA = accelBal * r;
        const annualExtra = m === 12 ? annualSondertilgung : 0;
        const scheduledPrin = Math.max(0, monthlyPI - interestA);
        const totalPrin = Math.min(accelBal, scheduledPrin + extraMonthlyPrincipal + annualExtra);
        accelBal = Math.max(0, accelBal - totalPrin);
        accelTotalInterest += interestA;

        if (hasPmiInitially && pmiCancel80Month === null && accelBal <= threshold80) {
          pmiCancel80Month = monthIdx;
        }
        if (hasPmiInitially && pmiAutoDrop78Month === null && accelBal <= threshold78) {
          pmiAutoDrop78Month = monthIdx;
        }
        if (accelBal <= 0.01) {
          accelBal = 0;
          accelPayoffMonths = monthIdx;
          accelPaidOff = true;
        }
      }
    }

    if (yr === 10) {
      year10BaseBalance = baseBal;
      year10AccelBalance = accelBal;
    }

    yearlySchedule.push({
      year: yr,
      baseBalance: baseBal,
      accelBalance: accelBal,
      yearPrincipalBase,
      yearInterestBase,
      cumInterestBase,
      cumPrincipalBase,
      homeEquityBase: homePrice - baseBal,
      pmiPaidYear,
    });
  }

  const baseTotalPaidPI = loanAmount + cumInterestBase;
  const interestSaved = Math.max(0, cumInterestBase - accelTotalInterest);
  const monthsShaved = Math.max(0, N - accelPayoffMonths);

  return {
    valid: true,
    homePrice,
    downPayment,
    downPaymentPct,
    loanAmount,
    ltvPct,
    interestRatePct,
    monthlyPI,
    monthlyTax,
    monthlyInsurance,
    monthlyHoa,
    month1Pmi: monthlyPmiAmount,
    totalMonthlyPiti,
    totalMonthlyWithExtra,
    month1Interest,
    month1Principal,
    month1InterestSharePct,
    initialTilgungPct,
    crossoverMonth,
    year10BaseBalance,
    year10AccelBalance,
    baseTotalInterest: cumInterestBase,
    baseTotalPaidPI,
    accelTotalInterest,
    interestSaved,
    basePayoffMonths: N,
    accelPayoffMonths,
    monthsShaved,
    pmiCancel80Month,
    pmiAutoDrop78Month,
    totalPmiPaid,
    conformingTier,
    yearlySchedule,
  };
}

/**
 * Mode 2: 30-Year vs 20-Year vs 15-Year Comparison + Rate Sensitivity Matrix
 */
export function compareMortgageTermsAndRates(
  loanAmount: number,
  baseRatePct: number,
  monthlyEscrowAndHoa: number,
  spread20YrPct = 0.25,
  spread15YrPct = 0.65
): CompareTermsResult {
  const loan = clamp(loanAmount, 0, 1e9);
  const rate = clamp(baseRatePct, 0, 25);
  if (loan <= 0) return { valid: false, terms: [], rateMatrix: [] };

  const buildTerm = (termYears: number, rPct: number) => {
    const n = termYears * 12;
    const pmt = calcMonthlyPI(loan, rPct, n);
    const r = rPct / 100 / 12;
    let bal = loan;
    let totalInt = 0;
    let cross = 0;
    let yr10 = 0;
    for (let m = 1; m <= n; m++) {
      const interest = bal * r;
      const prin = Math.min(bal, pmt - interest);
      bal = Math.max(0, bal - prin);
      totalInt += interest;
      if (cross === 0 && prin > interest) cross = m;
      if (m === 120) yr10 = bal;
    }
    return { termYears, ratePct: rPct, monthlyPI: pmt, year10Balance: yr10, crossoverMonth: cross, totalInterest: totalInt };
  };

  const t30 = buildTerm(30, rate);
  const t20 = buildTerm(20, Math.max(0.25, rate - spread20YrPct));
  const t15 = buildTerm(15, Math.max(0.25, rate - spread15YrPct));

  const terms: TermComparisonRow[] = [t30, t20, t15].map((t) => ({
    ...t,
    monthlyDeltaVs30: t.monthlyPI - t30.monthlyPI,
    interestSavedVs30: Math.max(0, t30.totalInterest - t.totalInterest),
  }));

  const deltas = [-1.0, -0.5, 0, 0.5, 1.0];
  const rateMatrix: RateSensitivityRow[] = deltas.map((d) => {
    const rPct = Math.max(0.5, rate + d);
    const pmt = calcMonthlyPI(loan, rPct, 360);
    const yr10 = calcRemainingBalance(loan, rPct, 360, 120);
    const totalInt = pmt * 360 - loan;
    return {
      deltaPct: d,
      ratePct: rPct,
      monthlyPI: pmt,
      totalMonthlyPiti: pmt + monthlyEscrowAndHoa,
      year10Balance: yr10,
      totalInterest: totalInt,
      interestDiffVsBase: totalInt - t30.totalInterest,
    };
  });

  return { valid: true, terms, rateMatrix };
}

/**
 * Mode 3: EU/DACH Zinsbindung (Anschlussfinanzierung) Rate-Shock + US Discount Points Break-Even
 */
export function analyzeZinsbindungAndPoints(inputs: ZinsbindungPointsInputs): ZinsbindungPointsResult {
  const loan = clamp(inputs.loanAmount, 0, 1e9);
  const baseRate = clamp(inputs.baseRatePct, 0, 25);
  const fixedYears = Math.round(clamp(inputs.fixedYears, 5, 25));
  const refiRate = clamp(inputs.refiRatePct, 0, 25);
  const extraMo = clamp(inputs.extraMonthlyPrincipal, 0, 1e6);
  const annualSonder = clamp(inputs.annualSondertilgung, 0, 1e7);
  const pointsCount = clamp(inputs.pointsCount, 0, 5);
  const redPerPoint = clamp(inputs.rateReductionPerPointPct, 0.05, 1.0);

  if (loan <= 0) {
    return {
      valid: false,
      fixedYears,
      remainingYears: 30 - fixedYears,
      baseMonthlyPI: 0,
      restschuldBase: 0,
      restschuldAccel: 0,
      newMonthlyPIBase: 0,
      newMonthlyPIAccel: 0,
      monthlyShockBase: 0,
      extraInterestFromShock: 0,
      pointsCost: 0,
      pointsNewRatePct: baseRate,
      pointsNewMonthlyPI: 0,
      pointsMonthlySavings: 0,
      pointsBreakEvenMonths: null,
      pointsNetLifetimeSavings30Yr: 0,
    };
  }

  const remainingYears = 30 - fixedYears;
  const fixedMonths = fixedYears * 12;
  const remMonths = remainingYears * 12;
  const baseMonthlyPI = calcMonthlyPI(loan, baseRate, 360);
  const r = baseRate / 100 / 12;

  const restschuldBase = calcRemainingBalance(loan, baseRate, 360, fixedMonths);

  // Accelerated Restschuld at fixedMonths
  let balA = loan;
  for (let m = 1; m <= fixedMonths; m++) {
    if (balA <= 0) break;
    const interest = balA * r;
    const annualExtra = m % 12 === 0 ? annualSonder : 0;
    const prin = Math.min(balA, Math.max(0, baseMonthlyPI - interest) + extraMo + annualExtra);
    balA = Math.max(0, balA - prin);
  }
  const restschuldAccel = balA;

  const newMonthlyPIBase = calcMonthlyPI(restschuldBase, refiRate, remMonths);
  const newMonthlyPIAccel = calcMonthlyPI(restschuldAccel, refiRate, remMonths);
  const monthlyShockBase = newMonthlyPIBase - baseMonthlyPI;
  const extraInterestFromShock = Math.max(0, (newMonthlyPIBase - baseMonthlyPI) * remMonths);

  // Discount points break-even
  const pointsCost = loan * (pointsCount / 100);
  const pointsNewRatePct = Math.max(0.25, baseRate - pointsCount * redPerPoint);
  const pointsNewMonthlyPI = calcMonthlyPI(loan, pointsNewRatePct, 360);
  const pointsMonthlySavings = Math.max(0, baseMonthlyPI - pointsNewMonthlyPI);
  const pointsBreakEvenMonths =
    pointsCost > 0 && pointsMonthlySavings > 0.01 ? pointsCost / pointsMonthlySavings : null;
  const pointsNetLifetimeSavings30Yr = pointsMonthlySavings * 360 - pointsCost;

  return {
    valid: true,
    fixedYears,
    remainingYears,
    baseMonthlyPI,
    restschuldBase,
    restschuldAccel,
    newMonthlyPIBase,
    newMonthlyPIAccel,
    monthlyShockBase,
    extraInterestFromShock,
    pointsCost,
    pointsNewRatePct,
    pointsNewMonthlyPI,
    pointsMonthlySavings,
    pointsBreakEvenMonths,
    pointsNetLifetimeSavings30Yr,
  };
}

function escapeCsvCell(v: string | number): string {
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function generateThirtyYearCsv(result: ThirtyYearResult, headers: string[]): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.yearlySchedule) {
    lines.push(
      [
        row.year,
        row.yearPrincipalBase.toFixed(2),
        row.yearInterestBase.toFixed(2),
        row.cumInterestBase.toFixed(2),
        row.baseBalance.toFixed(2),
        row.accelBalance.toFixed(2),
        row.homeEquityBase.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
