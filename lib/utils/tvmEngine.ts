// ═════════════════════════════════════════════════════════════════════════════
// lib/utils/tvmEngine.ts
// Double-precision Time Value of Money (TVM) Financial Engine
// Full TI BA II Plus / HP 12C / Excel (FV, PV, PMT, NPER, RATE) parity:
//   - Solves any of the 5 core variables: FV | PMT | I/Y | N | PV
//   - Supports Ordinary Annuity (END) & Annuity Due (BGN)
//   - Supports independent P/Y (payments/yr) & C/Y (compounding/yr + continuous)
//   - Safeguarded Newton-Raphson + Bracketed Bisection root-finder for I/Y
//   - Effective Annual Rate (EAR / APY) & Inflation-Adjusted Real Value
//   - Period-by-period & Annual Amortization / Growth Schedule + CSV Exporter
// ═════════════════════════════════════════════════════════════════════════════

export type TvmSolveTarget = 'FV' | 'PMT' | 'IY' | 'N' | 'PV';
export type AnnuityTiming = 'END' | 'BGN';
export type CompoundingCode = 1 | 2 | 4 | 12 | 26 | 52 | 365 | 'continuous';
export type PaymentFreqCode = 1 | 2 | 4 | 12 | 26 | 52 | 365;

export interface TvmInputs {
  solveFor: TvmSolveTarget;
  /** Number of payment periods (N) */
  n: number;
  /** Nominal annual interest rate in percent (I/Y, e.g. 6.5 = 6.5%) */
  iy: number;
  /** Present Value (PV) — cash flow sign convention: outflow negative, inflow positive */
  pv: number;
  /** Periodic Payment (PMT) — per payment period (P/Y) */
  pmt: number;
  /** Future Value (FV) */
  fv: number;
  /** Payments per year (P/Y) */
  py: PaymentFreqCode;
  /** Compounding periods per year (C/Y) or 'continuous' */
  cy: CompoundingCode;
  /** Payment timing: END (ordinary annuity) or BGN (annuity due) */
  timing: AnnuityTiming;
  /** Optional annual inflation rate (%) for real purchasing-power calculation */
  inflationRate?: number;
}

export interface TvmScheduleRow {
  period: number;
  year: number;
  startingBalance: number;
  payment: number;
  interest: number;
  endingBalance: number;
  cumulativePayments: number;
  cumulativeInterest: number;
  /** Real (inflation-adjusted) ending balance when inflationRate > 0 */
  realEndingBalance: number;
}

export interface TvmAnnualRow {
  year: number;
  startingBalance: number;
  annualPayment: number;
  annualInterest: number;
  endingBalance: number;
  cumulativePrincipalAndPayments: number;
  cumulativeInterest: number;
  realEndingBalance: number;
}

export interface TvmSolveSuccess {
  ok: true;
  solveFor: TvmSolveTarget;
  solvedValue: number;
  /** Complete resolved 5-variable set */
  n: number;
  iy: number;
  pv: number;
  pmt: number;
  fv: number;
  py: PaymentFreqCode;
  cy: CompoundingCode;
  timing: AnnuityTiming;
  /** Effective interest rate per payment period (decimal, e.g. 0.005) */
  periodicRate: number;
  /** Effective Annual Rate / APY (percent, e.g. 6.1678%) */
  earPercent: number;
  /** Total time horizon in years (N / P/Y) */
  years: number;
  /** Scenario interpretation for schedule & composition breakdown */
  scenarioKind: 'accumulation' | 'loan';
  /** Summary metrics (positive magnitudes for clean display) */
  startingPrincipal: number;
  totalPeriodicPayments: number;
  totalCashFlowInOrOut: number;
  totalInterest: number;
  endingBalance: number;
  /** Inflation-adjusted real value of FV (or ending balance) */
  inflationRate: number;
  realEndingBalance: number;
  /** Period-by-period rows (capped cleanly at 1,200 rows for UI performance if N is huge) */
  periodicSchedule: TvmScheduleRow[];
  periodicScheduleTruncated: boolean;
  /** Year-by-year rolled-up schedule (ideal for charts & annual table) */
  annualSchedule: TvmAnnualRow[];
}

export interface TvmSolveError {
  ok: false;
  solveFor: TvmSolveTarget;
  code:
    | 'INVALID_INPUT'
    | 'ZERO_DIVISOR'
    | 'SIGN_CONFLICT'
    | 'NO_REAL_SOLUTION'
    | 'CONVERGENCE_FAILED';
  message: string;
  hint?: string;
}

export type TvmResult = TvmSolveSuccess | TvmSolveError;

export interface TvmPreset {
  id: string;
  labelKey: string;
  fallbackLabel: string;
  badge: string;
  description: string;
  inputs: TvmInputs;
}

const EPS = 1e-12;
const MAX_SCHEDULE_PERIODS = 1200;

export const COMPOUNDING_OPTIONS: Array<{ value: CompoundingCode; label: string; short: string }> = [
  { value: 12, label: 'Monthly (12/yr)', short: 'Monthly' },
  { value: 1, label: 'Annually (1/yr)', short: 'Annually' },
  { value: 2, label: 'Semi-Annually (2/yr)', short: 'Semi-Annual' },
  { value: 4, label: 'Quarterly (4/yr)', short: 'Quarterly' },
  { value: 26, label: 'Bi-Weekly (26/yr)', short: 'Bi-Weekly' },
  { value: 52, label: 'Weekly (52/yr)', short: 'Weekly' },
  { value: 365, label: 'Daily (365/yr)', short: 'Daily' },
  { value: 'continuous', label: 'Continuous (e^rt)', short: 'Continuous' },
];

export const PAYMENT_FREQ_OPTIONS: Array<{ value: PaymentFreqCode; label: string; short: string }> = [
  { value: 12, label: 'Monthly (12/yr)', short: 'Monthly' },
  { value: 1, label: 'Annually (1/yr)', short: 'Annually' },
  { value: 4, label: 'Quarterly (4/yr)', short: 'Quarterly' },
  { value: 2, label: 'Semi-Annually (2/yr)', short: 'Semi-Annual' },
  { value: 26, label: 'Bi-Weekly (26/yr)', short: 'Bi-Weekly' },
  { value: 52, label: 'Weekly (52/yr)', short: 'Weekly' },
  { value: 365, label: 'Daily (365/yr)', short: 'Daily' },
];

export const TVM_PRESETS: TvmPreset[] = [
  {
    id: 'retirement-fv',
    labelKey: 'presetRetirement',
    fallbackLabel: 'Retirement Growth (FV)',
    badge: 'FV',
    description: '$25,000 start + $1,000/mo for 20 yrs at 7.2% APR',
    inputs: {
      solveFor: 'FV',
      n: 240,
      iy: 7.2,
      pv: -25000,
      pmt: -1000,
      fv: 0,
      py: 12,
      cy: 12,
      timing: 'END',
      inflationRate: 2.5,
    },
  },
  {
    id: 'mortgage-pmt',
    labelKey: 'presetMortgage',
    fallbackLabel: '30-Yr Mortgage (PMT)',
    badge: 'PMT',
    description: '$400,000 home loan for 360 months at 6.5% APR',
    inputs: {
      solveFor: 'PMT',
      n: 360,
      iy: 6.5,
      pv: 400000,
      pmt: 0,
      fv: 0,
      py: 12,
      cy: 12,
      timing: 'END',
      inflationRate: 0,
    },
  },
  {
    id: 'auto-finance-pmt',
    labelKey: 'presetAutoLoan',
    fallbackLabel: 'Auto Finance (PMT)',
    badge: 'PMT',
    description: '$35,000 vehicle loan over 60 months at 5.9% APR',
    inputs: {
      solveFor: 'PMT',
      n: 60,
      iy: 5.9,
      pv: 35000,
      pmt: 0,
      fv: 0,
      py: 12,
      cy: 12,
      timing: 'END',
      inflationRate: 0,
    },
  },
  {
    id: 'required-yield-iy',
    labelKey: 'presetYield',
    fallbackLabel: 'Required Yield (I/Y)',
    badge: 'I/Y',
    description: 'Annual return needed to turn $50k + $500/mo into $500k in 15 yrs',
    inputs: {
      solveFor: 'IY',
      n: 180,
      iy: 0,
      pv: -50000,
      pmt: -500,
      fv: 500000,
      py: 12,
      cy: 12,
      timing: 'END',
      inflationRate: 0,
    },
  },
  {
    id: 'goal-timeline-n',
    labelKey: 'presetTimeline',
    fallbackLabel: 'Time to $1M (N)',
    badge: 'N',
    description: 'Months to reach $1,000,000 starting with $50k + $1,500/mo at 8%',
    inputs: {
      solveFor: 'N',
      n: 0,
      iy: 8.0,
      pv: -50000,
      pmt: -1500,
      fv: 1000000,
      py: 12,
      cy: 12,
      timing: 'END',
      inflationRate: 0,
    },
  },
  {
    id: 'present-value-pv',
    labelKey: 'presetPresentValue',
    fallbackLabel: 'Discount Cash Flow (PV)',
    badge: 'PV',
    description: 'Today’s value of $100,000 in 10 yrs + $500/mo at 8% discount rate',
    inputs: {
      solveFor: 'PV',
      n: 120,
      iy: 8.0,
      pv: 0,
      pmt: 500,
      fv: 100000,
      py: 12,
      cy: 12,
      timing: 'END',
      inflationRate: 0,
    },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// RATE CONVERSIONS (P/Y vs C/Y + EAR/APY)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Converts nominal annual interest rate I/Y (%) to effective periodic interest
 * rate per payment period (decimal), properly handling P/Y !== C/Y and continuous compounding.
 */
export function nominalToPeriodicRate(
  iyPercent: number,
  py: PaymentFreqCode,
  cy: CompoundingCode
): number {
  const iNom = iyPercent / 100;
  if (Math.abs(iNom) < EPS) return 0;
  if (cy === 'continuous') {
    return Math.exp(iNom / py) - 1;
  }
  if (cy === py) {
    return iNom / py;
  }
  const base = 1 + iNom / cy;
  if (base <= 0) return NaN;
  return Math.pow(base, cy / py) - 1;
}

/**
 * Inverse conversion: converts effective periodic rate (decimal per payment period)
 * back into nominal annual interest rate I/Y (%).
 */
export function periodicToNominalPercent(
  periodicRate: number,
  py: PaymentFreqCode,
  cy: CompoundingCode
): number {
  if (Math.abs(periodicRate) < EPS) return 0;
  if (1 + periodicRate <= 0) return NaN;
  if (cy === 'continuous') {
    return py * Math.log(1 + periodicRate) * 100;
  }
  if (cy === py) {
    return periodicRate * py * 100;
  }
  return cy * (Math.pow(1 + periodicRate, py / cy) - 1) * 100;
}

/**
 * Computes Effective Annual Rate (EAR / APY) in percent from nominal I/Y (%) and C/Y.
 */
export function computeEarPercent(iyPercent: number, cy: CompoundingCode): number {
  const iNom = iyPercent / 100;
  if (Math.abs(iNom) < EPS) return 0;
  if (cy === 'continuous') {
    return (Math.exp(iNom) - 1) * 100;
  }
  const base = 1 + iNom / cy;
  if (base <= 0) return NaN;
  return (Math.pow(base, cy) - 1) * 100;
}

// ─────────────────────────────────────────────────────────────────────────────
// CORE TVM RESIDUAL & ANALYTICAL DERIVATIVE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Evaluates the fundamental TVM residual:
 *   f(r) = PV*(1+r)^N + PMT*(1 + r*t)*[((1+r)^N - 1)/r] + FV
 * Zero at the exact solution.
 */
export function tvmResidual(
  r: number,
  n: number,
  pv: number,
  pmt: number,
  fv: number,
  timing: AnnuityTiming
): number {
  if (Math.abs(r) < 1e-11) {
    return pv + pmt * n + fv;
  }
  const u = 1 + r;
  if (u <= 0) return NaN;
  const pow = Math.pow(u, n);
  if (!Number.isFinite(pow)) return NaN;
  const t = timing === 'BGN' ? 1 : 0;
  const annuityFactor = (pow - 1) / r;
  return pv * pow + pmt * (1 + r * t) * annuityFactor + fv;
}

function tvmDerivative(
  r: number,
  n: number,
  pv: number,
  pmt: number,
  timing: AnnuityTiming
): number {
  if (Math.abs(r) < 1e-8) {
    // Central finite difference near r = 0 avoids catastrophic cancellation in S'(r)
    const h = 1e-7;
    const fPlus = tvmResidual(r + h, n, pv, pmt, 0, timing);
    const fMinus = tvmResidual(r - h, n, pv, pmt, 0, timing);
    return (fPlus - fMinus) / (2 * h);
  }
  const u = 1 + r;
  if (u <= 0) return NaN;
  const pow = Math.pow(u, n);
  const dPow = n * Math.pow(u, n - 1);
  const s = (pow - 1) / r;
  const dS = (dPow * r - (pow - 1)) / (r * r);
  const t = timing === 'BGN' ? 1 : 0;
  return pv * dPow + pmt * (t * s + (1 + r * t) * dS);
}

// ─────────────────────────────────────────────────────────────────────────────
// SOLVE FOR I/Y (SAFEGUARDED NEWTON-RAPHSON + BRACKETED BISECTION)
// ─────────────────────────────────────────────────────────────────────────────

function solvePeriodicRate(
  n: number,
  pv: number,
  pmt: number,
  fv: number,
  timing: AnnuityTiming
): { ok: true; r: number } | { ok: false; code: 'SIGN_CONFLICT' | 'NO_REAL_SOLUTION' | 'CONVERGENCE_FAILED'; message: string; hint?: string } {
  // Check exact zero-rate root first
  const scale = Math.max(1, Math.abs(pv), Math.abs(fv), Math.abs(pmt * n));
  if (Math.abs(pv + pmt * n + fv) <= 1e-10 * scale) {
    return { ok: true, r: 0 };
  }

  // Exact closed-form solution when PMT == 0
  if (Math.abs(pmt) < EPS) {
    if (Math.abs(pv) < EPS || Math.abs(fv) < EPS) {
      return {
        ok: false,
        code: 'NO_REAL_SOLUTION',
        message: 'With PMT = 0, both Present Value (PV) and Future Value (FV) must be non-zero to determine an interest rate.',
      };
    }
    const ratio = -fv / pv;
    if (ratio <= 0) {
      return {
        ok: false,
        code: 'SIGN_CONFLICT',
        message: 'PV and FV must have opposite cash-flow signs when PMT = 0 (e.g., PV = -10,000 and FV = +20,000).',
        hint: 'Use negative (−) for money invested/paid out and positive (+) for money received.',
      };
    }
    const r = Math.pow(ratio, 1 / n) - 1;
    if (!Number.isFinite(r) || r <= -1) {
      return { ok: false, code: 'NO_REAL_SOLUTION', message: 'No finite real interest rate exists for these values.' };
    }
    return { ok: true, r };
  }

  // Sign-change sanity check: if PV, PMT, and FV all share the same non-zero sign, no real rate exists
  const nonZeroSigns = [pv, pmt, fv].filter((v) => Math.abs(v) > EPS).map((v) => Math.sign(v));
  if (nonZeroSigns.length > 0 && nonZeroSigns.every((s) => s === nonZeroSigns[0])) {
    return {
      ok: false,
      code: 'SIGN_CONFLICT',
      message: 'All non-zero cash flows (PV, PMT, FV) have the same sign. At least one must be an outflow (−) and one an inflow (+).',
      hint: 'For savings/investments, set PV and PMT negative (−) and FV positive (+). For loans, set PV positive (+) and PMT negative (−).',
    };
  }

  // Helper: polish candidate via damped Newton-Raphson
  const tryNewton = (initialGuess: number): number | null => {
    let r = initialGuess;
    for (let iter = 0; iter < 80; iter++) {
      if (!Number.isFinite(r) || r <= -0.999999 || r > 100) return null;
      const f = tvmResidual(r, n, pv, pmt, fv, timing);
      if (!Number.isFinite(f)) return null;
      if (Math.abs(f) <= 1e-11 * scale) return r;
      const df = tvmDerivative(r, n, pv, pmt, timing);
      if (!Number.isFinite(df) || Math.abs(df) < 1e-15) return null;
      let step = f / df;
      // Damp extreme steps so we never jump below r = -1 or explode pow(1+r, n)
      if (Math.abs(step) > 0.5) step = Math.sign(step) * 0.5;
      let nextR = r - step;
      if (nextR <= -0.9999) nextR = (r - 0.9999) / 2;
      if (Math.abs(nextR - r) <= 1e-13 * Math.max(1, Math.abs(r))) {
        const fCheck = tvmResidual(nextR, n, pv, pmt, fv, timing);
        if (Number.isFinite(fCheck) && Math.abs(fCheck) <= 1e-9 * scale) return nextR;
      }
      r = nextR;
    }
    return null;
  };

  // Helper: bracketed bisection (guaranteed convergence when f(a)*f(b) <= 0)
  const bisect = (loInit: number, hiInit: number): number | null => {
    let lo = loInit;
    let hi = hiInit;
    let fLo = tvmResidual(lo, n, pv, pmt, fv, timing);
    let fHi = tvmResidual(hi, n, pv, pmt, fv, timing);
    if (!Number.isFinite(fLo) || !Number.isFinite(fHi)) return null;
    if (Math.abs(fLo) <= 1e-11 * scale) return lo;
    if (Math.abs(fHi) <= 1e-11 * scale) return hi;
    if (fLo * fHi > 0) return null;

    for (let iter = 0; iter < 120; iter++) {
      const mid = 0.5 * (lo + hi);
      const fMid = tvmResidual(mid, n, pv, pmt, fv, timing);
      if (!Number.isFinite(fMid)) return null;
      if (Math.abs(fMid) <= 1e-11 * scale || Math.abs(hi - lo) <= 1e-14 * Math.max(1, Math.abs(mid))) {
        return mid;
      }
      if (fLo * fMid <= 0) {
        hi = mid;
        fHi = fMid;
      } else {
        lo = mid;
        fLo = fMid;
      }
    }
    return 0.5 * (lo + hi);
  };

  // 1) Try standard financial initial guesses via Newton-Raphson
  const candidates: number[] = [];
  const guesses = [0.005, 0.01, 0.05, 0.001, -0.005, 0.12, -0.05, 0.25, 0.5 / Math.max(1, n)];
  for (const g of guesses) {
    const root = tryNewton(g);
    if (root !== null && Number.isFinite(root) && root > -0.9999) {
      candidates.push(root);
    }
  }

  // 2) If Newton didn't find a clean root, scan logarithmic brackets across (-0.99, +5.0]
  if (candidates.length === 0) {
    const grid = [
      -0.95, -0.8, -0.6, -0.4, -0.25, -0.15, -0.08, -0.04, -0.02, -0.01, -0.005, -0.001, -0.0001,
      0,
      0.0001, 0.0005, 0.001, 0.0025, 0.005, 0.01, 0.02, 0.04, 0.07, 0.12, 0.2, 0.35, 0.6, 1.0, 2.0, 5.0,
    ];
    for (let i = 0; i < grid.length - 1; i++) {
      const a = grid[i];
      const b = grid[i + 1];
      const fa = tvmResidual(a, n, pv, pmt, fv, timing);
      const fb = tvmResidual(b, n, pv, pmt, fv, timing);
      if (Number.isFinite(fa) && Number.isFinite(fb) && fa * fb <= 0) {
        const root = bisect(a, b);
        if (root !== null) {
          candidates.push(root);
        }
      }
    }
  }

  if (candidates.length === 0) {
    return {
      ok: false,
      code: 'NO_REAL_SOLUTION',
      message: 'No real interest rate satisfies these cash flows.',
      hint: 'Verify that PV, PMT, and FV have consistent cash-flow signs and realistic magnitudes.',
    };
  }

  // Prefer the root closest to 0 (and positive if two roots are similarly close)
  candidates.sort((a, b) => {
    const aPos = a >= -1e-9 ? 0 : 1;
    const bPos = b >= -1e-9 ? 0 : 1;
    if (aPos !== bPos && Math.abs(a) < 1 && Math.abs(b) < 1) return aPos - bPos;
    return Math.abs(a) - Math.abs(b);
  });

  return { ok: true, r: candidates[0] };
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN TVM SOLVER + SCHEDULE GENERATOR
// ─────────────────────────────────────────────────────────────────────────────

export function solveTvm(inputs: TvmInputs): TvmResult {
  const { solveFor, py, cy, timing } = inputs;
  const inflationRate = Number.isFinite(inputs.inflationRate ?? 0) ? Math.max(0, inputs.inflationRate ?? 0) : 0;

  let n = Number(inputs.n);
  let iy = Number(inputs.iy);
  let pv = Number(inputs.pv);
  let pmt = Number(inputs.pmt);
  let fv = Number(inputs.fv);

  // Basic numeric validation for provided (non-solved) inputs
  const checkFinite = (label: string, val: number) => Number.isFinite(val);
  if (
    (solveFor !== 'N' && (!checkFinite('N', n) || n <= 0)) ||
    (solveFor !== 'IY' && !checkFinite('I/Y', iy)) ||
    (solveFor !== 'PV' && !checkFinite('PV', pv)) ||
    (solveFor !== 'PMT' && !checkFinite('PMT', pmt)) ||
    (solveFor !== 'FV' && !checkFinite('FV', fv))
  ) {
    return {
      ok: false,
      solveFor,
      code: 'INVALID_INPUT',
      message: 'Please enter valid numbers for all required parameters (N must be greater than 0).',
    };
  }

  let r = 0;

  if (solveFor === 'IY') {
    const solvedRate = solvePeriodicRate(n, pv, pmt, fv, timing);
    if (!solvedRate.ok) {
      return {
        ok: false,
        solveFor,
        code: solvedRate.code,
        message: solvedRate.message,
        hint: solvedRate.hint,
      };
    }
    r = solvedRate.r;
    iy = periodicToNominalPercent(r, py, cy);
    if (!Number.isFinite(iy)) {
      return {
        ok: false,
        solveFor,
        code: 'NO_REAL_SOLUTION',
        message: 'Solved periodic rate cannot be converted to a finite nominal annual rate.',
      };
    }
  } else {
    r = nominalToPeriodicRate(iy, py, cy);
    if (!Number.isFinite(r) || 1 + r <= 0) {
      return {
        ok: false,
        solveFor,
        code: 'INVALID_INPUT',
        message: 'Interest rate (I/Y) produces an invalid periodic compounding factor (1 + r <= 0).',
      };
    }
    const t = timing === 'BGN' ? 1 : 0;

    if (solveFor === 'FV') {
      if (Math.abs(r) < EPS) {
        fv = -(pv + pmt * n);
      } else {
        const pow = Math.pow(1 + r, n);
        fv = -(pv * pow + pmt * (1 + r * t) * ((pow - 1) / r));
      }
    } else if (solveFor === 'PV') {
      if (Math.abs(r) < EPS) {
        pv = -(fv + pmt * n);
      } else {
        const pow = Math.pow(1 + r, n);
        pv = -(fv + pmt * (1 + r * t) * ((pow - 1) / r)) / pow;
      }
    } else if (solveFor === 'PMT') {
      if (Math.abs(r) < EPS) {
        pmt = -(pv + fv) / n;
      } else {
        const pow = Math.pow(1 + r, n);
        const denom = (1 + r * t) * ((pow - 1) / r);
        if (Math.abs(denom) < EPS) {
          return {
            ok: false,
            solveFor,
            code: 'ZERO_DIVISOR',
            message: 'Cannot divide by zero annuity factor. Check N and I/Y.',
          };
        }
        pmt = -(pv * pow + fv) / denom;
      }
    } else if (solveFor === 'N') {
      if (Math.abs(r) < EPS) {
        if (Math.abs(pmt) < EPS) {
          return {
            ok: false,
            solveFor,
            code: 'NO_REAL_SOLUTION',
            message: 'Cannot solve for Periods (N) when both I/Y = 0% and PMT = 0.',
          };
        }
        n = -(pv + fv) / pmt;
      } else {
        const p = pmt * (1 + r * t);
        const num = p - fv * r;
        const den = pv * r + p;
        if (Math.abs(den) < EPS || num / den <= 0) {
          return {
            ok: false,
            solveFor,
            code: 'SIGN_CONFLICT',
            message:
              'No positive number of periods (N) can reach that Future Value with the given PV, PMT, and I/Y.',
            hint:
              'Check cash-flow signs (e.g., negative PV/PMT with positive FV for savings, or positive PV with negative PMT large enough to cover monthly interest for loans).',
          };
        }
        n = Math.log(num / den) / Math.log(1 + r);
      }

      if (!Number.isFinite(n) || n <= 0) {
        return {
          ok: false,
          solveFor,
          code: 'NO_REAL_SOLUTION',
          message: 'Solved number of periods (N) is zero or negative. Check cash-flow signs and target FV.',
          hint: 'Ensure outflows are negative (−) and inflows are positive (+).',
        };
      }
    }
  }

  // Clean tiny floating-point -0
  const cleanZero = (v: number) => (Math.abs(v) < 1e-10 ? 0 : v);
  n = cleanZero(n);
  iy = cleanZero(iy);
  pv = cleanZero(pv);
  pmt = cleanZero(pmt);
  fv = cleanZero(fv);

  const solvedValue =
    solveFor === 'FV' ? fv : solveFor === 'PV' ? pv : solveFor === 'PMT' ? pmt : solveFor === 'N' ? n : iy;

  if (!Number.isFinite(solvedValue)) {
    return {
      ok: false,
      solveFor,
      code: 'NO_REAL_SOLUTION',
      message: 'Parameters exceed double-precision numeric bounds (try smaller N or I/Y).',
    };
  }

  const earPercent = computeEarPercent(iy, cy);
  const years = n / py;

  // Determine natural display sign for schedule balances:
  // - Accumulation (deposits are negative outflows: PV < 0 or (PV == 0 && PMT < 0)): flip by -1 so account balance grows positively (+$10k -> +$636k)
  // - Loan / Borrowing (PV > 0 and PMT <= 0): keep +1 so loan balance declines positively ($400k -> $0)
  // - All-positive accumulation entered informally (PV >= 0 and PMT >= 0 and FV <= 0): keep +1 so balance grows positively
  const isNegativeOutflowAccumulation = pv < -EPS || (Math.abs(pv) <= EPS && pmt < -EPS);
  const displaySign = isNegativeOutflowAccumulation ? -1 : 1;

  // Classify scenario for human-readable KPI labels
  const scenarioKind: 'accumulation' | 'loan' =
    pv > EPS && pmt < -EPS && Math.abs(fv) < Math.abs(pv) * 1.05 ? 'loan' : 'accumulation';

  const periodicSchedule: TvmScheduleRow[] = [];
  const annualSchedule: TvmAnnualRow[] = [];

  const fullPeriods = Math.floor(n);
  const fracPeriod = n - fullPeriods;
  const hasFrac = fracPeriod > 1e-6;
  const totalRowCount = fullPeriods + (hasFrac ? 1 : 0);
  const renderCount = Math.min(totalRowCount, MAX_SCHEDULE_PERIODS);
  const periodicScheduleTruncated = totalRowCount > MAX_SCHEDULE_PERIODS;

  const inflDec = inflationRate / 100;
  const deflate = (amount: number, periodIndex: number) => {
    if (inflDec <= 0) return amount;
    const elapsedYears = periodIndex / py;
    return amount / Math.pow(1 + inflDec, elapsedYears);
  };

  // Run exact schedule simulation across all periods (even if periodicSchedule display is capped at 1,200 rows,
  // annualSchedule still captures up to 100+ years accurately when totalRowCount <= 50,000)
  const simLimit = Math.min(totalRowCount, 50_000);
  let balance = pv * displaySign; // starting positive account or loan balance
  const signedPmt = pmt * displaySign; // +deposit in accumulation, -repayment in loan
  let cumPayments = 0;
  let cumInterest = 0;

  // Annual accumulator
  let curYear = 1;
  let yearStartBal = balance;
  let yearPmt = 0;
  let yearInt = 0;

  for (let p = 1; p <= simLimit; p++) {
    const isLastFrac = hasFrac && p === totalRowCount;
    const startBal = balance;
    let periodPmt: number;
    let interest: number;
    let endBal: number;

    if (isLastFrac) {
      // Exact reconciliation for fractional final period against closed-form -FV * displaySign
      const targetEnd = -fv * displaySign;
      periodPmt = signedPmt * fracPeriod;
      if (timing === 'BGN') {
        const base = startBal + periodPmt;
        const approxEnd = base * Math.pow(1 + r, fracPeriod);
        endBal = simLimit === totalRowCount ? targetEnd : approxEnd;
        interest = endBal - startBal - periodPmt;
      } else {
        const approxEnd = startBal * Math.pow(1 + r, fracPeriod) + periodPmt;
        endBal = simLimit === totalRowCount ? targetEnd : approxEnd;
        interest = endBal - startBal - periodPmt;
      }
    } else {
      periodPmt = signedPmt;
      if (timing === 'BGN') {
        interest = (startBal + periodPmt) * r;
        endBal = startBal + periodPmt + interest;
      } else {
        interest = startBal * r;
        endBal = startBal + interest + periodPmt;
      }
    }

    balance = endBal;
    cumPayments += periodPmt;
    cumInterest += interest;

    const elapsedPeriod = isLastFrac ? n : p;
    const yr = Math.ceil(elapsedPeriod / py);

    if (p <= renderCount) {
      periodicSchedule.push({
        period: isLastFrac ? Number(n.toFixed(2)) : p,
        year: yr,
        startingBalance: cleanZero(startBal),
        payment: cleanZero(periodPmt),
        interest: cleanZero(interest),
        endingBalance: cleanZero(endBal),
        cumulativePayments: cleanZero(cumPayments),
        cumulativeInterest: cleanZero(cumInterest),
        realEndingBalance: cleanZero(deflate(endBal, elapsedPeriod)),
      });
    }

    yearPmt += periodPmt;
    yearInt += interest;

    const isEndOfYear = p % py === 0 || p === simLimit;
    if (isEndOfYear) {
      annualSchedule.push({
        year: curYear,
        startingBalance: cleanZero(yearStartBal),
        annualPayment: cleanZero(yearPmt),
        annualInterest: cleanZero(yearInt),
        endingBalance: cleanZero(endBal),
        cumulativePrincipalAndPayments: cleanZero(pv * displaySign + cumPayments),
        cumulativeInterest: cleanZero(cumInterest),
        realEndingBalance: cleanZero(deflate(endBal, elapsedPeriod)),
      });
      curYear += 1;
      yearStartBal = endBal;
      yearPmt = 0;
      yearInt = 0;
    }
  }

  // Exact analytical totals (immune to simLimit truncation)
  const startingPrincipal = Math.abs(pv);
  const totalPeriodicPayments = Math.abs(pmt * n);
  const endingBalance = Math.abs(fv);

  // Exact analytical total interest:
  // In TVM: PV + PMT*N + FV + TotalInterestFlow = 0 => TotalInterest = -(PV + PMT*N + FV) * displaySign
  const totalInterest = cleanZero(-(pv + pmt * n + fv) * displaySign);
  const totalCashFlowInOrOut =
    scenarioKind === 'loan' ? totalPeriodicPayments : startingPrincipal + totalPeriodicPayments;
  const realEndingBalance = cleanZero(deflate(endingBalance, n));

  return {
    ok: true,
    solveFor,
    solvedValue,
    n,
    iy,
    pv,
    pmt,
    fv,
    py,
    cy,
    timing,
    periodicRate: r,
    earPercent: cleanZero(earPercent),
    years: cleanZero(years),
    scenarioKind,
    startingPrincipal: cleanZero(startingPrincipal),
    totalPeriodicPayments: cleanZero(totalPeriodicPayments),
    totalCashFlowInOrOut: cleanZero(totalCashFlowInOrOut),
    totalInterest,
    endingBalance: cleanZero(endingBalance),
    inflationRate,
    realEndingBalance,
    periodicSchedule,
    periodicScheduleTruncated,
    annualSchedule,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CSV SCHEDULE EXPORTER (RFC-4180 + Formula-Injection Guard + Optional i18n)
// ─────────────────────────────────────────────────────────────────────────────

export interface TvmCsvLabels {
  title: string;
  solvedVariable: string;
  year: string;
  period: string;
  startBalance: string;
  annualPayment: string;
  payment: string;
  annualInterest: string;
  interest: string;
  endBalance: string;
  cumInterest: string;
  realEndBalance: string;
}

const DEFAULT_CSV_LABELS: TvmCsvLabels = {
  title: 'Nexus Finance Calculator (TVM) Schedule',
  solvedVariable: 'Solved Variable',
  year: 'Year',
  period: 'Period',
  startBalance: 'Starting Balance',
  annualPayment: 'Annual Payments',
  payment: 'Payment',
  annualInterest: 'Annual Interest',
  interest: 'Interest',
  endBalance: 'Ending Balance',
  cumInterest: 'Cumulative Interest',
  realEndBalance: 'Real Ending Balance',
};

function escapeCsvCell(value: string | number): string {
  const s = String(value);
  const isNumeric = /^-?\d+(?:\.\d+)?$/.test(s);
  const safe = !isNumeric && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function generateTvmScheduleCsv(
  result: TvmSolveSuccess,
  view: 'annual' | 'periodic',
  currencySymbol = '$',
  customLabels?: Partial<TvmCsvLabels>
): string {
  const L: TvmCsvLabels = { ...DEFAULT_CSV_LABELS, ...customLabels };
  const esc = escapeCsvCell;
  const fmt = (v: number) => v.toFixed(2);
  const metaHeader = [
    esc(L.title),
    [
      esc(L.solvedVariable),
      esc(result.solveFor),
      esc(
        result.solveFor === 'N'
          ? result.n.toFixed(4)
          : result.solveFor === 'IY'
          ? `${result.iy.toFixed(4)}%`
          : `${currencySymbol}${result.solvedValue.toFixed(2)}`
      ),
    ].join(','),
    `"N",${fmt(result.n)},"I/Y (%)",${result.iy.toFixed(4)},"EAR/APY (%)",${result.earPercent.toFixed(4)}`,
    `"PV",${fmt(result.pv)},"PMT",${fmt(result.pmt)},"FV",${fmt(result.fv)}`,
    `"P/Y",${result.py},"C/Y",${esc(result.cy)},"Timing",${esc(result.timing)}`,
    ``,
  ];

  if (view === 'annual') {
    const headers = [
      L.year,
      `${L.startBalance} (${currencySymbol})`,
      `${L.annualPayment} (${currencySymbol})`,
      `${L.annualInterest} (${currencySymbol})`,
      `${L.endBalance} (${currencySymbol})`,
      `${L.cumInterest} (${currencySymbol})`,
      ...(result.inflationRate > 0 ? [`${L.realEndBalance} (${currencySymbol})`] : []),
    ];
    const rows = result.annualSchedule.map((r) =>
      [
        r.year,
        fmt(r.startingBalance),
        fmt(r.annualPayment),
        fmt(r.annualInterest),
        fmt(r.endingBalance),
        fmt(r.cumulativeInterest),
        ...(result.inflationRate > 0 ? [fmt(r.realEndingBalance)] : []),
      ]
        .map(esc)
        .join(',')
    );
    return [...metaHeader, headers.map(esc).join(','), ...rows].join('\r\n');
  }

  const headers = [
    L.period,
    L.year,
    `${L.startBalance} (${currencySymbol})`,
    `${L.payment} (${currencySymbol})`,
    `${L.interest} (${currencySymbol})`,
    `${L.endBalance} (${currencySymbol})`,
    `${L.cumInterest} (${currencySymbol})`,
    ...(result.inflationRate > 0 ? [`${L.realEndBalance} (${currencySymbol})`] : []),
  ];
  const rows = result.periodicSchedule.map((r) =>
    [
      r.period,
      r.year,
      fmt(r.startingBalance),
      fmt(r.payment),
      fmt(r.interest),
      fmt(r.endingBalance),
      fmt(r.cumulativeInterest),
      ...(result.inflationRate > 0 ? [fmt(r.realEndingBalance)] : []),
    ]
      .map(esc)
      .join(',')
  );
  return [...metaHeader, headers.map(esc).join(','), ...rows].join('\r\n');
}
