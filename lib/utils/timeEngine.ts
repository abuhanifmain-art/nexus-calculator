export type TimeCalculatorMode = 'diff' | 'ledger' | 'clock' | 'convert';
export type TimeOp = 'add' | 'subtract';
export type ScaleOp = 'multiply' | 'divide';
export type DecimalTimeUnit = 'hours' | 'minutes' | 'seconds' | 'days' | 'industrial';

export interface DurationInput {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface DurationLedgerRow extends DurationInput {
  id: string;
  op: TimeOp;
}

export interface TimeBreakdown {
  totalSeconds: number;
  isNegative: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalHours: number;
  totalMinutes: number;
  totalDays: number;
  industrialMinutes: number; // 1 hour = 100 IM
  hhmmss: string; // Accumulated hours (e.g., 26:15:00 — never truncates mod 24)
}

export interface ClockDiffResult {
  valid: boolean;
  isCrossMidnight: boolean;
  breakMinutes: number;
  breakExceedsSpan: boolean;
  gross: TimeBreakdown;
  net: TimeBreakdown;
}

export interface ClockOffsetResult {
  valid: boolean;
  dayOffset: number; // 0 = same day, +1 = next day, -1 = previous day, etc.
  clock24: string;
  clock12: string;
  resultHours: number;
  resultMinutes: number;
  resultSeconds: number;
  delta: TimeBreakdown;
}

export interface DurationScaleResult {
  valid: boolean;
  base: TimeBreakdown;
  scaled: TimeBreakdown;
}

function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0');
}

/**
 * Decomposes any signed total seconds into exact (days, hours, minutes, seconds)
 * with carry normalization so 59.999s carries cleanly to +1m 0s.
 */
export function decomposeSeconds(rawSeconds: number): TimeBreakdown {
  if (!Number.isFinite(rawSeconds)) {
    return {
      totalSeconds: 0,
      isNegative: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalHours: 0,
      totalMinutes: 0,
      totalDays: 0,
      industrialMinutes: 0,
      hhmmss: '00:00:00',
    };
  }

  // Round to nearest 1/100th second to eliminate IEEE-754 noise like 29.999999999999996
  const snapped = Math.round(rawSeconds * 100) / 100;
  const isNegative = snapped < 0;
  const absTotal = Math.abs(snapped);

  // Use integer centiseconds for exact carry-free modulo decomposition
  let remainingCs = Math.round(absTotal * 100);
  const days = Math.floor(remainingCs / 8640000);
  remainingCs %= 8640000;
  const hours = Math.floor(remainingCs / 360000);
  remainingCs %= 360000;
  const minutes = Math.floor(remainingCs / 6000);
  remainingCs %= 6000;
  const seconds = Math.round(remainingCs) / 100;

  const totalAccHours = Math.floor(Math.round(absTotal * 100) / 360000);
  const secStr = Number.isInteger(seconds)
    ? pad2(seconds)
    : `${pad2(Math.floor(seconds))}.${String(Math.round((seconds % 1) * 100)).padStart(2, '0')}`;
  const sign = isNegative ? '-' : '';
  const hhmmss = `${sign}${String(totalAccHours).padStart(2, '0')}:${pad2(minutes)}:${secStr}`;

  return {
    totalSeconds: snapped,
    isNegative,
    days,
    hours,
    minutes,
    seconds,
    totalHours: snapped / 3600,
    totalMinutes: snapped / 60,
    totalDays: snapped / 86400,
    industrialMinutes: (snapped / 3600) * 100,
    hhmmss,
  };
}

/**
 * Parses HH:MM or HH:MM:SS clock strings into exact seconds from midnight [0, 86400).
 */
export function parseClockToSeconds(clockStr: string): number | null {
  const trimmed = clockStr.trim();
  if (!trimmed) return null;
  const parts = trimmed.split(':');
  if (parts.length < 2 || parts.length > 3) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  const s = parts.length === 3 ? Number(parts[2]) : 0;
  if (!Number.isFinite(h) || !Number.isFinite(m) || !Number.isFinite(s)) return null;
  if (h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s >= 60) return null;
  return h * 3600 + m * 60 + s;
}

export function durationToSeconds(d: DurationInput): number {
  const safe = (v: number) => (Number.isFinite(v) ? v : 0);
  return safe(d.days) * 86400 + safe(d.hours) * 3600 + safe(d.minutes) * 60 + safe(d.seconds);
}

/**
 * Mode 1: Exact elapsed time between two clock times (supports seconds, cross-midnight & break deduction).
 */
export function calculateClockDifference(
  startClock: string,
  endClock: string,
  breakMinutes = 0
): ClockDiffResult {
  const startSec = parseClockToSeconds(startClock);
  const endSec = parseClockToSeconds(endClock);
  const empty = decomposeSeconds(0);

  if (startSec === null || endSec === null) {
    return {
      valid: false,
      isCrossMidnight: false,
      breakMinutes: 0,
      breakExceedsSpan: false,
      gross: empty,
      net: empty,
    };
  }

  let adjustedEnd = endSec;
  let isCrossMidnight = false;
  if (adjustedEnd < startSec) {
    adjustedEnd += 86400;
    isCrossMidnight = true;
  }

  const grossSec = adjustedEnd - startSec;
  const safeBreak = Number.isFinite(breakMinutes) && breakMinutes > 0 ? breakMinutes : 0;
  const breakSec = safeBreak * 60;
  const breakExceedsSpan = breakSec > grossSec;
  const netSec = Math.max(0, grossSec - breakSec);

  return {
    valid: true,
    isCrossMidnight,
    breakMinutes: safeBreak,
    breakExceedsSpan,
    gross: decomposeSeconds(grossSec),
    net: decomposeSeconds(netSec),
  };
}

/**
 * Mode 2: Multi-row sexagesimal duration ledger (add/subtract 2..20 durations).
 */
export function calculateDurationLedger(rows: DurationLedgerRow[]): {
  valid: boolean;
  total: TimeBreakdown;
  rowCount: number;
} {
  if (!rows || rows.length === 0) {
    return { valid: false, total: decomposeSeconds(0), rowCount: 0 };
  }
  let accSec = 0;
  for (const row of rows) {
    const rowSec = durationToSeconds(row);
    accSec += row.op === 'subtract' ? -rowSec : rowSec;
  }
  return {
    valid: true,
    total: decomposeSeconds(accSec),
    rowCount: rows.length,
  };
}

/**
 * Mode 3: Add or subtract a duration from a clock time (returns 24h, 12h AM/PM & day offset).
 */
export function calculateClockOffset(
  startClock: string,
  op: TimeOp,
  duration: DurationInput
): ClockOffsetResult {
  const startSec = parseClockToSeconds(startClock);
  const deltaSec = durationToSeconds(duration);

  if (startSec === null) {
    return {
      valid: false,
      dayOffset: 0,
      clock24: '--:--',
      clock12: '--:--',
      resultHours: 0,
      resultMinutes: 0,
      resultSeconds: 0,
      delta: decomposeSeconds(0),
    };
  }

  const signedDelta = op === 'subtract' ? -deltaSec : deltaSec;
  const rawTotal = startSec + signedDelta;
  const dayOffset = Math.floor(rawTotal / 86400);
  const modSec = ((rawTotal % 86400) + 86400) % 86400;
  const roundedMod = Math.round(modSec);
  const carryDay = roundedMod >= 86400 ? 1 : 0;
  const normalizedSec = roundedMod % 86400;

  const h = Math.floor(normalizedSec / 3600);
  const m = Math.floor((normalizedSec % 3600) / 60);
  const s = normalizedSec % 60;

  const clock24 = s > 0 ? `${pad2(h)}:${pad2(m)}:${pad2(s)}` : `${pad2(h)}:${pad2(m)}`;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const clock12 = s > 0 ? `${h12}:${pad2(m)}:${pad2(s)} ${period}` : `${h12}:${pad2(m)} ${period}`;

  return {
    valid: true,
    dayOffset: dayOffset + carryDay,
    clock24,
    clock12,
    resultHours: h,
    resultMinutes: m,
    resultSeconds: s,
    delta: decomposeSeconds(signedDelta),
  };
}

/**
 * Mode 4A: Multiply or divide any duration by a scalar (e.g., marathon pace = 3h 30m / 26.2).
 */
export function calculateDurationScale(
  duration: DurationInput,
  op: ScaleOp,
  factor: number
): DurationScaleResult {
  const baseSec = durationToSeconds(duration);
  const base = decomposeSeconds(baseSec);

  if (!Number.isFinite(factor) || (op === 'divide' && factor === 0)) {
    return { valid: false, base, scaled: decomposeSeconds(0) };
  }

  const outSec = op === 'multiply' ? baseSec * factor : baseSec / factor;
  return {
    valid: true,
    base,
    scaled: decomposeSeconds(outSec),
  };
}

/**
 * Mode 4B: Convert any decimal time unit (hours, minutes, seconds, days, industrial minutes) to full breakdown.
 */
export function convertDecimalTime(value: number, fromUnit: DecimalTimeUnit): TimeBreakdown {
  if (!Number.isFinite(value)) return decomposeSeconds(0);
  switch (fromUnit) {
    case 'days':
      return decomposeSeconds(value * 86400);
    case 'hours':
      return decomposeSeconds(value * 3600);
    case 'minutes':
      return decomposeSeconds(value * 60);
    case 'industrial':
      return decomposeSeconds((value / 100) * 3600);
    case 'seconds':
    default:
      return decomposeSeconds(value);
  }
}
