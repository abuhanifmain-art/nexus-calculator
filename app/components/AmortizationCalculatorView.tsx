'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  AmortizationInput,
  AmortizationMethod,
  CompoundingMode,
  buildAmortizationScheduleCsv,
  calculateAmortization,
} from '@/lib/utils/amortizationEngine';

interface Props {
  calcDef?: CalculatorDef;
}

type AmortTab = 'schedule' | 'extra' | 'methods' | 'biweekly';
type AmortCurr = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';

const CURR_SYM: Record<AmortCurr, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$',
  CHF: 'CHF ',
};

const DEFAULT_AMORT: AmortizationInput = {
  loanAmount: 350000,
  interestRate: 6.5,
  termYears: 30,
  termMonths: 0,
  startYear: 2026,
  startMonth: 1,
  method: 'fixedPayment',
  compounding: 'monthly',
  extraMonthly: 250,
  extraMonthlyStartMonth: 1,
  extraYearly: 2000,
  extraYearlyMonth: 12,
  extraOneTime: 0,
  extraOneTimeMonth: 12,
};

function fmtMoney(v: number, sym: string, dec = 0): string {
  const abs = Math.abs(v);
  return `${v < 0 ? '-' : ''}${sym}${abs.toLocaleString('en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  })}`;
}

export const AmortizationCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('AmortizationCalculator');
  const locale = useLocale();

  const [tab, setTab] = useState<AmortTab>('schedule');
  const [currency, setCurrency] = useState<AmortCurr>(() =>
    locale === 'es' || locale === 'fr' || locale === 'de' ? 'EUR' : 'USD'
  );
  const [input, setInput] = useState<AmortizationInput>({ ...DEFAULT_AMORT });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tb = q.get('tab');
    if (tb === 'schedule' || tb === 'extra' || tb === 'methods' || tb === 'biweekly') {
      setTab(tb);
    }
    const amt = q.get('loanAmount');
    const ir = q.get('interestRate');
    const yrs = q.get('termYears');
    if (amt || ir || yrs) {
      setInput((prev) => ({
        ...prev,
        loanAmount: amt && Number.isFinite(Number(amt)) ? Number(amt) : prev.loanAmount,
        interestRate: ir && Number.isFinite(Number(ir)) ? Number(ir) : prev.interestRate,
        termYears: yrs && Number.isFinite(Number(yrs)) ? Number(yrs) : prev.termYears,
      }));
    }
  }, []);

  const sym = CURR_SYM[currency];
  const res = useMemo(() => calculateAmortization(input), [input]);
  const germanAlt = useMemo(
    () =>
      calculateAmortization({
        ...input,
        method: 'fixedPrincipal',
        extraMonthly: 0,
        extraYearly: 0,
        extraOneTime: 0,
      }),
    [input]
  );

  const handleReset = () => {
    setTab('schedule');
    setInput({ ...DEFAULT_AMORT });
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    url.searchParams.set('loanAmount', String(input.loanAmount));
    url.searchParams.set('interestRate', String(input.interestRate));
    url.searchParams.set('termYears', String(input.termYears));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCsv = () => {
    const csv = buildAmortizationScheduleCsv(res.monthlySchedule, sym);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'amortization-schedule-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: Baseline vs Accelerated Balance Paydown Curve
  const svgW = 520;
  const svgH = 185;
  const padL = 54;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const pts = res.chartSeries;
  const maxBal = Math.max(1000, input.loanAmount);
  const bx = (i: number) => padL + (i / Math.max(1, pts.length - 1)) * plotW;
  const by = (v: number) => padT + plotH - (Math.max(0, v) / maxBal) * plotH;
  const baseLine = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${bx(i).toFixed(1)} ${by(p.baselineBalance).toFixed(1)}`)
    .join(' ');
  const activeLine = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${bx(i).toFixed(1)} ${by(p.balance).toFixed(1)}`)
    .join(' ');

  // SVG #2: Annual Principal vs Interest Stacked Bars (first 10 years or sampled)
  const barRows = res.yearlySchedule.slice(0, 12);
  const maxBar = Math.max(1, ...barRows.map((r) => r.principal + r.interest + r.extraPayment));

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-50/70 via-white to-indigo-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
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
              {(Object.keys(CURR_SYM) as AmortCurr[]).map((c) => (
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

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              ['schedule', t('tabSchedule')],
              ['extra', t('tabExtra')],
              ['methods', t('tabMethods')],
              ['biweekly', t('tabBiweekly')],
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
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('loanAmount')} ({sym})</span>
                <input type="number" step={5000} value={input.loanAmount} onChange={(e) => setInput({ ...input, loanAmount: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('interestRate')} (%)</span>
                <input type="number" min={0} max={30} step={0.125} value={input.interestRate} onChange={(e) => setInput({ ...input, interestRate: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('termYears')}</span>
                <input type="number" min={1} max={50} step={1} value={input.termYears} onChange={(e) => setInput({ ...input, termYears: Number(e.target.value) || 1 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('methodLabel')}</span>
                <select value={input.method} onChange={(e) => setInput({ ...input, method: e.target.value as AmortizationMethod })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <option value="fixedPayment">{t('methodFrench')}</option>
                  <option value="fixedPrincipal">{t('methodGerman')}</option>
                </select>
              </label>
              <label className="block col-span-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('compoundingLabel')}</span>
                <select value={input.compounding} onChange={(e) => setInput({ ...input, compounding: e.target.value as CompoundingMode })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <option value="monthly">{t('compMonthly')}</option>
                  <option value="semiAnnual">{t('compSemiAnnual')}</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('extraMonthly')} ({sym})</span>
                <input type="number" min={0} step={50} value={input.extraMonthly || 0} onChange={(e) => setInput({ ...input, extraMonthly: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('extraYearly')} ({sym})</span>
                <input type="number" min={0} step={250} value={input.extraYearly || 0} onChange={(e) => setInput({ ...input, extraYearly: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block col-span-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('extraOneTime')} ({sym})</span>
                <input type="number" min={0} step={1000} value={input.extraOneTime || 0} onChange={(e) => setInput({ ...input, extraOneTime: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
            </div>
          </div>

          {/* Adaptive SVG #2: Annual Principal vs Interest Stacked Bars */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('chart2Title')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('chart2Subtitle')}</p>
            <svg viewBox="0 0 420 148" className="w-full h-36 mt-2" role="img" aria-label={t('chart2Title')}>
              {barRows.map((r, i) => {
                const bw = 24;
                const gap = 8;
                const x = 18 + i * (bw + gap);
                const hPrin = ((r.principal + r.extraPayment) / maxBar) * 108;
                const hInt = (r.interest / maxBar) * 108;
                return (
                  <g key={r.year}>
                    <rect x={x} y={120 - hPrin - hInt} width={bw} height={Math.max(1, hInt)} rx={2} className="fill-rose-500 dark:fill-rose-400" />
                    <rect x={x} y={120 - hPrin} width={bw} height={Math.max(1, hPrin)} rx={2} className="fill-emerald-600 dark:fill-emerald-500" />
                    <text x={x + bw / 2} y={136} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px]">
                      Y{r.year}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-1 flex gap-4 text-[11px] font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <span className="inline-block w-2.5 h-2.5 rounded-sm bg-emerald-600 dark:bg-emerald-500" />
                {t('legendPrincipal')}
              </span>
              <span className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
                <span className="inline-block w-2.5 h-2.5 rounded-sm bg-rose-500 dark:bg-rose-400" />
                {t('legendInterest')}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl p-3.5 bg-indigo-600 text-white shadow-sm">
              <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiMonthly')}</div>
              <div className="mt-1 text-xl font-extrabold">{fmtMoney(res.firstMonthlyPayment, sym, 2)}</div>
              <div className="mt-0.5 text-[11px] opacity-85">{t('effAprShort')}: {res.effectiveAnnualAprPct.toFixed(2)}%</div>
            </div>
            <div className="rounded-xl p-3.5 border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30">
              <div className="text-[11px] font-semibold uppercase text-rose-700 dark:text-rose-300">{t('kpiTotalInterest')}</div>
              <div className="mt-1 text-xl font-extrabold text-rose-900 dark:text-rose-200">{fmtMoney(res.totalInterest, sym)}</div>
              <div className="mt-0.5 text-[11px] text-rose-700 dark:text-rose-400">{res.interestPercent.toFixed(1)}%</div>
            </div>
            <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
              <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{t('kpiIntSaved')}</div>
              <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{fmtMoney(res.interestSaved, sym)}</div>
              <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">{res.monthsSaved} mo · {res.payoffDateLabel}</div>
            </div>
            <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30">
              <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">{t('kpiBiweeklySave')}</div>
              <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">{fmtMoney(res.biweeklyInterestSaved, sym)}</div>
              <div className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-400">{res.biweeklyMonthsSaved} mo</div>
            </div>
          </div>

          {/* Method / Milestone Summary Panel */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowBaseInterest')}</span>
              <span className="font-bold text-slate-900 dark:text-white">{fmtMoney(res.baselineTotalInterest, sym)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowGermanInterest')}</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">{fmtMoney(germanAlt.baselineTotalInterest, sym)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowTippingPoint')}</span>
              <span className="font-bold text-slate-900 dark:text-white">{res.tippingPointDateLabel || '—'} (M{res.tippingPointMonth || 0})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowHalfway')}</span>
              <span className="font-bold text-indigo-700 dark:text-indigo-400">{res.halfwayDateLabel || '—'} (M{res.halfwayMonth || 0})</span>
            </div>
          </div>

          {/* Adaptive SVG #1: Baseline vs Accelerated Balance Paydown Curve */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">{t('chart1Title')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('chart1Subtitle')}</p>
              </div>
              <div className="flex gap-3 text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <span className="inline-block w-3 h-0.5 bg-slate-400 dark:bg-slate-500" />
                  {t('legendBaseline')}
                </span>
                <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <span className="inline-block w-3 h-0.5 bg-emerald-600 dark:bg-emerald-400" />
                  {t('legendAccelerated')}
                </span>
              </div>
            </div>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-44 mt-2" role="img" aria-label={t('chart1Title')}>
              {[0, 0.5, 1].map((f) => {
                const y = padT + plotH * (1 - f);
                return (
                  <g key={f}>
                    <line x1={padL} y1={y} x2={svgW - padR} y2={y} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth={1} />
                    <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {sym}{Math.round((maxBal * f) / 1000)}k
                    </text>
                  </g>
                );
              })}
              <path d={baseLine} fill="none" strokeWidth={2} strokeDasharray="4 4" className="stroke-slate-400 dark:stroke-slate-500" />
              <path d={activeLine} fill="none" strokeWidth={2.5} className="stroke-emerald-600 dark:stroke-emerald-400" />
              {pts.map((pt, i) => (
                i % Math.max(1, Math.floor(pts.length / 6)) === 0 && (
                  <text key={`${pt.year}-${i}`} x={bx(i)} y={svgH - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                    Y{pt.year}
                  </text>
                )
              ))}
            </svg>
          </div>

          {/* Yearly Amortization Table Preview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto max-h-60 overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 sticky top-0">
                <tr>
                  <th className="px-3 py-2">{t('colYear')}</th>
                  <th className="px-3 py-2 text-right">{t('legendPrincipal')}</th>
                  <th className="px-3 py-2 text-right">{t('legendInterest')}</th>
                  <th className="px-3 py-2 text-right">{t('colExtra')}</th>
                  <th className="px-3 py-2 text-right">{t('colEndBal')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {res.yearlySchedule.map((row) => (
                  <tr key={row.year} className="bg-white dark:bg-slate-900">
                    <td className="px-3 py-1.5 font-semibold text-slate-900 dark:text-white">{row.calendarYear} (Y{row.year})</td>
                    <td className="px-3 py-1.5 text-right text-emerald-700 dark:text-emerald-400">{fmtMoney(row.principal, sym)}</td>
                    <td className="px-3 py-1.5 text-right text-rose-700 dark:text-rose-400">{fmtMoney(row.interest, sym)}</td>
                    <td className="px-3 py-1.5 text-right text-indigo-700 dark:text-indigo-400">{fmtMoney(row.extraPayment, sym)}</td>
                    <td className="px-3 py-1.5 text-right font-bold text-slate-900 dark:text-white">{fmtMoney(row.endingBalance, sym)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmortizationCalculatorView;
