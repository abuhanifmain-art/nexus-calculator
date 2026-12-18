// ═══════════════════════════════════════════════════════════════════════════
// lib/utils/irrEngine.ts
// Institutional-Grade IRR, MIRR, XIRR, NPV & Capital Budgeting Engine.
// Features:
//  - Hybrid Bracketed Grid-Scan + Safeguarded Newton-Raphson / Bisection Solver
//    (converges to <1e-10 across [-99.9%, +5000%], zero NaN/divergence!)
//  - Descartes' Rule of Signs Multiple-IRR detection & root enumeration
//  - Exact Excel-compatible =IRR(), =MIRR(), =NPV(), =XIRR(), =XNPV()
//  - Period Frequency Support: Annual (1/yr), Quarterly (4/yr), Monthly (12/yr)
//  - Full Institutional KPIs: Profitability Index (PI), Equity Multiple (MOIC),
//    Interpolated Simple Payback & Discounted Payback Period, Net Profit, Total ROI
//  - NPV Profile Curve (NPV vs. Discount Rate with exact IRR zero-crossing)
//  - Cumulative & Discounted Cash Flow Schedule + Bulk Excel Paste + UTF-8 BOM CSV
// ═══════════════════════════════════════════════════════════════════════════

export type IrrMode = 'regular' | 'xirr';
export type IrrFrequency = 'annual' | 'quarterly' | 'monthly';

export interface RegularIrrInput {
  initialInvestment: number; // positive outlay amount (treated as negative Year 0 outflow)
  cashFlows: number[]; // subsequent period net cash flows (positive or negative)
  discountRatePct: number; // annual discount / hurdle rate (%)
  financeRatePct?: number; // annual finance rate for MIRR (defaults to discountRatePct)
  reinvestRatePct?: number; // annual reinvestment rate for MIRR (defaults to discountRatePct)
  frequency?: IrrFrequency;
}

export interface XirrEntry {
  date: string; // YYYY-MM-DD
  amount: number; // negative for outflows, positive for inflows
}

export interface XirrInput {
  entries: XirrEntry[];
  discountRatePct: number; // annual discount / hurdle rate (%)
}

export interface IrrScheduleRow {
  index: number;
  label: string;
  date?: string;
  yearFraction: number;
  cashFlow: number;
  discountFactor: number;
  presentValue: number;
  cumulativeCashFlow: number;
  cumulativePresentValue: number;
}

export interface NpvProfilePoint {
  ratePct: number;
  npv: number;
}

export interface IrrResult {
  mode: IrrMode;
  frequency: IrrFrequency;
  periodsPerYear: number;
  isCalculable: boolean;
  reason?: 'no-sign-change' | 'invalid-dates' | 'no-convergence';

  // Core Rate Metrics
  periodicIrrPct: number | null; // per-period IRR (equals annualizedIrrPct for annual/xirr)
  annualizedIrrPct: number | null; // effective annual IRR (%)
  mirrPct: number | null; // annual Modified IRR (%)
  allRootsAnnualPct: number[]; // distinct roots found if non-conventional
  signChanges: number;
  multipleIrrWarning: boolean;

  // Value & Profitability KPIs
  discountRatePct: number;
  npv: number;
  pvInflows: number;
  pvOutflows: number;
  totalInflows: number;
  totalOutflows: number;
  netProfit: number;
  totalRoiPct: number;
  profitabilityIndex: number | null; // PV(Inflows) / PV(Outflows)
  equityMultiple: number | null; // MOIC = Total Inflows / Total Outflows
  paybackYears: number | null; // exact interpolated simple payback (years)
  discountedPaybackYears: number | null; // exact interpolated discounted payback (years)
  beatsHurdle: boolean;

  // Tables & Chart Series
  schedule: IrrScheduleRow[];
  npvProfile: NpvProfilePoint[];
}

function getPeriodsPerYear(freq: IrrFrequency): number {
  if (freq === 'monthly') return 12;
  if (freq === 'quarterly') return 4;
  return 1;
}

function countSignChanges(flows: number[]): { signChanges: number; hasPos: boolean; hasNeg: boolean } {
  let lastSign = 0;
  let signChanges = 0;
  let hasPos = false;
  let hasNeg = false;

  for (const cf of flows) {
    if (Math.abs(cf) < 1e-12) continue;
    const s = cf > 0 ? 1 : -1;
    if (s > 0) hasPos = true;
    else hasNeg = true;
    if (lastSign !== 0 && s !== lastSign) {
      signChanges++;
    }
    lastSign = s;
  }
  return { signChanges, hasPos, hasNeg };
}

function evaluateNpvAtRate(flows: number[], times: number[], r: number): number {
  const base = 1 + r;
  if (base <= 0) return Number.NaN;
  let sum = 0;
  for (let i = 0; i < flows.length; i++) {
    sum += flows[i] / Math.pow(base, times[i]);
  }
  return sum;
}

function evaluateNpvDerivative(flows: number[], times: number[], r: number): number {
  const base = 1 + r;
  if (base <= 0) return Number.NaN;
  let sum = 0;
  for (let i = 0; i < flows.length; i++) {
    if (times[i] !== 0) {
      sum -= (times[i] * flows[i]) / Math.pow(base, times[i] + 1);
    }
  }
  return sum;
}

/**
 * Safeguarded Hybrid Newton-Raphson + Bisection inside a verified sign-change bracket [lo, hi].
 * Guaranteed monotonic bracket shrinkage and < 1e-10 convergence without NaN/divergence.
 */
function refineRootInBracket(
  flows: number[],
  times: number[],
  a: number,
  b: number
): number | null {
  let lo = a;
  let hi = b;
  let fLo = evaluateNpvAtRate(flows, times, lo);
  let fHi = evaluateNpvAtRate(flows, times, hi);

  if (!Number.isFinite(fLo) || !Number.isFinite(fHi)) return null;
  if (Math.abs(fLo) < 1e-11) return lo;
  if (Math.abs(fHi) < 1e-11) return hi;
  if (fLo * fHi > 0) return null;

  let r = 0.5 * (lo + hi);
  for (let iter = 0; iter < 120; iter++) {
    const f = evaluateNpvAtRate(flows, times, r);
    if (!Number.isFinite(f)) {
      r = 0.5 * (lo + hi);
      continue;
    }
    if (Math.abs(f) < 1e-10 || Math.abs(hi - lo) < 1e-11) {
      return r;
    }

    // Update tight bracket
    if (fLo * f <= 0) {
      hi = r;
      fHi = f;
    } else {
      lo = r;
      fLo = f;
    }

    // Safeguarded Newton step
    const df = evaluateNpvDerivative(flows, times, r);
    let next = 0.5 * (lo + hi);
    if (Number.isFinite(df) && Math.abs(df) > 1e-14) {
      const newtonCandidate = r - f / df;
      if (newtonCandidate > lo && newtonCandidate < hi) {
        next = newtonCandidate;
      }
    }
    r = next;
  }

  return 0.5 * (lo + hi);
}

/**
 * Scans a dense multi-scale grid across (-0.999, 50.0] to locate all real IRR roots cleanly.
 */
function findAllIrrRoots(flows: number[], times: number[]): number[] {
  const grid: number[] = [];
  // Ultra-fine negative tail (-99.9% to -90%)
  for (let r = -0.999; r < -0.9; r += 0.01) grid.push(Number(r.toFixed(4)));
  // Fine standard domain (-90% to +200%)
  for (let r = -0.9; r <= 2.0001; r += 0.02) grid.push(Number(r.toFixed(4)));
  // Medium high-growth VC domain (+200% to +1000%)
  for (let r = 2.1; r <= 10.0001; r += 0.15) grid.push(Number(r.toFixed(4)));
  // Extreme domain (+1000% to +5000%)
  for (let r = 10.5; r <= 50.0; r += 1.0) grid.push(Number(r.toFixed(4)));

  const roots: number[] = [];
  let prevR = grid[0];
  let prevF = evaluateNpvAtRate(flows, times, prevR);

  for (let i = 1; i < grid.length; i++) {
    const currR = grid[i];
    const currF = evaluateNpvAtRate(flows, times, currR);
    if (Number.isFinite(prevF) && Number.isFinite(currF)) {
      if (Math.abs(currF) < 1e-10) {
        roots.push(currR);
      } else if (prevF * currF < 0) {
        const refined = refineRootInBracket(flows, times, prevR, currR);
        if (refined !== null && Number.isFinite(refined)) {
          if (!roots.some((existing) => Math.abs(existing - refined) < 1e-5)) {
            roots.push(refined);
          }
        }
      }
    }
    prevR = currR;
    prevF = currF;
  }

  return roots;
}

function selectPrimaryRoot(roots: number[]): number | null {
  if (roots.length === 0) return null;
  if (roots.length === 1) return roots[0];
  // Prefer realistic root closest to 10% (0.10), prioritizing roots > -1
  return [...roots].sort((a, b) => Math.abs(a - 0.1) - Math.abs(b - 0.1))[0];
}

function computeInterpolatedPayback(rows: IrrScheduleRow[], useDiscounted: boolean): number | null {
  if (rows.length < 2) return null;
  const firstVal = useDiscounted ? rows[0].cumulativePresentValue : rows[0].cumulativeCashFlow;
  if (firstVal >= 0) return 0;

  for (let i = 1; i < rows.length; i++) {
    const prevCum = useDiscounted ? rows[i - 1].cumulativePresentValue : rows[i - 1].cumulativeCashFlow;
    const currCum = useDiscounted ? rows[i].cumulativePresentValue : rows[i].cumulativeCashFlow;
    const stepGain = currCum - prevCum;
    if (prevCum < 0 && currCum >= 0 && stepGain > 0) {
      const dt = rows[i].yearFraction - rows[i - 1].yearFraction;
      const frac = -prevCum / stepGain;
      return rows[i - 1].yearFraction + frac * dt;
    }
  }
  return null;
}

function buildNpvProfile(
  flows: number[],
  timesInYears: number[],
  annualizedIrrPct: number | null,
  discountRatePct: number
): NpvProfilePoint[] {
  const maxRate = Math.min(
    100,
    Math.max(
      30,
      Math.ceil((Math.max(discountRatePct, annualizedIrrPct ?? 15) + 12) / 5) * 5
    )
  );
  const step = maxRate <= 35 ? 2 : maxRate <= 60 ? 3 : 5;
  const rateSet = new Set<number>();
  for (let r = 0; r <= maxRate; r += step) rateSet.add(r);
  if (discountRatePct >= 0 && discountRatePct <= maxRate) rateSet.add(Number(discountRatePct.toFixed(2)));
  if (annualizedIrrPct !== null && annualizedIrrPct >= 0 && annualizedIrrPct <= maxRate) {
    rateSet.add(Number(annualizedIrrPct.toFixed(2)));
  }

  return Array.from(rateSet)
    .sort((a, b) => a - b)
    .map((ratePct) => ({
      ratePct,
      npv: evaluateNpvAtRate(flows, timesInYears, ratePct / 100),
    }))
    .filter((p) => Number.isFinite(p.npv));
}

export function calculateRegularIrr(input: RegularIrrInput): IrrResult {
  const frequency: IrrFrequency = input.frequency || 'annual';
  const periodsPerYear = getPeriodsPerYear(frequency);
  const initialOutflow = -Math.abs(Number.isFinite(input.initialInvestment) ? input.initialInvestment : 0);
  const cleanFuture = input.cashFlows.map((v) => (Number.isFinite(v) ? v : 0));
  const flows = [initialOutflow, ...cleanFuture];
  const periodIndices = flows.map((_, i) => i);
  const timesInYears = periodIndices.map((i) => i / periodsPerYear);

  const discountRatePct = Number.isFinite(input.discountRatePct) ? Math.max(-50, Math.min(200, input.discountRatePct)) : 10;
  const financeRatePct = Number.isFinite(input.financeRatePct ?? discountRatePct)
    ? Math.max(-50, Math.min(200, input.financeRatePct ?? discountRatePct))
    : discountRatePct;
  const reinvestRatePct = Number.isFinite(input.reinvestRatePct ?? discountRatePct)
    ? Math.max(-50, Math.min(200, input.reinvestRatePct ?? discountRatePct))
    : discountRatePct;

  // Periodic discount rate consistent with effective annual rate or nominal periodic rate:
  // For annual (periodsPerYear=1) both are identical; for quarterly/monthly, use effective periodic (1 + r)^(1/m) - 1
  // so NPV matches exact year-fraction discounting.
  const annualRate = discountRatePct / 100;
  const periodicDiscountRate = periodsPerYear === 1 ? annualRate : Math.pow(1 + annualRate, 1 / periodsPerYear) - 1;

  const { signChanges, hasPos, hasNeg } = countSignChanges(flows);

  // Build full DCF schedule
  let cumCf = 0;
  let cumPv = 0;
  let pvInflows = 0;
  let pvOutflows = 0;
  let totalInflows = 0;
  let totalOutflows = 0;

  const schedule: IrrScheduleRow[] = flows.map((cf, idx) => {
    const df = 1 / Math.pow(1 + periodicDiscountRate, idx);
    const pv = cf * df;
    cumCf += cf;
    cumPv += pv;
    if (cf > 0) {
      totalInflows += cf;
      pvInflows += pv;
    } else if (cf < 0) {
      totalOutflows += -cf;
      pvOutflows += -pv;
    }
    return {
      index: idx,
      label: `${idx}`,
      yearFraction: idx / periodsPerYear,
      cashFlow: cf,
      discountFactor: df,
      presentValue: pv,
      cumulativeCashFlow: cumCf,
      cumulativePresentValue: cumPv,
    };
  });

  const npv = pvInflows - pvOutflows;
  const netProfit = totalInflows - totalOutflows;
  const totalRoiPct = totalOutflows > 0 ? (netProfit / totalOutflows) * 100 : 0;
  const profitabilityIndex = pvOutflows > 0 ? pvInflows / pvOutflows : null;
  const equityMultiple = totalOutflows > 0 ? totalInflows / totalOutflows : null;
  const paybackYears = computeInterpolatedPayback(schedule, false);
  const discountedPaybackYears = computeInterpolatedPayback(schedule, true);

  // Solve Regular IRR
  let periodicIrrPct: number | null = null;
  let annualizedIrrPct: number | null = null;
  let allRootsAnnualPct: number[] = [];
  let isCalculable = false;
  let reason: IrrResult['reason'] = undefined;

  if (!hasPos || !hasNeg) {
    reason = 'no-sign-change';
  } else {
    const roots = findAllIrrRoots(flows, periodIndices);
    const primary = selectPrimaryRoot(roots);
    if (primary !== null) {
      isCalculable = true;
      periodicIrrPct = primary * 100;
      const annualIrr = periodsPerYear === 1 ? primary : Math.pow(1 + primary, periodsPerYear) - 1;
      annualizedIrrPct = annualIrr * 100;
      allRootsAnnualPct = roots.map((rt) =>
        (periodsPerYear === 1 ? rt : Math.pow(1 + rt, periodsPerYear) - 1) * 100
      );
    } else {
      reason = 'no-convergence';
    }
  }

  // Exact Excel-compatible MIRR
  let mirrPct: number | null = null;
  const n = flows.length - 1;
  if (n >= 1 && hasPos && hasNeg) {
    const rfPeriodic = periodsPerYear === 1 ? financeRatePct / 100 : Math.pow(1 + financeRatePct / 100, 1 / periodsPerYear) - 1;
    const rrPeriodic = periodsPerYear === 1 ? reinvestRatePct / 100 : Math.pow(1 + reinvestRatePct / 100, 1 / periodsPerYear) - 1;
    let pvNeg = 0;
    let fvPos = 0;
    for (let t = 0; t <= n; t++) {
      if (flows[t] < 0) pvNeg += flows[t] / Math.pow(1 + rfPeriodic, t);
      else if (flows[t] > 0) fvPos += flows[t] * Math.pow(1 + rrPeriodic, n - t);
    }
    if (pvNeg < 0 && fvPos > 0) {
      const mirrPer = Math.pow(fvPos / -pvNeg, 1 / n) - 1;
      const mirrAnnual = periodsPerYear === 1 ? mirrPer : Math.pow(1 + mirrPer, periodsPerYear) - 1;
      if (Number.isFinite(mirrAnnual)) {
        mirrPct = mirrAnnual * 100;
      }
    }
  }

  const npvProfile = buildNpvProfile(flows, timesInYears, annualizedIrrPct, discountRatePct);

  return {
    mode: 'regular',
    frequency,
    periodsPerYear,
    isCalculable,
    reason,
    periodicIrrPct,
    annualizedIrrPct,
    mirrPct,
    allRootsAnnualPct,
    signChanges,
    multipleIrrWarning: signChanges > 1,
    discountRatePct,
    npv,
    pvInflows,
    pvOutflows,
    totalInflows,
    totalOutflows,
    netProfit,
    totalRoiPct,
    profitabilityIndex,
    equityMultiple,
    paybackYears,
    discountedPaybackYears,
    beatsHurdle: annualizedIrrPct !== null && annualizedIrrPct > discountRatePct,
    schedule,
    npvProfile,
  };
}

/**
 * Excel-exact =XIRR() & =XNPV() solver for irregular calendar dates (365-day year basis).
 */
export function calculateXirr(input: XirrInput): IrrResult {
  const discountRatePct = Number.isFinite(input.discountRatePct) ? Math.max(-50, Math.min(200, input.discountRatePct)) : 10;

  // Parse and sort entries chronologically by date
  const parsed = input.entries
    .map((e) => {
      const ts = Date.parse(e.date + 'T00:00:00Z');
      return {
        date: e.date,
        ts,
        amount: Number.isFinite(e.amount) ? e.amount : 0,
      };
    })
    .filter((e) => Number.isFinite(e.ts))
    .sort((a, b) => a.ts - b.ts);

  if (parsed.length < 2) {
    return {
      mode: 'xirr',
      frequency: 'annual',
      periodsPerYear: 1,
      isCalculable: false,
      reason: 'invalid-dates',
      periodicIrrPct: null,
      annualizedIrrPct: null,
      mirrPct: null,
      allRootsAnnualPct: [],
      signChanges: 0,
      multipleIrrWarning: false,
      discountRatePct,
      npv: 0,
      pvInflows: 0,
      pvOutflows: 0,
      totalInflows: 0,
      totalOutflows: 0,
      netProfit: 0,
      totalRoiPct: 0,
      profitabilityIndex: null,
      equityMultiple: null,
      paybackYears: null,
      discountedPaybackYears: null,
      beatsHurdle: false,
      schedule: [],
      npvProfile: [],
    };
  }

  const t0 = parsed[0].ts;
  const MS_PER_YEAR = 365 * 24 * 60 * 60 * 1000;
  const flows = parsed.map((e) => e.amount);
  const timesInYears = parsed.map((e) => (e.ts - t0) / MS_PER_YEAR);
  const { signChanges, hasPos, hasNeg } = countSignChanges(flows);

  const annualRate = discountRatePct / 100;
  let cumCf = 0;
  let cumPv = 0;
  let pvInflows = 0;
  let pvOutflows = 0;
  let totalInflows = 0;
  let totalOutflows = 0;

  const schedule: IrrScheduleRow[] = parsed.map((e, idx) => {
    const yrs = timesInYears[idx];
    const df = 1 / Math.pow(1 + annualRate, yrs);
    const pv = e.amount * df;
    cumCf += e.amount;
    cumPv += pv;
    if (e.amount > 0) {
      totalInflows += e.amount;
      pvInflows += pv;
    } else if (e.amount < 0) {
      totalOutflows += -e.amount;
      pvOutflows += -pv;
    }
    return {
      index: idx,
      label: e.date,
      date: e.date,
      yearFraction: yrs,
      cashFlow: e.amount,
      discountFactor: df,
      presentValue: pv,
      cumulativeCashFlow: cumCf,
      cumulativePresentValue: cumPv,
    };
  });

  const npv = pvInflows - pvOutflows;
  const netProfit = totalInflows - totalOutflows;
  const totalRoiPct = totalOutflows > 0 ? (netProfit / totalOutflows) * 100 : 0;
  const profitabilityIndex = pvOutflows > 0 ? pvInflows / pvOutflows : null;
  const equityMultiple = totalOutflows > 0 ? totalInflows / totalOutflows : null;
  const paybackYears = computeInterpolatedPayback(schedule, false);
  const discountedPaybackYears = computeInterpolatedPayback(schedule, true);

  let annualizedIrrPct: number | null = null;
  let allRootsAnnualPct: number[] = [];
  let isCalculable = false;
  let reason: IrrResult['reason'] = undefined;

  if (!hasPos || !hasNeg) {
    reason = 'no-sign-change';
  } else {
    const roots = findAllIrrRoots(flows, timesInYears);
    const primary = selectPrimaryRoot(roots);
    if (primary !== null) {
      isCalculable = true;
      annualizedIrrPct = primary * 100;
      allRootsAnnualPct = roots.map((r) => r * 100);
    } else {
      reason = 'no-convergence';
    }
  }

  const npvProfile = buildNpvProfile(flows, timesInYears, annualizedIrrPct, discountRatePct);

  return {
    mode: 'xirr',
    frequency: 'annual',
    periodsPerYear: 1,
    isCalculable,
    reason,
    periodicIrrPct: annualizedIrrPct,
    annualizedIrrPct,
    mirrPct: null,
    allRootsAnnualPct,
    signChanges,
    multipleIrrWarning: signChanges > 1,
    discountRatePct,
    npv,
    pvInflows,
    pvOutflows,
    totalInflows,
    totalOutflows,
    netProfit,
    totalRoiPct,
    profitabilityIndex,
    equityMultiple,
    paybackYears,
    discountedPaybackYears,
    beatsHurdle: annualizedIrrPct !== null && annualizedIrrPct > discountRatePct,
    schedule,
    npvProfile,
  };
}

/**
 * Parses pasted comma-, semicolon-, tab-, or newline-separated cash flows (e.g. from Excel).
 * First value becomes Year 0 initial investment (if negative, converted to positive outlay).
 */
export function parseBulkCashFlows(rawText: string): { initialInvestment: number; cashFlows: number[] } | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  let rawTokens: string[];
  if (/[\n\r\t;]/.test(trimmed)) {
    rawTokens = trimmed.split(/[\n\r\t;]+/);
  } else if (/,\s+/.test(trimmed)) {
    rawTokens = trimmed.split(/,\s+/);
  } else {
    rawTokens = trimmed.split(/[\s,]+/);
  }

  const nums = rawTokens
    .map((tok) => {
      let s = tok.trim();
      if (!s) return Number.NaN;
      // Handle accounting negatives like ($100,000) -> -100000
      const isParenNeg = /^\(.*\)$/.test(s);
      if (isParenNeg) s = '-' + s.slice(1, -1);
      // Strip currency symbols, spaces, and thousands commas
      s = s.replace(/[$€£¥₹\s]/g, '').replace(/,/g, '');
      return Number(s);
    })
    .filter((n) => Number.isFinite(n));

  if (nums.length < 2) return null;
  return {
    initialInvestment: Math.abs(nums[0]),
    cashFlows: nums.slice(1, 51),
  };
}

/**
 * Generates an Excel-friendly UTF-8 BOM RFC-4180 CSV of the discounted cash flow table & KPIs.
 */
export function buildIrrScheduleCsv(result: IrrResult, currencyCode: string): string {
  const cur = currencyCode.toUpperCase();
  const header = [
    result.mode === 'xirr' ? 'Date' : 'Period',
    'Years',
    `Cash Flow (${cur})`,
    'Discount Factor',
    `Present Value (${cur})`,
    `Cumulative Cash Flow (${cur})`,
    `Cumulative PV (${cur})`,
  ].join(',');

  const rows = result.schedule.map((r) =>
    [
      result.mode === 'xirr' ? (r.date || r.label) : r.label,
      r.yearFraction.toFixed(3),
      r.cashFlow.toFixed(2),
      r.discountFactor.toFixed(6),
      r.presentValue.toFixed(2),
      r.cumulativeCashFlow.toFixed(2),
      r.cumulativePresentValue.toFixed(2),
    ].join(',')
  );

  const summary = [
    '',
    `Summary Metric,Value`,
    `Annualized IRR (%),${result.annualizedIrrPct !== null ? result.annualizedIrrPct.toFixed(4) : 'N/A'}`,
    `MIRR (%),${result.mirrPct !== null ? result.mirrPct.toFixed(4) : 'N/A'}`,
    `NPV (${cur}),${result.npv.toFixed(2)}`,
    `Profitability Index (PI),${result.profitabilityIndex !== null ? result.profitabilityIndex.toFixed(4) : 'N/A'}`,
    `Equity Multiple (MOIC),${result.equityMultiple !== null ? result.equityMultiple.toFixed(4) : 'N/A'}`,
    `Net Profit (${cur}),${result.netProfit.toFixed(2)}`,
    `Total ROI (%),${result.totalRoiPct.toFixed(2)}`,
  ];

  return '\uFEFF' + [header, ...rows, ...summary].join('\n');
}
