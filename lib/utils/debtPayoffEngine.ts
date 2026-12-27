// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Multi-Debt Payoff Engine (Avalanche vs. Snowball vs. Min-Only)
// Zero DOM / Zero React — supports up to 8 editable debts, automatic
// freed-minimum rollover, one-time windfall, Debt Consolidation Loan
// comparison, exact Debt-Free Calendar Date & RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type DebtRegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type DebtMode = 'overview' | 'order' | 'consolidation' | 'schedule';
export type PayoffStrategy = 'avalanche' | 'snowball';

export interface DebtItem {
  id: string;
  name: string;
  balance: number;
  aprPct: number;
  minPayment: number;
}

export interface DebtPayoffInput {
  region: DebtRegionCode;
  currency: 'USD' | 'EUR';
  debts: DebtItem[];
  extraMonthlyPayment: number;
  oneTimeWindfall: number;
  activeStrategy: PayoffStrategy;
  consolidationAprPct: number;
  consolidationTermMonths: number;
  consolidationFeePct: number;
}

export interface DebtMilestone {
  id: string;
  name: string;
  originalBalance: number;
  aprPct: number;
  payoffMonth: number;
  totalInterestPaid: number;
}

export interface MonthlyBalancePoint {
  month: number;
  avalancheBalance: number;
  snowballBalance: number;
  minimumOnlyBalance: number;
}

export interface StrategySummary {
  strategy: 'avalanche' | 'snowball' | 'minimum';
  monthsToPayoff: number;
  totalInterest: number;
  totalPaid: number;
  firstDebtPayoffMonth: number;
  milestones: DebtMilestone[];
  isPayable: boolean;
}

export interface ConsolidationSummary {
  totalOriginalDebt: number;
  originationFee: number;
  monthlyPayment: number;
  months: number;
  totalInterestAndFees: number;
  totalPaid: number;
  savingsVsAvalanche: number;
  monthlyDiffVsAvalancheBudget: number;
}

export interface DebtPayoffResult {
  totalDebt: number;
  weightedAvgAprPct: number;
  totalMinimumMonthly: number;
  totalMonthlyBudget: number;
  avalanche: StrategySummary;
  snowball: StrategySummary;
  minimumOnly: StrategySummary;
  avalancheInterestSavedVsMin: number;
  avalancheMonthsSavedVsMin: number;
  avalancheInterestAdvantageVsSnowball: number;
  snowballFirstWinMonthsEarlier: number;
  consolidation: ConsolidationSummary;
  timeline: MonthlyBalancePoint[];
}

export const REGIONAL_DEBT_PRESETS: Record<
  DebtRegionCode,
  { label: string; input: DebtPayoffInput }
> = {
  US: {
    label: 'US 2026 (Cards & Auto)',
    input: {
      region: 'US',
      currency: 'USD',
      debts: [
        { id: 'd1', name: 'Retail Store Card', balance: 1800, aprPct: 21.9, minPayment: 55 },
        { id: 'd2', name: 'Credit Card (High APR)', balance: 9500, aprPct: 24.9, minPayment: 240 },
        { id: 'd3', name: 'Auto Loan', balance: 14000, aprPct: 7.2, minPayment: 310 },
        { id: 'd4', name: 'Student Loan', balance: 7200, aprPct: 5.5, minPayment: 115 },
      ],
      extraMonthlyPayment: 300,
      oneTimeWindfall: 0,
      activeStrategy: 'avalanche',
      consolidationAprPct: 10.9,
      consolidationTermMonths: 48,
      consolidationFeePct: 3.0,
    },
  },
  DE: {
    label: 'DE 2026 (Dispo & Kredit)',
    input: {
      region: 'DE',
      currency: 'EUR',
      debts: [
        { id: 'd1', name: 'Ratenkauf / Klarna', balance: 1600, aprPct: 11.9, minPayment: 60 },
        { id: 'd2', name: 'Dispokredit / Karte', balance: 7800, aprPct: 14.5, minPayment: 190 },
        { id: 'd3', name: 'Autokredit', balance: 12500, aprPct: 6.4, minPayment: 265 },
        { id: 'd4', name: 'Privatkredit', balance: 6100, aprPct: 5.2, minPayment: 135 },
      ],
      extraMonthlyPayment: 250,
      oneTimeWindfall: 0,
      activeStrategy: 'avalanche',
      consolidationAprPct: 6.9,
      consolidationTermMonths: 48,
      consolidationFeePct: 0,
    },
  },
  FR: {
    label: 'FR 2026 (Crédits Conso)',
    input: {
      region: 'FR',
      currency: 'EUR',
      debts: [
        { id: 'd1', name: 'Carte Magasin / 4x', balance: 1600, aprPct: 15.5, minPayment: 60 },
        { id: 'd2', name: 'Crédit Renouvelable', balance: 7800, aprPct: 19.8, minPayment: 210 },
        { id: 'd3', name: 'Crédit Auto', balance: 12500, aprPct: 6.2, minPayment: 260 },
        { id: 'd4', name: 'Prêt Personnel', balance: 6100, aprPct: 5.4, minPayment: 130 },
      ],
      extraMonthlyPayment: 250,
      oneTimeWindfall: 0,
      activeStrategy: 'avalanche',
      consolidationAprPct: 7.2,
      consolidationTermMonths: 48,
      consolidationFeePct: 1.0,
    },
  },
  ES: {
    label: 'ES 2026 (Revolving & Prést.)',
    input: {
      region: 'ES',
      currency: 'EUR',
      debts: [
        { id: 'd1', name: 'Financiación Comercio', balance: 1600, aprPct: 16.5, minPayment: 60 },
        { id: 'd2', name: 'Tarjeta Revolving', balance: 7800, aprPct: 22.4, minPayment: 220 },
        { id: 'd3', name: 'Préstamo Coche', balance: 12500, aprPct: 6.8, minPayment: 265 },
        { id: 'd4', name: 'Préstamo Personal', balance: 6100, aprPct: 5.9, minPayment: 130 },
      ],
      extraMonthlyPayment: 250,
      oneTimeWindfall: 0,
      activeStrategy: 'avalanche',
      consolidationAprPct: 7.9,
      consolidationTermMonths: 48,
      consolidationFeePct: 1.5,
    },
  },
};

export function localeToDebtRegion(locale: string): DebtRegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

interface SimTrack {
  summary: StrategySummary;
  balancesByMonth: number[];
}

function simulateStrategy(
  debts: DebtItem[],
  strategy: 'avalanche' | 'snowball' | 'minimum',
  extraMonthly: number,
  windfall: number
): SimTrack {
  const MAX_MONTHS = 480;
  const active = debts
    .filter((d) => d.balance > 0)
    .map((d) => ({
      id: d.id,
      name: d.name,
      originalBalance: d.balance,
      bal: d.balance,
      aprPct: Math.max(0, d.aprPct),
      min: Math.max(0, d.minPayment),
      intPaid: 0,
      payoffMonth: 0,
    }));

  const totalOrigBal = active.reduce((s, d) => s + d.originalBalance, 0);
  const totalMinSum = active.reduce((s, d) => s + d.min, 0);
  const monthlyBudget = strategy === 'minimum' ? totalMinSum : totalMinSum + Math.max(0, extraMonthly);

  const sortOrder = (arr: typeof active) => {
    const copy = [...arr];
    if (strategy === 'avalanche') {
      copy.sort((a, b) => b.aprPct - a.aprPct || a.bal - b.bal);
    } else if (strategy === 'snowball') {
      copy.sort((a, b) => a.bal - b.bal || b.aprPct - a.aprPct);
    }
    return copy;
  };

  // Apply one-time windfall at Month 0 (for avalanche/snowball only)
  if (strategy !== 'minimum' && windfall > 0) {
    let wf = windfall;
    for (const d of sortOrder(active)) {
      if (wf <= 0) break;
      const pay = Math.min(d.bal, wf);
      d.bal -= pay;
      wf -= pay;
      if (d.bal <= 0.005) {
        d.bal = 0;
        d.payoffMonth = 1;
      }
    }
  }

  const balancesByMonth: number[] = [active.reduce((s, d) => s + d.bal, 0)];
  let totalInterest = 0;
  let totalPaid = strategy !== 'minimum' ? Math.min(totalOrigBal, Math.max(0, windfall)) : 0;
  let month = 0;

  while (month < MAX_MONTHS) {
    const remaining = active.filter((d) => d.bal > 0.005);
    if (remaining.length === 0) break;
    month++;

    // 1. Accrue monthly interest
    for (const d of remaining) {
      const interest = d.bal * (d.aprPct / 100 / 12);
      d.bal += interest;
      d.intPaid += interest;
      totalInterest += interest;
    }

    // 2. Pay minimum payments first
    let budgetLeft = strategy === 'minimum' ? 0 : monthlyBudget;
    for (const d of remaining) {
      const req = Math.min(d.bal, d.min);
      d.bal -= req;
      totalPaid += req;
      if (strategy !== 'minimum') {
        budgetLeft = Math.max(0, budgetLeft - req);
      }
      if (d.bal <= 0.005) {
        d.bal = 0;
        if (d.payoffMonth === 0) d.payoffMonth = month;
      }
    }

    // 3. Rollover freed minimums + extra budget onto priority debt(s)
    if (strategy !== 'minimum' && budgetLeft > 0.005) {
      const ordered = sortOrder(active.filter((d) => d.bal > 0.005));
      for (const d of ordered) {
        if (budgetLeft <= 0.005) break;
        const extra = Math.min(d.bal, budgetLeft);
        d.bal -= extra;
        budgetLeft -= extra;
        totalPaid += extra;
        if (d.bal <= 0.005) {
          d.bal = 0;
          if (d.payoffMonth === 0) d.payoffMonth = month;
        }
      }
    }

    balancesByMonth.push(active.reduce((s, d) => s + d.bal, 0));
  }

  const stillRemaining = active.some((d) => d.bal > 1);
  const milestones: DebtMilestone[] = active
    .map((d) => ({
      id: d.id,
      name: d.name,
      originalBalance: d.originalBalance,
      aprPct: d.aprPct,
      payoffMonth: d.payoffMonth || month,
      totalInterestPaid: d.intPaid,
    }))
    .sort((a, b) => a.payoffMonth - b.payoffMonth || b.aprPct - a.aprPct);

  const firstDebtPayoffMonth = milestones.length > 0 ? milestones[0].payoffMonth : 0;

  return {
    summary: {
      strategy,
      monthsToPayoff: month,
      totalInterest,
      totalPaid,
      firstDebtPayoffMonth,
      milestones,
      isPayable: !stillRemaining,
    },
    balancesByMonth,
  };
}

export function calculateDebtPayoff(raw: DebtPayoffInput): DebtPayoffResult {
  const debts = raw.debts.map((d) => ({
    ...d,
    balance: Math.max(0, d.balance),
    aprPct: Math.max(0, Math.min(60, d.aprPct)),
    minPayment: Math.max(0, d.minPayment),
  }));
  const extraMonthly = Math.max(0, raw.extraMonthlyPayment);
  const windfall = Math.max(0, raw.oneTimeWindfall);

  const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
  const weightedAvgAprPct =
    totalDebt > 0
      ? debts.reduce((s, d) => s + d.balance * d.aprPct, 0) / totalDebt
      : 0;
  const totalMinimumMonthly = debts.reduce((s, d) => s + d.minPayment, 0);
  const totalMonthlyBudget = totalMinimumMonthly + extraMonthly;

  const av = simulateStrategy(debts, 'avalanche', extraMonthly, windfall);
  const sb = simulateStrategy(debts, 'snowball', extraMonthly, windfall);
  const mn = simulateStrategy(debts, 'minimum', 0, 0);

  // Consolidation Loan comparison (on remaining debt after any windfall)
  const consolBase = Math.max(0, totalDebt - windfall);
  const feePct = Math.max(0, Math.min(15, raw.consolidationFeePct));
  const originationFee = consolBase * (feePct / 100);
  const consolPrincipal = consolBase + originationFee;
  const consolMonths = Math.max(6, Math.min(120, Math.round(raw.consolidationTermMonths)));
  const r = Math.max(0, raw.consolidationAprPct) / 100 / 12;
  const consolMonthly =
    consolPrincipal <= 0
      ? 0
      : r === 0
      ? consolPrincipal / consolMonths
      : (consolPrincipal * r * Math.pow(1 + r, consolMonths)) / (Math.pow(1 + r, consolMonths) - 1);
  const consolTotalPaid = consolMonthly * consolMonths;
  const consolTotalInterestAndFees = Math.max(0, consolTotalPaid - consolBase);

  const consolidation: ConsolidationSummary = {
    totalOriginalDebt: consolBase,
    originationFee,
    monthlyPayment: consolMonthly,
    months: consolMonths,
    totalInterestAndFees: consolTotalInterestAndFees,
    totalPaid: consolTotalPaid + Math.min(totalDebt, windfall),
    savingsVsAvalanche: av.summary.totalInterest - consolTotalInterestAndFees,
    monthlyDiffVsAvalancheBudget: consolMonthly - totalMonthlyBudget,
  };

  // Build unified monthly timeline up to max(av, sb, min) capped for clean rendering
  const maxM = Math.max(av.balancesByMonth.length, sb.balancesByMonth.length, mn.balancesByMonth.length) - 1;
  const timeline: MonthlyBalancePoint[] = [];
  for (let m = 0; m <= maxM; m++) {
    timeline.push({
      month: m,
      avalancheBalance: av.balancesByMonth[Math.min(m, av.balancesByMonth.length - 1)] ?? 0,
      snowballBalance: sb.balancesByMonth[Math.min(m, sb.balancesByMonth.length - 1)] ?? 0,
      minimumOnlyBalance: mn.balancesByMonth[Math.min(m, mn.balancesByMonth.length - 1)] ?? 0,
    });
  }

  return {
    totalDebt,
    weightedAvgAprPct,
    totalMinimumMonthly,
    totalMonthlyBudget,
    avalanche: av.summary,
    snowball: sb.summary,
    minimumOnly: mn.summary,
    avalancheInterestSavedVsMin: Math.max(0, mn.summary.totalInterest - av.summary.totalInterest),
    avalancheMonthsSavedVsMin: Math.max(0, mn.summary.monthsToPayoff - av.summary.monthsToPayoff),
    avalancheInterestAdvantageVsSnowball: sb.summary.totalInterest - av.summary.totalInterest,
    snowballFirstWinMonthsEarlier: Math.max(
      0,
      av.summary.firstDebtPayoffMonth - sb.summary.firstDebtPayoffMonth
    ),
    consolidation,
    timeline,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportDebtPayoffCsv(
  timeline: MonthlyBalancePoint[],
  headers: [string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const pt of timeline) {
    lines.push(
      [
        pt.month,
        Math.round(pt.avalancheBalance),
        Math.round(pt.snowballBalance),
        Math.round(pt.minimumOnlyBalance),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
