'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  AutoLoanInput,
  CREDIT_TIER_BENCHMARKS,
  buildAmortizationCsv,
  calculateAffordability,
  calculateAutoLoan,
  calculateRebateVsApr,
} from '@/lib/utils/autoLoanEngine';

interface Props {
  calcDef?: CalculatorDef;
}

type AutoTab = 'payment' | 'affordability' | 'rebate' | 'schedule';
type AutoCurr = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';

const CURR_SYM: Record<AutoCurr, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$',
  CHF: 'CHF ',
};

const DEFAULT_AUTO: AutoLoanInput = {
  vehiclePrice: 38000,
  downPayment: 5000,
  tradeInValue: 8000,
  tradeInOwed: 3000,
  salesTaxRate: 7.0,
  tradeInReducesTax: true,
  titleAndFees: 850,
  includeTaxesFeesInLoan: true,
  loanTermMonths: 60,
  interestRate: 6.49,
  extraMonthlyPayment: 100,
  grossMonthlyIncome: 7000,
};

function fmtMoney(v: number, sym: string, dec = 0): string {
  const abs = Math.abs(v);
  return `${v < 0 ? '-' : ''}${sym}${abs.toLocaleString('en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  })}`;
}

export const AutoLoanCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('AutoLoanCalculator');
  const locale = useLocale();

  const [tab, setTab] = useState<AutoTab>('payment');
  const [currency, setCurrency] = useState<AutoCurr>(() =>
    locale === 'es' || locale === 'fr' || locale === 'de' ? 'EUR' : 'USD'
  );
  const [input, setInput] = useState<AutoLoanInput>({ ...DEFAULT_AUTO });
  const [targetPayment, setTargetPayment] = useState(550);
  const [cashRebate, setCashRebate] = useState(3000);
  const [promoApr, setPromoApr] = useState(1.9);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tb = q.get('tab');
    if (tb === 'payment' || tb === 'affordability' || tb === 'rebate' || tb === 'schedule') {
      setTab(tb);
    }
    const vp = q.get('vehiclePrice');
    const ir = q.get('interestRate');
    if (vp || ir) {
      setInput((prev) => ({
        ...prev,
        vehiclePrice: vp && Number.isFinite(Number(vp)) ? Number(vp) : prev.vehiclePrice,
        interestRate: ir && Number.isFinite(Number(ir)) ? Number(ir) : prev.interestRate,
      }));
    }
  }, []);

  const sym = CURR_SYM[currency];
  const res = useMemo(
    () => calculateAutoLoan({ ...input, startDate: new Date(2026, 0, 1) }),
    [input]
  );
  const affRes = useMemo(
    () =>
      calculateAffordability({
        targetMonthlyPayment: targetPayment,
        downPayment: input.downPayment,
        tradeInValue: input.tradeInValue,
        tradeInOwed: input.tradeInOwed,
        salesTaxRate: input.salesTaxRate,
        tradeInReducesTax: input.tradeInReducesTax,
        titleAndFees: input.titleAndFees,
        includeTaxesFeesInLoan: input.includeTaxesFeesInLoan,
        loanTermMonths: input.loanTermMonths,
        interestRate: input.interestRate,
      }),
    [targetPayment, input]
  );
  const duelRes = useMemo(
    () =>
      calculateRebateVsApr({
        vehiclePrice: input.vehiclePrice,
        downPayment: input.downPayment,
        tradeInValue: input.tradeInValue,
        tradeInOwed: input.tradeInOwed,
        salesTaxRate: input.salesTaxRate,
        tradeInReducesTax: input.tradeInReducesTax,
        titleAndFees: input.titleAndFees,
        includeTaxesFeesInLoan: input.includeTaxesFeesInLoan,
        loanTermMonths: input.loanTermMonths,
        cashRebate,
        standardApr: input.interestRate,
        promoApr,
      }),
    [input, cashRebate, promoApr]
  );

  const handleReset = () => {
    setTab('payment');
    setInput({ ...DEFAULT_AUTO });
    setTargetPayment(550);
    setCashRebate(3000);
    setPromoApr(1.9);
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    url.searchParams.set('vehiclePrice', String(input.vehiclePrice));
    url.searchParams.set('interestRate', String(input.interestRate));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCsv = () => {
    const csv = buildAmortizationCsv(res.monthlySchedule, sym);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'auto-loan-schedule-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: OTD Cost Split Bar (Principal vs Interest vs Tax & Fees)
  const otdParts = [
    { label: t('segPrincipal'), val: Math.max(0, res.loanPrincipal - res.salesTaxAmount - res.titleAndFees), cls: 'fill-indigo-600 dark:fill-indigo-500', dot: 'bg-indigo-600 dark:bg-indigo-500' },
    { label: t('segInterest'), val: res.interestWithExtra, cls: 'fill-rose-500 dark:fill-rose-400', dot: 'bg-rose-500 dark:bg-rose-400' },
    { label: t('segTaxFees'), val: res.salesTaxAmount + res.titleAndFees, cls: 'fill-amber-500 dark:fill-amber-400', dot: 'bg-amber-500 dark:bg-amber-400' },
  ];
  const otdSum = Math.max(1, otdParts.reduce((s, x) => s + x.val, 0));

  // SVG #2: Balance vs Cumulative Interest Curve across yearly schedule
  const svgW = 520;
  const svgH = 180;
  const padL = 52;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const curvePts = [
    { yr: 0, bal: res.loanPrincipal, int: 0 },
    ...res.yearlySchedule.map((r) => ({
      yr: r.year,
      bal: r.endingBalance,
      int: r.cumulativeInterest,
    })),
  ];
  const maxCurve = Math.max(1000, res.loanPrincipal, ...curvePts.map((p) => p.int));
  const cx = (i: number) => padL + (i / Math.max(1, curvePts.length - 1)) * plotW;
  const cy = (v: number) => padT + plotH - (Math.max(0, v) / maxCurve) * plotH;
  const balPath = curvePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${cx(i).toFixed(1)} ${cy(p.bal).toFixed(1)}`).join(' ');
  const intPath = curvePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${cx(i).toFixed(1)} ${cy(p.int).toFixed(1)}`).join(' ');

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-50/70 via-white to-amber-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
              {t('badge')}
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {t('title')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              {t('description')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              {(Object.keys(CURR_SYM) as AutoCurr[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-2 py-1 rounded text-xs font-semibold ${
                    currency === c
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button type="button" onClick={handleShare} className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              {copied ? t('copied') : t('share')}
            </button>
            <button type="button" onClick={handleCsv} className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300">
              {t('exportCsv')}
            </button>
            <button type="button" onClick={handleReset} className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {t('reset')}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t('creditQuickApr')}</span>
          {CREDIT_TIER_BENCHMARKS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setInput({ ...input, interestRate: tier.newApr })}
              className="px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400"
            >
              {tier.scoreRange}: {tier.newApr}%
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              ['payment', t('tabPayment')],
              ['affordability', t('tabAffordability')],
              ['rebate', t('tabRebate')],
              ['schedule', t('tabSchedule')],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                tab === id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {tab === 'affordability' ? (
                <label className="block col-span-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('targetMonthly')} ({sym})</span>
                  <input type="number" step={25} value={targetPayment} onChange={(e) => setTargetPayment(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
              ) : (
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('vehiclePrice')} ({sym})</span>
                  <input type="number" step={1000} value={input.vehiclePrice} onChange={(e) => setInput({ ...input, vehiclePrice: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
              )}
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('downPayment')} ({sym})</span>
                <input type="number" step={500} value={input.downPayment} onChange={(e) => setInput({ ...input, downPayment: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('tradeInVal')} ({sym})</span>
                <input type="number" step={500} value={input.tradeInValue} onChange={(e) => setInput({ ...input, tradeInValue: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('tradeInOwed')} ({sym})</span>
                <input type="number" step={500} value={input.tradeInOwed} onChange={(e) => setInput({ ...input, tradeInOwed: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('apr')} (%)</span>
                <input type="number" min={0} max={35} step={0.1} value={input.interestRate} onChange={(e) => setInput({ ...input, interestRate: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('termMonths')}</span>
                <select value={input.loanTermMonths} onChange={(e) => setInput({ ...input, loanTermMonths: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {[36, 48, 60, 72, 84].map((m) => (
                    <option key={m} value={m}>{m} mo</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('salesTax')} (%)</span>
                <input type="number" min={0} max={25} step={0.25} value={input.salesTaxRate} onChange={(e) => setInput({ ...input, salesTaxRate: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('extraMonthly')} ({sym})</span>
                <input type="number" min={0} step={25} value={input.extraMonthlyPayment || 0} onChange={(e) => setInput({ ...input, extraMonthlyPayment: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
            </div>

            {tab === 'rebate' && (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('cashRebate')} ({sym})</span>
                  <input type="number" step={250} value={cashRebate} onChange={(e) => setCashRebate(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('promoApr')} (%)</span>
                  <input type="number" min={0} max={20} step={0.1} value={promoApr} onChange={(e) => setPromoApr(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
              </div>
            )}

            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={input.tradeInReducesTax} onChange={(e) => setInput({ ...input, tradeInReducesTax: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{t('tradeInTaxCredit')}</span>
            </label>
          </div>

          {/* Adaptive SVG #1: OTD Cost Split Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('chart1Title')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('chart1Subtitle')}</p>
            <svg viewBox="0 0 420 50" className="w-full h-12 mt-2" role="img" aria-label={t('chart1Title')}>
              <rect x={0} y={10} width={420} height={26} rx={7} className="fill-slate-100 dark:fill-slate-800" />
              {(() => {
                let x = 0;
                return otdParts.map((seg, i) => {
                  const w = (Math.max(0, seg.val) / otdSum) * 420;
                  const curX = x;
                  x += w;
                  return w > 0.5 ? (
                    <rect key={seg.label} x={curX} y={10} width={w} height={26} rx={i === 0 ? 6 : 0} className={seg.cls} />
                  ) : null;
                });
              })()}
            </svg>
            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              {otdParts.map((seg) => (
                <span key={seg.label} className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span className={`inline-block w-2.5 h-2.5 rounded-sm ${seg.dot}`} />
                  {seg.label}: <strong className="text-slate-900 dark:text-white">{fmtMoney(seg.val, sym)}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {tab === 'affordability' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl p-3.5 bg-indigo-600 text-white shadow-sm">
                <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiMaxCar')}</div>
                <div className="mt-1 text-xl font-extrabold">{fmtMoney(affRes.maxVehiclePrice, sym)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
                <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{t('kpiLoanAmt')}</div>
                <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{fmtMoney(affRes.maxLoanAmount, sym)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 col-span-2 sm:col-span-1">
                <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">{t('kpiTotalInterest')}</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{fmtMoney(affRes.totalInterest, sym)}</div>
              </div>
            </div>
          ) : tab === 'rebate' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl p-3.5 bg-emerald-600 text-white shadow-sm">
                <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiDuelWinner')}</div>
                <div className="mt-1 text-xl font-extrabold">
                  {duelRes.winner === 'rebate' ? t('winRebate') : duelRes.winner === 'promo' ? t('winPromo') : t('winTie')}
                </div>
                <div className="mt-0.5 text-[11px] opacity-90">{t('savesLabel')}: {fmtMoney(duelRes.netSavings, sym)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/30">
                <div className="text-[11px] font-semibold uppercase text-indigo-700 dark:text-indigo-300">{t('kpiBreakEvenApr')}</div>
                <div className="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-200">{duelRes.breakEvenStandardApr.toFixed(2)}%</div>
              </div>
              <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 col-span-2 sm:col-span-1">
                <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">{t('kpiPromoMo')}</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{fmtMoney(duelRes.promoOption.monthlyPayment, sym, 2)}</div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{t('rebateMoShort')}: {fmtMoney(duelRes.rebateOption.monthlyPayment, sym, 2)}</div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl p-3.5 bg-indigo-600 text-white shadow-sm">
                <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiMonthly')}</div>
                <div className="mt-1 text-xl font-extrabold">{fmtMoney(res.monthlyPayment, sym, 2)}</div>
                <div className="mt-0.5 text-[11px] opacity-85">{t('biweeklyShort')}: {fmtMoney(res.biweeklyPayment, sym, 2)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
                <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">{t('kpiOtd')}</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{fmtMoney(res.outTheDoorPrice, sym)}</div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{t('kpiLoanAmt')}: {fmtMoney(res.loanPrincipal, sym)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30">
                <div className="text-[11px] font-semibold uppercase text-rose-700 dark:text-rose-300">{t('kpiTotalInterest')}</div>
                <div className="mt-1 text-xl font-extrabold text-rose-900 dark:text-rose-200">{fmtMoney(res.totalBaseInterest, sym)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
                <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{t('kpiExtraSaved')}</div>
                <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{fmtMoney(res.interestSavedWithExtra, sym)}</div>
                <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">{res.monthsSaved} mo</div>
              </div>
            </div>
          )}

          {/* Term Comparison Table (36–84 Months) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
              {t('termTableTitle')}
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/60 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2">{t('termMonths')}</th>
                  <th className="px-3 py-2 text-right">{t('kpiMonthly')}</th>
                  <th className="px-3 py-2 text-right">{t('kpiTotalInterest')}</th>
                  <th className="px-3 py-2 text-right">{t('colTotalCost')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {res.termComparison.map((row) => (
                  <tr key={row.termMonths} className={row.isCurrent ? 'bg-indigo-50/60 dark:bg-indigo-950/30' : 'bg-white dark:bg-slate-900'}>
                    <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">{row.termMonths} mo</td>
                    <td className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{fmtMoney(row.monthlyPayment, sym, 2)}</td>
                    <td className="px-3 py-2 text-right text-rose-700 dark:text-rose-400">{fmtMoney(row.totalInterest, sym)}</td>
                    <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">{fmtMoney(row.totalCost, sym)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Adaptive SVG #2: Balance Paydown vs Cumulative Interest Curve */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">{t('chart2Title')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('chart2Subtitle')}</p>
              </div>
              <div className="flex gap-3 text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-indigo-700 dark:text-indigo-400">
                  <span className="inline-block w-3 h-0.5 bg-indigo-600 dark:bg-indigo-400" />
                  {t('legendBalance')}
                </span>
                <span className="flex items-center gap-1 text-rose-700 dark:text-rose-400">
                  <span className="inline-block w-3 h-0.5 bg-rose-500 dark:bg-rose-400" />
                  {t('legendCumInt')}
                </span>
              </div>
            </div>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-44 mt-2" role="img" aria-label={t('chart2Title')}>
              {[0, 0.5, 1].map((f) => {
                const y = padT + plotH * (1 - f);
                return (
                  <g key={f}>
                    <line x1={padL} y1={y} x2={svgW - padR} y2={y} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth={1} />
                    <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {sym}{Math.round((maxCurve * f) / 1000)}k
                    </text>
                  </g>
                );
              })}
              <path d={balPath} fill="none" strokeWidth={2.5} className="stroke-indigo-600 dark:stroke-indigo-400" />
              <path d={intPath} fill="none" strokeWidth={2.5} className="stroke-rose-500 dark:stroke-rose-400" />
              {curvePts.map((pt, i) => (
                <text key={pt.yr} x={cx(i)} y={svgH - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                  Y{pt.yr}
                </text>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutoLoanCalculatorView;
