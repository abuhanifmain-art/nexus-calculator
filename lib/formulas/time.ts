import { calculateDetailedAge, dateToCivil, type LeapDayRule } from '@/lib/utils/ageEngine';

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  nextBirthdayDays: number;
}

/**
 * Backward-compatible exact chronological age wrapper backed by the UTC-safe Gregorian engine.
 * Fixes wall-clock off-by-one nextBirthdayDays and Feb 29 leap-year mutation bugs.
 */
export const calculateAge = (
  birthDate: Date,
  targetDate: Date = new Date(),
  leapRule: LeapDayRule = 'mar-1'
): AgeResult => {
  const res = calculateDetailedAge(dateToCivil(birthDate), dateToCivil(targetDate), leapRule);
  if (!res.isValid) {
    return { years: 0, months: 0, days: 0, totalMonths: 0, totalWeeks: 0, totalDays: 0, nextBirthdayDays: 0 };
  }
  return {
    years: res.years,
    months: res.months,
    days: res.days,
    totalMonths: res.totalMonths,
    totalWeeks: res.totalWeeks,
    totalDays: res.totalDays,
    nextBirthdayDays: res.nextBirthdayDays,
  };
};
