export type RegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type CurrencyCode = 'USD' | 'EUR';
export type SalesTaxMode = 'single' | 'receipt' | 'reverse_rate' | 'compare';
export type CalcDirection = 'add' | 'extract';

export interface UsStateTax2026 {
  code: string;
  name: string;
  stateRate: number;
  avgLocalRate: number;
  combinedRate: number;
  groceryExempt: boolean;
  noStateTax: boolean;
}

// Tax Foundation 2026 State & Average Local Sales Tax Rates (50 States + DC)
export const US_STATES_2026: UsStateTax2026[] = [
  { code: 'AL', name: 'Alabama', stateRate: 4.0, avgLocalRate: 5.29, combinedRate: 9.29, groceryExempt: false, noStateTax: false },
  { code: 'AK', name: 'Alaska', stateRate: 0.0, avgLocalRate: 1.82, combinedRate: 1.82, groceryExempt: true, noStateTax: true },
  { code: 'AZ', name: 'Arizona', stateRate: 5.6, avgLocalRate: 2.78, combinedRate: 8.38, groceryExempt: true, noStateTax: false },
  { code: 'AR', name: 'Arkansas', stateRate: 6.5, avgLocalRate: 2.95, combinedRate: 9.45, groceryExempt: false, noStateTax: false },
  { code: 'CA', name: 'California', stateRate: 7.25, avgLocalRate: 1.6, combinedRate: 8.85, groceryExempt: true, noStateTax: false },
  { code: 'CO', name: 'Colorado', stateRate: 2.9, avgLocalRate: 4.91, combinedRate: 7.81, groceryExempt: true, noStateTax: false },
  { code: 'CT', name: 'Connecticut', stateRate: 6.35, avgLocalRate: 0.0, combinedRate: 6.35, groceryExempt: true, noStateTax: false },
  { code: 'DE', name: 'Delaware', stateRate: 0.0, avgLocalRate: 0.0, combinedRate: 0.0, groceryExempt: true, noStateTax: true },
  { code: 'DC', name: 'District of Columbia', stateRate: 6.0, avgLocalRate: 0.0, combinedRate: 6.0, groceryExempt: true, noStateTax: false },
  { code: 'FL', name: 'Florida', stateRate: 6.0, avgLocalRate: 1.0, combinedRate: 7.0, groceryExempt: true, noStateTax: false },
  { code: 'GA', name: 'Georgia', stateRate: 4.0, avgLocalRate: 3.38, combinedRate: 7.38, groceryExempt: true, noStateTax: false },
  { code: 'HI', name: 'Hawaii', stateRate: 4.0, avgLocalRate: 0.5, combinedRate: 4.5, groceryExempt: false, noStateTax: false },
  { code: 'ID', name: 'Idaho', stateRate: 6.0, avgLocalRate: 0.03, combinedRate: 6.03, groceryExempt: false, noStateTax: false },
  { code: 'IL', name: 'Illinois', stateRate: 6.25, avgLocalRate: 2.61, combinedRate: 8.86, groceryExempt: false, noStateTax: false },
  { code: 'IN', name: 'Indiana', stateRate: 7.0, avgLocalRate: 0.0, combinedRate: 7.0, groceryExempt: true, noStateTax: false },
  { code: 'IA', name: 'Iowa', stateRate: 6.0, avgLocalRate: 0.94, combinedRate: 6.94, groceryExempt: true, noStateTax: false },
  { code: 'KS', name: 'Kansas', stateRate: 6.5, avgLocalRate: 2.19, combinedRate: 8.69, groceryExempt: true, noStateTax: false },
  { code: 'KY', name: 'Kentucky', stateRate: 6.0, avgLocalRate: 0.0, combinedRate: 6.0, groceryExempt: true, noStateTax: false },
  { code: 'LA', name: 'Louisiana', stateRate: 5.0, avgLocalRate: 5.11, combinedRate: 10.11, groceryExempt: true, noStateTax: false },
  { code: 'ME', name: 'Maine', stateRate: 5.5, avgLocalRate: 0.0, combinedRate: 5.5, groceryExempt: true, noStateTax: false },
  { code: 'MD', name: 'Maryland', stateRate: 6.0, avgLocalRate: 0.0, combinedRate: 6.0, groceryExempt: true, noStateTax: false },
  { code: 'MA', name: 'Massachusetts', stateRate: 6.25, avgLocalRate: 0.0, combinedRate: 6.25, groceryExempt: true, noStateTax: false },
  { code: 'MI', name: 'Michigan', stateRate: 6.0, avgLocalRate: 0.0, combinedRate: 6.0, groceryExempt: true, noStateTax: false },
  { code: 'MN', name: 'Minnesota', stateRate: 6.875, avgLocalRate: 1.17, combinedRate: 8.045, groceryExempt: true, noStateTax: false },
  { code: 'MS', name: 'Mississippi', stateRate: 7.0, avgLocalRate: 0.06, combinedRate: 7.06, groceryExempt: false, noStateTax: false },
  { code: 'MO', name: 'Missouri', stateRate: 4.225, avgLocalRate: 4.16, combinedRate: 8.385, groceryExempt: false, noStateTax: false },
  { code: 'MT', name: 'Montana', stateRate: 0.0, avgLocalRate: 0.0, combinedRate: 0.0, groceryExempt: true, noStateTax: true },
  { code: 'NE', name: 'Nebraska', stateRate: 5.5, avgLocalRate: 1.47, combinedRate: 6.97, groceryExempt: true, noStateTax: false },
  { code: 'NV', name: 'Nevada', stateRate: 6.85, avgLocalRate: 1.39, combinedRate: 8.24, groceryExempt: true, noStateTax: false },
  { code: 'NH', name: 'New Hampshire', stateRate: 0.0, avgLocalRate: 0.0, combinedRate: 0.0, groceryExempt: true, noStateTax: true },
  { code: 'NJ', name: 'New Jersey', stateRate: 6.625, avgLocalRate: -0.02, combinedRate: 6.605, groceryExempt: true, noStateTax: false },
  { code: 'NM', name: 'New Mexico', stateRate: 4.875, avgLocalRate: 2.74, combinedRate: 7.615, groceryExempt: true, noStateTax: false },
  { code: 'NY', name: 'New York', stateRate: 4.0, avgLocalRate: 4.53, combinedRate: 8.53, groceryExempt: true, noStateTax: false },
  { code: 'NC', name: 'North Carolina', stateRate: 4.75, avgLocalRate: 2.25, combinedRate: 7.0, groceryExempt: true, noStateTax: false },
  { code: 'ND', name: 'North Dakota', stateRate: 5.0, avgLocalRate: 2.04, combinedRate: 7.04, groceryExempt: true, noStateTax: false },
  { code: 'OH', name: 'Ohio', stateRate: 5.75, avgLocalRate: 1.49, combinedRate: 7.24, groceryExempt: true, noStateTax: false },
  { code: 'OK', name: 'Oklahoma', stateRate: 4.5, avgLocalRate: 4.49, combinedRate: 8.99, groceryExempt: true, noStateTax: false },
  { code: 'OR', name: 'Oregon', stateRate: 0.0, avgLocalRate: 0.0, combinedRate: 0.0, groceryExempt: true, noStateTax: true },
  { code: 'PA', name: 'Pennsylvania', stateRate: 6.0, avgLocalRate: 0.34, combinedRate: 6.34, groceryExempt: true, noStateTax: false },
  { code: 'RI', name: 'Rhode Island', stateRate: 7.0, avgLocalRate: 0.0, combinedRate: 7.0, groceryExempt: true, noStateTax: false },
  { code: 'SC', name: 'South Carolina', stateRate: 6.0, avgLocalRate: 1.5, combinedRate: 7.5, groceryExempt: true, noStateTax: false },
  { code: 'SD', name: 'South Dakota', stateRate: 4.2, avgLocalRate: 1.91, combinedRate: 6.11, groceryExempt: false, noStateTax: false },
  { code: 'TN', name: 'Tennessee', stateRate: 7.0, avgLocalRate: 2.55, combinedRate: 9.55, groceryExempt: false, noStateTax: false },
  { code: 'TX', name: 'Texas', stateRate: 6.25, avgLocalRate: 1.95, combinedRate: 8.2, groceryExempt: true, noStateTax: false },
  { code: 'UT', name: 'Utah', stateRate: 6.1, avgLocalRate: 1.15, combinedRate: 7.25, groceryExempt: false, noStateTax: false },
  { code: 'VT', name: 'Vermont', stateRate: 6.0, avgLocalRate: 0.36, combinedRate: 6.36, groceryExempt: true, noStateTax: false },
  { code: 'VA', name: 'Virginia', stateRate: 5.3, avgLocalRate: 0.47, combinedRate: 5.77, groceryExempt: false, noStateTax: false },
  { code: 'WA', name: 'Washington', stateRate: 6.5, avgLocalRate: 2.93, combinedRate: 9.43, groceryExempt: true, noStateTax: false },
  { code: 'WV', name: 'West Virginia', stateRate: 6.0, avgLocalRate: 0.57, combinedRate: 6.57, groceryExempt: true, noStateTax: false },
  { code: 'WI', name: 'Wisconsin', stateRate: 5.0, avgLocalRate: 0.7, combinedRate: 5.7, groceryExempt: true, noStateTax: false },
  { code: 'WY', name: 'Wyoming', stateRate: 4.0, avgLocalRate: 1.44, combinedRate: 5.44, groceryExempt: true, noStateTax: false },
];

export interface ReceiptLineItem {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
  taxRatePct: number;
}

export interface SalesTaxInput {
  region: RegionCode;
  currency: CurrencyCode;
  direction: CalcDirection;
  amount: number;
  selectedUsState: string;
  stateRatePct: number;
  localRatePct: number;
  preTaxDiscountPct: number;
  postTaxCoupon: number;
  // Reverse effective rate finder
  knownNetPrice: number;
  knownGrossPaid: number;
  // Multi-item receipt
  receiptPricesIncludeTax: boolean;
  items: ReceiptLineItem[];
}

export interface SingleTaxResult {
  combinedRatePct: number;
  originalAmount: number;
  discountAmount: number;
  netPrice: number;
  stateTaxAmount: number;
  localTaxAmount: number;
  totalTaxAmount: number;
  grossPrice: number;
  postTaxCouponApplied: number;
  finalPayable: number;
  taxShareOfGrossPct: number;
  // Reverse-trap comparison: error if someone naively does gross * (1 - r) instead of gross / (1 + r)
  naiveReverseErrorAmount: number;
}

export interface ComputedReceiptItem {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
  taxRatePct: number;
  netTotal: number;
  taxAmount: number;
  grossTotal: number;
}

export interface TaxTierSummary {
  taxRatePct: number;
  netTotal: number;
  taxAmount: number;
  grossTotal: number;
}

export interface ReceiptResult {
  items: ComputedReceiptItem[];
  tiers: TaxTierSummary[];
  subtotalNet: number;
  totalTax: number;
  grandTotal: number;
  blendedEffectiveRatePct: number;
}

export interface ReverseRateResult {
  valid: boolean;
  impliedTaxAmount: number;
  effectiveTaxRatePct: number;
  taxShareOfGrossPct: number;
}

export interface JurisdictionCompareRow {
  label: string;
  code: string;
  ratePct: number;
  taxAmount: number;
  grossTotal: number;
  deltaVsCheapest: number;
}

export interface SalesTaxResult {
  single: SingleTaxResult;
  receipt: ReceiptResult;
  reverseRate: ReverseRateResult;
  compare: JurisdictionCompareRow[];
}

export interface RegionalPreset {
  region: RegionCode;
  currency: CurrencyCode;
  quickRates: { label: string; stateRate: number; localRate: number }[];
  input: SalesTaxInput;
}

export const REGIONAL_PRESETS: Record<RegionCode, RegionalPreset> = {
  US: {
    region: 'US',
    currency: 'USD',
    quickRates: [
      { label: 'OR 0%', stateRate: 0, localRate: 0 },
      { label: 'FL 7.0%', stateRate: 6.0, localRate: 1.0 },
      { label: 'TX 8.2%', stateRate: 6.25, localRate: 1.95 },
      { label: 'CA 8.85%', stateRate: 7.25, localRate: 1.6 },
      { label: 'LA 10.11%', stateRate: 5.0, localRate: 5.11 },
    ],
    input: {
      region: 'US',
      currency: 'USD',
      direction: 'add',
      amount: 250,
      selectedUsState: 'TX',
      stateRatePct: 6.25,
      localRatePct: 1.95,
      preTaxDiscountPct: 0,
      postTaxCoupon: 0,
      knownNetPrice: 100,
      knownGrossPaid: 108.2,
      receiptPricesIncludeTax: false,
      items: [
        { id: 'it-1', name: 'Wireless Headphones', qty: 1, unitPrice: 199, taxRatePct: 8.2 },
        { id: 'it-2', name: 'Groceries (Exempt)', qty: 1, unitPrice: 48, taxRatePct: 0 },
        { id: 'it-3', name: 'USB-C Cable', qty: 2, unitPrice: 9, taxRatePct: 8.2 },
      ],
    },
  },
  DE: {
    region: 'DE',
    currency: 'EUR',
    quickRates: [
      { label: '0 % PV', stateRate: 0, localRate: 0 },
      { label: '7 % Speisen', stateRate: 7, localRate: 0 },
      { label: '19 % Regel', stateRate: 19, localRate: 0 },
      { label: 'AT 20 %', stateRate: 20, localRate: 0 },
      { label: 'CH 8,1 %', stateRate: 8.1, localRate: 0 },
    ],
    input: {
      region: 'DE',
      currency: 'EUR',
      direction: 'add',
      amount: 250,
      selectedUsState: 'TX',
      stateRatePct: 19,
      localRatePct: 0,
      preTaxDiscountPct: 0,
      postTaxCoupon: 0,
      knownNetPrice: 100,
      knownGrossPaid: 119,
      receiptPricesIncludeTax: true,
      items: [
        { id: 'it-1', name: 'Restaurant Speisen (7 % ab 2026)', qty: 1, unitPrice: 65, taxRatePct: 7 },
        { id: 'it-2', name: 'Getränke (19 %)', qty: 1, unitPrice: 24, taxRatePct: 19 },
        { id: 'it-3', name: 'Fachbuch (7 %)', qty: 1, unitPrice: 28, taxRatePct: 7 },
      ],
    },
  },
  FR: {
    region: 'FR',
    currency: 'EUR',
    quickRates: [
      { label: '2,1 % Presse', stateRate: 2.1, localRate: 0 },
      { label: '5,5 % Alim.', stateRate: 5.5, localRate: 0 },
      { label: '10 % Resto', stateRate: 10, localRate: 0 },
      { label: '20 % Normal', stateRate: 20, localRate: 0 },
      { label: 'QC 14,975 %', stateRate: 5.0, localRate: 9.975 },
    ],
    input: {
      region: 'FR',
      currency: 'EUR',
      direction: 'add',
      amount: 250,
      selectedUsState: 'TX',
      stateRatePct: 20,
      localRatePct: 0,
      preTaxDiscountPct: 0,
      postTaxCoupon: 0,
      knownNetPrice: 100,
      knownGrossPaid: 120,
      receiptPricesIncludeTax: true,
      items: [
        { id: 'it-1', name: 'Équipement pro (20 %)', qty: 1, unitPrice: 180, taxRatePct: 20 },
        { id: 'it-2', name: 'Repas restaurant (10 %)', qty: 1, unitPrice: 45, taxRatePct: 10 },
        { id: 'it-3', name: 'Alimentation / Livre (5,5 %)', qty: 1, unitPrice: 35, taxRatePct: 5.5 },
      ],
    },
  },
  ES: {
    region: 'ES',
    currency: 'EUR',
    quickRates: [
      { label: '4 % Básicos', stateRate: 4, localRate: 0 },
      { label: '7 % IGIC', stateRate: 7, localRate: 0 },
      { label: '10 % Reduc.', stateRate: 10, localRate: 0 },
      { label: '21 % General', stateRate: 21, localRate: 0 },
      { label: 'MX 16 %', stateRate: 16, localRate: 0 },
    ],
    input: {
      region: 'ES',
      currency: 'EUR',
      direction: 'add',
      amount: 250,
      selectedUsState: 'TX',
      stateRatePct: 21,
      localRatePct: 0,
      preTaxDiscountPct: 0,
      postTaxCoupon: 0,
      knownNetPrice: 100,
      knownGrossPaid: 121,
      receiptPricesIncludeTax: true,
      items: [
        { id: 'it-1', name: 'Electrónica (21 % IVA)', qty: 1, unitPrice: 180, taxRatePct: 21 },
        { id: 'it-2', name: 'Hostelería (10 % IVA)', qty: 1, unitPrice: 45, taxRatePct: 10 },
        { id: 'it-3', name: 'Alimentos básicos (4 % IVA)', qty: 1, unitPrice: 30, taxRatePct: 4 },
      ],
    },
  },
};

export function localeToRegion(locale: string): RegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function calculateSalesTax(raw: SalesTaxInput): SalesTaxResult {
  const amount = clamp(raw.amount, 0, 1_000_000_000);
  const stateRatePct = clamp(raw.stateRatePct, 0, 50);
  const localRatePct = clamp(raw.localRatePct, 0, 25);
  const combinedRatePct = stateRatePct + localRatePct;
  const rTotal = combinedRatePct / 100;
  const preTaxDiscountPct = clamp(raw.preTaxDiscountPct, 0, 100);
  const postTaxCoupon = clamp(raw.postTaxCoupon, 0, 1_000_000_000);

  let discountAmount = 0;
  let netPrice = 0;
  let stateTaxAmount = 0;
  let localTaxAmount = 0;
  let totalTaxAmount = 0;
  let grossPrice = 0;

  if (raw.direction === 'add') {
    discountAmount = amount * (preTaxDiscountPct / 100);
    netPrice = Math.max(0, amount - discountAmount);
    stateTaxAmount = netPrice * (stateRatePct / 100);
    localTaxAmount = netPrice * (localRatePct / 100);
    totalTaxAmount = stateTaxAmount + localTaxAmount;
    grossPrice = netPrice + totalTaxAmount;
  } else {
    // Reverse extract from gross amount
    grossPrice = amount;
    netPrice = rTotal > 0 ? grossPrice / (1 + rTotal) : grossPrice;
    totalTaxAmount = grossPrice - netPrice;
    if (combinedRatePct > 0) {
      stateTaxAmount = totalTaxAmount * (stateRatePct / combinedRatePct);
      localTaxAmount = totalTaxAmount * (localRatePct / combinedRatePct);
    }
  }

  const postTaxCouponApplied = Math.min(grossPrice, postTaxCoupon);
  const finalPayable = Math.max(0, grossPrice - postTaxCouponApplied);
  const taxShareOfGrossPct = grossPrice > 0 ? (totalTaxAmount / grossPrice) * 100 : 0;

  // Classic reverse-tax mistake: gross * (1 - r) vs exact gross / (1 + r)
  const naiveNet = grossPrice * (1 - rTotal);
  const naiveReverseErrorAmount = Math.max(0, netPrice - naiveNet);

  const single: SingleTaxResult = {
    combinedRatePct,
    originalAmount: amount,
    discountAmount,
    netPrice,
    stateTaxAmount,
    localTaxAmount,
    totalTaxAmount,
    grossPrice,
    postTaxCouponApplied,
    finalPayable,
    taxShareOfGrossPct,
    naiveReverseErrorAmount,
  };

  // Mode 2: Multi-Item Mixed-Rate Receipt
  const computedItems: ComputedReceiptItem[] = (raw.items || []).map((it) => {
    const qty = clamp(it.qty, 0, 100_000);
    const up = clamp(it.unitPrice, 0, 100_000_000);
    const rate = clamp(it.taxRatePct, 0, 50);
    const lineRaw = qty * up;
    if (raw.receiptPricesIncludeTax) {
      const net = rate > 0 ? lineRaw / (1 + rate / 100) : lineRaw;
      const tax = lineRaw - net;
      return { id: it.id, name: it.name, qty, unitPrice: up, taxRatePct: rate, netTotal: net, taxAmount: tax, grossTotal: lineRaw };
    } else {
      const tax = lineRaw * (rate / 100);
      return { id: it.id, name: it.name, qty, unitPrice: up, taxRatePct: rate, netTotal: lineRaw, taxAmount: tax, grossTotal: lineRaw + tax };
    }
  });

  const tierMap = new Map<number, TaxTierSummary>();
  for (const ci of computedItems) {
    const key = Number(ci.taxRatePct.toFixed(3));
    let t = tierMap.get(key);
    if (!t) {
      t = { taxRatePct: key, netTotal: 0, taxAmount: 0, grossTotal: 0 };
      tierMap.set(key, t);
    }
    t.netTotal += ci.netTotal;
    t.taxAmount += ci.taxAmount;
    t.grossTotal += ci.grossTotal;
  }
  const tiers = Array.from(tierMap.values()).sort((a, b) => b.taxRatePct - a.taxRatePct);
  const subtotalNet = computedItems.reduce((s, x) => s + x.netTotal, 0);
  const totalTax = computedItems.reduce((s, x) => s + x.taxAmount, 0);
  const grandTotal = subtotalNet + totalTax;
  const blendedEffectiveRatePct = subtotalNet > 0 ? (totalTax / subtotalNet) * 100 : 0;

  const receipt: ReceiptResult = {
    items: computedItems,
    tiers,
    subtotalNet,
    totalTax,
    grandTotal,
    blendedEffectiveRatePct,
  };

  // Mode 3: Reverse Effective Tax Rate Finder
  const kNet = clamp(raw.knownNetPrice, 0, 1_000_000_000);
  const kGross = clamp(raw.knownGrossPaid, 0, 1_000_000_000);
  const validReverse = kNet > 0 && kGross >= kNet;
  const impliedTaxAmount = validReverse ? kGross - kNet : 0;
  const effectiveTaxRatePct = validReverse ? (impliedTaxAmount / kNet) * 100 : 0;
  const taxShareOfGrossPctRev = validReverse && kGross > 0 ? (impliedTaxAmount / kGross) * 100 : 0;

  const reverseRate: ReverseRateResult = {
    valid: validReverse,
    impliedTaxAmount,
    effectiveTaxRatePct,
    taxShareOfGrossPct: taxShareOfGrossPctRev,
  };

  // Mode 4: Cross-Jurisdiction Comparator on current base amount
  const baseForComp = Math.max(netPrice, 1);
  const bench =
    raw.region === 'US'
      ? [
          { code: 'OR', label: 'Oregon (NOMAD)', ratePct: 0 },
          { code: 'SD', label: 'South Dakota (2026)', ratePct: 6.11 },
          { code: 'FL', label: 'Florida', ratePct: 7.0 },
          { code: 'TX', label: 'Texas', ratePct: 8.2 },
          { code: 'CA', label: 'California', ratePct: 8.85 },
          { code: 'LA', label: 'Louisiana (2026 #1)', ratePct: 10.11 },
        ]
      : [
          { code: 'IGIC', label: 'Canarias IGIC (ES)', ratePct: 7.0 },
          { code: 'CH', label: 'Schweiz / Suisse', ratePct: 8.1 },
          { code: 'DE-7', label: 'DE Speisen (2026)', ratePct: 7.0 },
          { code: 'DE', label: 'Deutschland USt', ratePct: 19.0 },
          { code: 'FR', label: 'France TVA', ratePct: 20.0 },
          { code: 'ES', label: 'España IVA', ratePct: 21.0 },
        ];

  const rawRows = bench.map((b) => {
    const tax = baseForComp * (b.ratePct / 100);
    return { ...b, taxAmount: tax, grossTotal: baseForComp + tax };
  });
  const minGross = Math.min(...rawRows.map((x) => x.grossTotal));
  const compare: JurisdictionCompareRow[] = rawRows.map((x) => ({
    ...x,
    deltaVsCheapest: x.grossTotal - minGross,
  }));

  return { single, receipt, reverseRate, compare };
}

function csvEscape(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportSalesTaxReceiptCsv(
  receipt: ReceiptResult,
  headers: {
    item: string;
    qty: string;
    unitPrice: string;
    taxRate: string;
    netTotal: string;
    taxAmount: string;
    grossTotal: string;
  }
): string {
  const head = [
    headers.item,
    headers.qty,
    headers.unitPrice,
    headers.taxRate,
    headers.netTotal,
    headers.taxAmount,
    headers.grossTotal,
  ]
    .map(csvEscape)
    .join(',');

  const lines = receipt.items.map((r) =>
    [
      r.name,
      r.qty,
      r.unitPrice.toFixed(2),
      `${r.taxRatePct.toFixed(2)}%`,
      r.netTotal.toFixed(2),
      r.taxAmount.toFixed(2),
      r.grossTotal.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [head, ...lines].join('\r\n');
}
