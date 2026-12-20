/**
 * High-Yield Savings Account (HYSA) / Tagesgeld / Livret Calculation Engine
 * Pure TypeScript, zero external dependencies.
 *
 * Features:
 * - Explicit APY (Effective) vs. APR (Nominal) input mode with exact bidirectional conversion
 * - Daily (365), Monthly (12), Quarterly (4), Semi-Annual (2), and Annual (1) compounding
 * - Monthly, Biweekly, Weekly, Quarterly, and Annual recurring deposits (end or beginning of period)
 * - Promotional / Teaser Rate Cliff & Balance Cap modeling (blended APY & cliff cost)
 * - Regional Tax Engine: US 1099-INT (Federal + State + State-Exempt T-Bill Equivalent),
 *   DE Abgeltungsteuer (26.375%) + annual Sparer-Pauschbetrag (1,000 / 2,000 EUR),
 *   FR PFU (30%) vs. tax-free Livret A, ES IRPF (19% monthly withholding)
 * - Real inflation-adjusted purchasing power (Fisher real after-tax APY)
 * - Traditional Bank benchmark comparison (0.39% FDIC avg or custom rate)
 * - Emergency Fund coverage (months of expenses) & FDIC / EU FGD / FSCS insurance cap monitor
 * - Year-by-year & month-by-month schedules + RFC-4180 CSV export
 */

export type RateInputMode = 'apy' | 'apr';
export type CompoundingFrequency = 365 | 12 | 4 | 2 | 1;
export type ContributionFrequency = 'monthly' | 'biweekly' | 'weekly' | 'quarterly' | 'annually';
export type ContributionTiming = 'end' | 'beginning';
export type TaxTiming = 'annual' | 'monthly';
export type TaxPresetId =
  | 'us_taxable'
  | 'de_single'
  | 'de_joint'
  | 'fr_pfu'
  | 'es_irpf'
  | 'tax_free'
  | 'custom';

export type DepositInsuranceRegime =
  | 'fdic_single'
  | 'fdic_joint'
  | 'eu_single'
  | 'eu_joint'
  | 'uk_single'
  | 'ch_single';

export interface HysaInput {
  initialDeposit: number;
  contributionAmount: number;
  contributionFrequency: ContributionFrequency;
  contributionTiming: ContributionTiming;
  rateInputMode: RateInputMode;
  ratePct: number;
  compoundingFrequency: CompoundingFrequency;
  horizonMonths: number;
  traditionalBankApyPct: number;
  inflationRatePct: number;
  taxPreset: TaxPresetId;
  federalTaxRatePct: number;
  stateTaxRatePct: number;
  annualTaxAllowance: number;
  taxTiming: TaxTiming;
  enablePromo: boolean;
  promoRatePct: number;
  promoMonths: number;
  enableBalanceCap: boolean;
  balanceCapAmount: number;
  excessRatePct: number;
  monthlyExpenses: number;
  insuranceRegime: DepositInsuranceRegime;
}

export interface HysaMonthRow {
  month: number;
  year: number;
  activeHeadlineRatePct: number;
  deposit: number;
  cumulativeDeposits: number;
  grossInterest: number;
  taxWithheld: number;
  netInterest: number;
  taxFreeAllowanceUsedYtd: number;
  grossEndingBalance: number;
  afterTaxEndingBalance: number;
  realAfterTaxBalance: number;
  traditionalAfterTaxBalance: number;
  advantageVsTraditional: number;
}

export interface HysaYearRow {
  year: number;
  monthsElapsed: number;
  annualDeposits: number;
  cumulativeDeposits: number;
  annualGrossInterest: number;
  annualTaxPaid: number;
  annualNetInterest: number;
  taxFreeAllowanceUsed: number;
  grossEndingBalance: number;
  afterTaxEndingBalance: number;
  realAfterTaxBalance: number;
  traditionalGrossBalance: number;
  traditionalAfterTaxBalance: number;
  advantageVsTraditionalNet: number;
  advantageVsTraditionalGross: number;
}

export interface HysaResult {
  // Effective vs. Nominal conversion
  nominalAprPct: number;
  effectiveApyPct: number;
  blendedAnnualizedApyPct: number;
  combinedTaxRatePct: number;
  afterTaxApyPct: number;
  realAfterTaxApyPct: number;
  treasuryEquivalentYieldPct: number | null;

  // Core balances & totals
  horizonMonths: number;
  horizonYears: number;
  initialDeposit: number;
  totalRecurringDeposits: number;
  totalContributions: number;
  grossEndingBalance: number;
  totalGrossInterest: number;
  totalTaxPaid: number;
  afterTaxEndingBalance: number;
  totalNetInterest: number;
  realAfterTaxEndingBalance: number;
  realPurchasingPowerGain: number;
  inflationErosion: number;

  // Cashflow snapshots
  dailyInterestAtStart: number;
  month1GrossInterest: number;
  finalMonthGrossInterest: number;
  averageMonthlyNetInterest: number;

  // Traditional Bank comparison
  traditionalBankApyPct: number;
  traditionalGrossBalance: number;
  traditionalGrossInterest: number;
  traditionalAfterTaxBalance: number;
  traditionalNetInterest: number;
  extraGrossInterestVsTraditional: number;
  extraNetInterestVsTraditional: number;

  // Promo cliff & balance cap impact (vs. clean steady ratePct without cap)
  hasPromoOrCap: boolean;
  steadyNoPromoAfterTaxBalance: number;
  promoOrCapNetDelta: number;
  year1BlendedApyPct: number;

  // Emergency fund & deposit insurance
  monthlyExpenses: number;
  emergencyMonthsStart: number | null;
  emergencyMonthsEnd: number | null;
  monthsToThreeMonthGoal: number | null;
  monthsToSixMonthGoal: number | null;
  insuranceLimit: number;
  isOverInsuredLimit: boolean;
  uninsuredExcess: number;

  // Schedules
  monthlySchedule: HysaMonthRow[];
  yearlySchedule: HysaYearRow[];
}

export const DEPOSIT_INSURANCE_LIMITS: Record<DepositInsuranceRegime, number> = {
  fdic_single: 250000,
  fdic_joint: 500000,
  eu_single: 100000,
  eu_joint: 200000,
  uk_single: 85000,
  ch_single: 100000,
};

export interface TaxPresetConfig {
  id: TaxPresetId;
  federalTaxRatePct: number;
  stateTaxRatePct: number;
  annualTaxAllowance: number;
  taxTiming: TaxTiming;
}

export const TAX_PRESETS: Record<Exclude<TaxPresetId, 'custom'>, TaxPresetConfig> = {
  us_taxable: {
    id: 'us_taxable',
    federalTaxRatePct: 24,
    stateTaxRatePct: 5,
    annualTaxAllowance: 0,
    taxTiming: 'annual',
  },
  de_single: {
    id: 'de_single',
    federalTaxRatePct: 26.375,
    stateTaxRatePct: 0,
    annualTaxAllowance: 1000,
    taxTiming: 'monthly',
  },
  de_joint: {
    id: 'de_joint',
    federalTaxRatePct: 26.375,
    stateTaxRatePct: 0,
    annualTaxAllowance: 2000,
    taxTiming: 'monthly',
  },
  fr_pfu: {
    id: 'fr_pfu',
    federalTaxRatePct: 30,
    stateTaxRatePct: 0,
    annualTaxAllowance: 0,
    taxTiming: 'monthly',
  },
  es_irpf: {
    id: 'es_irpf',
    federalTaxRatePct: 19,
    stateTaxRatePct: 0,
    annualTaxAllowance: 0,
    taxTiming: 'monthly',
  },
  tax_free: {
    id: 'tax_free',
    federalTaxRatePct: 0,
    stateTaxRatePct: 0,
    annualTaxAllowance: 0,
    taxTiming: 'annual',
  },
};

export const DEFAULT_HYSA_INPUT: HysaInput = {
  initialDeposit: 15000,
  contributionAmount: 300,
  contributionFrequency: 'monthly',
  contributionTiming: 'end',
  rateInputMode: 'apy',
  ratePct: 4.5,
  compoundingFrequency: 365,
  horizonMonths: 60,
  traditionalBankApyPct: 0.39,
  inflationRatePct: 2.5,
  taxPreset: 'us_taxable',
  federalTaxRatePct: 24,
  stateTaxRatePct: 5,
  annualTaxAllowance: 0,
  taxTiming: 'annual',
  enablePromo: false,
  promoRatePct: 5.0,
  promoMonths: 3,
  enableBalanceCap: false,
  balanceCapAmount: 10000,
  excessRatePct: 0.5,
  monthlyExpenses: 4000,
  insuranceRegime: 'fdic_single',
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * Converts a rate (either APY or nominal APR) and compounding frequency into
 * exact `{ nominalAprPct, effectiveApyPct, monthlyRate }`.
 */
export function convertRate(
  ratePct: number,
  mode: RateInputMode,
  compoundingFrequency: CompoundingFrequency,
): { nominalAprPct: number; effectiveApyPct: number; monthlyRate: number } {
  const safePct = clamp(ratePct, 0, 50);
  const r = safePct / 100;
  const n = compoundingFrequency;

  if (r === 0) {
    return { nominalAprPct: 0, effectiveApyPct: 0, monthlyRate: 0 };
  }

  let effectiveApy: number;
  let nominalApr: number;

  if (mode === 'apr') {
    nominalApr = r;
    effectiveApy = Math.pow(1 + r / n, n) - 1;
  } else {
    effectiveApy = r;
    nominalApr = n * (Math.pow(1 + effectiveApy, 1 / n) - 1);
  }

  // Exact equivalent monthly compounding rate
  // When mode === 'apr' and n === 12, (1 + r/12)^(12/12) - 1 === r/12
  const monthlyRate =
    mode === 'apr' && n === 12 ? r / 12 : Math.pow(1 + effectiveApy, 1 / 12) - 1;

  return {
    nominalAprPct: nominalApr * 100,
    effectiveApyPct: effectiveApy * 100,
    monthlyRate,
  };
}

/**
 * Computes deposit scheduled for 1-based month index `m`.
 */
function getDepositForMonth(
  month: number,
  amount: number,
  frequency: ContributionFrequency,
  timing: ContributionTiming,
): number {
  if (amount <= 0) return 0;
  switch (frequency) {
    case 'monthly':
      return amount;
    case 'biweekly':
      return (amount * 26) / 12;
    case 'weekly':
      return (amount * 52) / 12;
    case 'quarterly':
      return timing === 'beginning'
        ? (month - 1) % 3 === 0
          ? amount
          : 0
        : month % 3 === 0
          ? amount
          : 0;
    case 'annually':
      return timing === 'beginning'
        ? (month - 1) % 12 === 0
          ? amount
          : 0
        : month % 12 === 0
          ? amount
          : 0;
    default:
      return amount;
  }
}

interface SimOptions {
  initialDeposit: number;
  contributionAmount: number;
  contributionFrequency: ContributionFrequency;
  contributionTiming: ContributionTiming;
  rateInputMode: RateInputMode;
  baseRatePct: number;
  compoundingFrequency: CompoundingFrequency;
  horizonMonths: number;
  totalTaxRate: number;
  annualTaxAllowance: number;
  taxTiming: TaxTiming;
  enablePromo: boolean;
  promoRatePct: number;
  promoMonths: number;
  enableBalanceCap: boolean;
  balanceCapAmount: number;
  excessRatePct: number;
}

interface SimStep {
  month: number;
  activeHeadlineRatePct: number;
  deposit: number;
  grossInterest: number;
  taxWithheld: number;
  netInterest: number;
  taxFreeAllowanceUsedYtd: number;
  grossEndingBalance: number;
  afterTaxEndingBalance: number;
}

interface SimSummary {
  steps: SimStep[];
  grossEndingBalance: number;
  afterTaxEndingBalance: number;
  totalContributions: number;
  totalGrossInterest: number;
  totalTaxPaid: number;
  totalNetInterest: number;
}

/**
 * Runs a dual-track month-by-month simulation:
 * Track 1 (Pre-tax): 100% gross interest reinvested (for Pre-Tax Balance & FDIC check)
 * Track 2 (After-tax): exact monthly or annual tax deduction with annual allowance tracking
 */
function runTrackSimulation(opts: SimOptions): SimSummary {
  const {
    initialDeposit,
    contributionAmount,
    contributionFrequency,
    contributionTiming,
    rateInputMode,
    baseRatePct,
    compoundingFrequency,
    horizonMonths,
    totalTaxRate,
    annualTaxAllowance,
    taxTiming,
    enablePromo,
    promoRatePct,
    promoMonths,
    enableBalanceCap,
    balanceCapAmount,
    excessRatePct,
  } = opts;

  const baseConv = convertRate(baseRatePct, rateInputMode, compoundingFrequency);
  const promoConv = convertRate(promoRatePct, rateInputMode, compoundingFrequency);
  const excessConv = convertRate(excessRatePct, rateInputMode, compoundingFrequency);

  let grossBal = initialDeposit;
  let netBal = initialDeposit;
  let cumulativeDeposits = initialDeposit;
  let totalGrossInterestTrack = 0;
  let totalTaxPaid = 0;
  let totalNetInterest = 0;

  let ytdGrossOnNetTrack = 0;
  let ytdAllowanceUsed = 0;
  const steps: SimStep[] = [];

  for (let m = 1; m <= horizonMonths; m++) {
    // Reset tax-year counters at the start of each new 12-month year
    if ((m - 1) % 12 === 0) {
      ytdGrossOnNetTrack = 0;
      ytdAllowanceUsed = 0;
    }

    const deposit = getDepositForMonth(
      m,
      contributionAmount,
      contributionFrequency,
      contributionTiming,
    );

    if (contributionTiming === 'beginning' && deposit > 0) {
      grossBal += deposit;
      netBal += deposit;
    }

    const isPromoActive = enablePromo && m <= promoMonths;
    const activeMonthlyRate = isPromoActive ? promoConv.monthlyRate : baseConv.monthlyRate;
    const activeHeadlineRatePct = isPromoActive ? promoRatePct : baseRatePct;

    const calcInterestForBalance = (bal: number): number => {
      if (bal <= 0) return 0;
      if (enableBalanceCap) {
        const capped = Math.min(bal, balanceCapAmount);
        const excess = Math.max(0, bal - balanceCapAmount);
        return capped * activeMonthlyRate + excess * excessConv.monthlyRate;
      }
      return bal * activeMonthlyRate;
    };

    // Track 1: Pre-tax (gross) balance
    const grossInterestPreTaxTrack = calcInterestForBalance(grossBal);
    grossBal += grossInterestPreTaxTrack;
    totalGrossInterestTrack += grossInterestPreTaxTrack;

    // Track 2: After-tax balance
    const grossInterestOnNetTrack = calcInterestForBalance(netBal);
    let taxThisMonth = 0;
    let netInterestThisMonth = grossInterestOnNetTrack;

    if (totalTaxRate > 0) {
      if (taxTiming === 'monthly') {
        const allowanceLeft = Math.max(0, annualTaxAllowance - ytdAllowanceUsed);
        const exempt = Math.min(grossInterestOnNetTrack, allowanceLeft);
        const taxable = Math.max(0, grossInterestOnNetTrack - exempt);
        taxThisMonth = taxable * totalTaxRate;
        ytdAllowanceUsed += exempt;
        netInterestThisMonth = grossInterestOnNetTrack - taxThisMonth;
        netBal += netInterestThisMonth;
      } else {
        // Annual tax settlement (e.g., US 1099-INT): full gross compounds during the year,
        // tax settles at year-end (month 12, 24, ...) or final month
        netBal += grossInterestOnNetTrack;
        ytdGrossOnNetTrack += grossInterestOnNetTrack;
        const isTaxSettlementMonth = m % 12 === 0 || m === horizonMonths;
        if (isTaxSettlementMonth) {
          const exempt = Math.min(ytdGrossOnNetTrack, annualTaxAllowance);
          ytdAllowanceUsed = exempt;
          const taxable = Math.max(0, ytdGrossOnNetTrack - exempt);
          taxThisMonth = taxable * totalTaxRate;
          netBal = Math.max(0, netBal - taxThisMonth);
          netInterestThisMonth = grossInterestOnNetTrack - taxThisMonth;
        }
      }
    } else {
      netBal += grossInterestOnNetTrack;
    }

    if (contributionTiming === 'end' && deposit > 0) {
      grossBal += deposit;
      netBal += deposit;
    }

    cumulativeDeposits += deposit;
    totalTaxPaid += taxThisMonth;
    totalNetInterest += netInterestThisMonth;

    steps.push({
      month: m,
      activeHeadlineRatePct,
      deposit,
      grossInterest: grossInterestOnNetTrack,
      taxWithheld: taxThisMonth,
      netInterest: netInterestThisMonth,
      taxFreeAllowanceUsedYtd: ytdAllowanceUsed,
      grossEndingBalance: grossBal,
      afterTaxEndingBalance: netBal,
    });
  }

  return {
    steps,
    grossEndingBalance: grossBal,
    afterTaxEndingBalance: netBal,
    totalContributions: cumulativeDeposits,
    totalGrossInterest: totalGrossInterestTrack,
    totalTaxPaid,
    totalNetInterest: netBal - cumulativeDeposits,
  };
}

/**
 * Primary HYSA calculation entry point.
 */
export function calculateHysa(rawInput: Partial<HysaInput> = {}): HysaResult {
  const merged: HysaInput = { ...DEFAULT_HYSA_INPUT, ...rawInput };

  const initialDeposit = clamp(merged.initialDeposit, 0, 100_000_000);
  const contributionAmount = clamp(merged.contributionAmount, 0, 10_000_000);
  const ratePct = clamp(merged.ratePct, 0, 50);
  const horizonMonths = Math.round(clamp(merged.horizonMonths, 1, 600));
  const traditionalBankApyPct = clamp(merged.traditionalBankApyPct, 0, 25);
  const inflationRatePct = clamp(merged.inflationRatePct, 0, 25);
  const federalTaxRatePct = clamp(merged.federalTaxRatePct, 0, 60);
  const stateTaxRatePct = clamp(merged.stateTaxRatePct, 0, 20);
  const combinedTaxRatePct = clamp(federalTaxRatePct + stateTaxRatePct, 0, 70);
  const totalTaxRate = combinedTaxRatePct / 100;
  const annualTaxAllowance = clamp(merged.annualTaxAllowance, 0, 1_000_000);
  const promoRatePct = clamp(merged.promoRatePct, 0, 50);
  const promoMonths = Math.round(clamp(merged.promoMonths, 0, horizonMonths));
  const balanceCapAmount = clamp(merged.balanceCapAmount, 0, 100_000_000);
  const excessRatePct = clamp(merged.excessRatePct, 0, 50);
  const monthlyExpenses = clamp(merged.monthlyExpenses, 0, 1_000_000);

  const baseRateConv = convertRate(ratePct, merged.rateInputMode, merged.compoundingFrequency);
  const promoRateConv = convertRate(promoRatePct, merged.rateInputMode, merged.compoundingFrequency);

  // 1. Primary HYSA simulation
  const hysaSim = runTrackSimulation({
    initialDeposit,
    contributionAmount,
    contributionFrequency: merged.contributionFrequency,
    contributionTiming: merged.contributionTiming,
    rateInputMode: merged.rateInputMode,
    baseRatePct: ratePct,
    compoundingFrequency: merged.compoundingFrequency,
    horizonMonths,
    totalTaxRate,
    annualTaxAllowance,
    taxTiming: merged.taxTiming,
    enablePromo: merged.enablePromo,
    promoRatePct,
    promoMonths,
    enableBalanceCap: merged.enableBalanceCap,
    balanceCapAmount,
    excessRatePct,
  });

  // 2. Traditional bank benchmark simulation (advertised APY, same deposits & taxes)
  const tradSim = runTrackSimulation({
    initialDeposit,
    contributionAmount,
    contributionFrequency: merged.contributionFrequency,
    contributionTiming: merged.contributionTiming,
    rateInputMode: 'apy',
    baseRatePct: traditionalBankApyPct,
    compoundingFrequency: 12,
    horizonMonths,
    totalTaxRate,
    annualTaxAllowance,
    taxTiming: merged.taxTiming,
    enablePromo: false,
    promoRatePct: 0,
    promoMonths: 0,
    enableBalanceCap: false,
    balanceCapAmount: 0,
    excessRatePct: 0,
  });

  // 3. Steady HYSA baseline (no promo, no balance cap) to isolate promo/cap impact
  const hasPromoOrCap = merged.enablePromo || merged.enableBalanceCap;
  const steadySim = hasPromoOrCap
    ? runTrackSimulation({
        initialDeposit,
        contributionAmount,
        contributionFrequency: merged.contributionFrequency,
        contributionTiming: merged.contributionTiming,
        rateInputMode: merged.rateInputMode,
        baseRatePct: ratePct,
        compoundingFrequency: merged.compoundingFrequency,
        horizonMonths,
        totalTaxRate,
        annualTaxAllowance,
        taxTiming: merged.taxTiming,
        enablePromo: false,
        promoRatePct: 0,
        promoMonths: 0,
        enableBalanceCap: false,
        balanceCapAmount: 0,
        excessRatePct: 0,
      })
    : hysaSim;

  // Build monthly and yearly schedules
  const monthlySchedule: HysaMonthRow[] = [];
  const yearlySchedule: HysaYearRow[] = [];

  let cumDep = initialDeposit;
  let cumRealDeposits = initialDeposit;
  let yrDep = 0;
  let yrGross = 0;
  let yrTax = 0;
  let yrNet = 0;
  let yrAllowanceUsed = 0;

  let monthsToThreeMonthGoal: number | null =
    monthlyExpenses > 0 && initialDeposit >= 3 * monthlyExpenses ? 0 : null;
  let monthsToSixMonthGoal: number | null =
    monthlyExpenses > 0 && initialDeposit >= 6 * monthlyExpenses ? 0 : null;

  for (let i = 0; i < horizonMonths; i++) {
    const m = i + 1;
    const hStep = hysaSim.steps[i];
    const tStep = tradSim.steps[i];
    cumDep += hStep.deposit;

    const inflDeflator = Math.pow(1 + inflationRatePct / 100, m / 12);
    const realBal = hStep.afterTaxEndingBalance / inflDeflator;
    if (hStep.deposit > 0) {
      const depTimeMonths = merged.contributionTiming === 'beginning' ? m - 1 : m;
      cumRealDeposits += hStep.deposit / Math.pow(1 + inflationRatePct / 100, depTimeMonths / 12);
    }

    if (monthlyExpenses > 0) {
      if (monthsToThreeMonthGoal === null && hStep.afterTaxEndingBalance >= 3 * monthlyExpenses) {
        monthsToThreeMonthGoal = m;
      }
      if (monthsToSixMonthGoal === null && hStep.afterTaxEndingBalance >= 6 * monthlyExpenses) {
        monthsToSixMonthGoal = m;
      }
    }

    monthlySchedule.push({
      month: m,
      year: Math.ceil(m / 12),
      activeHeadlineRatePct: hStep.activeHeadlineRatePct,
      deposit: hStep.deposit,
      cumulativeDeposits: cumDep,
      grossInterest: hStep.grossInterest,
      taxWithheld: hStep.taxWithheld,
      netInterest: hStep.netInterest,
      taxFreeAllowanceUsedYtd: hStep.taxFreeAllowanceUsedYtd,
      grossEndingBalance: hStep.grossEndingBalance,
      afterTaxEndingBalance: hStep.afterTaxEndingBalance,
      realAfterTaxBalance: realBal,
      traditionalAfterTaxBalance: tStep.afterTaxEndingBalance,
      advantageVsTraditional: hStep.afterTaxEndingBalance - tStep.afterTaxEndingBalance,
    });

    yrDep += hStep.deposit;
    yrGross += hStep.grossInterest;
    yrTax += hStep.taxWithheld;
    yrNet += hStep.netInterest;
    yrAllowanceUsed = hStep.taxFreeAllowanceUsedYtd;

    if (m % 12 === 0 || m === horizonMonths) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        monthsElapsed: m,
        annualDeposits: yrDep,
        cumulativeDeposits: cumDep,
        annualGrossInterest: yrGross,
        annualTaxPaid: yrTax,
        annualNetInterest: yrNet,
        taxFreeAllowanceUsed: yrAllowanceUsed,
        grossEndingBalance: hStep.grossEndingBalance,
        afterTaxEndingBalance: hStep.afterTaxEndingBalance,
        realAfterTaxBalance: realBal,
        traditionalGrossBalance: tStep.grossEndingBalance,
        traditionalAfterTaxBalance: tStep.afterTaxEndingBalance,
        advantageVsTraditionalNet: hStep.afterTaxEndingBalance - tStep.afterTaxEndingBalance,
        advantageVsTraditionalGross: hStep.grossEndingBalance - tStep.grossEndingBalance,
      });
      yrDep = 0;
      yrGross = 0;
      yrTax = 0;
      yrNet = 0;
      yrAllowanceUsed = 0;
    }
  }

  // Year-1 blended APY (accounting for promo months & balance cap on initial deposit)
  const yr1Months = Math.min(12, horizonMonths);
  const yr1PromoMonths = merged.enablePromo ? Math.min(promoMonths, yr1Months) : 0;
  const yr1BaseMonths = yr1Months - yr1PromoMonths;
  let year1BlendedApyPct =
    (yr1PromoMonths * promoRateConv.effectiveApyPct +
      yr1BaseMonths * baseRateConv.effectiveApyPct) /
    yr1Months;
  if (merged.enableBalanceCap && initialDeposit > balanceCapAmount && initialDeposit > 0) {
    const excessConv = convertRate(excessRatePct, merged.rateInputMode, merged.compoundingFrequency);
    const cappedShare = balanceCapAmount / initialDeposit;
    year1BlendedApyPct =
      cappedShare * year1BlendedApyPct + (1 - cappedShare) * excessConv.effectiveApyPct;
  }

  // Full-horizon blended annualized gross yield estimate
  const horizonYears = horizonMonths / 12;
  const fullPromoMonths = merged.enablePromo ? Math.min(promoMonths, horizonMonths) : 0;
  let blendedAnnualizedApyPct =
    (fullPromoMonths * promoRateConv.effectiveApyPct +
      (horizonMonths - fullPromoMonths) * baseRateConv.effectiveApyPct) /
    horizonMonths;
  if (merged.enableBalanceCap && hysaSim.grossEndingBalance > balanceCapAmount && hysaSim.grossEndingBalance > 0) {
    const avgBal = (initialDeposit + hysaSim.grossEndingBalance) / 2;
    const excessConv = convertRate(excessRatePct, merged.rateInputMode, merged.compoundingFrequency);
    const cappedShare = avgBal > 0 ? Math.min(1, balanceCapAmount / avgBal) : 1;
    blendedAnnualizedApyPct =
      cappedShare * blendedAnnualizedApyPct + (1 - cappedShare) * excessConv.effectiveApyPct;
  }

  // Effective after-tax & real APY (Fisher equation)
  // Compute effective tax drag from Track 2's actual gross interest (netInterest + taxPaid)
  // so 0-allowance cases equal totalTaxRate exactly and allowance cases reflect exact shelter ratio.
  const effectiveHeadlineApy = hasPromoOrCap ? blendedAnnualizedApyPct : baseRateConv.effectiveApyPct;
  const netTrackGrossInterest = hysaSim.totalNetInterest + hysaSim.totalTaxPaid;
  const effectiveTaxDragRatio =
    netTrackGrossInterest > 0
      ? clamp(hysaSim.totalTaxPaid / netTrackGrossInterest, 0, 1)
      : totalTaxRate;
  const afterTaxApyPct = effectiveHeadlineApy * (1 - effectiveTaxDragRatio);
  const realAfterTaxApyPct =
    (((1 + afterTaxApyPct / 100) / (1 + inflationRatePct / 100)) - 1) * 100;

  // US Treasury T-Bill / SGOV State-Tax-Exempt Equivalent Yield
  // What state-exempt Treasury yield nets the same after-tax return as this HYSA?
  const treasuryEquivalentYieldPct =
    stateTaxRatePct > 0 && federalTaxRatePct < 100
      ? (baseRateConv.effectiveApyPct * (1 - combinedTaxRatePct / 100)) /
        (1 - federalTaxRatePct / 100)
      : null;

  const finalDeflator = Math.pow(1 + inflationRatePct / 100, horizonYears);
  const realAfterTaxEndingBalance = hysaSim.afterTaxEndingBalance / finalDeflator;
  // True real purchasing-power gain compares ending balance in Year-0 dollars against
  // all contributions expressed in Year-0 dollars (positive iff after-tax yield beats inflation).
  const realPurchasingPowerGain = realAfterTaxEndingBalance - cumRealDeposits;
  const inflationErosion = hysaSim.afterTaxEndingBalance - realAfterTaxEndingBalance;

  const startActiveConv =
    merged.enablePromo && promoMonths > 0 ? promoRateConv : baseRateConv;
  const startCapBalance = merged.enableBalanceCap
    ? Math.min(initialDeposit, balanceCapAmount)
    : initialDeposit;
  const startExcessBalance = merged.enableBalanceCap
    ? Math.max(0, initialDeposit - balanceCapAmount)
    : 0;
  const excessConvForDaily = convertRate(
    excessRatePct,
    merged.rateInputMode,
    merged.compoundingFrequency,
  );
  const dailyInterestAtStart =
    (startCapBalance * (startActiveConv.nominalAprPct / 100) +
      startExcessBalance * (excessConvForDaily.nominalAprPct / 100)) /
    365;

  const insuranceLimit = DEPOSIT_INSURANCE_LIMITS[merged.insuranceRegime];
  const uninsuredExcess = Math.max(0, hysaSim.grossEndingBalance - insuranceLimit);

  return {
    nominalAprPct: baseRateConv.nominalAprPct,
    effectiveApyPct: baseRateConv.effectiveApyPct,
    blendedAnnualizedApyPct,
    combinedTaxRatePct,
    afterTaxApyPct,
    realAfterTaxApyPct,
    treasuryEquivalentYieldPct,

    horizonMonths,
    horizonYears,
    initialDeposit,
    totalRecurringDeposits: hysaSim.totalContributions - initialDeposit,
    totalContributions: hysaSim.totalContributions,
    grossEndingBalance: hysaSim.grossEndingBalance,
    totalGrossInterest: hysaSim.totalGrossInterest,
    totalTaxPaid: hysaSim.totalTaxPaid,
    afterTaxEndingBalance: hysaSim.afterTaxEndingBalance,
    totalNetInterest: hysaSim.totalNetInterest,
    realAfterTaxEndingBalance,
    realPurchasingPowerGain,
    inflationErosion,

    dailyInterestAtStart,
    month1GrossInterest: monthlySchedule[0]?.grossInterest ?? 0,
    finalMonthGrossInterest: monthlySchedule[monthlySchedule.length - 1]?.grossInterest ?? 0,
    averageMonthlyNetInterest: hysaSim.totalNetInterest / horizonMonths,

    traditionalBankApyPct,
    traditionalGrossBalance: tradSim.grossEndingBalance,
    traditionalGrossInterest: tradSim.totalGrossInterest,
    traditionalAfterTaxBalance: tradSim.afterTaxEndingBalance,
    traditionalNetInterest: tradSim.totalNetInterest,
    extraGrossInterestVsTraditional: hysaSim.totalGrossInterest - tradSim.totalGrossInterest,
    extraNetInterestVsTraditional: hysaSim.totalNetInterest - tradSim.totalNetInterest,

    hasPromoOrCap,
    steadyNoPromoAfterTaxBalance: steadySim.afterTaxEndingBalance,
    promoOrCapNetDelta: hysaSim.afterTaxEndingBalance - steadySim.afterTaxEndingBalance,
    year1BlendedApyPct,

    monthlyExpenses,
    emergencyMonthsStart: monthlyExpenses > 0 ? initialDeposit / monthlyExpenses : null,
    emergencyMonthsEnd:
      monthlyExpenses > 0 ? hysaSim.afterTaxEndingBalance / monthlyExpenses : null,
    monthsToThreeMonthGoal,
    monthsToSixMonthGoal,
    insuranceLimit,
    isOverInsuredLimit: hysaSim.grossEndingBalance > insuranceLimit,
    uninsuredExcess,

    monthlySchedule,
    yearlySchedule,
  };
}

/**
 * Generates an RFC-4180 CSV export of either the yearly or monthly HYSA schedule.
 */
export function buildHysaCsv(
  result: HysaResult,
  mode: 'yearly' | 'monthly' = 'yearly',
): string {
  const fmt = (n: number) => n.toFixed(2);
  if (mode === 'monthly') {
    const header = [
      'Month',
      'Year',
      'Active Rate (%)',
      'Deposit',
      'Cumulative Deposits',
      'Gross Interest',
      'Tax Paid',
      'Net Interest',
      'Gross Ending Balance',
      'After-Tax Balance',
      'Real Balance (Inflation-Adj)',
      'Traditional Bank Balance (Net)',
      'Extra Advantage vs Bank',
    ].join(',');
    const rows = result.monthlySchedule.map((r) =>
      [
        r.month,
        r.year,
        r.activeHeadlineRatePct.toFixed(3),
        fmt(r.deposit),
        fmt(r.cumulativeDeposits),
        fmt(r.grossInterest),
        fmt(r.taxWithheld),
        fmt(r.netInterest),
        fmt(r.grossEndingBalance),
        fmt(r.afterTaxEndingBalance),
        fmt(r.realAfterTaxBalance),
        fmt(r.traditionalAfterTaxBalance),
        fmt(r.advantageVsTraditional),
      ].join(','),
    );
    return [header, ...rows].join('\n');
  }

  const header = [
    'Year',
    'Months',
    'Annual Deposits',
    'Cumulative Deposits',
    'Annual Gross Interest',
    'Annual Tax Paid',
    'Annual Net Interest',
    'Tax-Free Allowance Used',
    'Gross Ending Balance',
    'After-Tax Balance',
    'Real Balance (Inflation-Adj)',
    'Traditional Bank Balance (Net)',
    'Extra Net Advantage vs Bank',
  ].join(',');
  const rows = result.yearlySchedule.map((r) =>
    [
      r.year,
      r.monthsElapsed,
      fmt(r.annualDeposits),
      fmt(r.cumulativeDeposits),
      fmt(r.annualGrossInterest),
      fmt(r.annualTaxPaid),
      fmt(r.annualNetInterest),
      fmt(r.taxFreeAllowanceUsed),
      fmt(r.grossEndingBalance),
      fmt(r.afterTaxEndingBalance),
      fmt(r.realAfterTaxBalance),
      fmt(r.traditionalAfterTaxBalance),
      fmt(r.advantageVsTraditionalNet),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}
