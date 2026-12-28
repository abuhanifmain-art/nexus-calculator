// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Debt-to-Income (DTI) & Loan Qualification Engine
// Zero DOM / Zero React — separates Front-End (Housing) & Back-End (Total)
// DTI across US (28/36 Conv, 31/43 FHA, 41% VA, 43% QM) and EU Net-Income
// rules (FR HCSF 35%, DE 35%/40% Netto, ES 35% Banco de España), with a
// Reverse "Fix My DTI" solver, mortgage headroom & RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type DtiRegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type DtiMode = 'ratio' | 'programs' | 'fix' | 'allocation';

export interface DtiLineItem {
  id: string;
  name: string;
  amount: number;
}

export interface DtiDebtLineItem extends DtiLineItem {
  category: 'housing' | 'other';
}

export interface DtiInput {
  region: DtiRegionCode;
  currency: 'USD' | 'EUR';
  incomeBasis: 'gross' | 'net';
  incomes: DtiLineItem[];
  debts: DtiDebtLineItem[];
  targetBackEndDtiPct: number;
  benchmarkMortgageRatePct: number;
  benchmarkTermYears: number;
}

export interface DtiProgramStatus {
  id: 'conv2836' | 'fha3143' | 'va41' | 'qm43' | 'eu35' | 'eu40';
  frontCapPct: number | null;
  backCapPct: number;
  status: 'pass' | 'borderline' | 'fail';
  monthlyHeadroom: number; // Positive = room left; Negative = over limit
  equivalentMortgageLoan: number;
}

export interface DtiResult {
  totalMonthlyIncome: number;
  housingDebtMonthly: number;
  nonHousingDebtMonthly: number;
  totalMonthlyDebt: number;
  remainingMonthlyIncome: number;
  frontEndDtiPct: number;
  backEndDtiPct: number;
  riskTier: 'excellent' | 'good' | 'caution' | 'high';
  // Actionable Fix-My-DTI Reverse Solver
  targetBackEndDtiPct: number;
  maxDebtAtTarget: number;
  debtCutNeededForTarget: number;
  incomeBoostNeededForTarget: number;
  extraMonthlyHeadroomAtTarget: number;
  extraMortgageLoanCapacityAtTarget: number;
  // Program Matrix
  programs: DtiProgramStatus[];
}

export const REGIONAL_DTI_PRESETS: Record<
  DtiRegionCode,
  { label: string; input: DtiInput }
> = {
  US: {
    label: 'US 2026 (Gross 28/36)',
    input: {
      region: 'US',
      currency: 'USD',
      incomeBasis: 'gross',
      incomes: [
        { id: 'i1', name: 'Primary Gross Salary', amount: 7500 },
        { id: 'i2', name: 'Co-Borrower / Bonus', amount: 1500 },
      ],
      debts: [
        { id: 'd1', name: 'Mortgage / Rent', amount: 2250, category: 'housing' },
        { id: 'd2', name: 'Property Tax / HOA', amount: 350, category: 'housing' },
        { id: 'd3', name: 'Auto Loan', amount: 480, category: 'other' },
        { id: 'd4', name: 'Student Loans', amount: 270, category: 'other' },
        { id: 'd5', name: 'Credit Cards (Min)', amount: 150, category: 'other' },
      ],
      targetBackEndDtiPct: 36,
      benchmarkMortgageRatePct: 6.35,
      benchmarkTermYears: 30,
    },
  },
  DE: {
    label: 'DE 2026 (Netto 35%)',
    input: {
      region: 'DE',
      currency: 'EUR',
      incomeBasis: 'net',
      incomes: [
        { id: 'i1', name: 'Nettogehalt 1', amount: 3600 },
        { id: 'i2', name: 'Nettogehalt 2', amount: 2000 },
      ],
      debts: [
        { id: 'd1', name: 'Kreditrate / Miete', amount: 1550, category: 'housing' },
        { id: 'd2', name: 'Autokredit', amount: 320, category: 'other' },
        { id: 'd3', name: 'Ratenkredit / Dispo', amount: 180, category: 'other' },
      ],
      targetBackEndDtiPct: 35,
      benchmarkMortgageRatePct: 3.6,
      benchmarkTermYears: 30,
    },
  },
  FR: {
    label: 'FR 2026 (HCSF 35%)',
    input: {
      region: 'FR',
      currency: 'EUR',
      incomeBasis: 'net',
      incomes: [
        { id: 'i1', name: 'Salaire Net 1', amount: 3200 },
        { id: 'i2', name: 'Salaire Net 2', amount: 2000 },
      ],
      debts: [
        { id: 'd1', name: 'Crédit Immo + Assur.', amount: 1480, category: 'housing' },
        { id: 'd2', name: 'Crédit Auto', amount: 290, category: 'other' },
        { id: 'd3', name: 'Crédit Consommation', amount: 160, category: 'other' },
      ],
      targetBackEndDtiPct: 35,
      benchmarkMortgageRatePct: 3.45,
      benchmarkTermYears: 25,
    },
  },
  ES: {
    label: 'ES 2026 (Esfuerzo 35%)',
    input: {
      region: 'ES',
      currency: 'EUR',
      incomeBasis: 'net',
      incomes: [
        { id: 'i1', name: 'Nómina Neta 1', amount: 2600 },
        { id: 'i2', name: 'Nómina Neta 2', amount: 1800 },
      ],
      debts: [
        { id: 'd1', name: 'Hipoteca / Alquiler', amount: 1250, category: 'housing' },
        { id: 'd2', name: 'Préstamo Coche', amount: 260, category: 'other' },
        { id: 'd3', name: 'Tarjeta / Personal', amount: 140, category: 'other' },
      ],
      targetBackEndDtiPct: 35,
      benchmarkMortgageRatePct: 3.15,
      benchmarkTermYears: 30,
    },
  },
};

export function localeToDtiRegion(locale: string): DtiRegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function monthlyPaymentToLoanPrincipal(
  monthlyPmt: number,
  annualRatePct: number,
  termYears: number
): number {
  if (monthlyPmt <= 0) return 0;
  const n = Math.max(12, Math.round(termYears * 12));
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return monthlyPmt * n;
  const pow = Math.pow(1 + r, n);
  return monthlyPmt * ((pow - 1) / (r * pow));
}

export function calculateDti(raw: DtiInput): DtiResult {
  const totalMonthlyIncome = raw.incomes.reduce((s, i) => s + Math.max(0, i.amount), 0);
  const housingDebtMonthly = raw.debts
    .filter((d) => d.category === 'housing')
    .reduce((s, d) => s + Math.max(0, d.amount), 0);
  const nonHousingDebtMonthly = raw.debts
    .filter((d) => d.category !== 'housing')
    .reduce((s, d) => s + Math.max(0, d.amount), 0);
  const totalMonthlyDebt = housingDebtMonthly + nonHousingDebtMonthly;
  const remainingMonthlyIncome = Math.max(0, totalMonthlyIncome - totalMonthlyDebt);

  const frontEndDtiPct = totalMonthlyIncome > 0 ? (housingDebtMonthly / totalMonthlyIncome) * 100 : 0;
  const backEndDtiPct = totalMonthlyIncome > 0 ? (totalMonthlyDebt / totalMonthlyIncome) * 100 : 0;

  let riskTier: 'excellent' | 'good' | 'caution' | 'high' = 'excellent';
  if (backEndDtiPct > 43) riskTier = 'high';
  else if (backEndDtiPct > 36) riskTier = 'caution';
  else if (backEndDtiPct > 28) riskTier = 'good';

  // Target Reverse Solver
  const targetPct = Math.max(15, Math.min(55, raw.targetBackEndDtiPct));
  const maxDebtAtTarget = totalMonthlyIncome * (targetPct / 100);
  const debtCutNeededForTarget = Math.max(0, totalMonthlyDebt - maxDebtAtTarget);
  const requiredIncomeForTarget = targetPct > 0 ? totalMonthlyDebt / (targetPct / 100) : 0;
  const incomeBoostNeededForTarget = Math.max(0, requiredIncomeForTarget - totalMonthlyIncome);
  const extraMonthlyHeadroomAtTarget = Math.max(0, maxDebtAtTarget - totalMonthlyDebt);
  const extraMortgageLoanCapacityAtTarget = monthlyPaymentToLoanPrincipal(
    extraMonthlyHeadroomAtTarget,
    raw.benchmarkMortgageRatePct,
    raw.benchmarkTermYears
  );

  // Underwriting Program Matrix
  const evaluateProgram = (
    id: DtiProgramStatus['id'],
    frontCapPct: number | null,
    backCapPct: number
  ): DtiProgramStatus => {
    const backHeadroom = totalMonthlyIncome * (backCapPct / 100) - totalMonthlyDebt;
    const frontHeadroom =
      frontCapPct !== null
        ? totalMonthlyIncome * (frontCapPct / 100) - housingDebtMonthly
        : Infinity;
    const headroom = Math.min(backHeadroom, frontHeadroom);

    let status: 'pass' | 'borderline' | 'fail' = 'pass';
    if (headroom < 0) {
      const pctOverBack = backEndDtiPct - backCapPct;
      const pctOverFront = frontCapPct !== null ? frontEndDtiPct - frontCapPct : 0;
      const worstOver = Math.max(pctOverBack, pctOverFront);
      status = worstOver <= 3.0 ? 'borderline' : 'fail';
    }

    return {
      id,
      frontCapPct,
      backCapPct,
      status,
      monthlyHeadroom: headroom,
      equivalentMortgageLoan: monthlyPaymentToLoanPrincipal(
        Math.max(0, headroom),
        raw.benchmarkMortgageRatePct,
        raw.benchmarkTermYears
      ),
    };
  };

  const programs: DtiProgramStatus[] =
    raw.region === 'US'
      ? [
          evaluateProgram('conv2836', 28, 36),
          evaluateProgram('fha3143', 31, 43),
          evaluateProgram('va41', null, 41),
          evaluateProgram('qm43', null, 43),
        ]
      : [
          evaluateProgram('eu35', null, 35),
          evaluateProgram('eu40', null, 40),
          evaluateProgram('conv2836', 28, 36),
          evaluateProgram('qm43', null, 43),
        ];

  return {
    totalMonthlyIncome,
    housingDebtMonthly,
    nonHousingDebtMonthly,
    totalMonthlyDebt,
    remainingMonthlyIncome,
    frontEndDtiPct,
    backEndDtiPct,
    riskTier,
    targetBackEndDtiPct: targetPct,
    maxDebtAtTarget,
    debtCutNeededForTarget,
    incomeBoostNeededForTarget,
    extraMonthlyHeadroomAtTarget,
    extraMortgageLoanCapacityAtTarget,
    programs,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportDtiCsv(
  input: DtiInput,
  result: DtiResult,
  headers: [string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const inc of input.incomes) {
    lines.push(['Income', inc.name, Math.round(inc.amount), '100%'].map(escapeCsvCell).join(','));
  }
  for (const d of input.debts) {
    const share =
      result.totalMonthlyIncome > 0
        ? `${((d.amount / result.totalMonthlyIncome) * 100).toFixed(1)}%`
        : '0.0%';
    lines.push([d.category === 'housing' ? 'Housing Debt' : 'Other Debt', d.name, Math.round(d.amount), share].map(escapeCsvCell).join(','));
  }
  lines.push(['Summary', 'Front-End DTI', Math.round(result.housingDebtMonthly), `${result.frontEndDtiPct.toFixed(1)}%`].map(escapeCsvCell).join(','));
  lines.push(['Summary', 'Back-End DTI', Math.round(result.totalMonthlyDebt), `${result.backEndDtiPct.toFixed(1)}%`].map(escapeCsvCell).join(','));
  return lines.join('\r\n');
}
