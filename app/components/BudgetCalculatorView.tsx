'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { CalculatorDef } from '../../lib/types';
import { useLocale, useTranslations } from 'next-intl';
import {
  Wallet,
  PieChart,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Share2,
  Printer,
  Download,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Home,
  CalendarClock,
} from 'lucide-react';
import {
  calculateBudget,
  convertFromMonthly,
  normalizeToMonthly,
  buildBudgetCsv,
  BUDGET_PRESETS,
  BUDGET_RULES,
  BudgetInput,
  BudgetRuleId,
  PayFrequency,
  HealthTier,
} from '../../lib/utils/budgetEngine';

interface Props {
  calcDef: CalculatorDef;
}

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'CHF', symbol: 'CHF' },
] as const;

type CurrencyCode = (typeof CURRENCIES)[number]['code'];

type NumericKey =
  | 'primaryIncome'
  | 'partnerIncome'
  | 'otherIncome'
  | 'housing'
  | 'groceries'
  | 'utilities'
  | 'transportation'
  | 'insurance'
  | 'healthcare'
  | 'minDebt'
  | 'diningOut'
  | 'subscriptions'
  | 'shopping'
  | 'travelLeisure'
  | 'emergencyFund'
  | 'retirementInvest'
  | 'extraDebtPayoff'
  | 'annualCarInsuranceTax'
  | 'annualHolidaysGifts'
  | 'annualHomeMaintenance'
  | 'currentEmergencySavings'
  | 'expectedReturnPct';

const PARAM_MAP: Record<string, NumericKey> = {
  inc: 'primaryIncome',
  pinc: 'partnerIncome',
  oinc: 'otherIncome',
  hs: 'housing',
  gr: 'groceries',
  ut: 'utilities',
  tr: 'transportation',
  ins: 'insurance',
  hl: 'healthcare',
  md: 'minDebt',
  di: 'diningOut',
  sub: 'subscriptions',
  sh: 'shopping',
  tv: 'travelLeisure',
  ef: 'emergencyFund',
  ret: 'retirementInvest',
  ed: 'extraDebtPayoff',
  ac: 'annualCarInsuranceTax',
  ah: 'annualHolidaysGifts',
  am: 'annualHomeMaintenance',
  ces: 'currentEmergencySavings',
  apy: 'expectedReturnPct',
};

function presetToFields(preset: BudgetInput): Record<NumericKey, string> {
  return {
    primaryIncome: String(preset.primaryIncome),
    partnerIncome: String(preset.partnerIncome),
    otherIncome: String(preset.otherIncome),
    housing: String(preset.housing),
    groceries: String(preset.groceries),
    utilities: String(preset.utilities),
    transportation: String(preset.transportation),
    insurance: String(preset.insurance),
    healthcare: String(preset.healthcare),
    minDebt: String(preset.minDebt),
    diningOut: String(preset.diningOut),
    subscriptions: String(preset.subscriptions),
    shopping: String(preset.shopping),
    travelLeisure: String(preset.travelLeisure),
    emergencyFund: String(preset.emergencyFund),
    retirementInvest: String(preset.retirementInvest),
    extraDebtPayoff: String(preset.extraDebtPayoff),
    annualCarInsuranceTax: String(preset.annualCarInsuranceTax),
    annualHolidaysGifts: String(preset.annualHolidaysGifts),
    annualHomeMaintenance: String(preset.annualHomeMaintenance),
    currentEmergencySavings: String(preset.currentEmergencySavings ?? 0),
    expectedReturnPct: String(preset.expectedReturnPct ?? 5),
  };
}

function parseField(val: string): number {
  if (!val || !val.trim()) return 0;
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export const BudgetCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations('BudgetCalculator');

  const defaultCurrency: CurrencyCode = locale === 'en' ? 'USD' : 'EUR';
  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency);
  const [payFrequency, setPayFrequency] = useState<PayFrequency>('monthly');
  const [ruleId, setRuleId] = useState<BudgetRuleId>('50-30-20');
  const [viewMode, setViewMode] = useState<'monthly' | 'annual'>('monthly');
  const [fields, setFields] = useState<Record<NumericKey, string>>(() =>
    presetToFields(BUDGET_PRESETS.balanced)
  );
  const [showSinking, setShowSinking] = useState<boolean>(true);
  const [showPlanning, setShowPlanning] = useState<boolean>(false);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate state from URL query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const cur = params.get('cur');
    if (cur && CURRENCIES.some((c) => c.code === cur)) {
      setCurrency(cur as CurrencyCode);
    }
    const freq = params.get('freq');
    if (freq && ['monthly', 'biweekly', 'weekly', 'annual'].includes(freq)) {
      setPayFrequency(freq as PayFrequency);
    }
    const rule = params.get('rule');
    if (rule && rule in BUDGET_RULES) {
      setRuleId(rule as BudgetRuleId);
    }

    setFields((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const [shortKey, fieldKey] of Object.entries(PARAM_MAP)) {
        const raw = params.get(shortKey);
        if (raw !== null && raw.trim() !== '' && Number.isFinite(Number(raw))) {
          next[fieldKey] = String(Math.max(0, Number(raw)));
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const curMeta = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];
  const mult = viewMode === 'annual' ? 12 : 1;

  const fmtMoney = (val: number, decimals = 0) => {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(val);
    } catch {
      return `${curMeta.symbol}${Math.round(val).toLocaleString()}`;
    }
  };

  const budgetInput: BudgetInput = useMemo(
    () => ({
      payFrequency,
      ruleId,
      primaryIncome: parseField(fields.primaryIncome),
      partnerIncome: parseField(fields.partnerIncome),
      otherIncome: parseField(fields.otherIncome),
      housing: parseField(fields.housing),
      groceries: parseField(fields.groceries),
      utilities: parseField(fields.utilities),
      transportation: parseField(fields.transportation),
      insurance: parseField(fields.insurance),
      healthcare: parseField(fields.healthcare),
      minDebt: parseField(fields.minDebt),
      diningOut: parseField(fields.diningOut),
      subscriptions: parseField(fields.subscriptions),
      shopping: parseField(fields.shopping),
      travelLeisure: parseField(fields.travelLeisure),
      emergencyFund: parseField(fields.emergencyFund),
      retirementInvest: parseField(fields.retirementInvest),
      extraDebtPayoff: parseField(fields.extraDebtPayoff),
      annualCarInsuranceTax: parseField(fields.annualCarInsuranceTax),
      annualHolidaysGifts: parseField(fields.annualHolidaysGifts),
      annualHomeMaintenance: parseField(fields.annualHomeMaintenance),
      currentEmergencySavings: parseField(fields.currentEmergencySavings),
      expectedReturnPct: parseField(fields.expectedReturnPct),
    }),
    [fields, payFrequency, ruleId]
  );

  const result = useMemo(() => calculateBudget(budgetInput), [budgetInput]);

  const updateField = (key: NumericKey, raw: string) => {
    // Allow empty string or non-negative decimal characters only
    if (raw === '' || /^\d*\.?\d*$/.test(raw)) {
      setFields((prev) => ({ ...prev, [key]: raw }));
    }
  };

  const handlePayFrequencyChange = (nextFreq: PayFrequency) => {
    if (nextFreq === payFrequency) return;
    // Proportionally convert current income values to the new pay frequency
    setFields((prev) => {
      const convert = (val: string) => {
        const monthly = normalizeToMonthly(parseField(val), payFrequency);
        if (monthly <= 0) return val;
        return String(Math.round(convertFromMonthly(monthly, nextFreq)));
      };
      return {
        ...prev,
        primaryIncome: convert(prev.primaryIncome),
        partnerIncome: convert(prev.partnerIncome),
        otherIncome: convert(prev.otherIncome),
      };
    });
    setPayFrequency(nextFreq);
  };

  const applyPreset = (presetKey: keyof typeof BUDGET_PRESETS) => {
    const preset = BUDGET_PRESETS[presetKey];
    setPayFrequency(preset.payFrequency);
    setRuleId(preset.ruleId);
    setFields(presetToFields(preset));
  };

  const handleReset = () => {
    setCurrency(defaultCurrency);
    setViewMode('monthly');
    applyPreset('balanced');
  };

  const handleAutoAssignSurplus = () => {
    if (result.unassignedCash <= 0.5) return;
    const addAmount = Math.round(result.unassignedCash);
    // Prioritize emergency fund if under 3-month target, else invest
    const targetKey: NumericKey =
      result.currentEmergencySavings < result.emergencyTarget3Mo
        ? 'emergencyFund'
        : 'retirementInvest';
    setFields((prev) => ({
      ...prev,
      [targetKey]: String(Math.round(parseField(prev[targetKey]) + addAmount)),
    }));
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('cur', currency);
    params.set('freq', payFrequency);
    params.set('rule', ruleId);
    for (const [shortKey, fieldKey] of Object.entries(PARAM_MAP)) {
      const val = parseField(fields[fieldKey]);
      if (val > 0) params.set(shortKey, String(val));
    }
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  const categoryLabels: Record<string, string> = useMemo(
    () => ({
      housing: t('housing'),
      groceries: t('groceries'),
      utilities: t('utilities'),
      transportation: t('transportation'),
      insurance: t('insurance'),
      healthcare: t('healthcare'),
      minDebt: t('minDebt'),
      sinkingFunds: t('sinkingFunds'),
      diningOut: t('diningOut'),
      subscriptions: t('subscriptions'),
      shopping: t('shopping'),
      travelLeisure: t('travelLeisure'),
      emergencyFund: t('emergencyFund'),
      retirementInvest: t('retirementInvest'),
      extraDebtPayoff: t('extraDebtPayoff'),
    }),
    [t]
  );

  const handleExportCsv = () => {
    const csv = buildBudgetCsv(result, currency, categoryLabels);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget-plan-${currency.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tierStyle: Record<HealthTier, { bg: string; text: string; ring: string; label: string }> = {
    excellent: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
      text: 'text-emerald-700 dark:text-emerald-300',
      ring: '#10b981',
      label: t('tierExcellent'),
    },
    good: {
      bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800',
      text: 'text-blue-700 dark:text-blue-300',
      ring: '#3b82f6',
      label: t('tierGood'),
    },
    caution: {
      bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800',
      text: 'text-amber-700 dark:text-amber-300',
      ring: '#f59e0b',
      label: t('tierCaution'),
    },
    critical: {
      bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800',
      text: 'text-rose-700 dark:text-rose-300',
      ring: '#f43f5e',
      label: t('tierCritical'),
    },
  };

  const activeTier = tierStyle[result.healthTier];

  // SVG Donut Geometry
  const donutRadius = 68;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const totalDonutVal = result.donutSlices.reduce((acc, s) => acc + s.monthly, 0);
  const donutSegments = result.donutSlices.map((slice, idx) => {
    const prevSum = result.donutSlices
      .slice(0, idx)
      .reduce((acc, s) => acc + s.monthly, 0);
    const frac = totalDonutVal > 0 ? slice.monthly / totalDonutVal : 0;
    const prevFrac = totalDonutVal > 0 ? prevSum / totalDonutVal : 0;
    const dashLen = frac * donutCircumference;
    const dashOffset = -prevFrac * donutCircumference;
    return { ...slice, frac, dashLen, dashOffset };
  });

  const activeHoverItem = hoveredSlice
    ? donutSegments.find((s) => s.key === hoveredSlice) || null
    : null;

  const needsInputs: Array<{ key: NumericKey; label: string }> = [
    { key: 'housing', label: t('housing') },
    { key: 'groceries', label: t('groceries') },
    { key: 'utilities', label: t('utilities') },
    { key: 'transportation', label: t('transportation') },
    { key: 'insurance', label: t('insurance') },
    { key: 'healthcare', label: t('healthcare') },
    { key: 'minDebt', label: t('minDebt') },
  ];

  const wantsInputs: Array<{ key: NumericKey; label: string }> = [
    { key: 'diningOut', label: t('diningOut') },
    { key: 'subscriptions', label: t('subscriptions') },
    { key: 'shopping', label: t('shopping') },
    { key: 'travelLeisure', label: t('travelLeisure') },
  ];

  const savingsInputs: Array<{ key: NumericKey; label: string }> = [
    { key: 'emergencyFund', label: t('emergencyFund') },
    { key: 'retirementInvest', label: t('retirementInvest') },
    { key: 'extraDebtPayoff', label: t('extraDebtPayoff') },
  ];

  const sinkingInputs: Array<{ key: NumericKey; label: string }> = [
    { key: 'annualCarInsuranceTax', label: t('annualCarInsuranceTax') },
    { key: 'annualHolidaysGifts', label: t('annualHolidaysGifts') },
    { key: 'annualHomeMaintenance', label: t('annualHomeMaintenance') },
  ];

  const bucketBadgeStyle = (bucket: 'needs' | 'wants' | 'savings') => {
    if (bucket === 'needs')
      return 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300';
    if (bucket === 'wants')
      return 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300';
    return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
  };

  const renderNumberRow = (key: NumericKey, label: string, suffix?: string) => (
    <div key={key} className="flex items-center justify-between gap-3">
      <label
        htmlFor={`budget-${key}`}
        className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 flex-1 leading-tight"
      >
        {label}
      </label>
      <div className="relative w-32 sm:w-36 shrink-0">
        {!suffix && (
          <span className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 dark:text-slate-500">
            {curMeta.symbol}
          </span>
        )}
        <input
          id={`budget-${key}`}
          type="text"
          inputMode="decimal"
          value={fields[key]}
          placeholder="0"
          onChange={(e) => updateField(key, e.target.value)}
          className={`w-full ${
            suffix ? 'ps-3 pe-8' : 'ps-8 pe-3'
          } py-1.5 text-sm font-semibold text-right rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors`}
        />
        {suffix && (
          <span className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 dark:text-slate-500">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Top Toolbar: Title, Presets, Currency, View Toggle & Actions */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                {t('title')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                {t('subtitle')}
              </p>
            </div>

            {/* Currency & Monthly/Annual Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`px-2 py-1 text-xs font-bold rounded-md transition-colors ${
                      currency === c.code
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {c.symbol}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('monthly')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                    viewMode === 'monthly'
                      ? 'bg-indigo-600 dark:bg-indigo-500 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t('viewMonthly')}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('annual')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                    viewMode === 'annual'
                      ? 'bg-indigo-600 dark:bg-indigo-500 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t('viewAnnual')}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Scenario Presets + Budgeting Framework Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 me-1">
                {t('presetLabel')}:
              </span>
              {(
                [
                  ['balanced', t('presetBalanced')],
                  ['highCost', t('presetHighCost')],
                  ['family', t('presetFamily')],
                  ['debtCrusher', t('presetDebtCrusher')],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => applyPreset(k)}
                  className="px-2.5 py-1 text-xs font-medium rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 print:hidden">
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                {copied ? t('copiedBtn') : t('shareBtn')}
              </button>
              <button
                type="button"
                onClick={() => typeof window !== 'undefined' && window.print()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                {t('printBtn')}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                {t('csvBtn')}
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label={t('resetBtn')}
                className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Rule Selector Strip */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 me-1">
              {t('ruleSelectorLabel')}:
            </span>
            {(
              [
                ['50-30-20', t('rule503020')],
                ['60-20-20', t('rule602020')],
                ['70-20-10', t('rule702010')],
                ['50-20-30', t('rule502030')],
                ['zero-based', t('ruleZeroBased')],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setRuleId(id)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                  ruleId === id
                    ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Income & Categorized Inputs (5 cols) */}
          <div className="xl:col-span-5 min-w-0 flex flex-col gap-5">
            {/* Income Box */}
            <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('incomeSection')}
                </h3>
                <select
                  aria-label={t('payFrequencyLabel')}
                  value={payFrequency}
                  onChange={(e) => handlePayFrequencyChange(e.target.value as PayFrequency)}
                  className="text-xs font-semibold rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="monthly">{t('freqMonthly')}</option>
                  <option value="biweekly">{t('freqBiweekly')}</option>
                  <option value="weekly">{t('freqWeekly')}</option>
                  <option value="annual">{t('freqAnnual')}</option>
                </select>
              </div>

              <div className="space-y-2.5">
                {renderNumberRow('primaryIncome', t('primaryIncome'))}
                {renderNumberRow('partnerIncome', t('partnerIncome'))}
                {renderNumberRow('otherIncome', t('otherIncome'))}
              </div>

              <div className="pt-2 border-t border-blue-200/70 dark:border-blue-900/50 flex items-center justify-between text-xs font-semibold text-blue-900 dark:text-blue-200">
                <span>{t('normalizedMonthly')}:</span>
                <span className="text-sm font-bold">
                  {fmtMoney(result.monthlyNetIncome)}
                  {t('perMonth')}
                </span>
              </div>
            </div>

            {/* Needs Box */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 p-4 space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 dark:border-slate-700/70">
                <h3 className="text-sm font-bold text-blue-700 dark:text-blue-400">
                  {t('needsSection')}
                </h3>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {fmtMoney(result.needsActual)} ({result.needsPct.toFixed(1)}%)
                </span>
              </div>
              {needsInputs.map((item) => renderNumberRow(item.key, item.label))}

              {/* Collapsible Annual Sinking Funds (÷ 12) */}
              <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700/70">
                <button
                  type="button"
                  onClick={() => setShowSinking((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 py-1"
                >
                  <span className="flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    {t('sinkingSection')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                    {fmtMoney(result.monthlySinkingFunds)}
                    {t('perMonth')}
                    {showSinking ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </span>
                </button>
                {showSinking && (
                  <div className="mt-2 space-y-2 bg-white dark:bg-slate-900/70 p-3 rounded-lg border border-slate-200 dark:border-slate-700/60">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('sinkingHint')}</p>
                    {sinkingInputs.map((item) => renderNumberRow(item.key, item.label))}
                  </div>
                )}
              </div>
            </div>

            {/* Wants Box */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 p-4 space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 dark:border-slate-700/70">
                <h3 className="text-sm font-bold text-purple-700 dark:text-purple-400">
                  {t('wantsSection')}
                </h3>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {fmtMoney(result.wantsActual)} ({result.wantsPct.toFixed(1)}%)
                </span>
              </div>
              {wantsInputs.map((item) => renderNumberRow(item.key, item.label))}
            </div>

            {/* Savings & Debt Payoff Box */}
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-emerald-200/70 dark:border-emerald-900/60">
                <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {t('savingsSection')}
                </h3>
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  {fmtMoney(result.plannedSavingsActual)} ({result.plannedSavingsPct.toFixed(1)}%)
                </span>
              </div>
              {savingsInputs.map((item) => renderNumberRow(item.key, item.label))}

              {/* Collapsible Planning Assumptions */}
              <div className="pt-2 mt-2 border-t border-emerald-200/70 dark:border-emerald-900/50">
                <button
                  type="button"
                  onClick={() => setShowPlanning((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 py-1"
                >
                  <span>{t('planningParams')}</span>
                  {showPlanning ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {showPlanning && (
                  <div className="mt-2 space-y-2">
                    {renderNumberRow('currentEmergencySavings', t('currentEmergencySavings'))}
                    {renderNumberRow('expectedReturnPct', t('expectedReturnPct'), '%')}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Executive Dashboard, SVG Charts & Diagnostics (7 cols) */}
          <div className="xl:col-span-7 min-w-0 flex flex-col gap-5">
            {/* Health Score Banner + Zero-Based Action */}
            <div className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4 ${activeTier.bg}`}>
              <div className="flex items-center gap-3.5">
                {/* Circular Score Ring SVG */}
                <div className="relative w-14 h-14 shrink-0">
                  <svg viewBox="0 0 60 60" className="w-14 h-14 -rotate-90">
                    <circle
                      cx="30"
                      cy="30"
                      r="24"
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-700"
                      strokeWidth="6"
                    />
                    <circle
                      cx="30"
                      cy="30"
                      r="24"
                      fill="none"
                      stroke={activeTier.ring}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 24}
                      strokeDashoffset={2 * Math.PI * 24 * (1 - result.healthScore / 100)}
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-slate-900 dark:text-white">
                    {result.healthScore}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t('healthScoreLabel')}
                  </div>
                  <div className={`text-base font-extrabold flex items-center gap-1.5 ${activeTier.text}`}>
                    {result.healthTier === 'critical' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    {activeTier.label} ({result.healthScore}/100)
                  </div>
                  {result.rule.isZeroBased && !result.isZeroBalanced && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{t('zeroBasedHint')}</p>
                  )}
                </div>
              </div>

              {result.unassignedCash > 0.5 && (
                <button
                  type="button"
                  onClick={handleAutoAssignSurplus}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {t('autoAssignBtn')} (+{fmtMoney(result.unassignedCash)})
                </button>
              )}
            </div>

            {/* 4 Executive KPI Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t('kpiNetIncome')}
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {fmtMoney(result.monthlyNetIncome * mult)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  100% {viewMode === 'annual' ? t('perYear') : t('perMonth')}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t('kpiTotalSpending')}
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {fmtMoney(result.totalSpending * mult)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {(result.needsPct + result.wantsPct).toFixed(1)}% · {t('kpiSpendingSub')}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                  {t('kpiPlannedSavings')}
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-emerald-800 dark:text-emerald-300 mt-1">
                  {fmtMoney(result.plannedSavingsActual * mult)}
                </div>
                <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {result.plannedSavingsPct.toFixed(1)}% ({t('targetLabel')}: {result.rule.savingsPct}%)
                </div>
              </div>

              <div
                className={`rounded-xl border p-3.5 ${
                  result.isDeficit
                    ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30'
                    : result.isZeroBalanced
                    ? 'border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'
                }`}
              >
                <div
                  className={`text-[11px] font-semibold uppercase tracking-wide ${
                    result.isDeficit
                      ? 'text-rose-600 dark:text-rose-400'
                      : result.isZeroBalanced
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {result.isDeficit
                    ? t('kpiDeficit')
                    : result.isZeroBalanced
                    ? t('kpiZeroBalanced')
                    : t('kpiUnassigned')}
                </div>
                <div
                  className={`text-lg sm:text-xl font-extrabold mt-1 ${
                    result.isDeficit
                      ? 'text-rose-700 dark:text-rose-300'
                      : result.isZeroBalanced
                      ? 'text-blue-700 dark:text-blue-300'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {fmtMoney(result.unassignedCash * mult)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {result.unassignedPct.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Target vs Actual Rule Comparison Bars */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  {t('ruleComparisonTitle')} ({result.rule.needsPct}/{result.rule.wantsPct}/{result.rule.savingsPct})
                </h3>
              </div>

              <div className="space-y-4">
                {(
                  [
                    {
                      data: result.buckets.needs,
                      label: t('bucketNeeds'),
                      barOk: 'bg-blue-500',
                      barBad: 'bg-rose-500',
                      isSavings: false,
                    },
                    {
                      data: result.buckets.wants,
                      label: t('bucketWants'),
                      barOk: 'bg-purple-500',
                      barBad: 'bg-amber-500',
                      isSavings: false,
                    },
                    {
                      data: result.buckets.savings,
                      label: t('bucketSavings'),
                      barOk: 'bg-emerald-500',
                      barBad: 'bg-amber-500',
                      isSavings: true,
                    },
                  ] as const
                ).map(({ data, label, barOk, barBad, isSavings }) => {
                  const deltaAbs = Math.abs(data.deltaMonthly * mult);
                  const deltaText = isSavings
                    ? data.deltaMonthly >= 0
                      ? `+${fmtMoney(deltaAbs)} ${t('aboveGoal')}`
                      : `-${fmtMoney(deltaAbs)} ${t('shortOfGoal')}`
                    : data.deltaMonthly > 0.5
                    ? `+${fmtMoney(deltaAbs)} ${t('overTarget')}`
                    : `-${fmtMoney(deltaAbs)} ${t('underTarget')}`;

                  return (
                    <div key={data.bucket} className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs sm:text-sm">
                        <div className="font-bold text-slate-800 dark:text-slate-100">
                          {label}{' '}
                          <span className="font-semibold text-slate-500 dark:text-slate-400">
                            ({data.actualPct.toFixed(1)}% vs {data.targetPct}%)
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {fmtMoney(data.actualMonthly * mult)}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              data.isHealthy
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            }`}
                          >
                            {deltaText}
                          </span>
                        </div>
                      </div>

                      {/* Progress track with exact target tick */}
                      <div className="relative w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            data.isHealthy ? barOk : barBad
                          }`}
                          style={{ width: `${Math.min(100, Math.max(0, data.actualPct))}%` }}
                        />
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-indigo-600/80 dark:bg-white/80"
                          style={{ left: `${Math.min(100, data.targetPct)}%` }}
                          title={`${t('targetLabel')}: ${data.targetPct}%`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Native SVG Donut Chart + Interactive Legend */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <PieChart className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                {t('donutTitle')}
              </h3>

              {donutSegments.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-5 flex justify-center">
                    <div className="relative w-44 h-44">
                      <svg viewBox="0 0 180 180" className="w-44 h-44 -rotate-90" role="img" aria-label={t('donutTitle')}>
                        <circle
                          cx="90"
                          cy="90"
                          r={donutRadius}
                          fill="none"
                          stroke="currentColor"
                          className="text-slate-100 dark:text-slate-800"
                          strokeWidth="22"
                        />
                        {donutSegments.map((seg) => (
                          <circle
                            key={seg.key}
                            cx="90"
                            cy="90"
                            r={donutRadius}
                            fill="none"
                            stroke={seg.color}
                            strokeWidth={hoveredSlice === seg.key ? 26 : 22}
                            strokeDasharray={`${Math.max(0, seg.dashLen - 1.2)} ${donutCircumference}`}
                            strokeDashoffset={seg.dashOffset}
                            className="transition-all duration-200 cursor-pointer"
                            onMouseEnter={() => setHoveredSlice(seg.key)}
                            onMouseLeave={() => setHoveredSlice(null)}
                          />
                        ))}
                      </svg>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate max-w-[100px]">
                          {activeHoverItem
                            ? categoryLabels[activeHoverItem.key] || activeHoverItem.key
                            : t('donutCenterTotal')}
                        </span>
                        <span className="text-base font-extrabold text-slate-900 dark:text-white">
                          {fmtMoney((activeHoverItem ? activeHoverItem.monthly : totalDonutVal) * mult)}
                        </span>
                        {activeHoverItem && (
                          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                            {activeHoverItem.pctOfIncome.toFixed(1)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-7 grid grid-cols-1 xs:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pe-1">
                    {donutSegments.map((seg) => (
                      <div
                        key={seg.key}
                        onMouseEnter={() => setHoveredSlice(seg.key)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        className={`flex items-center justify-between gap-2 px-2 py-1 rounded-lg text-xs cursor-pointer transition-colors ${
                          hoveredSlice === seg.key
                            ? 'bg-slate-100 dark:bg-slate-800'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span className="truncate text-slate-700 dark:text-slate-300 font-medium">
                            {categoryLabels[seg.key] || seg.key}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-slate-100 shrink-0">
                          {seg.pctOfIncome.toFixed(0)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center text-sm text-slate-400 dark:text-slate-500">
                  {t('noDataChart')}
                </div>
              )}
            </div>

            {/* Financial Diagnostics Strip (Housing 30%, Emergency Runway, 5-Yr Wealth) */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {t('diagnosticsTitle')}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Housing Ratio */}
                <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Home className="w-3.5 h-3.5" />
                    {t('housingRatioLabel')}
                  </div>
                  <div
                    className={`text-lg font-extrabold mt-1 ${
                      result.housingHealthy
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {result.housingRatioPct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {result.housingHealthy ? t('housingRatioHealthy') : t('housingRatioWarning')}
                  </div>
                </div>

                {/* Emergency Fund Runway */}
                <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t('emergency3MoLabel')} / 6m
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">
                    {fmtMoney(result.emergencyTarget3Mo)} – {fmtMoney(result.emergencyTarget6Mo)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {result.monthsTo6MoEmergency === 0
                      ? t('alreadyFunded')
                      : result.monthsTo6MoEmergency !== null
                      ? `${result.monthsTo6MoEmergency} ${t('monthsToGoal')} (6m)`
                      : t('noSavingsCapacity')}
                  </div>
                </div>

                {/* 5-Year Projected Wealth */}
                <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t('wealth5YrLabel')} ({result.expectedReturnPct}%)
                  </div>
                  <div className="text-lg font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                    {fmtMoney(result.projected5YrPlanned)}
                  </div>
                  {result.unassignedCash > 1 && (
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {t('wealthWithSurplusHint')} {fmtMoney(result.projected5YrWithSurplus)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Categorized Monthly & Annual Breakdown Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('tableTitle')}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/40 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="px-4 py-3 font-semibold">{t('colCategory')}</th>
                <th className="px-4 py-3 font-semibold">{t('colBucket')}</th>
                <th className="px-4 py-3 font-semibold text-right">{t('colMonthly')}</th>
                <th className="px-4 py-3 font-semibold text-right">{t('colAnnual')}</th>
                <th className="px-4 py-3 font-semibold text-right">{t('colShare')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.lineItems
                .filter((i) => i.monthly > 0)
                .map((item) => (
                  <tr
                    key={item.key}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      {categoryLabels[item.key] || item.key}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-bold rounded-full ${bucketBadgeStyle(
                          item.bucket
                        )}`}
                      >
                        {item.bucket === 'needs'
                          ? t('bucketNeeds')
                          : item.bucket === 'wants'
                          ? t('bucketWants')
                          : t('bucketSavings')}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {fmtMoney(item.monthly)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">
                      {fmtMoney(item.annual)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-slate-700 dark:text-slate-300">
                      {item.pctOfIncome.toFixed(1)}%
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
