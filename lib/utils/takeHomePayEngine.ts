/**
 * Pure TypeScript 2026 Multi-Country Take-Home Pay (Gross-to-Net),
 * Reverse Net-to-Gross Negotiator & Raise Keep-Rate Engine.
 * Supports: US (Federal + FICA + State), Germany (Brutto-Netto EStG),
 * France (Cadre/Non-Cadre + Barème IR), Spain (IRPF + SS 12/14 Pagas), UK (PAYE + NI).
 * Zero DOM / zero React dependencies.
 */

export type PayrollCountry = 'US' | 'DE' | 'FR' | 'ES' | 'UK';
export type RegimeOption = 'standard' | 'alt';
export type TakeHomeTab = 'paystub' | 'reverse' | 'raise' | 'curve';

export const PAYROLL_COUNTRIES: Record<
  PayrollCountry,
  { code: PayrollCountry; currency: string; symbol: string }
> = {
  US: { code: 'US', currency: 'USD', symbol: '$' },
  DE: { code: 'DE', currency: 'EUR', symbol: '€' },
  FR: { code: 'FR', currency: 'EUR', symbol: '€' },
  ES: { code: 'ES', currency: 'EUR', symbol: '€' },
  UK: { code: 'UK', currency: 'GBP', symbol: '£' },
};

export interface TakeHomeInput {
  country: PayrollCountry;
  regimeOption: RegimeOption;
  grossAnnual: number;
  pensionPct: number; // 401(k) / bAV / PER / Workplace Pension %
  preTaxBenefitsAnnual: number; // Health / HSA / Commuter annual pre-tax
  extraTaxPct: number; // US State Tax % | DE Church Tax % (8 or 9) | ES/FR/UK extra %
  targetMonthlyNet: number; // Tab 2 Reverse Net-to-Gross goal
  raiseAmount: number; // Tab 3 Raise / Bonus keep-rate test
}

export const TAKE_HOME_PRESETS: Record<PayrollCountry, TakeHomeInput> = {
  US: {
    country: 'US',
    regimeOption: 'standard', // Single
    grossAnnual: 85000,
    pensionPct: 6,
    preTaxBenefitsAnnual: 2400,
    extraTaxPct: 5, // State tax %
    targetMonthlyNet: 5500,
    raiseAmount: 10000,
  },
  DE: {
    country: 'DE',
    regimeOption: 'standard', // Steuerklasse I / IV
    grossAnnual: 60000,
    pensionPct: 2,
    preTaxBenefitsAnnual: 0,
    extraTaxPct: 0, // Church tax 0, 8, or 9% of Lohnsteuer
    targetMonthlyNet: 3500,
    raiseAmount: 6000,
  },
  FR: {
    country: 'FR',
    regimeOption: 'standard', // Cadre (25% cotisations)
    grossAnnual: 52000,
    pensionPct: 0,
    preTaxBenefitsAnnual: 0,
    extraTaxPct: 0,
    targetMonthlyNet: 3200,
    raiseAmount: 5000,
  },
  ES: {
    country: 'ES',
    regimeOption: 'alt', // 14 Pagas
    grossAnnual: 42000,
    pensionPct: 0,
    preTaxBenefitsAnnual: 0,
    extraTaxPct: 0,
    targetMonthlyNet: 2500,
    raiseAmount: 5000,
  },
  UK: {
    country: 'UK',
    regimeOption: 'standard', // England/Wales/NI PAYE
    grossAnnual: 55000,
    pensionPct: 5,
    preTaxBenefitsAnnual: 0,
    extraTaxPct: 0,
    targetMonthlyNet: 3500,
    raiseAmount: 10000,
  },
};

export interface PayCadenceRow {
  id: 'annual' | 'monthly12' | 'pagas14' | 'biweekly26' | 'weekly52' | 'hourly2080';
  gross: number;
  taxAndSocial: number;
  net: number;
}

export interface SalaryCurvePoint {
  grossAnnual: number;
  netAnnual: number;
  monthlyNet: number;
  keepRatePct: number;
  totalDeductionPct: number;
}

export interface TakeHomeResult {
  currency: string;
  symbol: string;
  grossAnnual: number;
  preTaxRetirement: number;
  preTaxBenefits: number;
  incomeTaxAnnual: number;
  extraTaxAnnual: number;
  socialSecurityAnnual: number;
  totalDeductionsAnnual: number;
  netAnnual: number;
  netMonthly12: number;
  netMonthly14: number;
  netBiweekly: number;
  netWeekly: number;
  effectiveTaxRatePct: number;
  effectiveSocialRatePct: number;
  totalDeductionRatePct: number;
  keepRatePct: number;

  // Pay-stub breakdown rows
  cadenceRows: PayCadenceRow[];

  // Tab 2: Reverse Net-to-Gross
  targetMonthlyNet: number;
  requiredGrossAnnual: number;
  requiredGrossMonthly: number;
  grossMultiplier: number;

  // Tab 3: Raise / Bonus Marginal Keep-Rate
  raiseAmount: number;
  raiseNetKept: number;
  raiseTaxAndSocial: number;
  raiseKeepRatePct: number;
  marginalEffectiveCutPct: number;

  // Tab 4 / SVG #2: Salary Keep-Rate Curve
  salaryCurve: SalaryCurvePoint[];
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

function applyBrackets(income: number, brackets: Array<[number, number]>): number {
  if (income <= 0) return 0;
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of brackets) {
    if (income <= prev) break;
    const taxable = Math.min(income, limit) - prev;
    tax += taxable * rate;
    prev = limit;
  }
  return tax;
}

interface CorePayrollBreakdown {
  preTaxRetirement: number;
  preTaxBenefits: number;
  incomeTaxAnnual: number;
  extraTaxAnnual: number;
  socialSecurityAnnual: number;
  netAnnual: number;
}

function computeCorePayroll(
  grossAnnual: number,
  country: PayrollCountry,
  regimeOption: RegimeOption,
  pensionPct: number,
  preTaxBenefitsAnnual: number,
  extraTaxPct: number
): CorePayrollBreakdown {
  const gross = Math.max(0, grossAnnual);
  const benefits = Math.min(gross * 0.4, Math.max(0, preTaxBenefitsAnnual));

  if (country === 'US') {
    const preTaxRetirement = Math.min(24500, gross * (pensionPct / 100));
    const isMarried = regimeOption === 'alt';
    const stdDed = isMarried ? 32200 : 16100;
    const federalTaxable = Math.max(0, gross - preTaxRetirement - benefits - stdDed);
    const brackets: Array<[number, number]> = isMarried
      ? [
          [24800, 0.1],
          [100800, 0.12],
          [211400, 0.22],
          [403550, 0.24],
          [512450, 0.32],
          [768700, 0.35],
          [Infinity, 0.37],
        ]
      : [
          [12400, 0.1],
          [50400, 0.12],
          [105700, 0.22],
          [201775, 0.24],
          [256225, 0.32],
          [640600, 0.35],
          [Infinity, 0.37],
        ];
    const incomeTaxAnnual = applyBrackets(federalTaxable, brackets);
    const stateTaxable = Math.max(0, gross - preTaxRetirement - benefits);
    const extraTaxAnnual = stateTaxable * (extraTaxPct / 100);

    // 2026 FICA: SS 6.2% up to $184,500 + Medicare 1.45% + 0.9% Addl over $200k/$250k
    const ficaWages = Math.max(0, gross - benefits);
    const ssTax = Math.min(ficaWages, 184500) * 0.062;
    const addlThresh = isMarried ? 250000 : 200000;
    const medTax = ficaWages * 0.0145 + Math.max(0, ficaWages - addlThresh) * 0.009;
    const socialSecurityAnnual = ssTax + medTax;

    const netAnnual = Math.max(
      0,
      gross - preTaxRetirement - benefits - incomeTaxAnnual - extraTaxAnnual - socialSecurityAnnual
    );
    return {
      preTaxRetirement,
      preTaxBenefits: benefits,
      incomeTaxAnnual,
      extraTaxAnnual,
      socialSecurityAnnual,
      netAnnual,
    };
  }

  if (country === 'DE') {
    const preTaxRetirement = Math.min(8112, gross * (pensionPct / 100));
    const svBase = Math.max(0, gross - Math.min(4056, preTaxRetirement));
    const rvAvBase = Math.min(svBase, 101400);
    const kvPvBase = Math.min(svBase, 69750);
    const socialSecurityAnnual =
      rvAvBase * (0.093 + 0.013) + kvPvBase * (0.0855 + 0.02);

    const isClass3 = regimeOption === 'alt';
    // Deductible social + €1,230 Werbungskostenpauschale
    const zve = Math.max(0, gross - preTaxRetirement - benefits - socialSecurityAnnual * 0.88 - 1230);
    const splitIncome = isClass3 ? zve / 2 : zve;

    // 2026 EStG §32a progressive approximation (Grundfreibetrag €12,348)
    let singleTax = 0;
    if (splitIncome <= 12348) {
      singleTax = 0;
    } else if (splitIncome <= 17799) {
      const span = splitIncome - 12348;
      const avgRate = 0.14 + 0.05 * (span / (17799 - 12348));
      singleTax = span * avgRate;
    } else if (splitIncome <= 69878) {
      const zone1 = (17799 - 12348) * 0.19;
      const span = splitIncome - 17799;
      const avgRate = 0.24 + 0.09 * (span / (69878 - 17799));
      singleTax = zone1 + span * avgRate;
    } else if (splitIncome <= 277825) {
      const zone12 = (17799 - 12348) * 0.19 + (69878 - 17799) * 0.33;
      singleTax = zone12 + (splitIncome - 69878) * 0.42;
    } else {
      const zone123 =
        (17799 - 12348) * 0.19 + (69878 - 17799) * 0.33 + (277825 - 69878) * 0.42;
      singleTax = zone123 + (splitIncome - 277825) * 0.45;
    }

    const incomeTaxAnnual = isClass3 ? singleTax * 2 : singleTax;
    // Soli (exempt up to €19,950 / €39,900 Lohnsteuer) + optional Kirchensteuer (% of Lohnsteuer)
    const soliThresh = isClass3 ? 39900 : 19950;
    const soli = incomeTaxAnnual > soliThresh ? Math.min(incomeTaxAnnual * 0.055, (incomeTaxAnnual - soliThresh) * 0.119) : 0;
    const kirchensteuer = incomeTaxAnnual * (extraTaxPct / 100);
    const extraTaxAnnual = soli + kirchensteuer;

    const netAnnual = Math.max(
      0,
      gross - preTaxRetirement - benefits - incomeTaxAnnual - extraTaxAnnual - socialSecurityAnnual
    );
    return {
      preTaxRetirement,
      preTaxBenefits: benefits,
      incomeTaxAnnual,
      extraTaxAnnual,
      socialSecurityAnnual,
      netAnnual,
    };
  }

  if (country === 'FR') {
    const isNonCadre = regimeOption === 'alt';
    const preTaxRetirement = gross * (pensionPct / 100);
    const cotRate = isNonCadre ? 0.22 : 0.25;
    const socialSecurityAnnual = gross * cotRate;
    const netAvantImpot = Math.max(0, gross - socialSecurityAnnual - benefits);
    // Net imposable (~1.03x for non-deductible CSG/CRDS) minus 10% abattement forfaitaire & PER
    const netImposable = Math.max(0, netAvantImpot * 1.03 * 0.9 - preTaxRetirement);
    const incomeTaxAnnual = applyBrackets(netImposable, [
      [11600, 0],
      [29579, 0.11],
      [84577, 0.3],
      [181917, 0.41],
      [Infinity, 0.45],
    ]);
    const extraTaxAnnual = gross * (extraTaxPct / 100);
    const netAnnual = Math.max(
      0,
      gross - preTaxRetirement - benefits - socialSecurityAnnual - incomeTaxAnnual - extraTaxAnnual
    );
    return {
      preTaxRetirement,
      preTaxBenefits: benefits,
      incomeTaxAnnual,
      extraTaxAnnual,
      socialSecurityAnnual,
      netAnnual,
    };
  }

  if (country === 'ES') {
    const preTaxRetirement = Math.min(1500, gross * (pensionPct / 100));
    // 2026 Spain employee Seguridad Social 6.47% capped at €58,914
    const socialSecurityAnnual = Math.min(gross, 58914) * 0.0647;
    const baseIrpf = Math.max(0, gross - socialSecurityAnnual - preTaxRetirement - benefits - 2000);
    const grossIrpf = applyBrackets(baseIrpf, [
      [12450, 0.19],
      [20200, 0.24],
      [35200, 0.3],
      [60000, 0.37],
      [300000, 0.45],
      [Infinity, 0.47],
    ]);
    // Minimum personal allowance €5,550 @ 19% = €1,054.50
    const incomeTaxAnnual = Math.max(0, grossIrpf - 1054.5);
    const extraTaxAnnual = baseIrpf * (extraTaxPct / 100);
    const netAnnual = Math.max(
      0,
      gross - preTaxRetirement - benefits - socialSecurityAnnual - incomeTaxAnnual - extraTaxAnnual
    );
    return {
      preTaxRetirement,
      preTaxBenefits: benefits,
      incomeTaxAnnual,
      extraTaxAnnual,
      socialSecurityAnnual,
      netAnnual,
    };
  }

  // UK 2026/27 PAYE
  const preTaxRetirement = Math.min(60000, gross * (pensionPct / 100));
  const adjustedNet = Math.max(0, gross - preTaxRetirement - benefits);
  // Personal Allowance £12,570 tapered £1 per £2 over £100,000
  const paReduction = Math.max(0, (adjustedNet - 100000) / 2);
  const personalAllowance = Math.max(0, 12570 - paReduction);
  const taxable = Math.max(0, adjustedNet - personalAllowance);

  const isScotland = regimeOption === 'alt';
  const incomeTaxAnnual = isScotland
    ? applyBrackets(taxable, [
        [2827, 0.19],
        [14921, 0.2],
        [31092, 0.21],
        [62430, 0.42],
        [112570, 0.45],
        [Infinity, 0.48],
      ])
    : applyBrackets(taxable, [
        [37700, 0.2],
        [112570, 0.4],
        [Infinity, 0.45],
      ]);

  // Class 1 Employee NI (8% £12,570-£50,270, 2% above)
  const niWages = Math.max(0, gross - preTaxRetirement);
  const niMain = Math.max(0, Math.min(niWages, 50270) - 12570) * 0.08;
  const niUpper = Math.max(0, niWages - 50270) * 0.02;
  const socialSecurityAnnual = niMain + niUpper;
  const extraTaxAnnual = Math.max(0, gross - 28470) * (extraTaxPct / 100);

  const netAnnual = Math.max(
    0,
    gross - preTaxRetirement - benefits - incomeTaxAnnual - extraTaxAnnual - socialSecurityAnnual
  );
  return {
    preTaxRetirement,
    preTaxBenefits: benefits,
    incomeTaxAnnual,
    extraTaxAnnual,
    socialSecurityAnnual,
    netAnnual,
  };
}

function solveGrossForTargetAnnualNet(
  targetNetAnnual: number,
  country: PayrollCountry,
  regimeOption: RegimeOption,
  pensionPct: number,
  preTaxBenefitsAnnual: number,
  extraTaxPct: number
): number {
  if (targetNetAnnual <= 0) return 0;
  let lo = targetNetAnnual;
  let hi = Math.max(targetNetAnnual * 3.5, 500000);
  while (
    computeCorePayroll(hi, country, regimeOption, pensionPct, preTaxBenefitsAnnual, extraTaxPct)
      .netAnnual < targetNetAnnual &&
    hi < 20_000_000
  ) {
    hi *= 2;
  }
  for (let i = 0; i < 42; i++) {
    const mid = (lo + hi) / 2;
    const net = computeCorePayroll(
      mid,
      country,
      regimeOption,
      pensionPct,
      preTaxBenefitsAnnual,
      extraTaxPct
    ).netAnnual;
    if (net < targetNetAnnual) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

const CURVE_SALARIES = [30000, 45000, 60000, 75000, 90000, 110000, 130000, 160000, 200000];

export function calculateTakeHomePay(raw: TakeHomeInput): TakeHomeResult {
  const meta = PAYROLL_COUNTRIES[raw.country] || PAYROLL_COUNTRIES.US;
  const grossAnnual = clamp(raw.grossAnnual, 0, 10_000_000);
  const pensionPct = clamp(raw.pensionPct, 0, 50);
  const preTaxBenefitsAnnual = clamp(raw.preTaxBenefitsAnnual, 0, 100_000);
  const extraTaxPct = clamp(raw.extraTaxPct, 0, 25);
  const targetMonthlyNet = clamp(raw.targetMonthlyNet, 0, 500_000);
  const raiseAmount = clamp(raw.raiseAmount, 0, 2_000_000);

  const core = computeCorePayroll(
    grossAnnual,
    meta.code,
    raw.regimeOption,
    pensionPct,
    preTaxBenefitsAnnual,
    extraTaxPct
  );

  const totalTax = core.incomeTaxAnnual + core.extraTaxAnnual;
  const totalDeductionsAnnual = grossAnnual - core.netAnnual;
  const effectiveTaxRatePct = grossAnnual > 0 ? (totalTax / grossAnnual) * 100 : 0;
  const effectiveSocialRatePct =
    grossAnnual > 0 ? (core.socialSecurityAnnual / grossAnnual) * 100 : 0;
  const totalDeductionRatePct =
    grossAnnual > 0 ? (totalDeductionsAnnual / grossAnnual) * 100 : 0;
  const keepRatePct = grossAnnual > 0 ? (core.netAnnual / grossAnnual) * 100 : 0;

  const netMonthly12 = core.netAnnual / 12;
  const netMonthly14 = core.netAnnual / 14;
  const netBiweekly = core.netAnnual / 26;
  const netWeekly = core.netAnnual / 52;

  const cadenceRows: PayCadenceRow[] = [
    { id: 'annual', gross: grossAnnual, taxAndSocial: totalDeductionsAnnual, net: core.netAnnual },
    { id: 'monthly12', gross: grossAnnual / 12, taxAndSocial: totalDeductionsAnnual / 12, net: netMonthly12 },
    { id: 'pagas14', gross: grossAnnual / 14, taxAndSocial: totalDeductionsAnnual / 14, net: netMonthly14 },
    { id: 'biweekly26', gross: grossAnnual / 26, taxAndSocial: totalDeductionsAnnual / 26, net: netBiweekly },
    { id: 'weekly52', gross: grossAnnual / 52, taxAndSocial: totalDeductionsAnnual / 52, net: netWeekly },
    { id: 'hourly2080', gross: grossAnnual / 2080, taxAndSocial: totalDeductionsAnnual / 2080, net: core.netAnnual / 2080 },
  ];

  // Reverse Net-to-Gross
  const requiredGrossAnnual = solveGrossForTargetAnnualNet(
    targetMonthlyNet * 12,
    meta.code,
    raw.regimeOption,
    pensionPct,
    preTaxBenefitsAnnual,
    extraTaxPct
  );
  const requiredGrossMonthly = requiredGrossAnnual / 12;
  const grossMultiplier =
    targetMonthlyNet > 0 ? requiredGrossAnnual / (targetMonthlyNet * 12) : 0;

  // Raise / Bonus marginal keep-rate
  const afterRaise = computeCorePayroll(
    grossAnnual + raiseAmount,
    meta.code,
    raw.regimeOption,
    pensionPct,
    preTaxBenefitsAnnual,
    extraTaxPct
  );
  const raiseNetKept = Math.max(0, afterRaise.netAnnual - core.netAnnual);
  const raiseTaxAndSocial = Math.max(0, raiseAmount - raiseNetKept);
  const raiseKeepRatePct = raiseAmount > 0 ? (raiseNetKept / raiseAmount) * 100 : 0;
  const marginalEffectiveCutPct = 100 - raiseKeepRatePct;

  // Salary Keep-Rate Curve
  const salaryCurve: SalaryCurvePoint[] = CURVE_SALARIES.map((g) => {
    const c = computeCorePayroll(
      g,
      meta.code,
      raw.regimeOption,
      pensionPct,
      preTaxBenefitsAnnual,
      extraTaxPct
    );
    const keep = g > 0 ? (c.netAnnual / g) * 100 : 0;
    return {
      grossAnnual: g,
      netAnnual: c.netAnnual,
      monthlyNet: c.netAnnual / 12,
      keepRatePct: keep,
      totalDeductionPct: 100 - keep,
    };
  });

  return {
    currency: meta.currency,
    symbol: meta.symbol,
    grossAnnual,
    preTaxRetirement: core.preTaxRetirement,
    preTaxBenefits: core.preTaxBenefits,
    incomeTaxAnnual: core.incomeTaxAnnual,
    extraTaxAnnual: core.extraTaxAnnual,
    socialSecurityAnnual: core.socialSecurityAnnual,
    totalDeductionsAnnual,
    netAnnual: core.netAnnual,
    netMonthly12,
    netMonthly14,
    netBiweekly,
    netWeekly,
    effectiveTaxRatePct,
    effectiveSocialRatePct,
    totalDeductionRatePct,
    keepRatePct,
    cadenceRows,
    targetMonthlyNet,
    requiredGrossAnnual,
    requiredGrossMonthly,
    grossMultiplier,
    raiseAmount,
    raiseNetKept,
    raiseTaxAndSocial,
    raiseKeepRatePct,
    marginalEffectiveCutPct,
    salaryCurve,
  };
}

function csvEscape(cell: string | number): string {
  const s = String(cell);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportTakeHomeCsv(
  result: TakeHomeResult,
  headers: [string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(csvEscape).join(',')];
  for (const pt of result.salaryCurve) {
    lines.push(
      [
        `${result.currency} ${pt.grossAnnual.toFixed(0)}`,
        pt.netAnnual.toFixed(2),
        pt.monthlyNet.toFixed(2),
        `${pt.keepRatePct.toFixed(1)}%`,
        `${pt.totalDeductionPct.toFixed(1)}%`,
      ]
        .map(csvEscape)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
