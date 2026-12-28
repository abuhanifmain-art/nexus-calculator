// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 College Cost & 529 Savings Plan Engine
// Zero DOM / Zero React — calibrated to College Board 2025-2026 pricing &
// 2026 IRS 529 rules ($19,000 annual gift exclusion / $95,000 5-year
// superfunding / $35,000 SECURE 2.0 529-to-Roth IRA rollover). Models
// tuition inflation, grants/scholarships, 529 accumulation + drawdown,
// required monthly deposit solver (50%/75%/100%), tax-free 529 advantage,
// shortfall student loan repayment (6.52% Federal Direct), delay cost,
// and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type CollegeCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD';
export type CollegePresetId = 'us_public' | 'us_private' | 'fr_master' | 'de_studium';
export type CollegeCostTab = 'projection' | 'plan529' | 'breakdown' | 'timeline';

export const IRS_2026_529_LIMITS = {
  annualGiftExclusion: 19000,
  marriedGiftSplitting: 38000,
  superfund5YrSingle: 95000,
  superfund5YrMarried: 190000,
  rothRolloverLifetimeCap: 35000,
  federalDirectUndergradAprPct: 6.52,
} as const;

export const COLLEGE_CURRENCIES: Record<CollegeCurrencyCode, { code: CollegeCurrencyCode; symbol: string }> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CAD: { code: 'CAD', symbol: 'CA$' },
};

export interface CollegeCostInput {
  currency: CollegeCurrencyCode;
  yearsUntilCollege: number;
  yearsInCollege: number;
  annualTuition: number;
  annualRoomBoard: number;
  annualBooksOther: number;
  collegeInflationPct: number;
  grantScholarshipPct: number;
  current529Balance: number;
  monthlyContribution: number;
  investmentReturnPct: number;
  studentLoanAprPct: number;
  capitalGainsTaxPct: number;
}

export const COLLEGE_PRESETS: Record<CollegePresetId, { id: CollegePresetId; input: CollegeCostInput }> = {
  us_public: {
    id: 'us_public',
    input: {
      currency: 'USD',
      yearsUntilCollege: 10,
      yearsInCollege: 4,
      annualTuition: 12290,
      annualRoomBoard: 13400,
      annualBooksOther: 2810,
      collegeInflationPct: 4.0,
      grantScholarshipPct: 15,
      current529Balance: 15000,
      monthlyContribution: 350,
      investmentReturnPct: 7.0,
      studentLoanAprPct: 6.52,
      capitalGainsTaxPct: 15,
    },
  },
  us_private: {
    id: 'us_private',
    input: {
      currency: 'USD',
      yearsUntilCollege: 12,
      yearsInCollege: 4,
      annualTuition: 46350,
      annualRoomBoard: 15200,
      annualBooksOther: 3450,
      collegeInflationPct: 4.2,
      grantScholarshipPct: 30,
      current529Balance: 25000,
      monthlyContribution: 600,
      investmentReturnPct: 7.0,
      studentLoanAprPct: 6.52,
      capitalGainsTaxPct: 15,
    },
  },
  fr_master: {
    id: 'fr_master',
    input: {
      currency: 'EUR',
      yearsUntilCollege: 10,
      yearsInCollege: 5,
      annualTuition: 5500,
      annualRoomBoard: 9000,
      annualBooksOther: 1000,
      collegeInflationPct: 3.0,
      grantScholarshipPct: 10,
      current529Balance: 10000,
      monthlyContribution: 250,
      investmentReturnPct: 5.5,
      studentLoanAprPct: 3.5,
      capitalGainsTaxPct: 30,
    },
  },
  de_studium: {
    id: 'de_studium',
    input: {
      currency: 'EUR',
      yearsUntilCollege: 10,
      yearsInCollege: 5,
      annualTuition: 700,
      annualRoomBoard: 11400,
      annualBooksOther: 900,
      collegeInflationPct: 3.0,
      grantScholarshipPct: 15,
      current529Balance: 8000,
      monthlyContribution: 220,
      investmentReturnPct: 6.0,
      studentLoanAprPct: 4.0,
      capitalGainsTaxPct: 26.375,
    },
  },
};

export interface CollegeYearBreakdownRow {
  collegeYear: number;
  yearsFromNow: number;
  tuition: number;
  roomBoard: number;
  booksOther: number;
  grossCost: number;
  grantAid: number;
  netCost: number;
  paidFrom529: number;
  loanShortfall: number;
}

export interface TimelineRow {
  year: number;
  phase: 'saving' | 'enrolled';
  annualGrossCost: number;
  grantAid: number;
  netCost: number;
  annualDeposit: number;
  investmentGrowth: number;
  endBalance: number;
  shortfallGap: number;
}

export interface FundingTargetRow {
  targetPct: number;
  targetAmount: number;
  requiredMonthlyDeposit: number;
  deltaVsCurrentMonthly: number;
}

export interface DelayImpactRow {
  delayYears: number;
  remainingSavingYears: number;
  projectedBalanceAtEnrollment: number;
  balanceLost: number;
  requiredMonthlyFor100Pct: number;
}

export interface CollegeCostResult {
  todayAnnualTotal: number;
  todayDegreeTotal: number;
  totalProjectedGrossCost: number;
  totalGrantAid: number;
  totalProjectedNetCost: number;
  inflationIncreaseAmount: number;
  balanceAtEnrollment: number;
  totalContributions529: number;
  totalGrowth529: number;
  taxFree529Advantage: number;
  totalPaidFrom529: number;
  fundingGap: number;
  endingSurplus: number;
  rothRolloverEligible: number;
  coveragePct: number;
  requiredMonthlyFor100Pct: number;
  loanMonthly10Yr: number;
  loanTotalInterest10Yr: number;
  collegeYears: CollegeYearBreakdownRow[];
  fundingTargets: FundingTargetRow[];
  delayImpacts: DelayImpactRow[];
  timeline: TimelineRow[];
}

function clamp(n: number, lo: number, hi: number): number {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function sanitizeInput(raw: CollegeCostInput): CollegeCostInput {
  return {
    currency: raw.currency || 'USD',
    yearsUntilCollege: Math.round(clamp(raw.yearsUntilCollege, 0, 22)),
    yearsInCollege: Math.round(clamp(raw.yearsInCollege, 1, 8)),
    annualTuition: clamp(raw.annualTuition, 0, 250_000),
    annualRoomBoard: clamp(raw.annualRoomBoard, 0, 100_000),
    annualBooksOther: clamp(raw.annualBooksOther, 0, 50_000),
    collegeInflationPct: clamp(raw.collegeInflationPct, 0, 15),
    grantScholarshipPct: clamp(raw.grantScholarshipPct, 0, 100),
    current529Balance: clamp(raw.current529Balance, 0, 5_000_000),
    monthlyContribution: clamp(raw.monthlyContribution, 0, 50_000),
    investmentReturnPct: clamp(raw.investmentReturnPct, 0, 18),
    studentLoanAprPct: clamp(raw.studentLoanAprPct, 0, 20),
    capitalGainsTaxPct: clamp(raw.capitalGainsTaxPct, 0, 45),
  };
}

function monthlyLoanPmt(principal: number, aprPct: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (aprPct <= 0) return principal / months;
  const r = aprPct / 100 / 12;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}

function simulateRun(
  inp: CollegeCostInput,
  monthlyOverride?: number,
  savingYearsOverride?: number,
  netCostScale = 1
): {
  balanceAtEnrollment: number;
  totalContributions: number;
  totalGrowth: number;
  totalPaidFrom529: number;
  fundingGap: number;
  endingSurplus: number;
  collegeYears: CollegeYearBreakdownRow[];
  timeline: TimelineRow[];
} {
  const wait = inp.yearsUntilCollege;
  const saveYears = savingYearsOverride !== undefined ? Math.max(0, Math.min(wait, savingYearsOverride)) : wait;
  const delayBeforeSaving = wait - saveYears;
  const monthly = monthlyOverride !== undefined ? monthlyOverride : inp.monthlyContribution;
  const rAnn = inp.investmentReturnPct / 100;
  const rMo = rAnn / 12;
  const infl = inp.collegeInflationPct / 100;
  const grantFrac = inp.grantScholarshipPct / 100;

  let bal = inp.current529Balance;
  let totalContrib = inp.current529Balance;
  let totalGrowth = 0;

  const timeline: TimelineRow[] = [
    {
      year: 0,
      phase: 'saving',
      annualGrossCost: 0,
      grantAid: 0,
      netCost: 0,
      annualDeposit: 0,
      investmentGrowth: 0,
      endBalance: bal,
      shortfallGap: 0,
    },
  ];

  for (let y = 1; y <= wait; y++) {
    const activeSaving = y > delayBeforeSaving;
    let yrDeposit = 0;
    let yrGrowth = 0;
    for (let m = 0; m < 12; m++) {
      const g = bal * rMo;
      const dep = activeSaving ? monthly : 0;
      bal += g + dep;
      yrGrowth += g;
      yrDeposit += dep;
    }
    totalContrib += yrDeposit;
    totalGrowth += yrGrowth;
    timeline.push({
      year: y,
      phase: 'saving',
      annualGrossCost: 0,
      grantAid: 0,
      netCost: 0,
      annualDeposit: yrDeposit,
      investmentGrowth: yrGrowth,
      endBalance: bal,
      shortfallGap: 0,
    });
  }

  const balanceAtEnrollment = bal;
  let totalPaidFrom529 = 0;
  let fundingGap = 0;
  const collegeYears: CollegeYearBreakdownRow[] = [];

  for (let j = 1; j <= inp.yearsInCollege; j++) {
    const yearsFromNow = wait + j - 1;
    const inflFactor = Math.pow(1 + infl, yearsFromNow);
    const tuition = inp.annualTuition * inflFactor;
    const roomBoard = inp.annualRoomBoard * inflFactor;
    const booksOther = inp.annualBooksOther * inflFactor;
    const grossCost = tuition + roomBoard + booksOther;
    const grantAid = grossCost * grantFrac;
    const netCost = (grossCost - grantAid) * netCostScale;

    const paidFrom529 = Math.min(bal, netCost);
    const shortfall = Math.max(0, netCost - paidFrom529);
    bal = Math.max(0, bal - paidFrom529);

    // Remaining balance earns return over the academic year (conservative 60% equity/bond glidepath? keep user return for transparency)
    const yrGrowth = bal * rAnn;
    bal += yrGrowth;
    totalGrowth += yrGrowth;

    totalPaidFrom529 += paidFrom529;
    fundingGap += shortfall;

    collegeYears.push({
      collegeYear: j,
      yearsFromNow,
      tuition,
      roomBoard,
      booksOther,
      grossCost,
      grantAid,
      netCost,
      paidFrom529,
      loanShortfall: shortfall,
    });

    timeline.push({
      year: wait + j,
      phase: 'enrolled',
      annualGrossCost: grossCost,
      grantAid,
      netCost,
      annualDeposit: 0,
      investmentGrowth: yrGrowth,
      endBalance: bal,
      shortfallGap: shortfall,
    });
  }

  return {
    balanceAtEnrollment,
    totalContributions: totalContrib,
    totalGrowth,
    totalPaidFrom529,
    fundingGap,
    endingSurplus: bal,
    collegeYears,
    timeline,
  };
}

function solveMonthlyForTarget(inp: CollegeCostInput, targetFraction: number, savingYearsOverride?: number): number {
  const saveYears = savingYearsOverride !== undefined ? savingYearsOverride : inp.yearsUntilCollege;
  if (saveYears <= 0) return 0;
  const checkZero = simulateRun(inp, 0, saveYears, targetFraction);
  if (checkZero.fundingGap <= 0.5) return 0;

  let lo = 0;
  let hi = 50_000;
  for (let i = 0; i < 42; i++) {
    const mid = (lo + hi) / 2;
    const res = simulateRun(inp, mid, saveYears, targetFraction);
    if (res.fundingGap > 0.5) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

export function calculateCollegeCost(raw: CollegeCostInput): CollegeCostResult {
  const inp = sanitizeInput(raw);
  const base = simulateRun(inp);

  const todayAnnualTotal = inp.annualTuition + inp.annualRoomBoard + inp.annualBooksOther;
  const todayDegreeTotal = todayAnnualTotal * inp.yearsInCollege;
  const totalProjectedGrossCost = base.collegeYears.reduce((s, r) => s + r.grossCost, 0);
  const totalGrantAid = base.collegeYears.reduce((s, r) => s + r.grantAid, 0);
  const totalProjectedNetCost = base.collegeYears.reduce((s, r) => s + r.netCost, 0);
  const inflationIncreaseAmount = Math.max(0, totalProjectedGrossCost - todayDegreeTotal);

  const coveragePct =
    totalProjectedNetCost > 0
      ? Math.min(100, (base.totalPaidFrom529 / totalProjectedNetCost) * 100)
      : 100;

  const taxFree529Advantage = Math.max(0, base.totalGrowth * (inp.capitalGainsTaxPct / 100));
  const rothRolloverEligible = Math.min(IRS_2026_529_LIMITS.rothRolloverLifetimeCap, base.endingSurplus);

  const requiredMonthlyFor100Pct = solveMonthlyForTarget(inp, 1.0);
  const fundingTargets: FundingTargetRow[] = [0.5, 0.75, 1.0].map((frac) => {
    const req = frac === 1.0 ? requiredMonthlyFor100Pct : solveMonthlyForTarget(inp, frac);
    return {
      targetPct: Math.round(frac * 100),
      targetAmount: totalProjectedNetCost * frac,
      requiredMonthlyDeposit: req,
      deltaVsCurrentMonthly: req - inp.monthlyContribution,
    };
  });

  const loanMonthly10Yr = monthlyLoanPmt(base.fundingGap, inp.studentLoanAprPct, 120);
  const loanTotalInterest10Yr = Math.max(0, loanMonthly10Yr * 120 - base.fundingGap);

  const delayImpacts: DelayImpactRow[] = [3, 5]
    .filter((d) => inp.yearsUntilCollege > d)
    .map((delayYears) => {
      const rem = inp.yearsUntilCollege - delayYears;
      const delayed = simulateRun(inp, inp.monthlyContribution, rem);
      const req100 = solveMonthlyForTarget(inp, 1.0, rem);
      return {
        delayYears,
        remainingSavingYears: rem,
        projectedBalanceAtEnrollment: delayed.balanceAtEnrollment,
        balanceLost: Math.max(0, base.balanceAtEnrollment - delayed.balanceAtEnrollment),
        requiredMonthlyFor100Pct: req100,
      };
    });

  return {
    todayAnnualTotal,
    todayDegreeTotal,
    totalProjectedGrossCost,
    totalGrantAid,
    totalProjectedNetCost,
    inflationIncreaseAmount,
    balanceAtEnrollment: base.balanceAtEnrollment,
    totalContributions529: base.totalContributions,
    totalGrowth529: base.totalGrowth,
    taxFree529Advantage,
    totalPaidFrom529: base.totalPaidFrom529,
    fundingGap: base.fundingGap,
    endingSurplus: base.endingSurplus,
    rothRolloverEligible,
    coveragePct,
    requiredMonthlyFor100Pct,
    loanMonthly10Yr,
    loanTotalInterest10Yr,
    collegeYears: base.collegeYears,
    fundingTargets,
    delayImpacts,
    timeline: base.timeline,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportCollegeCostCsv(
  result: CollegeCostResult,
  headers: [string, string, string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.timeline) {
    lines.push(
      [
        row.year,
        row.phase,
        Math.round(row.annualGrossCost),
        Math.round(row.grantAid),
        Math.round(row.netCost),
        Math.round(row.annualDeposit),
        Math.round(row.endBalance),
        Math.round(row.shortfallGap),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
