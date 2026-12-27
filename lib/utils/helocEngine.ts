// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 HELOC, CLTV Equity, Payment Shock & Blended-Rate Engine
// Zero DOM / Zero React — supports US (85% CLTV + IRS $750k cap),
// DE (Kapitalbeschaffung), FR (Crédit Hypothécaire), ES (Ampliación),
// extra draw-period principal prepayment, Prime-rate shocks,
// HELOC vs. Fixed HELOAN vs. Cash-Out Refi comparison & RFC-4180 CSV.
// ═══════════════════════════════════════════════════════════════════════

export type HelocRegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type HelocMode = 'payment' | 'compare' | 'stress' | 'schedule';

export interface HelocInput {
  region: HelocRegionCode;
  currency: 'USD' | 'EUR';
  homeValue: number;
  mortgageBalance: number;
  existingMortgageRatePct: number;
  existingMortgageRemainingYears: number;
  maxCltvPct: number;
  drawAmount: number;
  helocRatePct: number;
  drawYears: number;
  repaymentYears: number;
  extraDrawMonthlyPrincipal: number;
  lifetimeRateCapPct: number;
  fixedHeloanRatePct: number;
  cashOutRefiRatePct: number;
  cashOutClosingCostPct: number;
  forHomeImprovement: boolean;
}

export interface HelocScheduleRow {
  year: number;
  phase: 'draw' | 'repayment';
  monthlyPaymentEnd: number;
  annualInterest: number;
  annualPrincipal: number;
  endingBalance: number;
  cumulativeInterest: number;
}

export interface HelocCompareOption {
  id: 'heloc' | 'heloan' | 'cashout';
  blendedRatePct: number;
  initialCombinedMonthly: number;
  peakCombinedMonthly: number;
  closingCosts: number;
  totalCombinedInterestAndFees: number;
  savingsVsCashOut: number;
}

export interface HelocStressRow {
  deltaPct: number;
  ratePct: number;
  drawMonthlyPayment: number;
  repaymentMonthlyPayment: number;
  paymentJumpPct: number;
  totalHelocInterest: number;
}

export interface HelocResult {
  currentEquity: number;
  currentLtvPct: number;
  maxBorrowableEquity: number;
  postDrawCltvPct: number;
  remainingAvailableLine: number;
  exceedsMaxCltv: boolean;
  initialDrawMonthlyPayment: number;
  endingDrawBalance: number;
  repaymentMonthlyPayment: number;
  paymentShockDollar: number;
  paymentShockPct: number;
  totalDrawInterest: number;
  totalRepaymentInterest: number;
  totalHelocInterest: number;
  totalHelocCost: number;
  interestSavedByExtraPrincipal: number;
  blendedRateWithHelocPct: number;
  irsDeductibleSharePct: number; // US $750k combined home-improvement rule
  irsEligibleDebtCap: number;
  schedule: HelocScheduleRow[];
  comparison: HelocCompareOption[];
  stressRows: HelocStressRow[];
}

export const US_2026_IRS_DEBT_CAP = 750000;

export const REGIONAL_HELOC_PRESETS: Record<
  HelocRegionCode,
  { label: string; input: HelocInput }
> = {
  US: {
    label: 'US 2026 (85% CLTV)',
    input: {
      region: 'US',
      currency: 'USD',
      homeValue: 550000,
      mortgageBalance: 300000,
      existingMortgageRatePct: 3.75,
      existingMortgageRemainingYears: 22,
      maxCltvPct: 85,
      drawAmount: 80000,
      helocRatePct: 8.25,
      drawYears: 10,
      repaymentYears: 20,
      extraDrawMonthlyPrincipal: 0,
      lifetimeRateCapPct: 18,
      fixedHeloanRatePct: 7.75,
      cashOutRefiRatePct: 6.35,
      cashOutClosingCostPct: 2.5,
      forHomeImprovement: true,
    },
  },
  DE: {
    label: 'DE 2026 (80% Kapitalb.)',
    input: {
      region: 'DE',
      currency: 'EUR',
      homeValue: 500000,
      mortgageBalance: 240000,
      existingMortgageRatePct: 2.1,
      existingMortgageRemainingYears: 18,
      maxCltvPct: 80,
      drawAmount: 75000,
      helocRatePct: 4.95,
      drawYears: 5,
      repaymentYears: 15,
      extraDrawMonthlyPrincipal: 0,
      lifetimeRateCapPct: 12,
      fixedHeloanRatePct: 4.45,
      cashOutRefiRatePct: 3.65,
      cashOutClosingCostPct: 1.5,
      forHomeImprovement: true,
    },
  },
  FR: {
    label: 'FR 2026 (75% Hypoth.)',
    input: {
      region: 'FR',
      currency: 'EUR',
      homeValue: 480000,
      mortgageBalance: 210000,
      existingMortgageRatePct: 1.9,
      existingMortgageRemainingYears: 18,
      maxCltvPct: 75,
      drawAmount: 70000,
      helocRatePct: 4.85,
      drawYears: 5,
      repaymentYears: 15,
      extraDrawMonthlyPrincipal: 0,
      lifetimeRateCapPct: 12,
      fixedHeloanRatePct: 4.35,
      cashOutRefiRatePct: 3.55,
      cashOutClosingCostPct: 2.0,
      forHomeImprovement: true,
    },
  },
  ES: {
    label: 'ES 2026 (80% Ampliación)',
    input: {
      region: 'ES',
      currency: 'EUR',
      homeValue: 400000,
      mortgageBalance: 180000,
      existingMortgageRatePct: 2.25,
      existingMortgageRemainingYears: 20,
      maxCltvPct: 80,
      drawAmount: 60000,
      helocRatePct: 4.65,
      drawYears: 5,
      repaymentYears: 15,
      extraDrawMonthlyPrincipal: 0,
      lifetimeRateCapPct: 12,
      fixedHeloanRatePct: 4.2,
      cashOutRefiRatePct: 3.25,
      cashOutClosingCostPct: 1.5,
      forHomeImprovement: true,
    },
  },
};

export function localeToHelocRegion(locale: string): HelocRegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function calcMonthlyPmt(principal: number, annualRatePct: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return principal / months;
  const pow = Math.pow(1 + r, months);
  return (principal * r * pow) / (pow - 1);
}

interface HelocRunSummary {
  initialDrawPmt: number;
  endingDrawBal: number;
  repaymentPmt: number;
  totalDrawInt: number;
  totalRepayInt: number;
  totalInt: number;
  schedule: HelocScheduleRow[];
}

function simulateHeloc(
  drawAmount: number,
  annualRatePct: number,
  drawYears: number,
  repaymentYears: number,
  extraDrawMonthlyPrincipal: number
): HelocRunSummary {
  const r = Math.max(0, annualRatePct) / 100 / 12;
  const drawMonths = Math.max(0, Math.round(drawYears * 12));
  const repayMonths = Math.max(1, Math.round(repaymentYears * 12));
  const extra = Math.max(0, extraDrawMonthlyPrincipal);

  let bal = Math.max(0, drawAmount);
  const initialDrawPmt = bal * r + Math.min(bal, extra);
  let totalDrawInt = 0;
  let totalRepayInt = 0;
  let cumInt = 0;
  const schedule: HelocScheduleRow[] = [];

  // Phase 1: Draw Period (Interest-only + optional extra principal)
  for (let yr = 1; yr <= drawYears; yr++) {
    let yrInt = 0;
    let yrPrin = 0;
    let lastPmt = 0;
    for (let m = 0; m < 12; m++) {
      if (bal <= 0.005) {
        lastPmt = 0;
        continue;
      }
      const interest = bal * r;
      const prin = Math.min(bal, extra);
      bal = Math.max(0, bal - prin);
      yrInt += interest;
      yrPrin += prin;
      totalDrawInt += interest;
      cumInt += interest;
      lastPmt = interest + prin;
    }
    schedule.push({
      year: yr,
      phase: 'draw',
      monthlyPaymentEnd: lastPmt,
      annualInterest: yrInt,
      annualPrincipal: yrPrin,
      endingBalance: bal,
      cumulativeInterest: cumInt,
    });
  }

  const endingDrawBal = bal;
  const repaymentPmt = endingDrawBal > 0 ? calcMonthlyPmt(endingDrawBal, annualRatePct, repayMonths) : 0;

  // Phase 2: Repayment Period (Fully amortizing P&I)
  for (let yr = 1; yr <= repaymentYears; yr++) {
    let yrInt = 0;
    let yrPrin = 0;
    let lastPmt = 0;
    for (let m = 0; m < 12; m++) {
      if (bal <= 0.005) {
        lastPmt = 0;
        continue;
      }
      const interest = bal * r;
      let prin = repaymentPmt - interest;
      if (prin < 0) prin = 0;
      if (prin > bal) prin = bal;
      bal = Math.max(0, bal - prin);
      yrInt += interest;
      yrPrin += prin;
      totalRepayInt += interest;
      cumInt += interest;
      lastPmt = interest + prin;
    }
    schedule.push({
      year: drawYears + yr,
      phase: 'repayment',
      monthlyPaymentEnd: lastPmt,
      annualInterest: yrInt,
      annualPrincipal: yrPrin,
      endingBalance: bal,
      cumulativeInterest: cumInt,
    });
  }

  // Edge case when drawYears === 0
  const actualInitialDrawPmt = drawMonths === 0 ? repaymentPmt : initialDrawPmt;

  return {
    initialDrawPmt: actualInitialDrawPmt,
    endingDrawBal,
    repaymentPmt,
    totalDrawInt,
    totalRepayInt,
    totalInt: totalDrawInt + totalRepayInt,
    schedule,
  };
}

export function calculateHeloc(raw: HelocInput): HelocResult {
  const homeValue = Math.max(1, raw.homeValue);
  const mortgageBalance = Math.max(0, raw.mortgageBalance);
  const maxCltvPct = Math.max(50, Math.min(95, raw.maxCltvPct));
  const drawAmount = Math.max(0, raw.drawAmount);
  const helocRatePct = Math.max(0, Math.min(raw.lifetimeRateCapPct || 24, raw.helocRatePct));
  const drawYears = Math.max(0, Math.min(15, Math.round(raw.drawYears)));
  const repaymentYears = Math.max(1, Math.min(30, Math.round(raw.repaymentYears)));
  const extraDraw = Math.max(0, raw.extraDrawMonthlyPrincipal);
  const capPct = Math.max(helocRatePct, Math.min(25, raw.lifetimeRateCapPct));
  const existRemYrs = Math.max(1, Math.min(35, Math.round(raw.existingMortgageRemainingYears)));

  // Equity & CLTV eligibility
  const currentEquity = Math.max(0, homeValue - mortgageBalance);
  const currentLtvPct = (mortgageBalance / homeValue) * 100;
  const maxBorrowableEquity = Math.max(0, homeValue * (maxCltvPct / 100) - mortgageBalance);
  const postDrawCltvPct = ((mortgageBalance + drawAmount) / homeValue) * 100;
  const remainingAvailableLine = Math.max(0, maxBorrowableEquity - drawAmount);
  const exceedsMaxCltv = drawAmount > maxBorrowableEquity + 0.5;

  // Core HELOC run + zero-extra baseline for extra-principal savings
  const run = simulateHeloc(drawAmount, helocRatePct, drawYears, repaymentYears, extraDraw);
  const baseNoExtra =
    extraDraw > 0
      ? simulateHeloc(drawAmount, helocRatePct, drawYears, repaymentYears, 0)
      : run;
  const interestSavedByExtraPrincipal = Math.max(0, baseNoExtra.totalInt - run.totalInt);

  const paymentShockDollar = run.repaymentPmt - run.initialDrawPmt;
  const paymentShockPct =
    run.initialDrawPmt > 0 ? (paymentShockDollar / run.initialDrawPmt) * 100 : 0;

  // Blended rate with existing 1st mortgage
  const combinedDebt = mortgageBalance + drawAmount;
  const blendedRateWithHelocPct =
    combinedDebt > 0
      ? (mortgageBalance * raw.existingMortgageRatePct + drawAmount * helocRatePct) / combinedDebt
      : helocRatePct;

  // US IRS 2026 $750k home-improvement interest deductibility share
  let irsDeductibleSharePct = 0;
  if (raw.forHomeImprovement && drawAmount > 0) {
    const remainingCapAfterFirst = Math.max(0, US_2026_IRS_DEBT_CAP - mortgageBalance);
    const eligibleHeloc = Math.min(drawAmount, remainingCapAfterFirst);
    irsDeductibleSharePct = (eligibleHeloc / drawAmount) * 100;
  }

  // Mode 2: Keep 1st Mortgage + HELOC vs. Keep 1st + Fixed HELOAN vs. Cash-Out Refinance
  const existMonths = existRemYrs * 12;
  const existMonthlyPmt = calcMonthlyPmt(mortgageBalance, raw.existingMortgageRatePct, existMonths);
  const existTotalInt = Math.max(0, existMonthlyPmt * existMonths - mortgageBalance);

  // Fixed Home Equity Loan amortized over repaymentYears
  const heloanMonths = repaymentYears * 12;
  const heloanMonthly = calcMonthlyPmt(drawAmount, raw.fixedHeloanRatePct, heloanMonths);
  const heloanTotalInt = Math.max(0, heloanMonthly * heloanMonths - drawAmount);
  const heloanBlended =
    combinedDebt > 0
      ? (mortgageBalance * raw.existingMortgageRatePct + drawAmount * raw.fixedHeloanRatePct) / combinedDebt
      : raw.fixedHeloanRatePct;

  // Cash-Out Refinance over same remaining term of 1st mortgage (apples-to-apples!)
  const cashOutClosingCosts = combinedDebt * (Math.max(0, raw.cashOutClosingCostPct) / 100);
  const cashOutMonthly = calcMonthlyPmt(combinedDebt, raw.cashOutRefiRatePct, existMonths);
  const cashOutTotalInt = Math.max(0, cashOutMonthly * existMonths - combinedDebt);
  const cashOutAllCost = cashOutTotalInt + cashOutClosingCosts;

  const helocAllCost = existTotalInt + run.totalInt;
  const heloanAllCost = existTotalInt + heloanTotalInt;

  const comparison: HelocCompareOption[] = [
    {
      id: 'heloc',
      blendedRatePct: blendedRateWithHelocPct,
      initialCombinedMonthly: existMonthlyPmt + run.initialDrawPmt,
      peakCombinedMonthly: existMonthlyPmt + run.repaymentPmt,
      closingCosts: 0,
      totalCombinedInterestAndFees: helocAllCost,
      savingsVsCashOut: cashOutAllCost - helocAllCost,
    },
    {
      id: 'heloan',
      blendedRatePct: heloanBlended,
      initialCombinedMonthly: existMonthlyPmt + heloanMonthly,
      peakCombinedMonthly: existMonthlyPmt + heloanMonthly,
      closingCosts: 0,
      totalCombinedInterestAndFees: heloanAllCost,
      savingsVsCashOut: cashOutAllCost - heloanAllCost,
    },
    {
      id: 'cashout',
      blendedRatePct: raw.cashOutRefiRatePct,
      initialCombinedMonthly: cashOutMonthly,
      peakCombinedMonthly: cashOutMonthly,
      closingCosts: cashOutClosingCosts,
      totalCombinedInterestAndFees: cashOutAllCost,
      savingsVsCashOut: 0,
    },
  ];

  // Mode 3: Variable Rate Stress Test (-1% to +4% Prime shock capped at lifetimeRateCapPct)
  const deltas = [-1.0, 0, 1.0, 2.0, 3.0, 4.0];
  const stressRows: HelocStressRow[] = deltas.map((delta) => {
    const ratePct = Math.max(0.5, Math.min(capPct, Number((helocRatePct + delta).toFixed(2))));
    const s =
      delta === 0
        ? run
        : simulateHeloc(drawAmount, ratePct, drawYears, repaymentYears, extraDraw);
    const jumpPct =
      s.initialDrawPmt > 0 ? ((s.repaymentPmt - s.initialDrawPmt) / s.initialDrawPmt) * 100 : 0;
    return {
      deltaPct: delta,
      ratePct,
      drawMonthlyPayment: s.initialDrawPmt,
      repaymentMonthlyPayment: s.repaymentPmt,
      paymentJumpPct: jumpPct,
      totalHelocInterest: s.totalInt,
    };
  });

  return {
    currentEquity,
    currentLtvPct,
    maxBorrowableEquity,
    postDrawCltvPct,
    remainingAvailableLine,
    exceedsMaxCltv,
    initialDrawMonthlyPayment: run.initialDrawPmt,
    endingDrawBalance: run.endingDrawBal,
    repaymentMonthlyPayment: run.repaymentPmt,
    paymentShockDollar,
    paymentShockPct,
    totalDrawInterest: run.totalDrawInt,
    totalRepaymentInterest: run.totalRepayInt,
    totalHelocInterest: run.totalInt,
    totalHelocCost: drawAmount + run.totalInt,
    interestSavedByExtraPrincipal,
    blendedRateWithHelocPct,
    irsDeductibleSharePct,
    irsEligibleDebtCap: US_2026_IRS_DEBT_CAP,
    schedule: run.schedule,
    comparison,
    stressRows,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportHelocCsv(
  schedule: HelocScheduleRow[],
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of schedule) {
    lines.push(
      [
        row.year,
        row.phase,
        Math.round(row.monthlyPaymentEnd),
        Math.round(row.annualInterest),
        Math.round(row.annualPrincipal),
        Math.round(row.endingBalance),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
