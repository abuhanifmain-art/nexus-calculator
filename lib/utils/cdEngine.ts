/**
 * Pure TypeScript 2026 CD Maturity, Rollover, HYSA Rate-Cut Crossover,
 * Early Withdrawal Switch Arbitrage & CD Ladder Engine.
 * Zero DOM / zero React dependencies.
 */

export type CdCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type CdCompounding = 'daily' | 'monthly' | 'quarterly' | 'semiannual' | 'annual';
export type CdTab = 'maturity' | 'hysa' | 'penalty' | 'ladder';
export type CdPresetId = 'us_12m' | 'us_5yr_jumbo' | 'de_festgeld_24m' | 'fr_cat_12m';

export const CD_CURRENCIES: Record<CdCurrencyCode, { code: CdCurrencyCode; symbol: string }> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CAD: { code: 'CAD', symbol: 'C$' },
  CHF: { code: 'CHF', symbol: 'CHF ' },
};

export const COMPOUNDING_PERIODS: Record<CdCompounding, number> = {
  daily: 365,
  monthly: 12,
  quarterly: 4,
  semiannual: 2,
  annual: 1,
};

export interface CdInput {
  currency: CdCurrencyCode;
  initialDeposit: number;
  apyPct: number;
  termMonths: number;
  compounding: CdCompounding;
  rolloverCycles: number;
  monthlyAddOn: number;
  taxRatePct: number;
  annualTaxAllowance: number;
  inflationRatePct: number;
  // Tab 2: CD vs. HYSA rate-cut comparison
  hysaStartApyPct: number;
  hysaCutBps: number;
  // Tab 3: Early withdrawal penalty & switch arbitrage
  monthsElapsed: number;
  penaltyMonths: number;
  newCdApyPct: number;
  // Tab 4: Ladder
  ladderRungs: 3 | 4 | 5;
}

export const CD_PRESETS: Record<CdPresetId, { id: CdPresetId; input: CdInput }> = {
  us_12m: {
    id: 'us_12m',
    input: {
      currency: 'USD',
      initialDeposit: 25000,
      apyPct: 4.4,
      termMonths: 12,
      compounding: 'daily',
      rolloverCycles: 1,
      monthlyAddOn: 0,
      taxRatePct: 24,
      annualTaxAllowance: 0,
      inflationRatePct: 2.5,
      hysaStartApyPct: 4.55,
      hysaCutBps: 75,
      monthsElapsed: 4,
      penaltyMonths: 3,
      newCdApyPct: 5.25,
      ladderRungs: 5,
    },
  },
  us_5yr_jumbo: {
    id: 'us_5yr_jumbo',
    input: {
      currency: 'USD',
      initialDeposit: 100000,
      apyPct: 4.25,
      termMonths: 60,
      compounding: 'monthly',
      rolloverCycles: 1,
      monthlyAddOn: 0,
      taxRatePct: 24,
      annualTaxAllowance: 0,
      inflationRatePct: 2.5,
      hysaStartApyPct: 4.5,
      hysaCutBps: 125,
      monthsElapsed: 18,
      penaltyMonths: 6,
      newCdApyPct: 5.1,
      ladderRungs: 5,
    },
  },
  de_festgeld_24m: {
    id: 'de_festgeld_24m',
    input: {
      currency: 'EUR',
      initialDeposit: 30000,
      apyPct: 3.1,
      termMonths: 24,
      compounding: 'annual',
      rolloverCycles: 1,
      monthlyAddOn: 0,
      taxRatePct: 26.375,
      annualTaxAllowance: 1000,
      inflationRatePct: 2.2,
      hysaStartApyPct: 3.25,
      hysaCutBps: 100,
      monthsElapsed: 8,
      penaltyMonths: 6,
      newCdApyPct: 4.0,
      ladderRungs: 4,
    },
  },
  fr_cat_12m: {
    id: 'fr_cat_12m',
    input: {
      currency: 'EUR',
      initialDeposit: 20000,
      apyPct: 3.25,
      termMonths: 12,
      compounding: 'quarterly',
      rolloverCycles: 1,
      monthlyAddOn: 0,
      taxRatePct: 30,
      annualTaxAllowance: 0,
      inflationRatePct: 2.1,
      hysaStartApyPct: 3.4,
      hysaCutBps: 75,
      monthsElapsed: 4,
      penaltyMonths: 3,
      newCdApyPct: 4.1,
      ladderRungs: 3,
    },
  },
};

export interface CdSchedulePoint {
  month: number;
  principalContributed: number;
  grossBalance: number;
  grossInterest: number;
  afterTaxBalance: number;
  realBalance: number;
}

export interface HysaScenarioRow {
  cutBps: number;
  endingHysaApyPct: number;
  avgHysaApyPct: number;
  cdFinalGross: number;
  hysaFinalGross: number;
  cdAdvantage: number;
}

export interface CdLadderRung {
  rung: number;
  termMonths: number;
  allocation: number;
  rungApyPct: number;
  maturityValue: number;
  interestEarned: number;
}

export interface CdResult {
  // Core maturity & yield
  totalMonths: number;
  totalYears: number;
  effectiveApyPct: number;
  nominalAprPct: number;
  totalContributed: number;
  maturityGross: number;
  grossInterest: number;
  taxableInterest: number;
  taxDrag: number;
  netInterest: number;
  afterTaxMaturity: number;
  afterTaxApyPct: number;
  realPurchasingPower: number;
  realNetGain: number;
  singleTermGross: number;
  singleTermInterest: number;
  rolloverBonusInterest: number;

  // Schedule for SVG #1 & CSV
  schedule: CdSchedulePoint[];

  // Tab 2: CD vs. HYSA rate-cut crossover
  hysaSelectedFinal: number;
  cdSingleTermFinal: number;
  cdVsHysaDiff: number;
  breakEvenHysaDropBps: number;
  hysaScenarios: HysaScenarioRow[];

  // Tab 3: Early withdrawal & switch arbitrage
  safeMonthsElapsed: number;
  remainingMonths: number;
  interestEarnedToDate: number;
  penaltyAmount: number;
  earlyNetProceeds: number;
  principalInvaded: number;
  stayEndingBalance: number;
  switchEndingBalance: number;
  netSwitchProfit: number;
  breakEvenNewApyPct: number;

  // Tab 4: Ladder
  ladderRungsData: CdLadderRung[];
  ladderTotalInterest: number;
  ladderTotalMaturity: number;
  ladderBlendedApyPct: number;
}

const HYSA_CUT_BENCHMARKS_BPS = [0, 25, 50, 75, 100, 150];

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function calculateCd(raw: CdInput): CdResult {
  const initialDeposit = clamp(raw.initialDeposit, 100, 50_000_000);
  const apyPct = clamp(raw.apyPct, 0, 25);
  const termMonths = Math.round(clamp(raw.termMonths, 3, 120));
  const rolloverCycles = Math.round(clamp(raw.rolloverCycles, 1, 5));
  const monthlyAddOn = clamp(raw.monthlyAddOn, 0, 1_000_000);
  const taxRatePct = clamp(raw.taxRatePct, 0, 60);
  const annualTaxAllowance = clamp(raw.annualTaxAllowance, 0, 100_000);
  const inflationRatePct = clamp(raw.inflationRatePct, 0, 20);
  const hysaStartApyPct = clamp(raw.hysaStartApyPct, 0, 25);
  const hysaCutBps = clamp(raw.hysaCutBps, 0, 500);
  const penaltyMonths = clamp(raw.penaltyMonths, 0, 36);
  const newCdApyPct = clamp(raw.newCdApyPct, 0, 25);
  const ladderRungs: 3 | 4 | 5 =
    raw.ladderRungs === 3 || raw.ladderRungs === 4 ? raw.ladderRungs : 5;

  const n = COMPOUNDING_PERIODS[raw.compounding] || 365;
  const effectiveApy = apyPct / 100;
  const nominalApr = n * (Math.pow(1 + effectiveApy, 1 / n) - 1);
  const nominalAprPct = nominalApr * 100;

  const monthlyRate = Math.pow(1 + effectiveApy, 1 / 12) - 1;
  const totalMonths = termMonths * rolloverCycles;
  const totalYears = totalMonths / 12;

  const schedule: CdSchedulePoint[] = [];
  let bal = initialDeposit;
  let contrib = initialDeposit;

  schedule.push({
    month: 0,
    principalContributed: initialDeposit,
    grossBalance: initialDeposit,
    grossInterest: 0,
    afterTaxBalance: initialDeposit,
    realBalance: initialDeposit,
  });

  for (let m = 1; m <= totalMonths; m++) {
    bal = bal * (1 + monthlyRate) + monthlyAddOn;
    contrib += monthlyAddOn;
    const yrs = m / 12;
    const gInt = Math.max(0, bal - contrib);
    const tInt = Math.max(0, gInt - annualTaxAllowance * yrs);
    const tDrag = tInt * (taxRatePct / 100);
    const atBal = bal - tDrag;
    const rBal = atBal / Math.pow(1 + inflationRatePct / 100, yrs);
    schedule.push({
      month: m,
      principalContributed: contrib,
      grossBalance: bal,
      grossInterest: gInt,
      afterTaxBalance: atBal,
      realBalance: rBal,
    });
  }

  const finalPt = schedule[schedule.length - 1];
  const singlePt = schedule[Math.min(termMonths, schedule.length - 1)];

  const totalContributed = finalPt.principalContributed;
  const maturityGross = finalPt.grossBalance;
  const grossInterest = finalPt.grossInterest;
  const taxableInterest = Math.max(0, grossInterest - annualTaxAllowance * totalYears);
  const taxDrag = taxableInterest * (taxRatePct / 100);
  const netInterest = grossInterest - taxDrag;
  const afterTaxMaturity = finalPt.afterTaxBalance;
  const afterTaxApyPct =
    totalContributed > 0 && totalYears > 0
      ? (Math.pow(afterTaxMaturity / totalContributed, 1 / totalYears) - 1) * 100
      : 0;
  const realPurchasingPower = finalPt.realBalance;
  const realNetGain = realPurchasingPower - totalContributed;

  const singleTermGross = singlePt.grossBalance;
  const singleTermInterest = singlePt.grossInterest;
  const linearRolloverInterest = singleTermInterest * rolloverCycles;
  const rolloverBonusInterest = Math.max(0, grossInterest - linearRolloverInterest);

  // Tab 2: CD vs Variable HYSA over single term (pure lump-sum comparison for clarity)
  const cdSingleTermFinal = initialDeposit * Math.pow(1 + effectiveApy, termMonths / 12);

  const simulateHysa = (cutBps: number) => {
    let hBal = initialDeposit;
    const totalDropPct = cutBps / 100;
    for (let m = 1; m <= termMonths; m++) {
      // Smooth mid-month rate progression along the rate-cut path
      const frac = termMonths > 1 ? (m - 0.5) / termMonths : 0.5;
      const curApy = Math.max(0, hysaStartApyPct - totalDropPct * frac) / 100;
      const curMonthly = Math.pow(1 + curApy, 1 / 12) - 1;
      hBal *= 1 + curMonthly;
    }
    return hBal;
  };

  const hysaSelectedFinal = simulateHysa(hysaCutBps);
  const cdVsHysaDiff = cdSingleTermFinal - hysaSelectedFinal;

  // Approximate break-even total cut (bps) where average HYSA rate equals CD APY:
  // avgHysa ≈ hysaStart - cut/2 = cdApy => cut = 2 * (hysaStart - cdApy)
  const breakEvenHysaDropBps = Math.max(0, Math.round((hysaStartApyPct - apyPct) * 200));

  const hysaScenarios: HysaScenarioRow[] = HYSA_CUT_BENCHMARKS_BPS.map((cutBps) => {
    const endApy = Math.max(0, hysaStartApyPct - cutBps / 100);
    const avgApy = (hysaStartApyPct + endApy) / 2;
    const hFinal = simulateHysa(cutBps);
    return {
      cutBps,
      endingHysaApyPct: endApy,
      avgHysaApyPct: avgApy,
      cdFinalGross: cdSingleTermFinal,
      hysaFinalGross: hFinal,
      cdAdvantage: cdSingleTermFinal - hFinal,
    };
  });

  // Tab 3: Early withdrawal penalty & higher-rate CD switch arbitrage
  const safeMonthsElapsed = Math.round(clamp(raw.monthsElapsed, 1, Math.max(1, termMonths - 1)));
  const remainingMonths = Math.max(1, termMonths - safeMonthsElapsed);
  const interestEarnedToDate =
    initialDeposit * (Math.pow(1 + effectiveApy, safeMonthsElapsed / 12) - 1);
  // Standard Reg D / bank simple-interest penalty on principal
  const penaltyAmount = initialDeposit * nominalApr * (penaltyMonths / 12);
  const earlyNetProceeds = Math.max(0, initialDeposit + interestEarnedToDate - penaltyAmount);
  const principalInvaded = Math.max(0, initialDeposit - earlyNetProceeds);

  const stayEndingBalance = cdSingleTermFinal;
  const switchEndingBalance =
    earlyNetProceeds * Math.pow(1 + newCdApyPct / 100, remainingMonths / 12);
  const netSwitchProfit = switchEndingBalance - stayEndingBalance;
  const breakEvenNewApyPct =
    earlyNetProceeds > 0
      ? (Math.pow(stayEndingBalance / earlyNetProceeds, 12 / remainingMonths) - 1) * 100
      : 0;

  // Tab 4: Multi-rung CD Ladder (evenly split capital across 12m..60m or 6m..36m rungs)
  const rungTermsMap: Record<3 | 4 | 5, number[]> = {
    3: [12, 24, 36],
    4: [12, 24, 36, 48],
    5: [12, 24, 36, 48, 60],
  };
  // Slight realistic term-curve adjustment around user's base APY
  const rungSpreadBps: Record<3 | 4 | 5, number[]> = {
    3: [0, -10, -20],
    4: [0, -10, -20, -25],
    5: [0, -10, -20, -25, -30],
  };
  const terms = rungTermsMap[ladderRungs];
  const spreads = rungSpreadBps[ladderRungs];
  const perRung = initialDeposit / ladderRungs;

  const ladderRungsData: CdLadderRung[] = terms.map((tm, idx) => {
    const rApy = Math.max(0.1, apyPct + spreads[idx] / 100);
    const mat = perRung * Math.pow(1 + rApy / 100, tm / 12);
    return {
      rung: idx + 1,
      termMonths: tm,
      allocation: perRung,
      rungApyPct: rApy,
      maturityValue: mat,
      interestEarned: mat - perRung,
    };
  });

  const ladderTotalMaturity = ladderRungsData.reduce((s, r) => s + r.maturityValue, 0);
  const ladderTotalInterest = ladderTotalMaturity - initialDeposit;
  const ladderBlendedApyPct =
    ladderRungsData.reduce((s, r) => s + r.rungApyPct, 0) / ladderRungsData.length;

  return {
    totalMonths,
    totalYears,
    effectiveApyPct: apyPct,
    nominalAprPct,
    totalContributed,
    maturityGross,
    grossInterest,
    taxableInterest,
    taxDrag,
    netInterest,
    afterTaxMaturity,
    afterTaxApyPct,
    realPurchasingPower,
    realNetGain,
    singleTermGross,
    singleTermInterest,
    rolloverBonusInterest,
    schedule,
    hysaSelectedFinal,
    cdSingleTermFinal,
    cdVsHysaDiff,
    breakEvenHysaDropBps,
    hysaScenarios,
    safeMonthsElapsed,
    remainingMonths,
    interestEarnedToDate,
    penaltyAmount,
    earlyNetProceeds,
    principalInvaded,
    stayEndingBalance,
    switchEndingBalance,
    netSwitchProfit,
    breakEvenNewApyPct,
    ladderRungsData,
    ladderTotalInterest,
    ladderTotalMaturity,
    ladderBlendedApyPct,
  };
}

function csvEscape(cell: string | number): string {
  const s = String(cell);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportCdScheduleCsv(
  input: CdInput,
  result: CdResult,
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(csvEscape).join(',')];
  for (const pt of result.schedule) {
    lines.push(
      [
        pt.month,
        `${input.currency} ${pt.principalContributed.toFixed(2)}`,
        pt.grossBalance.toFixed(2),
        pt.grossInterest.toFixed(2),
        pt.afterTaxBalance.toFixed(2),
        pt.realBalance.toFixed(2),
      ]
        .map(csvEscape)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
