// ═══════════════════════════════════════════════════════════════════════════
// lib/utils/ukMortgageEngine.ts
// Pure, zero-dependency UK Mortgage & 3-Nation Property Tax Engine (2025/2026).
// Supports:
//  - Repayment (Capital & Interest) & Interest-Only (exact term & balloon tracking)
//  - Payment Frequencies: Monthly (12/yr), Fortnightly (26/yr), Weekly (52/yr)
//  - UK Intro Fixed/Tracker Deal (2/3/5/10 yrs) -> Revert SVR Remortgage Shock
//  - Official 2025/2026 UK Property Tax:
//      * England & Northern Ireland SDLT (post-1 April 2025 bands, FTB £300k/£500k, +5% BTL, +2% Non-UK)
//      * Scotland LBTT (standard, FTB £175k, +8% ADS)
//      * Wales LTT (standard & higher residential BTL bands)
//  - 3-Layer Overpayment Simulator + Automated UK 10% Annual ERC Allowance Guard
//  - Offset Mortgage Savings Pot Simulator
//  - Bank of England Rate Stress-Test Matrix (-0.5%, +1%, +2%, +3%)
//  - FCA 4.5x Loan-to-Income (LTI) Check & Buy-to-Let (BTL) Gross Yield + ICR Stress Check
//  - Annual & Monthly Schedules + UTF-8 BOM RFC-4180 CSV Exporter
// ═══════════════════════════════════════════════════════════════════════════

export type UkRepaymentType = 'repayment' | 'interest-only';
export type UkPaymentFrequency = 'monthly' | 'fortnightly' | 'weekly';
export type UkRegion = 'england-ni' | 'scotland' | 'wales';
export type UkBuyerType = 'first-time-buyer' | 'home-mover' | 'additional';

export interface UkStampDutyBandRow {
  from: number;
  to: number | null;
  ratePct: number;
  taxableSlice: number;
  taxDue: number;
}

export interface UkStampDutyResult {
  region: UkRegion;
  taxName: 'SDLT' | 'LBTT' | 'LTT';
  buyerType: UkBuyerType;
  nonUkResident: boolean;
  propertyValue: number;
  totalTax: number;
  effectiveRatePct: number;
  ftbReliefLostOverLimit: boolean;
  adsExtraTax: number; // Scotland 8% ADS component (included in totalTax)
  bands: UkStampDutyBandRow[];
}

export interface UkMortgageInput {
  propertyValue: number;
  deposit: number;
  interestRate: number; // annual nominal rate % (supports 0%)
  termYears: number;
  repaymentType: UkRepaymentType;
  paymentFrequency: UkPaymentFrequency;

  // UK Intro Fixed/Tracker Period -> SVR Revert
  introYears?: number; // 0 = single rate for full term; 2, 3, 5, 10 = UK intro deal
  svrRate?: number; // revert Standard Variable Rate %, e.g. 7.49

  // Stamp Duty / Property Tax inputs
  region?: UkRegion;
  buyerType?: UkBuyerType;
  nonUkResident?: boolean;

  // Lender & Buying Fees
  productFee?: number; // only lender product fee can be capitalised in UK
  brokerFee?: number;
  legalFee?: number;
  capitalizeProductFee?: boolean;

  // Overpayments & Offset
  monthlyOverpayment?: number; // ALWAYS entered in £/month; normalized cleanly per frequency
  annualOverpayment?: number;
  oneOffOverpayment?: number;
  oneOffMonth?: number; // 1-based month index
  offsetSavings?: number; // linked offset savings balance

  // Affordability & Buy-to-Let
  incomeSingle?: number;
  incomeJoint?: number;
  monthlyRent?: number; // optional BTL monthly rental income
}

export interface UkScheduleRow {
  period: number;
  year: number;
  ratePct: number;
  scheduledPayment: number;
  principal: number;
  interest: number;
  overpayment: number;
  totalPayment: number;
  endingBalance: number;
  cumulativeInterest: number;
}

export interface UkYearRow {
  year: number;
  startingBalance: number;
  totalPayment: number;
  principal: number;
  interest: number;
  overpayment: number;
  endingBalance: number;
  cumulativeInterest: number;
  ercLimit10Pct: number;
  exceedsErcLimit: boolean;
}

export interface UkChartPoint {
  year: number;
  label: string;
  baselineBalance: number;
  actualBalance: number;
  cumulativeInterest: number;
}

export interface UkStressTestRow {
  deltaPct: number;
  ratePct: number;
  periodicPayment: number;
  monthlyEquivalent: number;
  deltaPerMonth: number;
}

export interface UkLtvInfo {
  currentLtv: number;
  bandLabel: string;
  nextTierLtv: number | null;
  extraDepositForNextTier: number;
  isAbove95Ltv: boolean;
}

export interface UkMortgageResult {
  valid: boolean;
  propertyValue: number;
  deposit: number;
  depositPercent: number;
  baseLoanAmount: number;
  capitalizedFee: number;
  loanAmount: number; // baseLoanAmount + capitalizedFee
  paymentsPerYear: number;
  totalPeriods: number;

  // LTV & Upfront Cash
  ltvInfo: UkLtvInfo;
  stampDuty: UkStampDutyResult;
  upfrontFees: number;
  totalFees: number;
  feeInterestCostIfCapitalized: number;
  totalUpfrontCashNeeded: number; // deposit + stampDuty.totalTax + upfrontFees

  // Core Payments (Intro vs Revert SVR)
  introPeriodicPayment: number;
  introMonthlyEquivalent: number;
  hasIntroRevert: boolean;
  introYears: number;
  svrRate: number;
  svrPeriodicPayment: number;
  svrMonthlyEquivalent: number;
  svrMonthlyShock: number;
  balanceAtDealEnd: number;
  ltvAtDealEnd: number;
  totalPaidDuringIntro: number;
  interestDuringIntro: number;

  // Full-Term Totals (Baseline vs Actual with Overpayments/Offset)
  baselineTotalInterest: number;
  baselineTotalPaid: number;
  totalInterest: number;
  totalPayments: number; // scheduled + overpayments (excluding final interest-only balloon)
  totalOverpayments: number;
  remainingBalloonBalance: number; // 0 for repayment; remaining capital at end for interest-only
  hasAcceleration: boolean;
  interestSaved: number;
  periodsSaved: number;
  monthsSaved: number;
  yearsSaved: number;
  remainingMonthsSaved: number;
  actualYears: number;
  actualRemainingMonths: number;

  // UK 10% Annual Overpayment Allowance (ERC) Guard
  ercWarning: boolean;
  ercBreachYear: number | null;
  ercBreachAmount: number;
  ercFirstYearCap: number;

  // Affordability (FCA LTI) & Buy-to-Let (BTL ICR)
  totalIncome: number;
  loanToIncomeRatio: number;
  maxBorrowing45x: number;
  affordabilityStatus: 'none' | 'low' | 'moderate' | 'high';
  monthlyRent: number;
  grossRentalYieldPct: number;
  btlIcrAtDealRatePct: number;
  btlIcrAtStressRatePct: number; // UK standard 5.5% BTL stress rate
  btlStressStatus: 'none' | 'pass-higher' | 'pass-basic' | 'fail';

  // Stress Test Matrix & Schedules
  stressTests: UkStressTestRow[];
  schedule: UkScheduleRow[];
  yearlySchedule: UkYearRow[];
  chartSeries: UkChartPoint[];
}

function clampFinite(v: number | undefined, min = 0, max = 1e9): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

export function computePeriodicRepayment(
  principal: number,
  periodicRate: number,
  periods: number
): number {
  if (principal <= 0 || periods <= 0) return 0;
  if (periodicRate <= 0) return principal / periods;
  const factor = Math.pow(1 + periodicRate, periods);
  return (principal * periodicRate * factor) / (factor - 1);
}

/**
 * Computes official 2025/2026 UK property purchase tax:
 * - England & Northern Ireland: SDLT (post-1 April 2025 permanent thresholds)
 * - Scotland: LBTT (plus 8% ADS on additional dwellings >= £40,000)
 * - Wales: LTT (standard & higher residential bands)
 */
export function calculateUkStampDuty(params: {
  propertyValue: number;
  region: UkRegion;
  buyerType: UkBuyerType;
  nonUkResident?: boolean;
}): UkStampDutyResult {
  const price = Math.max(0, Math.round(clampFinite(params.propertyValue, 0, 100_000_000)));
  const { region, buyerType } = params;
  const nonUkResident = region === 'england-ni' && Boolean(params.nonUkResident);

  const taxName: 'SDLT' | 'LBTT' | 'LTT' =
    region === 'scotland' ? 'LBTT' : region === 'wales' ? 'LTT' : 'SDLT';

  if (price === 0) {
    return {
      region,
      taxName,
      buyerType,
      nonUkResident,
      propertyValue: 0,
      totalTax: 0,
      effectiveRatePct: 0,
      ftbReliefLostOverLimit: false,
      adsExtraTax: 0,
      bands: [],
    };
  }

  let ftbReliefLostOverLimit = false;
  let adsExtraTax = 0;
  let rawBands: Array<{ from: number; to: number | null; rate: number }> = [];

  if (region === 'england-ni') {
    const nonUkAdd = nonUkResident && price >= 40_000 ? 2 : 0;

    if (buyerType === 'first-time-buyer' && price <= 500_000) {
      rawBands = [
        { from: 0, to: 300_000, rate: 0 + nonUkAdd },
        { from: 300_000, to: 500_000, rate: 5 + nonUkAdd },
      ];
    } else {
      if (buyerType === 'first-time-buyer' && price > 500_000) {
        ftbReliefLostOverLimit = true;
      }
      const additionalAdd = buyerType === 'additional' && price >= 40_000 ? 5 : 0;
      const surcharge = additionalAdd + nonUkAdd;
      rawBands = [
        { from: 0, to: 125_000, rate: 0 + surcharge },
        { from: 125_000, to: 250_000, rate: 2 + surcharge },
        { from: 250_000, to: 925_000, rate: 5 + surcharge },
        { from: 925_000, to: 1_500_000, rate: 10 + surcharge },
        { from: 1_500_000, to: null, rate: 12 + surcharge },
      ];
    }
  } else if (region === 'scotland') {
    const nilLimit = buyerType === 'first-time-buyer' ? 175_000 : 145_000;
    rawBands = [
      { from: 0, to: nilLimit, rate: 0 },
      { from: nilLimit, to: 250_000, rate: 2 },
      { from: 250_000, to: 325_000, rate: 5 },
      { from: 325_000, to: 750_000, rate: 10 },
      { from: 750_000, to: null, rate: 12 },
    ];
    if (buyerType === 'additional' && price >= 40_000) {
      adsExtraTax = Math.round(price * 0.08);
    }
  } else {
    // Wales LTT (no separate FTB relief; higher rates apply on additional properties >= £40,000)
    if (buyerType === 'additional' && price >= 40_000) {
      rawBands = [
        { from: 0, to: 180_000, rate: 5 },
        { from: 180_000, to: 250_000, rate: 8.5 },
        { from: 250_000, to: 400_000, rate: 10 },
        { from: 400_000, to: 750_000, rate: 12.5 },
        { from: 750_000, to: 1_500_000, rate: 15 },
        { from: 1_500_000, to: null, rate: 17 },
      ];
    } else {
      rawBands = [
        { from: 0, to: 225_000, rate: 0 },
        { from: 225_000, to: 400_000, rate: 6 },
        { from: 400_000, to: 750_000, rate: 7.5 },
        { from: 750_000, to: 1_500_000, rate: 10 },
        { from: 1_500_000, to: null, rate: 12 },
      ];
    }
  }

  let progressiveTax = 0;
  const bands: UkStampDutyBandRow[] = rawBands.map((b) => {
    const upper = b.to === null ? price : Math.min(price, b.to);
    const taxableSlice = Math.max(0, upper - b.from);
    const taxDue = (taxableSlice * b.rate) / 100;
    progressiveTax += taxDue;
    return {
      from: b.from,
      to: b.to,
      ratePct: b.rate,
      taxableSlice,
      taxDue,
    };
  });

  const totalTax = Math.round(progressiveTax + adsExtraTax);
  return {
    region,
    taxName,
    buyerType,
    nonUkResident,
    propertyValue: price,
    totalTax,
    effectiveRatePct: price > 0 ? (totalTax / price) * 100 : 0,
    ftbReliefLostOverLimit,
    adsExtraTax,
    bands,
  };
}

function getLtvInfo(propertyValue: number, deposit: number): UkLtvInfo {
  if (propertyValue <= 0) {
    return {
      currentLtv: 0,
      bandLabel: '0%',
      nextTierLtv: null,
      extraDepositForNextTier: 0,
      isAbove95Ltv: false,
    };
  }
  const baseLoan = Math.max(0, propertyValue - deposit);
  const currentLtv = (baseLoan / propertyValue) * 100;

  if (currentLtv > 95) {
    const needed = Math.max(0, propertyValue * 0.05 - deposit);
    return {
      currentLtv,
      bandLabel: '>95%',
      nextTierLtv: 95,
      extraDepositForNextTier: Math.ceil(needed),
      isAbove95Ltv: true,
    };
  }

  const tiers = [90, 85, 80, 75, 60];
  let bandLabel = '≤60%';
  let nextTierLtv: number | null = null;
  if (currentLtv > 90) {
    bandLabel = '90%–95%';
    nextTierLtv = 90;
  } else if (currentLtv > 85) {
    bandLabel = '85%–90%';
    nextTierLtv = 85;
  } else if (currentLtv > 80) {
    bandLabel = '80%–85%';
    nextTierLtv = 80;
  } else if (currentLtv > 75) {
    bandLabel = '75%–80%';
    nextTierLtv = 75;
  } else if (currentLtv > 60) {
    bandLabel = '60%–75%';
    nextTierLtv = 60;
  }

  void tiers;
  const extraDepositForNextTier =
    nextTierLtv !== null
      ? Math.max(0, Math.ceil(propertyValue * (1 - nextTierLtv / 100) - deposit))
      : 0;

  return {
    currentLtv,
    bandLabel,
    nextTierLtv,
    extraDepositForNextTier,
    isAbove95Ltv: false,
  };
}

interface SimOutput {
  rows: UkScheduleRow[];
  totalInterest: number;
  totalPayments: number;
  totalOverpayments: number;
  remainingBalloonBalance: number;
  introPeriodicPayment: number;
  svrPeriodicPayment: number;
  balanceAtDealEnd: number;
  totalPaidDuringIntro: number;
  interestDuringIntro: number;
}

function runMortgageSim(params: {
  principal: number;
  introRatePct: number;
  svrRatePct: number;
  introPeriods: number;
  totalPeriods: number;
  paymentsPerYear: number;
  repaymentType: UkRepaymentType;
  monthlyOverpayment: number;
  annualOverpayment: number;
  oneOffOverpayment: number;
  oneOffPeriod: number;
  offsetSavings: number;
}): SimOutput {
  const {
    principal,
    introRatePct,
    svrRatePct,
    introPeriods,
    totalPeriods,
    paymentsPerYear,
    repaymentType,
    monthlyOverpayment,
    annualOverpayment,
    oneOffOverpayment,
    oneOffPeriod,
    offsetSavings,
  } = params;

  const hasRevert = introPeriods > 0 && introPeriods < totalPeriods;
  const introRate = Math.max(0, introRatePct) / 100 / paymentsPerYear;
  const svrRate = Math.max(0, svrRatePct) / 100 / paymentsPerYear;

  const introScheduledPmt =
    repaymentType === 'interest-only'
      ? Math.max(0, principal - offsetSavings) * introRate
      : computePeriodicRepayment(principal, introRate, totalPeriods);

  let currentScheduledPmt = introScheduledPmt;
  let svrScheduledPmt = introScheduledPmt;
  let balance = principal;
  let cumInterest = 0;
  let totalPayments = 0;
  let totalOverpayments = 0;
  let balanceAtDealEnd = 0;
  let totalPaidDuringIntro = 0;
  let interestDuringIntro = 0;

  const periodicRecurringOverpay = (monthlyOverpayment * 12) / paymentsPerYear;
  const rows: UkScheduleRow[] = [];

  for (let p = 1; p <= totalPeriods && balance > 0.005; p++) {
    // Re-amortize at the start of the post-intro SVR period
    if (hasRevert && p === introPeriods + 1) {
      const remPeriods = totalPeriods - introPeriods;
      if (repaymentType === 'interest-only') {
        svrScheduledPmt = Math.max(0, balance - offsetSavings) * svrRate;
      } else {
        svrScheduledPmt = computePeriodicRepayment(balance, svrRate, remPeriods);
      }
      currentScheduledPmt = svrScheduledPmt;
    }

    const inIntro = !hasRevert || p <= introPeriods;
    const rate = inIntro ? introRate : svrRate;
    const ratePct = inIntro ? introRatePct : svrRatePct;

    // Offset savings reduce interest-bearing balance each period
    const interestBearingBalance = Math.max(0, balance - offsetSavings);
    const interest = interestBearingBalance * rate;

    let scheduledPrincipal = 0;
    let scheduledPayment = 0;

    if (repaymentType === 'interest-only') {
      scheduledPrincipal = 0;
      scheduledPayment = interest;
    } else {
      scheduledPrincipal = Math.max(0, currentScheduledPmt - interest);
      if (p === totalPeriods || scheduledPrincipal >= balance) {
        scheduledPrincipal = balance;
      }
      scheduledPayment = interest + scheduledPrincipal;
    }

    // Overpayments (normalized accurately across monthly / fortnightly / weekly)
    let requestedOverpay = periodicRecurringOverpay;
    if (annualOverpayment > 0 && p % paymentsPerYear === 0) {
      requestedOverpay += annualOverpayment;
    }
    if (oneOffOverpayment > 0 && p === oneOffPeriod) {
      requestedOverpay += oneOffOverpayment;
    }

    const remAfterScheduled = Math.max(0, balance - scheduledPrincipal);
    const actualOverpay = Math.min(remAfterScheduled, Math.max(0, requestedOverpay));

    const totalPrincipalThisPeriod = scheduledPrincipal + actualOverpay;
    const totalPaymentThisPeriod = scheduledPayment + actualOverpay;

    balance = Math.max(0, balance - totalPrincipalThisPeriod);
    if (balance < 0.005) balance = 0;

    cumInterest += interest;
    totalPayments += totalPaymentThisPeriod;
    totalOverpayments += actualOverpay;

    if (hasRevert && p <= introPeriods) {
      totalPaidDuringIntro += totalPaymentThisPeriod;
      interestDuringIntro += interest;
      if (p === introPeriods) {
        balanceAtDealEnd = balance;
      }
    }

    rows.push({
      period: p,
      year: Math.ceil(p / paymentsPerYear),
      ratePct,
      scheduledPayment,
      principal: scheduledPrincipal,
      interest,
      overpayment: actualOverpay,
      totalPayment: totalPaymentThisPeriod,
      endingBalance: balance,
      cumulativeInterest: cumInterest,
    });
  }

  // If paid off before intro deal ended, SVR payment is 0 and balanceAtDealEnd is 0
  if (hasRevert && rows.length < introPeriods) {
    balanceAtDealEnd = 0;
    svrScheduledPmt = 0;
  }

  // Ensure exact baseline SVR payment if no revert was triggered
  if (!hasRevert) {
    svrScheduledPmt = introScheduledPmt;
  }

  return {
    rows,
    totalInterest: cumInterest,
    totalPayments,
    totalOverpayments,
    remainingBalloonBalance: repaymentType === 'interest-only' ? balance : 0,
    introPeriodicPayment: introScheduledPmt,
    svrPeriodicPayment: svrScheduledPmt,
    balanceAtDealEnd,
    totalPaidDuringIntro,
    interestDuringIntro,
  };
}

export function calculateUkMortgage(input: UkMortgageInput): UkMortgageResult {
  const propertyValue = clampFinite(input.propertyValue, 0, 100_000_000);
  const deposit = clampFinite(input.deposit, 0, propertyValue);
  const depositPercent = propertyValue > 0 ? (deposit / propertyValue) * 100 : 0;
  const interestRate = clampFinite(input.interestRate, 0, 30);
  const termYears = Math.round(clampFinite(input.termYears, 0, 45));
  const repaymentType: UkRepaymentType = input.repaymentType === 'interest-only' ? 'interest-only' : 'repayment';
  const paymentFrequency: UkPaymentFrequency =
    input.paymentFrequency === 'fortnightly' || input.paymentFrequency === 'weekly'
      ? input.paymentFrequency
      : 'monthly';

  const paymentsPerYear = paymentFrequency === 'weekly' ? 52 : paymentFrequency === 'fortnightly' ? 26 : 12;
  const totalPeriods = termYears * paymentsPerYear;

  const region: UkRegion = input.region || 'england-ni';
  const buyerType: UkBuyerType = input.buyerType || 'home-mover';
  const nonUkResident = Boolean(input.nonUkResident);

  const productFee = clampFinite(input.productFee ?? 0, 0, 100_000);
  const brokerFee = clampFinite(input.brokerFee ?? 0, 0, 100_000);
  const legalFee = clampFinite(input.legalFee ?? 0, 0, 100_000);
  const capitalizeProductFee = Boolean(input.capitalizeProductFee);

  const monthlyOverpayment = clampFinite(input.monthlyOverpayment ?? 0, 0, 1_000_000);
  const annualOverpayment = clampFinite(input.annualOverpayment ?? 0, 0, 10_000_000);
  const oneOffOverpayment = clampFinite(input.oneOffOverpayment ?? 0, 0, 100_000_000);
  const oneOffMonth = Math.max(1, Math.round(clampFinite(input.oneOffMonth ?? 12, 1, 540)));
  const offsetSavings = clampFinite(input.offsetSavings ?? 0, 0, 100_000_000);

  const incomeSingle = clampFinite(input.incomeSingle ?? 0, 0, 10_000_000);
  const incomeJoint = clampFinite(input.incomeJoint ?? 0, 0, 10_000_000);
  const monthlyRent = clampFinite(input.monthlyRent ?? 0, 0, 1_000_000);

  const rawIntroYears = Math.round(clampFinite(input.introYears ?? 0, 0, 15));
  const introYears = rawIntroYears > 0 && rawIntroYears < termYears ? rawIntroYears : 0;
  const svrRate = clampFinite(input.svrRate ?? 7.49, 0, 30);

  const stampDuty = calculateUkStampDuty({
    propertyValue,
    region,
    buyerType,
    nonUkResident,
  });

  const ltvInfo = getLtvInfo(propertyValue, deposit);
  const baseLoanAmount = Math.max(0, propertyValue - deposit);
  const capitalizedFee = capitalizeProductFee && baseLoanAmount > 0 ? productFee : 0;
  const loanAmount = baseLoanAmount + capitalizedFee;
  const upfrontFees = (capitalizeProductFee && baseLoanAmount > 0 ? 0 : productFee) + brokerFee + legalFee;
  const totalFees = productFee + brokerFee + legalFee;
  const totalUpfrontCashNeeded = deposit + stampDuty.totalTax + upfrontFees;

  if (propertyValue <= 0 || baseLoanAmount <= 0 || totalPeriods <= 0) {
    return {
      valid: false,
      propertyValue,
      deposit,
      depositPercent,
      baseLoanAmount,
      capitalizedFee: 0,
      loanAmount: 0,
      paymentsPerYear,
      totalPeriods,
      ltvInfo,
      stampDuty,
      upfrontFees,
      totalFees,
      feeInterestCostIfCapitalized: 0,
      totalUpfrontCashNeeded,
      introPeriodicPayment: 0,
      introMonthlyEquivalent: 0,
      hasIntroRevert: false,
      introYears: 0,
      svrRate,
      svrPeriodicPayment: 0,
      svrMonthlyEquivalent: 0,
      svrMonthlyShock: 0,
      balanceAtDealEnd: 0,
      ltvAtDealEnd: 0,
      totalPaidDuringIntro: 0,
      interestDuringIntro: 0,
      baselineTotalInterest: 0,
      baselineTotalPaid: 0,
      totalInterest: 0,
      totalPayments: 0,
      totalOverpayments: 0,
      remainingBalloonBalance: 0,
      hasAcceleration: false,
      interestSaved: 0,
      periodsSaved: 0,
      monthsSaved: 0,
      yearsSaved: 0,
      remainingMonthsSaved: 0,
      actualYears: 0,
      actualRemainingMonths: 0,
      ercWarning: false,
      ercBreachYear: null,
      ercBreachAmount: 0,
      ercFirstYearCap: 0,
      totalIncome: incomeSingle + incomeJoint,
      loanToIncomeRatio: 0,
      maxBorrowing45x: (incomeSingle + incomeJoint) * 4.5,
      affordabilityStatus: 'none',
      monthlyRent,
      grossRentalYieldPct: propertyValue > 0 ? ((monthlyRent * 12) / propertyValue) * 100 : 0,
      btlIcrAtDealRatePct: 0,
      btlIcrAtStressRatePct: 0,
      btlStressStatus: 'none',
      stressTests: [],
      schedule: [],
      yearlySchedule: [],
      chartSeries: [],
    };
  }

  const introPeriods = introYears * paymentsPerYear;
  const oneOffPeriod = Math.max(1, Math.min(totalPeriods, Math.round((oneOffMonth * paymentsPerYear) / 12)));

  // 1. Baseline simulation (no overpayments, no offset)
  const baseline = runMortgageSim({
    principal: loanAmount,
    introRatePct: interestRate,
    svrRatePct: svrRate,
    introPeriods,
    totalPeriods,
    paymentsPerYear,
    repaymentType,
    monthlyOverpayment: 0,
    annualOverpayment: 0,
    oneOffOverpayment: 0,
    oneOffPeriod: -1,
    offsetSavings: 0,
  });

  const hasAcceleration =
    monthlyOverpayment > 0 || annualOverpayment > 0 || oneOffOverpayment > 0 || offsetSavings > 0;

  // 2. Active simulation (with overpayments & offset savings)
  const active = hasAcceleration
    ? runMortgageSim({
        principal: loanAmount,
        introRatePct: interestRate,
        svrRatePct: svrRate,
        introPeriods,
        totalPeriods,
        paymentsPerYear,
        repaymentType,
        monthlyOverpayment,
        annualOverpayment,
        oneOffOverpayment,
        oneOffPeriod,
        offsetSavings,
      })
    : baseline;

  // Compute extra interest caused by capitalizing productFee
  let feeInterestCostIfCapitalized = 0;
  if (productFee > 0) {
    const rate = interestRate / 100 / paymentsPerYear;
    if (repaymentType === 'interest-only') {
      feeInterestCostIfCapitalized = productFee * rate * totalPeriods;
    } else {
      const pmtOnFee = computePeriodicRepayment(productFee, rate, totalPeriods);
      feeInterestCostIfCapitalized = Math.max(0, pmtOnFee * totalPeriods - productFee);
    }
  }

  // 3. Roll up annual schedule & check 10% UK ERC annual allowance
  const yearMap = new Map<number, UkYearRow>();
  let ercWarning = false;
  let ercBreachYear: number | null = null;
  let ercBreachAmount = 0;

  for (const row of active.rows) {
    const existing = yearMap.get(row.year);
    if (!existing) {
      const startBal = row.endingBalance + row.principal + row.overpayment;
      yearMap.set(row.year, {
        year: row.year,
        startingBalance: startBal,
        totalPayment: row.totalPayment,
        principal: row.principal,
        interest: row.interest,
        overpayment: row.overpayment,
        endingBalance: row.endingBalance,
        cumulativeInterest: row.cumulativeInterest,
        ercLimit10Pct: startBal * 0.1,
        exceedsErcLimit: false,
      });
    } else {
      existing.totalPayment += row.totalPayment;
      existing.principal += row.principal;
      existing.interest += row.interest;
      existing.overpayment += row.overpayment;
      existing.endingBalance = row.endingBalance;
      existing.cumulativeInterest = row.cumulativeInterest;
    }
  }

  const yearlySchedule = Array.from(yearMap.values()).map((yr) => {
    // UK Early Repayment Charges (ERCs) apply during the initial fixed/tie-in period (when set),
    // or while substantial balance remains (>=15% of loan) on a single-rate full-term projection.
    const inErcWindow = introYears > 0 ? yr.year <= introYears : yr.startingBalance >= loanAmount * 0.15;
    const exceeds = inErcWindow && yr.overpayment > yr.ercLimit10Pct + 1;
    if (exceeds && !ercWarning) {
      ercWarning = true;
      ercBreachYear = yr.year;
      ercBreachAmount = yr.overpayment - yr.ercLimit10Pct;
    }
    return { ...yr, exceedsErcLimit: exceeds };
  });

  // 4. Unified Chart Series (year: 0 initialized — zero undefined)
  const chartSeries: UkChartPoint[] = [
    {
      year: 0,
      label: '0',
      baselineBalance: Math.round(loanAmount),
      actualBalance: Math.round(loanAmount),
      cumulativeInterest: 0,
    },
  ];

  for (let y = 1; y <= termYears; y++) {
    const bEndIdx = Math.min(y * paymentsPerYear, baseline.rows.length) - 1;
    const bRow = bEndIdx >= 0 ? baseline.rows[bEndIdx] : undefined;
    const aYear = yearlySchedule.find((yr) => yr.year === y);
    const bBal = y * paymentsPerYear > baseline.rows.length && repaymentType === 'repayment'
      ? 0
      : Math.round(bRow?.endingBalance ?? 0);
    const aBal = aYear ? Math.round(aYear.endingBalance) : 0;
    const aCumInt = aYear ? Math.round(aYear.cumulativeInterest) : Math.round(active.totalInterest);

    chartSeries.push({
      year: y,
      label: `${y}y`,
      baselineBalance: bBal,
      actualBalance: aBal,
      cumulativeInterest: aCumInt,
    });
  }

  // 5. Time & Interest Savings
  const interestSaved = Math.max(0, baseline.totalInterest - active.totalInterest);
  const periodsSaved = Math.max(0, baseline.rows.length - active.rows.length);
  const monthsSaved = Math.round((periodsSaved * 12) / paymentsPerYear);
  const yearsSaved = Math.floor(monthsSaved / 12);
  const remainingMonthsSaved = monthsSaved % 12;

  const actualTotalMonths = Math.round((active.rows.length * 12) / paymentsPerYear);
  const actualYears = Math.floor(actualTotalMonths / 12);
  const actualRemainingMonths = actualTotalMonths % 12;

  // 6. Monthly Equivalents & Intro-to-SVR Shock
  const introMonthlyEquivalent = (active.introPeriodicPayment * paymentsPerYear) / 12;
  const svrMonthlyEquivalent = (active.svrPeriodicPayment * paymentsPerYear) / 12;
  const hasIntroRevert = introYears > 0;
  const svrMonthlyShock = hasIntroRevert ? svrMonthlyEquivalent - introMonthlyEquivalent : 0;
  const ltvAtDealEnd = propertyValue > 0 ? (active.balanceAtDealEnd / propertyValue) * 100 : 0;

  // 7. Bank of England Rate Stress-Test Matrix (-0.5%, 0%, +1%, +2%, +3%)
  const deltas = [-0.5, 0, 1, 2, 3];
  const basePeriodPmt = active.introPeriodicPayment;
  const baseMonthlyEq = (basePeriodPmt * paymentsPerYear) / 12;
  const stressTests: UkStressTestRow[] = deltas.map((deltaPct) => {
    const rPct = Math.max(0, interestRate + deltaPct);
    const rPer = rPct / 100 / paymentsPerYear;
    const pmt =
      repaymentType === 'interest-only'
        ? Math.max(0, loanAmount - offsetSavings) * rPer
        : computePeriodicRepayment(loanAmount, rPer, totalPeriods);
    const moEq = (pmt * paymentsPerYear) / 12;
    return {
      deltaPct,
      ratePct: rPct,
      periodicPayment: pmt,
      monthlyEquivalent: moEq,
      deltaPerMonth: moEq - baseMonthlyEq,
    };
  });

  // 8. FCA Affordability (LTI) & Buy-to-Let (ICR / Yield)
  const totalIncome = incomeSingle + incomeJoint;
  const loanToIncomeRatio = totalIncome > 0 ? loanAmount / totalIncome : 0;
  const maxBorrowing45x = totalIncome * 4.5;
  let affordabilityStatus: 'none' | 'low' | 'moderate' | 'high' = 'none';
  if (totalIncome > 0) {
    if (loanToIncomeRatio <= 4.0) affordabilityStatus = 'low';
    else if (loanToIncomeRatio <= 4.5) affordabilityStatus = 'moderate';
    else affordabilityStatus = 'high';
  }

  const grossRentalYieldPct = propertyValue > 0 && monthlyRent > 0 ? ((monthlyRent * 12) / propertyValue) * 100 : 0;
  const dealMonthlyInt = loanAmount * (interestRate / 100 / 12);
  const stressMonthlyInt55 = loanAmount * (0.055 / 12); // UK PRA/BTL standard 5.5% stress test
  const btlIcrAtDealRatePct = monthlyRent > 0 && dealMonthlyInt > 0 ? (monthlyRent / dealMonthlyInt) * 100 : 0;
  const btlIcrAtStressRatePct = monthlyRent > 0 && stressMonthlyInt55 > 0 ? (monthlyRent / stressMonthlyInt55) * 100 : 0;
  let btlStressStatus: 'none' | 'pass-higher' | 'pass-basic' | 'fail' = 'none';
  if (monthlyRent > 0) {
    if (btlIcrAtStressRatePct >= 145) btlStressStatus = 'pass-higher';
    else if (btlIcrAtStressRatePct >= 125) btlStressStatus = 'pass-basic';
    else btlStressStatus = 'fail';
  }

  return {
    valid: true,
    propertyValue,
    deposit,
    depositPercent,
    baseLoanAmount,
    capitalizedFee,
    loanAmount,
    paymentsPerYear,
    totalPeriods,
    ltvInfo,
    stampDuty,
    upfrontFees,
    totalFees,
    feeInterestCostIfCapitalized,
    totalUpfrontCashNeeded,
    introPeriodicPayment: active.introPeriodicPayment,
    introMonthlyEquivalent,
    hasIntroRevert,
    introYears,
    svrRate,
    svrPeriodicPayment: active.svrPeriodicPayment,
    svrMonthlyEquivalent,
    svrMonthlyShock,
    balanceAtDealEnd: active.balanceAtDealEnd,
    ltvAtDealEnd,
    totalPaidDuringIntro: active.totalPaidDuringIntro,
    interestDuringIntro: active.interestDuringIntro,
    baselineTotalInterest: baseline.totalInterest,
    baselineTotalPaid: baseline.totalPayments,
    totalInterest: active.totalInterest,
    totalPayments: active.totalPayments,
    totalOverpayments: active.totalOverpayments,
    remainingBalloonBalance: active.remainingBalloonBalance,
    hasAcceleration,
    interestSaved,
    periodsSaved,
    monthsSaved,
    yearsSaved,
    remainingMonthsSaved,
    actualYears,
    actualRemainingMonths,
    ercWarning,
    ercBreachYear,
    ercBreachAmount,
    ercFirstYearCap: loanAmount * 0.1,
    totalIncome,
    loanToIncomeRatio,
    maxBorrowing45x,
    affordabilityStatus,
    monthlyRent,
    grossRentalYieldPct,
    btlIcrAtDealRatePct,
    btlIcrAtStressRatePct,
    btlStressStatus,
    stressTests,
    schedule: active.rows,
    yearlySchedule,
    chartSeries,
  };
}

/**
 * Builds an Excel-friendly UTF-8 BOM RFC-4180 CSV export of the UK amortization schedule.
 */
export function buildUkMortgageCsv(schedule: UkScheduleRow[]): string {
  const header = [
    'Period',
    'Year',
    'Rate (%)',
    'Scheduled Payment (GBP)',
    'Principal Paid (GBP)',
    'Interest Paid (GBP)',
    'Overpayment (GBP)',
    'Total Payment (GBP)',
    'Remaining Balance (GBP)',
    'Cumulative Interest (GBP)',
  ].join(',');

  const lines = schedule.map((r) =>
    [
      r.period,
      r.year,
      r.ratePct.toFixed(2),
      r.scheduledPayment.toFixed(2),
      r.principal.toFixed(2),
      r.interest.toFixed(2),
      r.overpayment.toFixed(2),
      r.totalPayment.toFixed(2),
      r.endingBalance.toFixed(2),
      r.cumulativeInterest.toFixed(2),
    ].join(',')
  );

  return '\uFEFF' + [header, ...lines].join('\n');
}
