/**
 * Pure TypeScript Certificate of Deposit (CD), Compte à Terme (CAT) & Festgeld Engine
 * Zero React/DOM/Chart dependencies. Supports daily/monthly/quarterly/annual compounding,
 * Simple In Fine (TRAAB / Endfällig) payout, regional tax allowances (DE Sparer-Pauschbetrag),
 * CD Ladder / Zinstreppe builder, early-withdrawal break-even, and RFC-4180 CSV export.
 */

export type CdMode = 'maturity' | 'ladder' | 'penalty';
export type CompoundingMode = 'daily' | 'monthly' | 'quarterly' | 'annual' | 'simple_in_fine';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CHF' | 'CAD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  insuranceLimit: number;
  insuranceAgency: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', insuranceLimit: 250000, insuranceAgency: 'FDIC / NCUA' },
  EUR: { code: 'EUR', symbol: '€', insuranceLimit: 100000, insuranceAgency: 'EU DGS' },
  GBP: { code: 'GBP', symbol: '£', insuranceLimit: 85000, insuranceAgency: 'FSCS' },
  CHF: { code: 'CHF', symbol: 'CHF ', insuranceLimit: 100000, insuranceAgency: 'esisuisse' },
  CAD: { code: 'CAD', symbol: 'CA$', insuranceLimit: 100000, insuranceAgency: 'CDIC' },
};

export const TERM_MONTH_CHIPS = [6, 12, 18, 24, 36, 48, 60] as const;

export const CD_TAX_PRESETS = [
  { id: 'zero', label: '0% (IRA / CELI)', taxPct: 0, allowance: 0 },
  { id: 'es', label: '19% (ES Ahorro)', taxPct: 19, allowance: 0 },
  { id: 'us', label: '22% (US Fed)', taxPct: 22, allowance: 0 },
  { id: 'de', label: '26.375% (DE + 1k €)', taxPct: 26.375, allowance: 1000 },
  { id: 'fr', label: '30% (FR PFU)', taxPct: 30, allowance: 0 },
] as const;

export interface CdPreset {
  id: 'us_cd_3yr' | 'fr_cat_36m' | 'de_festgeld_3yr' | 'es_plazo_24m';
  currency: CurrencyCode;
  deposit: number;
  termMonths: number;
  nominalRatePct: number;
  compounding: CompoundingMode;
  taxRatePct: number;
  annualTaxAllowance: number;
  inflationPct: number;
}

export const CD_PRESETS: CdPreset[] = [
  {
    id: 'us_cd_3yr',
    currency: 'USD',
    deposit: 10000,
    termMonths: 36,
    nominalRatePct: 4.8,
    compounding: 'monthly',
    taxRatePct: 22,
    annualTaxAllowance: 0,
    inflationPct: 2.5,
  },
  {
    id: 'fr_cat_36m',
    currency: 'EUR',
    deposit: 40000,
    termMonths: 36,
    nominalRatePct: 3.4,
    compounding: 'simple_in_fine',
    taxRatePct: 30,
    annualTaxAllowance: 0,
    inflationPct: 2.0,
  },
  {
    id: 'de_festgeld_3yr',
    currency: 'EUR',
    deposit: 50000,
    termMonths: 36,
    nominalRatePct: 3.25,
    compounding: 'annual',
    taxRatePct: 26.375,
    annualTaxAllowance: 1000,
    inflationPct: 2.2,
  },
  {
    id: 'es_plazo_24m',
    currency: 'EUR',
    deposit: 25000,
    termMonths: 24,
    nominalRatePct: 3.1,
    compounding: 'annual',
    taxRatePct: 19,
    annualTaxAllowance: 0,
    inflationPct: 2.2,
  },
];

export interface CdMaturityInputs {
  deposit: number;
  termMonths: number;
  nominalRatePct: number;
  compounding: CompoundingMode;
  taxRatePct: number;
  annualTaxAllowance: number;
  inflationPct: number;
  currency: CurrencyCode;
}

export interface CdScheduleRow {
  stepLabel: string;
  elapsedMonths: number;
  grossBalance: number;
  periodInterest: number;
  periodTax: number;
  netBalance: number;
  realNetBalance: number;
}

export interface CdMaturityResult {
  valid: boolean;
  deposit: number;
  termMonths: number;
  termYears: number;
  nominalRatePct: number;
  compounding: CompoundingMode;
  effectiveApyPct: number;
  grossMaturity: number;
  grossInterest: number;
  taxPaid: number;
  netInterest: number;
  netMaturity: number;
  netApyPct: number;
  realNetMaturity: number;
  realFisherNetApyPct: number;
  monthlyAvgNetInterest: number;
  insuranceLimit: number;
  insuranceAgency: string;
  withinInsuranceLimit: boolean;
  schedule: CdScheduleRow[];
}

export interface CdLadderInputs {
  totalDeposit: number;
  rungCount: number; // 3, 4, or 5
  rungRatesPct: number[]; // rates for Year 1..5 rungs
  compounding: CompoundingMode;
  taxRatePct: number;
  annualTaxAllowance: number;
}

export interface CdLadderRung {
  rungIndex: number;
  termYears: number;
  termMonths: number;
  principal: number;
  ratePct: number;
  effectiveApyPct: number;
  grossMaturity: number;
  grossInterest: number;
  netInterest: number;
  netMaturity: number;
}

export interface CdLadderResult {
  valid: boolean;
  totalDeposit: number;
  rungCount: number;
  principalPerRung: number;
  blendedApyPct: number;
  totalGrossInterest: number;
  totalTaxPaid: number;
  totalNetInterest: number;
  totalNetMaturity: number;
  rungs: CdLadderRung[];
}

export interface EarlyWithdrawalInputs {
  deposit: number;
  oldRatePct: number;
  elapsedMonths: number;
  remainingMonths: number;
  penaltyDays: number;
  newRatePct: number;
  compounding: CompoundingMode;
}

export interface EarlyWithdrawalResult {
  valid: boolean;
  deposit: number;
  accruedInterest: number;
  penaltyCost: number;
  principalEroded: number;
  netPayoutIfBrokenToday: number;
  rateSpreadPct: number;
  breakEvenMonths: number | null;
  holdEndValue: number;
  switchEndValue: number;
  netSwitchGain: number;
  worthSwitching: boolean;
}

function clamp(v: number, min: number, max: number): number {
  const n = Number.isFinite(v) ? v : min;
  return Math.min(max, Math.max(min, n));
}

function getCompoundingPeriods(mode: CompoundingMode): number {
  if (mode === 'daily') return 365;
  if (mode === 'monthly') return 12;
  if (mode === 'quarterly') return 4;
  return 1;
}

function growthFactorForMonths(rateDec: number, months: number, mode: CompoundingMode): number {
  const t = months / 12;
  if (t <= 0 || rateDec <= 0) return 1;
  if (mode === 'simple_in_fine') {
    return 1 + rateDec * t;
  }
  const n = getCompoundingPeriods(mode);
  return Math.pow(1 + rateDec / n, n * t);
}

/**
 * Mode 1: CD / CAT / Festgeld Maturity, APY / TRAAB, After-Tax (with Allowance) & Real Value
 */
export function calculateCdMaturity(inputs: CdMaturityInputs): CdMaturityResult {
  const deposit = clamp(inputs.deposit, 0, 1e9);
  const termMonths = Math.round(clamp(inputs.termMonths, 1, 120));
  const termYears = termMonths / 12;
  const nominalRatePct = clamp(inputs.nominalRatePct, 0, 30);
  const taxRatePct = clamp(inputs.taxRatePct, 0, 60);
  const annualTaxAllowance = clamp(inputs.annualTaxAllowance, 0, 1e6);
  const inflationPct = clamp(inputs.inflationPct, -5, 25);
  const cur = CURRENCIES[inputs.currency] || CURRENCIES.USD;

  if (deposit <= 0) {
    return {
      valid: false,
      deposit: 0,
      termMonths,
      termYears,
      nominalRatePct,
      compounding: inputs.compounding,
      effectiveApyPct: 0,
      grossMaturity: 0,
      grossInterest: 0,
      taxPaid: 0,
      netInterest: 0,
      netMaturity: 0,
      netApyPct: 0,
      realNetMaturity: 0,
      realFisherNetApyPct: 0,
      monthlyAvgNetInterest: 0,
      insuranceLimit: cur.insuranceLimit,
      insuranceAgency: cur.insuranceAgency,
      withinInsuranceLimit: true,
      schedule: [],
    };
  }

  const rDec = nominalRatePct / 100;
  const taxDec = taxRatePct / 100;
  const infDec = inflationPct / 100;

  const totalGrossFactor = growthFactorForMonths(rDec, termMonths, inputs.compounding);
  const grossMaturity = deposit * totalGrossFactor;
  const grossInterest = grossMaturity - deposit;

  // Exact effective annualized gross yield (APY / French TRAAB)
  const effectiveApyPct =
    termYears > 0 ? (Math.pow(totalGrossFactor, 1 / termYears) - 1) * 100 : nominalRatePct;

  // Build step schedule (yearly checkpoints + final maturity if fractional)
  const checkpoints: number[] = [];
  for (let m = 12; m < termMonths; m += 12) checkpoints.push(m);
  if (checkpoints[checkpoints.length - 1] !== termMonths) checkpoints.push(termMonths);
  if (termMonths < 12) {
    checkpoints.length = 0;
    const step = termMonths <= 6 ? 1 : 3;
    for (let m = step; m < termMonths; m += step) checkpoints.push(m);
    checkpoints.push(termMonths);
  }

  const schedule: CdScheduleRow[] = [];
  let totalTaxPaid = 0;
  let prevGross = deposit;

  if (inputs.compounding === 'simple_in_fine') {
    // Zuflussprinzip / In Fine: interest credited and taxed in one lump sum at maturity
    const taxable = Math.max(0, grossInterest - annualTaxAllowance);
    totalTaxPaid = taxable * taxDec;
    for (const m of checkpoints) {
      const gBal = deposit * growthFactorForMonths(rDec, m, 'simple_in_fine');
      const pInt = gBal - prevGross;
      const isFinal = m === termMonths;
      const pTax = isFinal ? totalTaxPaid : 0;
      const nBal = gBal - (isFinal ? totalTaxPaid : 0);
      const rBal = nBal / Math.pow(1 + infDec, m / 12);
      schedule.push({
        stepLabel: m % 12 === 0 ? `${m / 12} yr` : `${m} mo`,
        elapsedMonths: m,
        grossBalance: gBal,
        periodInterest: pInt,
        periodTax: pTax,
        netBalance: nBal,
        realNetBalance: rBal,
      });
      prevGross = gBal;
    }
  } else {
    // Periodic crediting: interest taxed each calendar year after applying annual allowance
    let cumTax = 0;
    let prevM = 0;
    for (const m of checkpoints) {
      const gBal = deposit * growthFactorForMonths(rDec, m, inputs.compounding);
      const pInt = gBal - prevGross;
      // Only deduct full annual allowance on annual intervals (or once on sub-year CDs)
      const isAnnualOrFinal = m - prevM >= 12 || (termMonths < 12 && m === termMonths);
      const pTax = isAnnualOrFinal
        ? Math.max(0, pInt - annualTaxAllowance) * taxDec
        : pInt * taxDec;
      // For sub-year CDs with multiple rows, compute exact tax cleanly once on full term
      if (termMonths < 12) {
        cumTax = m === termMonths ? Math.max(0, grossInterest - annualTaxAllowance) * taxDec : 0;
      } else {
        cumTax += pTax;
      }
      const nBal = gBal - cumTax;
      const rBal = nBal / Math.pow(1 + infDec, m / 12);
      schedule.push({
        stepLabel: m % 12 === 0 ? `${m / 12} yr` : `${m} mo`,
        elapsedMonths: m,
        grossBalance: gBal,
        periodInterest: pInt,
        periodTax: termMonths < 12 ? (m === termMonths ? cumTax : 0) : pTax,
        netBalance: nBal,
        realNetBalance: rBal,
      });
      prevGross = gBal;
      prevM = m;
    }
    totalTaxPaid = cumTax;
  }

  const netInterest = Math.max(0, grossInterest - totalTaxPaid);
  const netMaturity = deposit + netInterest;
  const netApyPct =
    termYears > 0 ? (Math.pow(netMaturity / deposit, 1 / termYears) - 1) * 100 : 0;
  const realNetMaturity = netMaturity / Math.pow(1 + infDec, termYears);
  const realFisherNetApyPct =
    1 + infDec > 0 ? ((1 + netApyPct / 100) / (1 + infDec) - 1) * 100 : netApyPct;
  const monthlyAvgNetInterest = netInterest / termMonths;

  return {
    valid: true,
    deposit,
    termMonths,
    termYears,
    nominalRatePct,
    compounding: inputs.compounding,
    effectiveApyPct,
    grossMaturity,
    grossInterest,
    taxPaid: totalTaxPaid,
    netInterest,
    netMaturity,
    netApyPct,
    realNetMaturity,
    realFisherNetApyPct,
    monthlyAvgNetInterest,
    insuranceLimit: cur.insuranceLimit,
    insuranceAgency: cur.insuranceAgency,
    withinInsuranceLimit: deposit <= cur.insuranceLimit,
    schedule,
  };
}

/**
 * Mode 2: CD Ladder / Zinstreppe Builder (3 to 5 staggered annual maturities)
 */
export function calculateCdLadder(inputs: CdLadderInputs): CdLadderResult {
  const totalDeposit = clamp(inputs.totalDeposit, 0, 1e9);
  const rungCount = Math.round(clamp(inputs.rungCount, 3, 5));
  const taxRatePct = clamp(inputs.taxRatePct, 0, 60);
  const annualTaxAllowance = clamp(inputs.annualTaxAllowance, 0, 1e6);

  if (totalDeposit <= 0) {
    return {
      valid: false,
      totalDeposit: 0,
      rungCount,
      principalPerRung: 0,
      blendedApyPct: 0,
      totalGrossInterest: 0,
      totalTaxPaid: 0,
      totalNetInterest: 0,
      totalNetMaturity: 0,
      rungs: [],
    };
  }

  const principalPerRung = totalDeposit / rungCount;
  const rungs: CdLadderRung[] = [];
  let sumApy = 0;
  let totalGrossInterest = 0;

  for (let i = 0; i < rungCount; i++) {
    const termYears = i + 1;
    const termMonths = termYears * 12;
    const ratePct = clamp(inputs.rungRatesPct[i] ?? 4.0, 0, 30);
    const factor = growthFactorForMonths(ratePct / 100, termMonths, inputs.compounding);
    const grossMaturity = principalPerRung * factor;
    const grossInterest = grossMaturity - principalPerRung;
    const effectiveApyPct = (Math.pow(factor, 1 / termYears) - 1) * 100;
    sumApy += effectiveApyPct;
    totalGrossInterest += grossInterest;

    rungs.push({
      rungIndex: i + 1,
      termYears,
      termMonths,
      principal: principalPerRung,
      ratePct,
      effectiveApyPct,
      grossMaturity,
      grossInterest,
      netInterest: grossInterest,
      netMaturity: grossMaturity,
    });
  }

  // Spread annual tax allowance proportionally across ladder lifetime years
  const totalAllowanceOverHorizon = annualTaxAllowance * rungCount;
  const totalTaxPaid = Math.max(0, totalGrossInterest - totalAllowanceOverHorizon) * (taxRatePct / 100);
  const effTaxRatio = totalGrossInterest > 0 ? totalTaxPaid / totalGrossInterest : 0;

  for (const r of rungs) {
    const rungTax = r.grossInterest * effTaxRatio;
    r.netInterest = Math.max(0, r.grossInterest - rungTax);
    r.netMaturity = r.principal + r.netInterest;
  }

  const totalNetInterest = Math.max(0, totalGrossInterest - totalTaxPaid);
  const totalNetMaturity = totalDeposit + totalNetInterest;
  const blendedApyPct = sumApy / rungCount;

  return {
    valid: true,
    totalDeposit,
    rungCount,
    principalPerRung,
    blendedApyPct,
    totalGrossInterest,
    totalTaxPaid,
    totalNetInterest,
    totalNetMaturity,
    rungs,
  };
}

/**
 * Mode 3: Early Withdrawal Penalty & Higher-Rate Switch Break-Even Analyzer
 */
export function calculateEarlyWithdrawal(inputs: EarlyWithdrawalInputs): EarlyWithdrawalResult {
  const deposit = clamp(inputs.deposit, 0, 1e9);
  const oldRatePct = clamp(inputs.oldRatePct, 0, 30);
  const elapsedMonths = clamp(inputs.elapsedMonths, 0, 120);
  const remainingMonths = clamp(inputs.remainingMonths, 1, 120);
  const penaltyDays = clamp(inputs.penaltyDays, 0, 730);
  const newRatePct = clamp(inputs.newRatePct, 0, 30);

  if (deposit <= 0) {
    return {
      valid: false,
      deposit: 0,
      accruedInterest: 0,
      penaltyCost: 0,
      principalEroded: 0,
      netPayoutIfBrokenToday: 0,
      rateSpreadPct: 0,
      breakEvenMonths: null,
      holdEndValue: 0,
      switchEndValue: 0,
      netSwitchGain: 0,
      worthSwitching: false,
    };
  }

  const oldDec = oldRatePct / 100;
  const newDec = newRatePct / 100;

  const currentGrossBalance = deposit * growthFactorForMonths(oldDec, elapsedMonths, inputs.compounding);
  const accruedInterest = currentGrossBalance - deposit;
  // Standard US/EU bank penalty: fixed number of days of simple interest on deposit
  const penaltyCost = deposit * oldDec * (penaltyDays / 365);
  const principalEroded = Math.max(0, penaltyCost - accruedInterest);
  const netPayoutIfBrokenToday = Math.max(0, currentGrossBalance - penaltyCost);

  const rateSpreadPct = newRatePct - oldRatePct;
  const breakEvenMonths =
    rateSpreadPct > 0.001 && penaltyDays > 0
      ? ((penaltyDays / 365) * oldRatePct / rateSpreadPct) * 12
      : rateSpreadPct > 0.001
        ? 0
        : null;

  // Hold old CD for full elapsed + remaining months vs break today and reinvest at newRatePct for remainingMonths
  const holdEndValue = deposit * growthFactorForMonths(oldDec, elapsedMonths + remainingMonths, inputs.compounding);
  const switchEndValue = netPayoutIfBrokenToday * growthFactorForMonths(newDec, remainingMonths, inputs.compounding);
  const netSwitchGain = switchEndValue - holdEndValue;

  return {
    valid: true,
    deposit,
    accruedInterest,
    penaltyCost,
    principalEroded,
    netPayoutIfBrokenToday,
    rateSpreadPct,
    breakEvenMonths,
    holdEndValue,
    switchEndValue,
    netSwitchGain,
    worthSwitching: netSwitchGain > 0.01,
  };
}

function escapeCsvCell(v: string | number): string {
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function generateCdCsv(result: CdMaturityResult, headers: string[]): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.stepLabel,
        row.elapsedMonths,
        row.periodInterest.toFixed(2),
        row.periodTax.toFixed(2),
        row.grossBalance.toFixed(2),
        row.netBalance.toFixed(2),
        row.realNetBalance.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
