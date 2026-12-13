// ═════════════════════════════════════════════════════════════════════════════
// lib/utils/tipEngine.ts
// Penny-Exact Restaurant Tip, Sales Tax, Discount, Rounding & Fair-Split Engine
//   - Proper Pre-Tax vs Post-Tax tip basis & Tax-Included back-out BEFORE tipping
//   - Net-discounted sales tax calculation + Discount Before/After Tip toggle
//   - Consistent Rounding (Tip / Grand Total / Per-Person) that adjusts Tip so
//     Subtotal + Tax + Service Charge - Discount + Tip === Grand Total ALWAYS
//   - Double-Tip Service Charge detector (>= 10% service charge + >= 10% tip)
//   - Proportional Itemized / Uneven Bill Splitter with Largest-Remainder penny
//     allocation so every diner's share sums to the exact Grand Total cent
//   - Instant 10% / 15% / 18% / 20% / 25% comparison strip, WhatsApp/Venmo copy
//     formatter, RFC-4180 CSV exporter, and 10 localized global tipping guides
// ═════════════════════════════════════════════════════════════════════════════

export type SplitMode = 'even' | 'itemized';
export type TaxMode = 'excluded' | 'included';
export type TipBasis = 'pre-tax' | 'post-tax';
export type AmountOrPercent = 'percent' | 'amount';
export type DiscountTiming = 'after-tip' | 'before-tip';
export type RoundTarget = 'none' | 'tip' | 'total' | 'per-person';
export type RoundDirection = 'up' | 'down' | 'nearest';

export interface DinerEntry {
  id: string;
  name: string;
  amount: number;
}

export interface TipInputs {
  mode: SplitMode;
  /** Used in 'even' mode */
  billAmount: number;
  /** Used in 'even' mode (1..100) */
  numberOfPeople: number;
  /** Used in 'itemized' mode */
  diners?: DinerEntry[];
  /** Shared appetizers/drinks split equally across diners in 'itemized' mode */
  sharedAmount?: number;
  /** Tip rate in percent (supports decimals e.g. 12.5%, 17.5%) */
  tipPercentage: number;
  taxRate: number;
  taxMode: TaxMode;
  tipBasis: TipBasis;
  discountValue: number;
  discountType: AmountOrPercent;
  /** 'after-tip' = standard etiquette (tip on full pre-discount subtotal); 'before-tip' = tip on discounted net */
  discountTiming: DiscountTiming;
  serviceChargeValue: number;
  serviceChargeType: AmountOrPercent;
  roundTarget: RoundTarget;
  roundDirection: RoundDirection;
}

export interface DinerBreakdown {
  id: string;
  name: string;
  personalAmount: number;
  sharedPortion: number;
  preTaxShare: number;
  discountShare: number;
  taxShare: number;
  serviceChargeShare: number;
  tipShare: number;
  totalOwed: number;
  sharePercent: number;
}

export interface TipComparisonTier {
  percent: number;
  tipAmount: number;
  totalAmount: number;
  perPerson: number;
}

export interface TipCalculationResult {
  rawInputBill: number;
  preTaxGross: number;
  discountAmt: number;
  netPreTaxSubtotal: number;
  taxAmt: number;
  serviceChargeAmt: number;
  effectiveServiceChargePct: number;
  tipBase: number;
  rawTipAmt: number;
  tipAmt: number;
  effectiveTipPct: number;
  roundingAdjustment: number;
  nonTipTotal: number;
  totalWithTip: number;
  peopleCount: number;
  billPerPerson: number;
  tipPerPerson: number;
  totalPerPerson: number;
  doubleTipWarning: boolean;
  dinerBreakdowns: DinerBreakdown[];
  comparisonTiers: TipComparisonTier[];
}

export interface CurrencyOption {
  code: string;
  symbol: string;
  label: string;
}

export interface RegionalTipCustom {
  code: string;
  defaultTip: number;
  currencyCode: string;
  name: Record<string, string>;
  custom: Record<string, string>;
}

export const TIP_CURRENCIES: CurrencyOption[] = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$)' },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'MXN', symbol: 'MX$', label: 'MXN (MX$)' },
  { code: 'BDT', symbol: '৳', label: 'BDT (৳)' },
];

export const REGIONAL_TIP_CUSTOMS: RegionalTipCustom[] = [
  {
    code: 'US',
    defaultTip: 18,
    currencyCode: 'USD',
    name: { en: 'United States', es: 'Estados Unidos', fr: 'États-Unis', de: 'USA' },
    custom: {
      en: '15%–20% of the pre-tax subtotal is standard for sit-down dining (22%+ for exceptional service). Check for automatic 18%–20% large-party gratuity.',
      es: '15 %–20 % sobre el subtotal antes de impuestos es el estándar en restaurantes (22 %+ por servicio excepcional). Revise si ya incluye propina automática para grupos.',
      fr: '15 % à 20 % du montant hors taxes est la norme au restaurant (22 %+ pour un service exceptionnel). Vérifiez si un pourboire automatique est déjà facturé.',
      de: '15 %–20 % auf den Netto-Rechnungsbetrag (vor Steuern) sind im Restaurant üblich (22 %+ bei herausragendem Service). Auf automatische Servicegebühren achten.',
    },
  },
  {
    code: 'CA',
    defaultTip: 15,
    currencyCode: 'CAD',
    name: { en: 'Canada', es: 'Canadá', fr: 'Canada', de: 'Kanada' },
    custom: {
      en: '15%–20% pre-tax is standard for table service. Note: Quebec consumer law requires terminals to calculate tip suggestions on the pre-tax amount.',
      es: '15 %–20 % antes de impuestos es lo habitual en mesas. En Quebec, la ley exige sugerir propinas únicamente sobre el subtotal sin impuestos.',
      fr: '15 % à 20 % avant taxes (TPS/TVQ) est la norme. Au Québec, la loi impose aux terminaux de calculer les suggestions sur le montant hors taxes.',
      de: '15 %–20 % vor Steuern sind üblich. In Québec müssen Kartenterminals Trinkgeldvorschläge gesetzlich auf den Nettobetrag berechnen.',
    },
  },
  {
    code: 'GB',
    defaultTip: 12.5,
    currencyCode: 'GBP',
    name: { en: 'United Kingdom', es: 'Reino Unido', fr: 'Royaume-Uni', de: 'Großbritannien' },
    custom: {
      en: '10%–12.5% is customary for table service. Many UK restaurants add a discretionary 12.5% service charge automatically—check the receipt before tipping extra.',
      es: '10 %–12,5 % es habitual en mesa. Muchos restaurantes británicos añaden un 12,5 % de cargo por servicio automático; revise el ticket antes de añadir más.',
      fr: '10 % à 12,5 % est courant au restaurant. De nombreux établissements britanniques incluent déjà 12,5 % de frais de service — vérifiez la note.',
      de: '10 %–12,5 % sind im Restaurant üblich. Viele britische Lokale berechnen automatisch 12,5 % Service Charge – prüfen Sie die Rechnung vorab.',
    },
  },
  {
    code: 'DE',
    defaultTip: 10,
    currencyCode: 'EUR',
    name: { en: 'Germany / Austria', es: 'Alemania / Austria', fr: 'Allemagne / Autriche', de: 'Deutschland / Österreich' },
    custom: {
      en: '5%–10% (Trinkgeld) is customary. Instead of leaving coins on the table, state the rounded total you wish to pay directly when handing over cash or card.',
      es: '5 %–10 % es lo habitual. En lugar de dejar monedas en la mesa, indique directamente al camarero el importe redondeado total que desea pagar.',
      fr: '5 % à 10 % (Trinkgeld) est d’usage. Annoncez directement au serveur le montant total arrondi que vous souhaitez régler au moment du paiement.',
      de: '5 %–10 % Trinkgeld sind bei gutem Service üblich. Nennen Sie dem Servicepersonal beim Bezahlen direkt den aufgerundeten Gesamtbetrag.',
    },
  },
  {
    code: 'FR',
    defaultTip: 5,
    currencyCode: 'EUR',
    name: { en: 'France', es: 'Francia', fr: 'France', de: 'Frankreich' },
    custom: {
      en: 'Service is legally included (service compris, 15%). Leaving 5%–10% extra (pourboire) or rounding up to the nearest Euro is appreciated for attentive service.',
      es: 'El servicio está incluido por ley (service compris). Dejar un 5 %–10 % extra o redondear al euro siguiente es un gesto apreciado.',
      fr: 'Le service est inclus par la loi (service compris). Laisser 5 % à 10 % ou arrondir à l’euro supérieur est un geste apprécié pour un bon accueil.',
      de: 'Service ist gesetzlich im Preis enthalten (service compris). 5 %–10 % zusätzlich oder Aufrunden auf volle Euro sind bei gutem Service willkommen.',
    },
  },
  {
    code: 'ES',
    defaultTip: 5,
    currencyCode: 'EUR',
    name: { en: 'Spain', es: 'España', fr: 'Espagne', de: 'Spanien' },
    custom: {
      en: 'Tipping is not mandatory. Rounding up the bill or leaving 5%–10% in cash for sit-down restaurants is polite for great table service.',
      es: 'La propina no es obligatoria. Redondear la cuenta o dejar un 5 %–10 % en efectivo en restaurantes de mesa se considera un buen detalle.',
      fr: 'Le pourboire n’est pas obligatoire. Arrondir l’addition ou laisser 5 % à 10 % en espèces au restaurant est apprécié.',
      de: 'Trinkgeld ist nicht verpflichtend. In Restaurants sind Aufrunden oder 5 %–10 % in bar bei gutem Service eine freundliche Geste.',
    },
  },
  {
    code: 'MX',
    defaultTip: 12,
    currencyCode: 'MXN',
    name: { en: 'Mexico', es: 'México', fr: 'Mexique', de: 'Mexiko' },
    custom: {
      en: '10%–15% is standard at restaurants and cafes (15% in tourist areas). Check whether propina has already been added on large-group checks.',
      es: '10 %–15 % es el estándar en restaurantes y cafeterías (15 % en zonas turísticas). Verifique que la propina no venga ya incluida.',
      fr: '10 % à 15 % est la norme au restaurant (15 % en zone touristique). Vérifiez si la propina est déjà incluse.',
      de: '10 %–15 % sind in Restaurants üblich (15 % in Urlaubsregionen). Prüfen Sie, ob Trinkgeld bereits auf der Rechnung steht.',
    },
  },
  {
    code: 'AU',
    defaultTip: 0,
    currencyCode: 'AUD',
    name: { en: 'Australia', es: 'Australia', fr: 'Australie', de: 'Australien' },
    custom: {
      en: 'Tipping is not expected as hospitality staff earn living wages. Leaving 10% at fine-dining venues for exceptional service is entirely optional.',
      es: 'No se espera propina porque el personal cobra salario digno. Dejar un 10 % en alta cocina es totalmente opcional.',
      fr: 'Le pourboire n’est pas attendu, les salaires étant réglementés. Laisser 10 % dans un restaurant gastronomique reste facultatif.',
      de: 'Trinkgeld wird nicht erwartet, da feste Tariflöhne gezahlt werden. 10 % bei gehobenem Service sind rein freiwillig.',
    },
  },
  {
    code: 'JP',
    defaultTip: 0,
    currencyCode: 'JPY',
    name: { en: 'Japan', es: 'Japón', fr: 'Japon', de: 'Japan' },
    custom: {
      en: 'Do not tip—tipping is not customary and can cause awkwardness or be politely declined. Exceptional hospitality is built into the menu price.',
      es: 'No deje propina: no es costumbre y puede resultar incómodo o ser rechazada cortésmente. La hospitalidad está incluida en el precio.',
      fr: 'Ne laissez pas de pourboire : ce n’est pas dans la culture locale et peut gêner le personnel. Le service d’excellence est inclus.',
      de: 'Kein Trinkgeld geben – es ist unüblich und kann zu Verwirrung führen oder abgelehnt werden. Exzellenter Service ist im Preis inbegriffen.',
    },
  },
  {
    code: 'IN',
    defaultTip: 10,
    currencyCode: 'INR',
    name: { en: 'India', es: 'India', fr: 'Inde', de: 'Indien' },
    custom: {
      en: '7%–10% is customary in restaurants if no service charge is printed on the bill. Many urban venues include a 10% service charge automatically.',
      es: '7 %–10 % es habitual en restaurantes si no figura ya un cargo por servicio del 10 % en la cuenta.',
      fr: '7 % à 10 % est courant au restaurant si des frais de service de 10 % ne figurent pas déjà sur l’addition.',
      de: '7 %–10 % sind üblich, sofern keine 10 % Service Charge automatisch auf der Rechnung aufgeführt ist.',
    },
  },
];

function applyRoundValue(val: number, dir: RoundDirection): number {
  if (dir === 'up') return Math.ceil(val - 1e-9);
  if (dir === 'down') return Math.floor(val + 1e-9);
  return Math.round(val);
}

function cleanZero(v: number): number {
  return Math.abs(v) < 1e-10 ? 0 : v;
}

/**
 * Largest-Remainder Cent Allocation: converts exact fractional diner totals into
 * cent-exact numbers whose sum equals Math.round(grandTotal * 100) / 100 exactly!
 */
function allocateExactCents(exactAmounts: number[], targetGrandTotal: number): number[] {
  const n = exactAmounts.length;
  if (n === 0) return [];
  const targetCents = Math.round(targetGrandTotal * 100);
  const rawCents = exactAmounts.map((a) => Math.max(0, a) * 100);
  const floored = rawCents.map((c) => Math.floor(c));
  const remainders = rawCents.map((c, idx) => ({ idx, rem: c - floored[idx] }));
  let diff = targetCents - floored.reduce((a, b) => a + b, 0);

  if (diff > 0) {
    remainders.sort((a, b) => b.rem - a.rem);
    for (let i = 0; i < diff && i < n; i++) {
      floored[remainders[i].idx] += 1;
    }
  } else if (diff < 0) {
    remainders.sort((a, b) => a.rem - b.rem);
    for (let i = 0; i < Math.abs(diff) && i < n; i++) {
      if (floored[remainders[i].idx] > 0) floored[remainders[i].idx] -= 1;
    }
  }

  return floored.map((c) => c / 100);
}

/**
 * Core calculation function handling both Even Split and Fair Itemized Split.
 */
export function calculateTipSplit(inputs: TipInputs): TipCalculationResult {
  const taxRate = Math.max(0, Number.isFinite(inputs.taxRate) ? inputs.taxRate : 0);
  const tipPercentage = Math.max(0, Number.isFinite(inputs.tipPercentage) ? inputs.tipPercentage : 0);
  const discountValue = Math.max(0, Number.isFinite(inputs.discountValue) ? inputs.discountValue : 0);
  const serviceChargeValue = Math.max(0, Number.isFinite(inputs.serviceChargeValue) ? inputs.serviceChargeValue : 0);

  const diners = inputs.diners && inputs.diners.length > 0 ? inputs.diners : [];
  const sharedAmount = Math.max(0, Number.isFinite(inputs.sharedAmount ?? 0) ? (inputs.sharedAmount ?? 0) : 0);

  const isItemized = inputs.mode === 'itemized' && diners.length > 0;
  const peopleCount = isItemized
    ? diners.length
    : Math.max(1, Math.min(100, Math.floor(Number.isFinite(inputs.numberOfPeople) ? inputs.numberOfPeople : 1)));

  const rawInputBill = isItemized
    ? diners.reduce((sum, d) => sum + Math.max(0, Number.isFinite(d.amount) ? d.amount : 0), 0) + sharedAmount
    : Math.max(0, Number.isFinite(inputs.billAmount) ? inputs.billAmount : 0);

  // 1) Separate pre-tax gross bill when tax is already included on the receipt
  const preTaxGross =
    inputs.taxMode === 'included' && taxRate > 0 ? rawInputBill / (1 + taxRate / 100) : rawInputBill;

  // 2) Discount on pre-tax gross bill
  let discountAmt = 0;
  if (discountValue > 0) {
    discountAmt =
      inputs.discountType === 'percent' ? preTaxGross * (discountValue / 100) : discountValue;
    discountAmt = Math.min(preTaxGross, discountAmt);
  }

  // 3) Net pre-tax subtotal (after discount)
  const netPreTaxSubtotal = Math.max(0, preTaxGross - discountAmt);

  // 4) Sales tax on net pre-tax subtotal (never overcharges tax on a discounted coupon!)
  const taxAmt = taxRate > 0 ? netPreTaxSubtotal * (taxRate / 100) : 0;

  // 5) Service charge on net pre-tax subtotal (or fixed amount)
  let serviceChargeAmt = 0;
  if (serviceChargeValue > 0) {
    serviceChargeAmt =
      inputs.serviceChargeType === 'percent'
        ? netPreTaxSubtotal * (serviceChargeValue / 100)
        : serviceChargeValue;
  }
  const effectiveServiceChargePct =
    netPreTaxSubtotal > 0 ? (serviceChargeAmt / netPreTaxSubtotal) * 100 : 0;

  // 6) Determine exact Tip Base:
  //    - discountTiming === 'after-tip' (standard etiquette): tip on full pre-discount amount
  //    - discountTiming === 'before-tip': tip on discounted net amount
  //    - tipBasis === 'pre-tax' (standard etiquette): exclude tax from tip base
  //    - tipBasis === 'post-tax': include tax on the tip base
  const preTaxTipBase = inputs.discountTiming === 'after-tip' ? preTaxGross : netPreTaxSubtotal;
  const tipBase =
    inputs.tipBasis === 'post-tax' && taxRate > 0
      ? preTaxTipBase * (1 + taxRate / 100)
      : preTaxTipBase;

  const rawTipAmt = Math.max(0, tipBase * (tipPercentage / 100));
  const nonTipTotal = Math.max(0, netPreTaxSubtotal + taxAmt + serviceChargeAmt);
  const unroundedGrandTotal = nonTipTotal + rawTipAmt;

  // 7) Consistent Rounding — adjusts Tip so nonTipTotal + tipAmt === totalWithTip ALWAYS!
  let tipAmt = rawTipAmt;
  let totalWithTip = unroundedGrandTotal;

  if (inputs.roundTarget === 'tip') {
    tipAmt = Math.max(0, applyRoundValue(rawTipAmt, inputs.roundDirection));
    totalWithTip = nonTipTotal + tipAmt;
  } else if (inputs.roundTarget === 'total') {
    const roundedTotal = Math.max(nonTipTotal, applyRoundValue(unroundedGrandTotal, inputs.roundDirection));
    tipAmt = Math.max(0, roundedTotal - nonTipTotal);
    totalWithTip = nonTipTotal + tipAmt;
  } else if (inputs.roundTarget === 'per-person') {
    const rawPerPerson = unroundedGrandTotal / peopleCount;
    const minPerPerson = nonTipTotal / peopleCount;
    const roundedPerPerson = Math.max(minPerPerson, applyRoundValue(rawPerPerson, inputs.roundDirection));
    totalWithTip = roundedPerPerson * peopleCount;
    tipAmt = Math.max(0, totalWithTip - nonTipTotal);
  }

  const roundingAdjustment = cleanZero(tipAmt - rawTipAmt);
  const effectiveTipPct = tipBase > 0 ? (tipAmt / tipBase) * 100 : 0;
  const doubleTipWarning = effectiveServiceChargePct >= 10 && tipPercentage >= 10;

  // 8) Even split per-person shares (strictly additive: billPerPerson + tipPerPerson === totalPerPerson)
  const billPerPerson = nonTipTotal / peopleCount;
  const tipPerPerson = tipAmt / peopleCount;
  const totalPerPerson = totalWithTip / peopleCount;

  // 9) Itemized / Uneven proportional diner breakdowns with exact cent reconciliation
  const dinerBreakdowns: DinerBreakdown[] = [];
  if (isItemized) {
    const sharedPerDiner = sharedAmount / diners.length;
    const rawShares = diners.map((d) => Math.max(0, Number.isFinite(d.amount) ? d.amount : 0) + sharedPerDiner);
    const rawSum = rawShares.reduce((a, b) => a + b, 0);
    const weights = diners.map((_, idx) => (rawSum > 0 ? rawShares[idx] / rawSum : 1 / diners.length));

    const exactTotals = weights.map((w) => totalWithTip * w);
    const exactTips = weights.map((w) => tipAmt * w);
    const allocatedTotals = allocateExactCents(exactTotals, totalWithTip);
    const allocatedTips = allocateExactCents(exactTips, tipAmt);

    diners.forEach((d, idx) => {
      const w = weights[idx];
      dinerBreakdowns.push({
        id: d.id,
        name: d.name.trim() || `Person ${idx + 1}`,
        personalAmount: cleanZero(Math.max(0, Number.isFinite(d.amount) ? d.amount : 0)),
        sharedPortion: cleanZero(sharedPerDiner),
        preTaxShare: cleanZero(netPreTaxSubtotal * w),
        discountShare: cleanZero(discountAmt * w),
        taxShare: cleanZero(taxAmt * w),
        serviceChargeShare: cleanZero(serviceChargeAmt * w),
        tipShare: cleanZero(allocatedTips[idx]),
        totalOwed: cleanZero(allocatedTotals[idx]),
        sharePercent: cleanZero(w * 100),
      });
    });
  }

  // 10) Instant Side-by-Side Comparison Strip (10%, 15%, 18%, 20%, 25%)
  const comparisonTiers: TipComparisonTier[] = [10, 15, 18, 20, 25].map((pct) => {
    const tAmt = Math.max(0, tipBase * (pct / 100));
    const tot = nonTipTotal + tAmt;
    return {
      percent: pct,
      tipAmount: cleanZero(tAmt),
      totalAmount: cleanZero(tot),
      perPerson: cleanZero(tot / peopleCount),
    };
  });

  return {
    rawInputBill: cleanZero(rawInputBill),
    preTaxGross: cleanZero(preTaxGross),
    discountAmt: cleanZero(discountAmt),
    netPreTaxSubtotal: cleanZero(netPreTaxSubtotal),
    taxAmt: cleanZero(taxAmt),
    serviceChargeAmt: cleanZero(serviceChargeAmt),
    effectiveServiceChargePct: cleanZero(effectiveServiceChargePct),
    tipBase: cleanZero(tipBase),
    rawTipAmt: cleanZero(rawTipAmt),
    tipAmt: cleanZero(tipAmt),
    effectiveTipPct: cleanZero(effectiveTipPct),
    roundingAdjustment,
    nonTipTotal: cleanZero(nonTipTotal),
    totalWithTip: cleanZero(totalWithTip),
    peopleCount,
    billPerPerson: cleanZero(billPerPerson),
    tipPerPerson: cleanZero(tipPerPerson),
    totalPerPerson: cleanZero(totalPerPerson),
    doubleTipWarning,
    dinerBreakdowns,
    comparisonTiers,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// UNIVERSAL URL HYDRATION (SUPPORTS BOTH ?bill=... AND MATRIX ?bill_amount=...)
// ─────────────────────────────────────────────────────────────────────────────

export interface HydratedTipParams {
  billAmount?: number;
  tipPercentage?: number;
  numberOfPeople?: number;
  taxRate?: number;
  currencyCode?: string;
  countryCode?: string;
}

export function parseTipQueryParams(search: string): HydratedTipParams {
  const params = new URLSearchParams(search);
  const out: HydratedTipParams = {};

  const rawBill = params.get('bill') ?? params.get('bill_amount');
  if (rawBill !== null && rawBill.trim() !== '') {
    const n = Number(rawBill);
    if (Number.isFinite(n) && n >= 0) out.billAmount = n;
  }

  const rawTip = params.get('tip') ?? params.get('tip_percent');
  if (rawTip !== null && rawTip.trim() !== '') {
    const n = Number(rawTip);
    if (Number.isFinite(n) && n >= 0 && n <= 100) out.tipPercentage = n;
  }

  const rawPeople = params.get('people') ?? params.get('split_count');
  if (rawPeople !== null && rawPeople.trim() !== '') {
    const n = Math.floor(Number(rawPeople));
    if (Number.isFinite(n) && n >= 1 && n <= 100) out.numberOfPeople = n;
  }

  const rawTax = params.get('tax') ?? params.get('tax_rate');
  if (rawTax !== null && rawTax.trim() !== '') {
    const n = Number(rawTax);
    if (Number.isFinite(n) && n >= 0 && n <= 50) out.taxRate = n;
  }

  const rawCurr = params.get('curr');
  if (rawCurr && TIP_CURRENCIES.some((c) => c.code === rawCurr.toUpperCase())) {
    out.currencyCode = rawCurr.toUpperCase();
  }

  const rawCountry = params.get('country');
  if (rawCountry && REGIONAL_TIP_CUSTOMS.some((r) => r.code === rawCountry.toUpperCase())) {
    out.countryCode = rawCountry.toUpperCase();
  }

  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// WHATSAPP / VENMO GROUP SPLIT SUMMARY & RFC-4180 CSV EXPORTER
// ─────────────────────────────────────────────────────────────────────────────

export function formatMoney(amount: number, symbol: string): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < -1e-9 ? '-' : '';
  return `${sign}${symbol}${Math.abs(safe).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildGroupSplitShareText(
  result: TipCalculationResult,
  symbol: string,
  mode: SplitMode
): string {
  const lines: string[] = [
    `Bill Split Summary`,
    `Subtotal: ${formatMoney(result.netPreTaxSubtotal, symbol)}`,
  ];
  if (result.discountAmt > 0) lines.push(`Discount: -${formatMoney(result.discountAmt, symbol)}`);
  if (result.taxAmt > 0) lines.push(`Tax: ${formatMoney(result.taxAmt, symbol)}`);
  if (result.serviceChargeAmt > 0) lines.push(`Service Charge: ${formatMoney(result.serviceChargeAmt, symbol)}`);
  lines.push(`Tip (${result.effectiveTipPct.toFixed(1)}%): ${formatMoney(result.tipAmt, symbol)}`);
  lines.push(`Grand Total: ${formatMoney(result.totalWithTip, symbol)}`);
  lines.push('');

  if (mode === 'itemized' && result.dinerBreakdowns.length > 0) {
    lines.push('Individual Shares:');
    for (const d of result.dinerBreakdowns) {
      lines.push(
        `- ${d.name}: ${formatMoney(d.totalOwed, symbol)} (subtotal ${formatMoney(d.preTaxShare, symbol)} + tip ${formatMoney(d.tipShare, symbol)})`
      );
    }
  } else {
    lines.push(
      `Split ${result.peopleCount} ways: ${formatMoney(result.totalPerPerson, symbol)} per person (tip ${formatMoney(result.tipPerPerson, symbol)}/ea)`
    );
  }

  return lines.join('\n');
}

export function generateTipCsv(
  result: TipCalculationResult,
  symbol: string,
  mode: SplitMode
): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const fmt = (v: number) => `${symbol}${v.toFixed(2)}`;
  const rows: string[] = [
    [esc('Item'), esc('Value')].join(','),
    [esc('Pre-Tax Gross Bill'), esc(fmt(result.preTaxGross))].join(','),
    [esc('Discount'), esc(`-${fmt(result.discountAmt)}`)].join(','),
    [esc('Net Pre-Tax Subtotal'), esc(fmt(result.netPreTaxSubtotal))].join(','),
    [esc('Sales Tax'), esc(fmt(result.taxAmt))].join(','),
    [esc('Service Charge'), esc(fmt(result.serviceChargeAmt))].join(','),
    [esc('Tip Base'), esc(fmt(result.tipBase))].join(','),
    [esc('Effective Tip %'), esc(`${result.effectiveTipPct.toFixed(2)}%`)].join(','),
    [esc('Total Tip'), esc(fmt(result.tipAmt))].join(','),
    [esc('Grand Total'), esc(fmt(result.totalWithTip))].join(','),
    [esc('Number of People'), esc(result.peopleCount)].join(','),
    [esc('Bill Per Person (Pre-Tip)'), esc(fmt(result.billPerPerson))].join(','),
    [esc('Tip Per Person'), esc(fmt(result.tipPerPerson))].join(','),
    [esc('Total Per Person'), esc(fmt(result.totalPerPerson))].join(','),
  ];

  if (mode === 'itemized' && result.dinerBreakdowns.length > 0) {
    rows.push('');
    rows.push(
      ['Diner', 'Personal Items', 'Shared Portion', 'Tax Share', 'Tip Share', 'Total Owed']
        .map(esc)
        .join(',')
    );
    for (const d of result.dinerBreakdowns) {
      rows.push(
        [
          d.name,
          fmt(d.personalAmount),
          fmt(d.sharedPortion),
          fmt(d.taxShare),
          fmt(d.tipShare),
          fmt(d.totalOwed),
        ]
          .map(esc)
          .join(',')
      );
    }
  }

  return rows.join('\n');
}
