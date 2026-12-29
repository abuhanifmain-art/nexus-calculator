// ═══════════════════════════════════════════════════════════════════════════
// lib/utils/vatEngine.ts
// Pure, zero-dependency Global VAT / IVA / TVA / MwSt / GST Engine (2025/2026).
// Supports:
//  - 35 verified 2025/2026 Country VAT/GST jurisdictions (incl. FI 25.5%, EE 24%, SK 23%, RO 21%, CH 8.1%, IT 22%)
//  - 3 Modes: Add VAT (Net -> Gross), Remove/Reverse VAT (Gross -> Net), From VAT Amount (VAT -> Net & Gross)
//  - Quantity & Pre-VAT Trade Discount (EU VAT Directive / HMRC compliant)
//  - Exact Multiplier, Reverse VAT Fraction, and Subtraction-Error Diagnostics
//  - Multi-Line Mixed-Rate VAT Invoice Builder with Per-Rate Tax Return Rollup
//  - Excel-Ready UTF-8 BOM RFC-4180 CSV Exporter
// ═══════════════════════════════════════════════════════════════════════════

export type VatCalcMode = 'add' | 'remove' | 'from-vat';
export type InvoicePriceBasis = 'net' | 'gross';

export interface VatCountryPreset {
  code: string;
  name: string;
  currency: string;
  taxLabel: 'VAT' | 'MwSt' | 'TVA' | 'IVA' | 'GST';
  standardRate: number;
  reducedRates: number[];
}

export const VAT_COUNTRIES: VatCountryPreset[] = [
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', taxLabel: 'VAT', standardRate: 20, reducedRates: [5, 0] },
  { code: 'DE', name: 'Germany', currency: 'EUR', taxLabel: 'MwSt', standardRate: 19, reducedRates: [7, 0] },
  { code: 'FR', name: 'France', currency: 'EUR', taxLabel: 'TVA', standardRate: 20, reducedRates: [10, 5.5, 2.1, 0] },
  { code: 'ES', name: 'Spain', currency: 'EUR', taxLabel: 'IVA', standardRate: 21, reducedRates: [10, 4, 0] },
  { code: 'IT', name: 'Italy', currency: 'EUR', taxLabel: 'IVA', standardRate: 22, reducedRates: [10, 5, 4, 0] },
  { code: 'CH', name: 'Switzerland', currency: 'CHF', taxLabel: 'MwSt', standardRate: 8.1, reducedRates: [3.8, 2.6, 0] },
  { code: 'AT', name: 'Austria', currency: 'EUR', taxLabel: 'MwSt', standardRate: 20, reducedRates: [13, 10, 0] },
  { code: 'NL', name: 'Netherlands', currency: 'EUR', taxLabel: 'VAT', standardRate: 21, reducedRates: [9, 0] },
  { code: 'BE', name: 'Belgium', currency: 'EUR', taxLabel: 'TVA', standardRate: 21, reducedRates: [12, 6, 0] },
  { code: 'IE', name: 'Ireland', currency: 'EUR', taxLabel: 'VAT', standardRate: 23, reducedRates: [13.5, 9, 4.8, 0] },
  { code: 'PT', name: 'Portugal', currency: 'EUR', taxLabel: 'IVA', standardRate: 23, reducedRates: [13, 6, 0] },
  { code: 'PL', name: 'Poland', currency: 'PLN', taxLabel: 'VAT', standardRate: 23, reducedRates: [8, 5, 0] },
  { code: 'SE', name: 'Sweden', currency: 'SEK', taxLabel: 'VAT', standardRate: 25, reducedRates: [12, 6, 0] },
  { code: 'DK', name: 'Denmark', currency: 'DKK', taxLabel: 'VAT', standardRate: 25, reducedRates: [0] },
  { code: 'FI', name: 'Finland', currency: 'EUR', taxLabel: 'VAT', standardRate: 25.5, reducedRates: [14, 10, 0] },
  { code: 'EE', name: 'Estonia', currency: 'EUR', taxLabel: 'VAT', standardRate: 24, reducedRates: [9, 0] },
  { code: 'SK', name: 'Slovakia', currency: 'EUR', taxLabel: 'VAT', standardRate: 23, reducedRates: [19, 5, 0] },
  { code: 'RO', name: 'Romania', currency: 'RON', taxLabel: 'VAT', standardRate: 21, reducedRates: [11, 0] },
  { code: 'HU', name: 'Hungary', currency: 'HUF', taxLabel: 'VAT', standardRate: 27, reducedRates: [18, 5, 0] },
  { code: 'GR', name: 'Greece', currency: 'EUR', taxLabel: 'VAT', standardRate: 24, reducedRates: [13, 6, 0] },
  { code: 'CZ', name: 'Czechia', currency: 'CZK', taxLabel: 'VAT', standardRate: 21, reducedRates: [12, 0] },
  { code: 'LU', name: 'Luxembourg', currency: 'EUR', taxLabel: 'TVA', standardRate: 17, reducedRates: [14, 8, 3, 0] },
  { code: 'NO', name: 'Norway', currency: 'NOK', taxLabel: 'VAT', standardRate: 25, reducedRates: [15, 12, 0] },
  { code: 'AU', name: 'Australia', currency: 'AUD', taxLabel: 'GST', standardRate: 10, reducedRates: [0] },
  { code: 'NZ', name: 'New Zealand', currency: 'NZD', taxLabel: 'GST', standardRate: 15, reducedRates: [0] },
  { code: 'CA', name: 'Canada (Federal GST)', currency: 'CAD', taxLabel: 'GST', standardRate: 5, reducedRates: [13, 15, 0] },
  { code: 'SG', name: 'Singapore', currency: 'SGD', taxLabel: 'GST', standardRate: 9, reducedRates: [0] },
  { code: 'JP', name: 'Japan', currency: 'JPY', taxLabel: 'VAT', standardRate: 10, reducedRates: [8, 0] },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED', taxLabel: 'VAT', standardRate: 5, reducedRates: [0] },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR', taxLabel: 'VAT', standardRate: 15, reducedRates: [0] },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR', taxLabel: 'VAT', standardRate: 15, reducedRates: [0] },
  { code: 'MX', name: 'Mexico', currency: 'MXN', taxLabel: 'IVA', standardRate: 16, reducedRates: [8, 0] },
  { code: 'CO', name: 'Colombia', currency: 'COP', taxLabel: 'IVA', standardRate: 19, reducedRates: [5, 0] },
  { code: 'CL', name: 'Chile', currency: 'CLP', taxLabel: 'IVA', standardRate: 19, reducedRates: [0] },
  { code: 'AR', name: 'Argentina', currency: 'ARS', taxLabel: 'IVA', standardRate: 21, reducedRates: [10.5, 27, 0] },
];

export function getDefaultCountryForLocale(locale: string): VatCountryPreset {
  const code = locale === 'de' ? 'DE' : locale === 'es' ? 'ES' : locale === 'fr' ? 'FR' : 'GB';
  return VAT_COUNTRIES.find((c) => c.code === code) || VAT_COUNTRIES[0];
}

export function getVatCountryByCode(code: string | null | undefined): VatCountryPreset | undefined {
  if (!code) return undefined;
  const upper = code.trim().toUpperCase();
  const normalized = upper === 'UK' ? 'GB' : upper;
  return VAT_COUNTRIES.find((c) => c.code === normalized);
}

export interface SingleVatInput {
  mode: VatCalcMode;
  amount: number;
  vatRate: number; // % e.g. 20
  quantity?: number;
  discountPct?: number; // 0..100 applied before VAT
}

export interface SingleVatResult {
  valid: boolean;
  mode: VatCalcMode;
  vatRate: number;
  quantity: number;
  discountPct: number;
  subtotalBeforeDiscount: number;
  discountAmount: number;
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
  unitNet: number;
  unitVat: number;
  unitGross: number;
  multiplier: number; // 1 + r/100
  vatFractionOfGrossPct: number; // (r / (100 + r)) * 100
  netSharePct: number; // guaranteed finite 0..100
  vatSharePct: number; // guaranteed finite 0..100
  naiveSubtractionError: number; // difference between naive (Gross * r) and true VAT
  zeroRateFromVatWarning: boolean;
}

function clampFinite(val: number | undefined, min = 0, max = 1e12): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

export function calculateSingleVat(input: SingleVatInput): SingleVatResult {
  const amount = clampFinite(input.amount, 0, 1e12);
  const vatRate = clampFinite(input.vatRate, 0, 100);
  const quantity = Math.max(1, clampFinite(input.quantity ?? 1, 1, 1e6));
  const discountPct = clampFinite(input.discountPct ?? 0, 0, 100);
  const multiplier = 1 + vatRate / 100;
  const vatFractionOfGrossPct = vatRate > 0 ? (vatRate / (100 + vatRate)) * 100 : 0;

  let subtotalBeforeDiscount = 0;
  let discountAmount = 0;
  let netAmount = 0;
  let vatAmount = 0;
  let grossAmount = 0;
  let zeroRateFromVatWarning = false;

  if (input.mode === 'add') {
    subtotalBeforeDiscount = amount * quantity;
    discountAmount = subtotalBeforeDiscount * (discountPct / 100);
    netAmount = subtotalBeforeDiscount - discountAmount;
    vatAmount = netAmount * (vatRate / 100);
    grossAmount = netAmount + vatAmount;
  } else if (input.mode === 'remove') {
    subtotalBeforeDiscount = amount * quantity;
    discountAmount = subtotalBeforeDiscount * (discountPct / 100);
    grossAmount = subtotalBeforeDiscount - discountAmount;
    netAmount = multiplier > 0 ? grossAmount / multiplier : grossAmount;
    vatAmount = grossAmount - netAmount;
  } else {
    // 'from-vat': input amount is the known VAT tax amount
    subtotalBeforeDiscount = amount * quantity;
    discountAmount = 0;
    vatAmount = subtotalBeforeDiscount;
    if (vatRate <= 0) {
      zeroRateFromVatWarning = vatAmount > 0;
      netAmount = 0;
      grossAmount = 0;
    } else {
      netAmount = vatAmount / (vatRate / 100);
      grossAmount = netAmount + vatAmount;
    }
  }

  const netSharePct = grossAmount > 0 ? Math.max(0, Math.min(100, (netAmount / grossAmount) * 100)) : 100;
  const vatSharePct = grossAmount > 0 ? Math.max(0, Math.min(100, 100 - netSharePct)) : 0;
  const naiveVat = grossAmount * (vatRate / 100);
  const naiveSubtractionError = Math.max(0, naiveVat - vatAmount);

  return {
    valid: grossAmount > 0 || (vatRate === 0 && netAmount > 0),
    mode: input.mode,
    vatRate,
    quantity,
    discountPct,
    subtotalBeforeDiscount,
    discountAmount,
    netAmount,
    vatAmount,
    grossAmount,
    unitNet: netAmount / quantity,
    unitVat: vatAmount / quantity,
    unitGross: grossAmount / quantity,
    multiplier,
    vatFractionOfGrossPct,
    netSharePct,
    vatSharePct,
    naiveSubtractionError,
    zeroRateFromVatWarning,
  };
}

export interface VatInvoiceLineInput {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
}

export interface VatInvoiceLineResult extends VatInvoiceLineInput {
  netTotal: number;
  vatTotal: number;
  grossTotal: number;
}

export interface VatRateGroupSummary {
  ratePct: number;
  lineCount: number;
  netSubtotal: number;
  vatSubtotal: number;
  grossSubtotal: number;
}

export interface VatInvoiceResult {
  priceBasis: InvoicePriceBasis;
  lines: VatInvoiceLineResult[];
  rateBreakdown: VatRateGroupSummary[];
  totalNet: number;
  totalVat: number;
  totalGross: number;
  effectiveVatRatePct: number;
}

export function calculateVatInvoice(
  rawLines: VatInvoiceLineInput[],
  priceBasis: InvoicePriceBasis
): VatInvoiceResult {
  const rateMap = new Map<number, VatRateGroupSummary>();
  let totalNet = 0;
  let totalVat = 0;
  let totalGross = 0;

  const lines: VatInvoiceLineResult[] = rawLines.map((ln) => {
    const qty = clampFinite(ln.quantity, 0, 1e6);
    const unitPrice = clampFinite(ln.unitPrice, 0, 1e11);
    const rate = clampFinite(ln.vatRate, 0, 100);
    const lineRaw = qty * unitPrice;

    let netTotal = 0;
    let vatTotal = 0;
    let grossTotal = 0;

    if (priceBasis === 'net') {
      netTotal = lineRaw;
      vatTotal = netTotal * (rate / 100);
      grossTotal = netTotal + vatTotal;
    } else {
      grossTotal = lineRaw;
      netTotal = grossTotal / (1 + rate / 100);
      vatTotal = grossTotal - netTotal;
    }

    totalNet += netTotal;
    totalVat += vatTotal;
    totalGross += grossTotal;

    const rateKey = Number(rate.toFixed(2));
    const existing = rateMap.get(rateKey);
    if (!existing) {
      rateMap.set(rateKey, {
        ratePct: rateKey,
        lineCount: 1,
        netSubtotal: netTotal,
        vatSubtotal: vatTotal,
        grossSubtotal: grossTotal,
      });
    } else {
      existing.lineCount += 1;
      existing.netSubtotal += netTotal;
      existing.vatSubtotal += vatTotal;
      existing.grossSubtotal += grossTotal;
    }

    return {
      ...ln,
      quantity: qty,
      unitPrice,
      vatRate: rate,
      netTotal,
      vatTotal,
      grossTotal,
    };
  });

  const rateBreakdown = Array.from(rateMap.values()).sort((a, b) => b.ratePct - a.ratePct);
  const effectiveVatRatePct = totalNet > 0 ? (totalVat / totalNet) * 100 : 0;

  return {
    priceBasis,
    lines,
    rateBreakdown,
    totalNet,
    totalVat,
    totalGross,
    effectiveVatRatePct,
  };
}

function escapeCsvCell(val: string): string {
  if (/[",\n\r]/.test(val)) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

/**
 * Generates an Excel-friendly UTF-8 BOM RFC-4180 CSV of a multi-line VAT invoice + rate summary.
 */
export function buildVatInvoiceCsv(invoice: VatInvoiceResult, currencyCode: string): string {
  const cur = currencyCode.toUpperCase();
  const header = [
    'Item',
    'Qty',
    `Unit Price (${cur} ${invoice.priceBasis === 'net' ? 'Net' : 'Gross'})`,
    'VAT Rate (%)',
    `Net Total (${cur})`,
    `VAT Amount (${cur})`,
    `Gross Total (${cur})`,
  ].join(',');

  const itemRows = invoice.lines.map((l, idx) =>
    [
      escapeCsvCell(l.description.trim() || `Item ${idx + 1}`),
      l.quantity,
      l.unitPrice.toFixed(2),
      l.vatRate.toFixed(2),
      l.netTotal.toFixed(2),
      l.vatTotal.toFixed(2),
      l.grossTotal.toFixed(2),
    ].join(',')
  );

  const summaryRows = [
    '',
    'VAT Rate Summary',
    `VAT Rate (%),Items,Net Subtotal (${cur}),VAT Subtotal (${cur}),Gross Subtotal (${cur})`,
    ...invoice.rateBreakdown.map((g) =>
      [
        `${g.ratePct.toFixed(2)}%`,
        g.lineCount,
        g.netSubtotal.toFixed(2),
        g.vatSubtotal.toFixed(2),
        g.grossSubtotal.toFixed(2),
      ].join(',')
    ),
    [
      'TOTAL',
      invoice.lines.length,
      invoice.totalNet.toFixed(2),
      invoice.totalVat.toFixed(2),
      invoice.totalGross.toFixed(2),
    ].join(','),
  ];

  return '\uFEFF' + [header, ...itemRows, ...summaryRows].join('\n');
}

export interface VatReturnInput {
  taxableSalesNet: number;
  outputVatRatePct: number;
  deductiblePurchasesNet: number;
  inputVatRatePct: number;
  reverseChargePurchasesNet: number;
}

export interface VatReturnResult {
  taxableSalesNet: number;
  outputVatCollected: number;
  grossSalesCollected: number;
  deductiblePurchasesNet: number;
  inputVatPaid: number;
  grossPurchasesPaid: number;
  netVatPayable: number; // positive = owe tax authority, negative = refund due
  isRefundDue: boolean;
  valueAddedNet: number;
  reverseChargeCashFlowSaved: number;
}

export function calculateVatReturn(raw: VatReturnInput): VatReturnResult {
  const taxableSalesNet = clampFinite(raw.taxableSalesNet, 0, 1e12);
  const outputVatRatePct = clampFinite(raw.outputVatRatePct, 0, 100);
  const deductiblePurchasesNet = clampFinite(raw.deductiblePurchasesNet, 0, 1e12);
  const inputVatRatePct = clampFinite(raw.inputVatRatePct, 0, 100);
  const reverseChargePurchasesNet = clampFinite(raw.reverseChargePurchasesNet, 0, 1e12);

  const outputVatCollected = taxableSalesNet * (outputVatRatePct / 100);
  const grossSalesCollected = taxableSalesNet + outputVatCollected;
  const inputVatPaid = deductiblePurchasesNet * (inputVatRatePct / 100);
  const grossPurchasesPaid = deductiblePurchasesNet + inputVatPaid;
  const netVatPayable = outputVatCollected - inputVatPaid;
  const valueAddedNet = taxableSalesNet - deductiblePurchasesNet;
  const reverseChargeCashFlowSaved = reverseChargePurchasesNet * (outputVatRatePct / 100);

  return {
    taxableSalesNet,
    outputVatCollected,
    grossSalesCollected,
    deductiblePurchasesNet,
    inputVatPaid,
    grossPurchasesPaid,
    netVatPayable,
    isRefundDue: netVatPayable < 0,
    valueAddedNet,
    reverseChargeCashFlowSaved,
  };
}

export const GLOBAL_VAT_BENCHMARKS: Array<{ code: string; label: string; rate: number }> = [
  { code: 'CH', label: 'CH', rate: 8.1 },
  { code: 'AU', label: 'AU', rate: 10 },
  { code: 'MX', label: 'MX', rate: 16 },
  { code: 'DE', label: 'DE', rate: 19 },
  { code: 'GB', label: 'UK', rate: 20 },
  { code: 'FR', label: 'FR', rate: 20 },
  { code: 'ES', label: 'ES', rate: 21 },
  { code: 'IE', label: 'IE', rate: 23 },
  { code: 'FI', label: 'FI', rate: 25.5 },
  { code: 'HU', label: 'HU', rate: 27 },
];
