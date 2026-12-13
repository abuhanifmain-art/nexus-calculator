export type LeapDayRule = 'mar-1' | 'feb-28';
export type AgeMode = 'exact_age' | 'age_diff' | 'converter';

export interface CivilDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface AgeMilestone {
  id: string;
  labelKey: string;
  date: CivilDate;
  isoDate: string;
  daysDelta: number; // positive = in future, negative = in past, 0 = today
  achieved: boolean;
}

export interface DetailedAgeResult {
  isValid: boolean;
  isInverted: boolean;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  remainderDaysAfterMonths: number;
  totalWeeks: number;
  remainderDaysAfterWeeks: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  decimalYears: number;
  nearestBirthdayAge: number;
  nextBirthdayDays: number;
  nextBirthdayDate: CivilDate;
  isBirthdayToday: boolean;
  yearProgressPct: number;
  leapDaysLived: number;
  bornInLeapYear: boolean;
  isLeapDayBaby: boolean;
  birthDayOfWeekIndex: number; // 0=Sun..6=Sat
  nextBirthdayDayOfWeekIndex: number;
  westernZodiacKey: string;
  chineseZodiacKey: string;
  generationKey: string;
  milestones: AgeMilestone[];
}

export interface AgeDifferenceResult {
  older: 'A' | 'B' | 'same';
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  doubleAgeDate: CivilDate | null; // Calendar date when older person is exactly 2x younger person's age
  doubleAgeYears: number | null;
}

export interface UnitConversionResult {
  years: number;
  months: number;
  days: number;
  approxTotalDays: number;
  approxTotalWeeks: number;
  approxTotalMonths: number;
}

const MS_PER_DAY = 86_400_000;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function toUtcMs(c: CivilDate): number {
  return Date.UTC(c.year, c.month - 1, c.day);
}

export function fromUtcMs(ms: number): CivilDate {
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

export function dateToCivil(d: Date): CivilDate {
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate(),
  };
}

export function civilToIso(c: CivilDate): string {
  const y = String(c.year).padStart(4, '0');
  const m = String(c.month).padStart(2, '0');
  const d = String(c.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoToCivil(val: string): CivilDate | null {
  if (!val) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || year < 1 || year > 9999) return null;
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) return null;
  return { year, month, day };
}

export function diffCivilDays(later: CivilDate, earlier: CivilDate): number {
  return Math.round((toUtcMs(later) - toUtcMs(earlier)) / MS_PER_DAY);
}

export function addCivilDays(base: CivilDate, deltaDays: number): CivilDate {
  return fromUtcMs(toUtcMs(base) + deltaDays * MS_PER_DAY);
}

/**
 * Returns the exact birthday CivilDate in a given year, preserving Feb 29 in leap years
 * and honoring the chosen statutory rule ('mar-1' or 'feb-28') in common years.
 */
export function getBirthdayInYear(birth: CivilDate, year: number, leapRule: LeapDayRule = 'mar-1'): CivilDate {
  if (birth.month === 2 && birth.day === 29) {
    if (isLeapYear(year)) {
      return { year, month: 2, day: 29 };
    }
    return leapRule === 'feb-28' ? { year, month: 2, day: 28 } : { year, month: 3, day: 1 };
  }
  const maxD = daysInMonth(year, birth.month);
  return { year, month: birth.month, day: Math.min(birth.day, maxD) };
}

/**
 * Adds a whole number of calendar months to a civil birth date.
 * Handles Feb 29 statutory celebration rule on exact 12-month anniversaries.
 */
export function addCalendarMonths(birth: CivilDate, addMonthsCount: number, leapRule: LeapDayRule = 'mar-1'): CivilDate {
  const zeroMonth = birth.year * 12 + (birth.month - 1) + addMonthsCount;
  const targetYear = Math.floor(zeroMonth / 12);
  const targetMonth = ((zeroMonth % 12) + 12) % 12 + 1;

  if (birth.month === 2 && birth.day === 29 && targetMonth === 2 && !isLeapYear(targetYear)) {
    return leapRule === 'feb-28'
      ? { year: targetYear, month: 2, day: 28 }
      : { year: targetYear, month: 3, day: 1 };
  }
  const maxD = daysInMonth(targetYear, targetMonth);
  return { year: targetYear, month: targetMonth, day: Math.min(birth.day, maxD) };
}

export function countLeapDaysBetween(birth: CivilDate, target: CivilDate): number {
  const startMs = toUtcMs(birth);
  const endMs = toUtcMs(target);
  if (endMs < startMs) return 0;

  let count = 0;
  for (let y = birth.year; y <= target.year; y++) {
    if (isLeapYear(y)) {
      const feb29Ms = Date.UTC(y, 1, 29);
      if (feb29Ms >= startMs && feb29Ms <= endMs) {
        count++;
      }
    }
  }
  return count;
}

export function getWesternZodiacKey(month: number, day: number): string {
  const md = month * 100 + day;
  if (md >= 321 && md <= 419) return 'aries';
  if (md >= 420 && md <= 520) return 'taurus';
  if (md >= 521 && md <= 620) return 'gemini';
  if (md >= 621 && md <= 722) return 'cancer';
  if (md >= 723 && md <= 822) return 'leo';
  if (md >= 823 && md <= 922) return 'virgo';
  if (md >= 923 && md <= 1022) return 'libra';
  if (md >= 1023 && md <= 1121) return 'scorpio';
  if (md >= 1122 && md <= 1221) return 'sagittarius';
  if (md >= 1222 || md <= 119) return 'capricorn';
  if (md >= 120 && md <= 218) return 'aquarius';
  return 'pisces';
}

const CHINESE_ZODIAC_KEYS = [
  'rat',
  'ox',
  'tiger',
  'rabbit',
  'dragon',
  'snake',
  'horse',
  'goat',
  'monkey',
  'rooster',
  'dog',
  'pig',
] as const;

export function getChineseZodiacKey(year: number): string {
  const idx = (((year - 4) % 12) + 12) % 12;
  return CHINESE_ZODIAC_KEYS[idx];
}

export function getGenerationKey(year: number): string {
  if (year <= 1927) return 'greatest';
  if (year <= 1945) return 'silent';
  if (year <= 1964) return 'boomer';
  if (year <= 1980) return 'genX';
  if (year <= 1996) return 'millennial';
  if (year <= 2012) return 'genZ';
  if (year <= 2024) return 'genAlpha';
  return 'genBeta';
}

export function calculateDetailedAge(
  birth: CivilDate,
  target: CivilDate,
  leapRule: LeapDayRule = 'mar-1',
  liveExtraSeconds = 0
): DetailedAgeResult {
  const birthMs = toUtcMs(birth);
  const targetMs = toUtcMs(target);
  const birthDow = new Date(birthMs).getUTCDay();

  if (targetMs < birthMs) {
    return {
      isValid: false,
      isInverted: true,
      years: 0,
      months: 0,
      days: 0,
      totalMonths: 0,
      remainderDaysAfterMonths: 0,
      totalWeeks: 0,
      remainderDaysAfterWeeks: 0,
      totalDays: 0,
      totalHours: 0,
      totalMinutes: 0,
      totalSeconds: 0,
      decimalYears: 0,
      nearestBirthdayAge: 0,
      nextBirthdayDays: 0,
      nextBirthdayDate: birth,
      isBirthdayToday: false,
      yearProgressPct: 0,
      leapDaysLived: 0,
      bornInLeapYear: isLeapYear(birth.year),
      isLeapDayBaby: birth.month === 2 && birth.day === 29,
      birthDayOfWeekIndex: birthDow,
      nextBirthdayDayOfWeekIndex: birthDow,
      westernZodiacKey: getWesternZodiacKey(birth.month, birth.day),
      chineseZodiacKey: getChineseZodiacKey(birth.year),
      generationKey: getGenerationKey(birth.year),
      milestones: [],
    };
  }

  // Exact completed calendar months via UTC anchor
  let totalMonths = (target.year - birth.year) * 12 + (target.month - birth.month);
  let anchor = addCalendarMonths(birth, totalMonths, leapRule);
  while (toUtcMs(anchor) > targetMs && totalMonths > 0) {
    totalMonths--;
    anchor = addCalendarMonths(birth, totalMonths, leapRule);
  }
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const days = diffCivilDays(target, anchor);

  const totalDays = diffCivilDays(target, birth);
  const totalWeeks = Math.floor(totalDays / 7);
  const remainderDaysAfterWeeks = totalDays % 7;
  const remainderDaysAfterMonths = days;

  const safeExtraSec = Math.max(0, Math.min(86399, Math.floor(liveExtraSeconds)));
  const totalSeconds = totalDays * 86400 + safeExtraSec;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalSeconds / 3600);

  // Exact birthday in target year & next birthday (preserving Feb 29 across leap years!)
  const bdayThisYear = getBirthdayInYear(birth, target.year, leapRule);
  const bdayThisYearMs = toUtcMs(bdayThisYear);

  let isBirthdayToday = false;
  let lastBirthdayDate: CivilDate;
  let nextBirthdayDate: CivilDate;
  let nextBirthdayDays: number;

  if (bdayThisYearMs === targetMs) {
    isBirthdayToday = true;
    lastBirthdayDate = bdayThisYear;
    nextBirthdayDate = getBirthdayInYear(birth, target.year + 1, leapRule);
    nextBirthdayDays = 0;
  } else if (bdayThisYearMs > targetMs) {
    lastBirthdayDate = getBirthdayInYear(birth, target.year - 1, leapRule);
    nextBirthdayDate = bdayThisYear;
    nextBirthdayDays = diffCivilDays(nextBirthdayDate, target);
  } else {
    lastBirthdayDate = bdayThisYear;
    nextBirthdayDate = getBirthdayInYear(birth, target.year + 1, leapRule);
    nextBirthdayDays = diffCivilDays(nextBirthdayDate, target);
  }

  // Exact year progress % & decimal age using exact days in current birthday-to-birthday year
  const daysInThisBirthdayYear = Math.max(365, diffCivilDays(nextBirthdayDate, lastBirthdayDate));
  const daysSinceLastBirthday = isBirthdayToday ? 0 : diffCivilDays(target, lastBirthdayDate);
  const yearProgressPct = isBirthdayToday
    ? 100
    : Math.min(99.9, Math.max(0, (daysSinceLastBirthday / daysInThisBirthdayYear) * 100));
  const decimalYears = Number((years + daysSinceLastBirthday / daysInThisBirthdayYear).toFixed(2));

  // Insurance / Actuarial Nearest Birthday Age (rounds up past halfway point)
  const nearestBirthdayAge = !isBirthdayToday && nextBirthdayDays < daysSinceLastBirthday ? years + 1 : years;

  // Life Milestones
  const milestoneSpecs: Array<{ id: string; labelKey: string; date: CivilDate }> = [
    { id: '1k-days', labelKey: 'ms1kDays', date: addCivilDays(birth, 1000) },
    { id: '1m-mins', labelKey: 'ms1mMins', date: addCivilDays(birth, Math.round(1_000_000 / 1440)) },
    { id: '5k-days', labelKey: 'ms5kDays', date: addCivilDays(birth, 5000) },
    { id: '10k-days', labelKey: 'ms10kDays', date: addCivilDays(birth, 10000) },
    { id: '1b-secs', labelKey: 'ms1bSecs', date: addCivilDays(birth, Math.round(1_000_000_000 / 86400)) },
    { id: '15k-days', labelKey: 'ms15kDays', date: addCivilDays(birth, 15000) },
    { id: '500-months', labelKey: 'ms500Months', date: addCalendarMonths(birth, 500, leapRule) },
    { id: '20k-days', labelKey: 'ms20kDays', date: addCivilDays(birth, 20000) },
    { id: '25k-days', labelKey: 'ms25kDays', date: addCivilDays(birth, 25000) },
    { id: '30k-days', labelKey: 'ms30kDays', date: addCivilDays(birth, 30000) },
  ];

  const milestones: AgeMilestone[] = milestoneSpecs
    .map((m) => {
      const delta = diffCivilDays(m.date, target);
      return {
        id: m.id,
        labelKey: m.labelKey,
        date: m.date,
        isoDate: civilToIso(m.date),
        daysDelta: delta,
        achieved: delta <= 0,
      };
    })
    .sort((a, b) => toUtcMs(a.date) - toUtcMs(b.date));

  return {
    isValid: true,
    isInverted: false,
    years,
    months,
    days,
    totalMonths,
    remainderDaysAfterMonths,
    totalWeeks,
    remainderDaysAfterWeeks,
    totalDays,
    totalHours,
    totalMinutes,
    totalSeconds,
    decimalYears,
    nearestBirthdayAge,
    nextBirthdayDays,
    nextBirthdayDate,
    isBirthdayToday,
    yearProgressPct,
    leapDaysLived: countLeapDaysBetween(birth, target),
    bornInLeapYear: isLeapYear(birth.year),
    isLeapDayBaby: birth.month === 2 && birth.day === 29,
    birthDayOfWeekIndex: birthDow,
    nextBirthdayDayOfWeekIndex: new Date(toUtcMs(nextBirthdayDate)).getUTCDay(),
    westernZodiacKey: getWesternZodiacKey(birth.month, birth.day),
    chineseZodiacKey: getChineseZodiacKey(birth.year),
    generationKey: getGenerationKey(birth.year),
    milestones,
  };
}

export function calculateAgeDifference(dobA: CivilDate, dobB: CivilDate, leapRule: LeapDayRule = 'mar-1'): AgeDifferenceResult {
  const msA = toUtcMs(dobA);
  const msB = toUtcMs(dobB);
  if (msA === msB) {
    return {
      older: 'same',
      years: 0,
      months: 0,
      days: 0,
      totalMonths: 0,
      totalWeeks: 0,
      totalDays: 0,
      doubleAgeDate: null,
      doubleAgeYears: null,
    };
  }

  const older: 'A' | 'B' = msA < msB ? 'A' : 'B';
  const earlier = older === 'A' ? dobA : dobB;
  const later = older === 'A' ? dobB : dobA;

  const detail = calculateDetailedAge(earlier, later, leapRule);
  // Older person is 2x younger person's age when younger person has lived exactly gapDays
  const doubleAgeDate = addCivilDays(later, detail.totalDays);
  const doubleAgeYears = Number(((detail.totalDays * 2) / 365.2425).toFixed(1));

  return {
    older,
    years: detail.years,
    months: detail.months,
    days: detail.days,
    totalMonths: detail.totalMonths,
    totalWeeks: detail.totalWeeks,
    totalDays: detail.totalDays,
    doubleAgeDate,
    doubleAgeYears,
  };
}

export function convertUnitsToAge(value: number, unit: 'months' | 'weeks' | 'days'): UnitConversionResult {
  const safe = Number.isFinite(value) && value > 0 ? value : 0;
  if (unit === 'months') {
    const wholeMonths = Math.floor(safe);
    const fracDays = Math.round((safe - wholeMonths) * 30.436875);
    const years = Math.floor(wholeMonths / 12);
    const months = wholeMonths % 12;
    const approxTotalDays = Math.round(safe * 30.436875);
    return {
      years,
      months,
      days: fracDays,
      approxTotalDays,
      approxTotalWeeks: Number((approxTotalDays / 7).toFixed(1)),
      approxTotalMonths: safe,
    };
  }
  const approxTotalDays = unit === 'weeks' ? Math.round(safe * 7) : Math.round(safe);
  const years = Math.floor(approxTotalDays / 365.2425);
  const remAfterYears = approxTotalDays - Math.round(years * 365.2425);
  const months = Math.max(0, Math.floor(remAfterYears / 30.436875));
  const days = Math.max(0, Math.round(remAfterYears - months * 30.436875));
  return {
    years,
    months,
    days,
    approxTotalDays,
    approxTotalWeeks: Number((approxTotalDays / 7).toFixed(1)),
    approxTotalMonths: Number((approxTotalDays / 30.436875).toFixed(1)),
  };
}

export function findTargetAgeDate(
  birth: CivilDate,
  amount: number,
  unit: 'years' | 'months' | 'weeks' | 'days',
  leapRule: LeapDayRule = 'mar-1'
): CivilDate {
  const safe = Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0;
  if (unit === 'years') return addCalendarMonths(birth, safe * 12, leapRule);
  if (unit === 'months') return addCalendarMonths(birth, safe, leapRule);
  if (unit === 'weeks') return addCivilDays(birth, safe * 7);
  return addCivilDays(birth, safe);
}
