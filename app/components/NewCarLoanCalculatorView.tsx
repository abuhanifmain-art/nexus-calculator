'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  FilingStatus,
  NEW_CAR_CURRENCIES,
  NEW_CAR_PRESETS,
  NewCarCurrency,
  NewCarLoanInput,
  NewCarTab,
  calculateNewCarLoan,
  generateNewCarCsv,
} from '@/lib/utils/newCarLoanEngine';

interface Props {
  calcDef?: CalculatorDef;
}

const DEFAULT_NC: NewCarLoanInput = {
  msrp: 44000,
  dealerDiscount: 2000,
  factoryRebate: 1500,
  destinationAndDocFees: 1650,
  salesTaxPct: 7.0,
  downPayment: 6000,
  tradeInValue: 4000,
  tradeInReducesTax: true,
  aprPct: 5.99,
  termMonths: 60,
  isUsAssembledEligible: true,
  filingStatus: 'single',
  annualMagi: 88000,
  marginalTaxPct: 22,
  leaseTermMonths: 36,
  leaseResidualPct: 58,
  leaseMoneyFactor: 0.0024,
  leaseAcquisitionFee: 695,
  leaseDownPayment: 3000,
  grossMonthlyIncome: 7500,
};

function fmtMoney(val: number, sym: string, decimals = 0): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${sym}${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const NewCarLoanCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('NewCarLoanCalculator');
  const locale = useLocale();

  const [tab, setTab] = useState<NewCarTab>('otd');
  const [currency, setCurrency] = useState<NewCarCurrency>(() =>
    locale === 'es' || locale === 'fr' || locale === 'de' ? 'EUR' : 'USD'
  );
  const [input, setInput] = useState<NewCarLoanInput>(() => ({
    ...DEFAULT_NC,
    isUsAssembledEligible: locale === 'en',
  }));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tb = q.get('tab');
    if (tb === 'otd' || tb === 'gap' || tb === 'lease' || tb === 'credit') setTab(tb);
    const msrp = q.get('msrp');
    const apr = q.get('aprPct');
    if (msrp || apr) {
      setInput((prev) => ({
        ...prev,
        msrp: msrp && Number.isFinite(Number(msrp)) ? Number(msrp) : prev.msrp,
        aprPct: apr && Number.isFinite(Number(apr)) ? Number(apr) : prev.aprPct,
      }));
    }
  }, []);

  const sym = NEW_CAR_CURRENCIES[currency].symbol;
  const res = useMemo(() => calculateNewCarLoan(input), [input]);

  const applyPreset = (id: string) => {
    const p = NEW_CAR_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setTab(p.tab);
    setCurrency(p.currency);
    setInput((prev) => ({ ...prev, ...p.input }));
  };

  const handleReset = () => {
    setTab('otd');
    setCurrency(locale === 'es' || locale === 'fr' || locale === 'de' ? 'EUR' : 'USD');
    setInput({ ...DEFAULT_NC, isUsAssembledEligible: locale === 'en' });
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    url.searchParams.set('msrp', String(input.msrp));
    url.searchParams.set('aprPct', String(input.aprPct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCsv = () => {
    const csv = generateNewCarCsv(res, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'new-car-loan-gap-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: Loan Balance vs New-Car Depreciating Value (GAP Underwater Zone)
  const svgW = 520;
  const svgH = 185;
  const padL = 52;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxVal = Math.max(
    1000,
    ...res.gapTimeline.map((pt) => Math.max(pt.loanBalance, pt.vehicleValue))
  );
  const gx = (i: number) => padL + (i / Math.max(1, res.gapTimeline.length - 1)) * plotW;
  const gy = (v: number) => padT + plotH - (Math.max(0, v) / maxVal) * plotH;
  const pathBal = res.gapTimeline
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${gx(i).toFixed(1)} ${gy(pt.loanBalance).toFixed(1)}`)
    .join(' ');
  const pathVal = res.gapTimeline
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${gx(i).toFixed(1)} ${gy(pt.vehicleValue).toFixed(1)}`)
    .join(' ');

  // SVG #2: 6-Year Buy Net Cost vs 6-Year Lease Outlay Bar
  const max6Yr = Math.max(1, res.buy6YrNetCostAfterEquity, res.lease6YrTotalCashOut);

  const presetLabels: Record<string, string> = {
    us_suv_60m: t('presetSuv'),
    zero_down_84m_gap: t('presetGap84'),
    buy_vs_lease_36m: t('presetLease'),
    eu_compact_eur: t('presetEu'),
  };

  const tierLabels: Record<string, string> = {
    superPrime: t('tierSuper'),
    prime: t('tierPrime'),
    nearPrime: t('tierNear'),
    subprime: t('tierSub'),
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-sky-50/70 via-white to-indigo-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300 border border-sky-200 dark:border-sky-800/60">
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
              {(Object.keys(NEW_CAR_CURRENCIES) as NewCarCurrency[]).map((c) => (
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
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t('presetsLabel')}</span>
          {NEW_CAR_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400"
            >
              {presetLabels[p.id]}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              ['otd', t('tabOtd')],
              ['gap', t('tabGap')],
              ['lease', t('tabLease')],
              ['credit', t('tabCredit')],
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
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('msrp')} ({sym})</span>
                <input type="number" step={1000} value={input.msrp} onChange={(e) => setInput({ ...input, msrp: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('dealerDiscount')} ({sym})</span>
                <input type="number" step={250} value={input.dealerDiscount} onChange={(e) => setInput({ ...input, dealerDiscount: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('factoryRebate')} ({sym})</span>
                <input type="number" step={250} value={input.factoryRebate} onChange={(e) => setInput({ ...input, factoryRebate: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('destFees')} ({sym})</span>
                <input type="number" step={100} value={input.destinationAndDocFees} onChange={(e) => setInput({ ...input, destinationAndDocFees: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('downPayment')} ({sym})</span>
                <input type="number" step={500} value={input.downPayment} onChange={(e) => setInput({ ...input, downPayment: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('tradeIn')} ({sym})</span>
                <input type="number" step={500} value={input.tradeInValue} onChange={(e) => setInput({ ...input, tradeInValue: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('apr')} (%)</span>
                <input type="number" min={0} max={30} step={0.1} value={input.aprPct} onChange={(e) => setInput({ ...input, aprPct: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('termMonths')}</span>
                <select value={input.termMonths} onChange={(e) => setInput({ ...input, termMonths: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {[36, 48, 60, 72, 84].map((m) => (
                    <option key={m} value={m}>{m} mo</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('salesTax')} (%)</span>
                <input type="number" min={0} max={25} step={0.25} value={input.salesTaxPct} onChange={(e) => setInput({ ...input, salesTaxPct: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('filingStatus')}</span>
                <select value={input.filingStatus} onChange={(e) => setInput({ ...input, filingStatus: e.target.value as FilingStatus })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <option value="single">{t('filingSingle')}</option>
                  <option value="married">{t('filingMarried')}</option>
                </select>
              </label>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={input.isUsAssembledEligible} onChange={(e) => setInput({ ...input, isUsAssembledEligible: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{t('obbbaEligible')}</span>
            </label>
          </div>

          {/* Adaptive SVG #2: 6-Year Buy vs Lease Net Cost Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('chart2Title')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('chart2Subtitle')}</p>
            <svg viewBox="0 0 420 96" className="w-full h-24 mt-2" role="img" aria-label={t('chart2Title')}>
              <text x={4} y={28} className="fill-slate-700 dark:fill-slate-300 text-[11px] font-bold">{t('labelBuy6Yr')}</text>
              <rect x={115} y={14} width={Math.max(4, (Math.max(0, res.buy6YrNetCostAfterEquity) / max6Yr) * 215)} height={20} rx={4} className="fill-emerald-600 dark:fill-emerald-500" />
              <text x={338} y={28} className="fill-slate-800 dark:fill-slate-200 text-[11px] font-bold">{fmtMoney(res.buy6YrNetCostAfterEquity, sym)}</text>

              <text x={4} y={68} className="fill-slate-700 dark:fill-slate-300 text-[11px] font-bold">{t('labelLease6Yr')}</text>
              <rect x={115} y={54} width={Math.max(4, (res.lease6YrTotalCashOut / max6Yr) * 215)} height={20} rx={4} className="fill-amber-500 dark:fill-amber-400" />
              <text x={338} y={68} className="fill-slate-800 dark:fill-slate-200 text-[11px] font-bold">{fmtMoney(res.lease6YrTotalCashOut, sym)}</text>
            </svg>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl p-3.5 bg-indigo-600 text-white shadow-sm">
              <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiMonthly')}</div>
              <div className="mt-1 text-xl font-extrabold">{fmtMoney(res.monthlyPayment, sym, 2)}</div>
              <div className="mt-0.5 text-[11px] opacity-85">{input.termMonths}m @ {input.aprPct}%</div>
            </div>
            <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
              <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{t('kpiObbbaSave')}</div>
              <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{fmtMoney(res.obbbaLifetimeTaxSavings, sym)}</div>
              <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">APR: {res.effectiveAfterTaxAprPct}%</div>
            </div>
            <div className="rounded-xl p-3.5 border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30">
              <div className="text-[11px] font-semibold uppercase text-rose-700 dark:text-rose-300">{t('kpiPeakGap')}</div>
              <div className="mt-1 text-xl font-extrabold text-rose-900 dark:text-rose-200">{fmtMoney(res.peakUnderwaterGap, sym)}</div>
              <div className="mt-0.5 text-[11px] text-rose-700 dark:text-rose-400">{res.monthsUnderwater}m</div>
            </div>
            <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30">
              <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">{t('kpiBuyAdvantage')}</div>
              <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">{fmtMoney(res.buy6YrWealthAdvantage, sym)}</div>
              <div className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-400">{t('leaseMoShort')}: {fmtMoney(res.leaseMonthlyWithTax, sym)}</div>
            </div>
          </div>

          {/* Summary Strip / Credit Tier Table */}
          {tab === 'credit' ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2">{t('colCreditTier')}</th>
                    <th className="px-3 py-2 text-right">{t('apr')}</th>
                    <th className="px-3 py-2 text-right">{t('kpiMonthly')}</th>
                    <th className="px-3 py-2 text-right">{t('colTotalInt')}</th>
                    <th className="px-3 py-2 text-right">{t('colExtraCost')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {res.creditTiers.map((row) => (
                    <tr key={row.id} className="bg-white dark:bg-slate-900">
                      <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">{tierLabels[row.id]} ({row.scoreRange})</td>
                      <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">{row.aprPct}%</td>
                      <td className="px-3 py-2 text-right font-bold text-slate-900 dark:text-white">{fmtMoney(row.monthlyPayment, sym, 2)}</td>
                      <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">{fmtMoney(row.totalInterest, sym)}</td>
                      <td className="px-3 py-2 text-right text-rose-700 dark:text-rose-400 font-semibold">+{fmtMoney(row.deltaInterestVsSuper, sym)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{t('rowOtdPrice')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{fmtMoney(res.outTheDoorPrice, sym)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{t('rowLoanAmt')}</span>
                <span className="font-bold text-indigo-700 dark:text-indigo-400">{fmtMoney(res.loanAmount, sym)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{t('rowTotalInterest')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{fmtMoney(res.totalInterest, sym)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{t('rowYr1TaxSave')}</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">{fmtMoney(res.obbbaYear1TaxSavings, sym, 2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{t('rowRule20410')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{res.downAndTradePct.toFixed(1)}% / {input.termMonths}m / {res.paymentToIncomePct.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{t('rowGapVerdict')}</span>
                <span className={`font-bold ${res.needsGapInsurance ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {res.needsGapInsurance ? t('gapNeeded') : t('gapSafe')}
                </span>
              </div>
            </div>
          )}

          {/* Adaptive SVG #1: Loan Balance vs New-Car Market Value (GAP Zone) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t('chart1Title')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('chart1Subtitle')}</p>
              </div>
              <div className="flex gap-3 text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-rose-700 dark:text-rose-400">
                  <span className="inline-block w-3 h-0.5 bg-rose-600 dark:bg-rose-400" />
                  {t('legendLoanBal')}
                </span>
                <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <span className="inline-block w-3 h-0.5 bg-emerald-600 dark:bg-emerald-400" />
                  {t('legendCarVal')}
                </span>
              </div>
            </div>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-48 mt-2" role="img" aria-label={t('chart1Title')}>
              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const y = padT + plotH * (1 - f);
                return (
                  <g key={f}>
                    <line x1={padL} y1={y} x2={svgW - padR} y2={y} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth={1} />
                    <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {sym}{Math.round((maxVal * f) / 1000)}k
                    </text>
                  </g>
                );
              })}
              <path d={pathBal} fill="none" strokeWidth={2.5} className="stroke-rose-600 dark:stroke-rose-400" />
              <path d={pathVal} fill="none" strokeWidth={2.5} className="stroke-emerald-600 dark:stroke-emerald-400" />
              {res.gapTimeline.map((pt, i) => (
                <g key={pt.month}>
                  {i % 2 === 0 && (
                    <text x={gx(i)} y={svgH - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {pt.month}m
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
