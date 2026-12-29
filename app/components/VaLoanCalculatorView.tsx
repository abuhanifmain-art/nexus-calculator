'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  VA_LOAN_PRESETS,
  VaLoanInput,
  VaLoanTab,
  VaRegion,
  VaUsage,
  calculateVaLoan,
  generateVaLoanCsv,
} from '@/lib/utils/vaLoanEngine';

interface Props {
  calcDef?: CalculatorDef;
}

const DEFAULT_VA: VaLoanInput = {
  homePrice: 425000,
  downPaymentPct: 0,
  interestRatePct: 5.875,
  loanTermYears: 30,
  usage: 'first',
  isDisabilityExempt: false,
  rollFundingFee: true,
  propertyTaxRatePct: 1.15,
  annualInsurance: 1800,
  monthlyHoa: 150,
  closingCostsPct: 2.0,
  currentLoanBalance: 380000,
  currentRatePct: 6.875,
  irrrlNewRatePct: 5.75,
  irrrlClosingCosts: 3200,
  irrrlRollCosts: true,
  sellerConcessionPct: 4.0,
  sellerPaysClosingCosts: 6500,
  use21Buydown: true,
  monthlyBah: 3150,
  grossMonthlyIncome: 8200,
  monthlyOtherDebts: 550,
  region: 'west',
  familySize: 3,
  homeSqFt: 1900,
};

function fmtUsd(val: number, decimals = 0): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const VaLoanCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('VaLoanCalculator');
  const [tab, setTab] = useState<VaLoanTab>('purchase');
  const [input, setInput] = useState<VaLoanInput>({ ...DEFAULT_VA });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tb = q.get('tab');
    if (tb === 'purchase' || tb === 'irrrl' || tb === 'concessions' || tb === 'bah') {
      setTab(tb);
    }
    const hp = q.get('homePrice');
    const r = q.get('interestRatePct');
    if (hp || r) {
      setInput((prev) => ({
        ...prev,
        homePrice: hp && Number.isFinite(Number(hp)) ? Number(hp) : prev.homePrice,
        interestRatePct: r && Number.isFinite(Number(r)) ? Number(r) : prev.interestRatePct,
      }));
    }
  }, []);

  const res = useMemo(() => calculateVaLoan(input), [input]);

  const applyPreset = (id: string) => {
    const p = VA_LOAN_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setTab(p.tab);
    setInput((prev) => ({ ...prev, ...p.input }));
  };

  const handleReset = () => {
    setTab('purchase');
    setInput({ ...DEFAULT_VA });
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    url.searchParams.set('homePrice', String(input.homePrice));
    url.searchParams.set('interestRatePct', String(input.interestRatePct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCsv = () => {
    const csv = generateVaLoanCsv(res);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'va-loan-comparison-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: 4-Program 5-Year Outlay Comparison Bar
  const max5Yr = Math.max(1, ...res.comparisons.map((c) => c.total5YrCost));
  const compLabels: Record<string, string> = {
    va: t('progVa'),
    va_exempt: t('progVaExempt'),
    fha: t('progFha'),
    conv5: t('progConv5'),
  };

  // SVG #2: IRRRL 60-Month Recoupment & Net Savings Curve
  const svgW = 520;
  const svgH = 180;
  const padL = 54;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const minVal = Math.min(-1000, ...res.irrrlCurve.map((p) => p.cumulativeNetSavings));
  const maxVal = Math.max(2000, ...res.irrrlCurve.map((p) => p.cumulativeNetSavings));
  const span = Math.max(1, maxVal - minVal);
  const ix = (i: number) => padL + (i / Math.max(1, res.irrrlCurve.length - 1)) * plotW;
  const iy = (v: number) => padT + plotH - ((v - minVal) / span) * plotH;
  const zeroY = iy(0);
  const irrrlPath = res.irrrlCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${ix(i).toFixed(1)} ${iy(pt.cumulativeNetSavings).toFixed(1)}`)
    .join(' ');

  const presetLabels: Record<string, string> = {
    first_zero_down: t('presetFirstZero'),
    disabled_exempt: t('presetExempt'),
    irrrl_streamline: t('presetIrrrl'),
    seller_4pct_buydown: t('presetConcessions'),
    bah_e6_west: t('presetBah'),
  };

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
          {VA_LOAN_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-400"
            >
              {presetLabels[p.id]}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              ['purchase', t('tabPurchase')],
              ['irrrl', t('tabIrrrl')],
              ['concessions', t('tabConcessions')],
              ['bah', t('tabBah')],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                tab === id
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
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
          {tab === 'purchase' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('homePrice')}</span>
                  <input type="number" step={5000} value={input.homePrice} onChange={(e) => setInput({ ...input, homePrice: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('downPct')}</span>
                  <input type="number" min={0} max={50} step={1} value={input.downPaymentPct} onChange={(e) => setInput({ ...input, downPaymentPct: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('interestRate')}</span>
                  <input type="number" min={0.5} max={15} step={0.125} value={input.interestRatePct} onChange={(e) => setInput({ ...input, interestRatePct: Number(e.target.value) || 0.5 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('usageTier')}</span>
                  <select value={input.usage} onChange={(e) => setInput({ ...input, usage: e.target.value as VaUsage })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <option value="first">{t('usageFirst')}</option>
                    <option value="subsequent">{t('usageSubsequent')}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('propTaxPct')}</span>
                  <input type="number" min={0} max={5} step={0.05} value={input.propertyTaxRatePct} onChange={(e) => setInput({ ...input, propertyTaxRatePct: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('annualIns')}</span>
                  <input type="number" min={0} step={100} value={input.annualInsurance} onChange={(e) => setInput({ ...input, annualInsurance: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={input.isDisabilityExempt} onChange={(e) => setInput({ ...input, isDisabilityExempt: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{t('disabilityExempt')}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={input.rollFundingFee} onChange={(e) => setInput({ ...input, rollFundingFee: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{t('rollFundingFee')}</span>
              </label>
            </div>
          )}

          {tab === 'irrrl' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('curBalance')}</span>
                  <input type="number" step={5000} value={input.currentLoanBalance} onChange={(e) => setInput({ ...input, currentLoanBalance: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('curRate')}</span>
                  <input type="number" step={0.125} value={input.currentRatePct} onChange={(e) => setInput({ ...input, currentRatePct: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('newIrrrlRate')}</span>
                  <input type="number" step={0.125} value={input.irrrlNewRatePct} onChange={(e) => setInput({ ...input, irrrlNewRatePct: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('irrrlCosts')}</span>
                  <input type="number" step={250} value={input.irrrlClosingCosts} onChange={(e) => setInput({ ...input, irrrlClosingCosts: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={input.isDisabilityExempt} onChange={(e) => setInput({ ...input, isDisabilityExempt: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{t('disabilityExempt')}</span>
              </label>
            </div>
          )}

          {tab === 'concessions' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('homePrice')}</span>
                  <input type="number" step={5000} value={input.homePrice} onChange={(e) => setInput({ ...input, homePrice: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('sellerConcPct')}</span>
                  <input type="number" min={0} max={8} step={0.5} value={input.sellerConcessionPct} onChange={(e) => setInput({ ...input, sellerConcessionPct: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block col-span-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('sellerClosingCredit')}</span>
                  <input type="number" step={500} value={input.sellerPaysClosingCosts} onChange={(e) => setInput({ ...input, sellerPaysClosingCosts: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={input.use21Buydown} onChange={(e) => setInput({ ...input, use21Buydown: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{t('enable21Buydown')}</span>
              </label>
            </div>
          )}

          {tab === 'bah' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('monthlyBah')}</span>
                  <input type="number" step={50} value={input.monthlyBah} onChange={(e) => setInput({ ...input, monthlyBah: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('grossIncome')}</span>
                  <input type="number" step={200} value={input.grossMonthlyIncome} onChange={(e) => setInput({ ...input, grossMonthlyIncome: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('vaRegion')}</span>
                  <select value={input.region} onChange={(e) => setInput({ ...input, region: e.target.value as VaRegion })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <option value="northeast">{t('regNe')}</option>
                    <option value="midwest">{t('regMw')}</option>
                    <option value="south">{t('regS')}</option>
                    <option value="west">{t('regW')}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t('familySize')}</span>
                  <input type="number" min={1} max={8} value={input.familySize} onChange={(e) => setInput({ ...input, familySize: Number(e.target.value) || 1 })} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
                </label>
              </div>
            </div>
          )}

          {/* Adaptive SVG #1: 4-Program 5-Year Cost Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('chart1Title')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('chart1Subtitle')}</p>
            <svg viewBox="0 0 420 148" className="w-full h-36 mt-2" role="img" aria-label={t('chart1Title')}>
              {res.comparisons.map((row, idx) => {
                const y = 12 + idx * 34;
                const w = (row.total5YrCost / max5Yr) * 235;
                const fillCls =
                  row.id === 'va_exempt'
                    ? 'fill-emerald-600 dark:fill-emerald-500'
                    : row.id === 'va'
                    ? 'fill-indigo-600 dark:fill-indigo-500'
                    : row.id === 'fha'
                    ? 'fill-amber-500 dark:fill-amber-400'
                    : 'fill-rose-500 dark:fill-rose-400';
                return (
                  <g key={row.id}>
                    <text x={4} y={y + 15} className="fill-slate-700 dark:fill-slate-300 text-[11px] font-bold">
                      {compLabels[row.id]}
                    </text>
                    <rect x={105} y={y + 3} width={Math.max(4, w)} height={18} rx={4} className={fillCls} />
                    <text x={346} y={y + 16} className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
                      {fmtUsd(row.total5YrCost)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {tab === 'purchase' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl p-3.5 bg-emerald-600 text-white shadow-sm">
                <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiPiti')}</div>
                <div className="mt-1 text-xl font-extrabold">{fmtUsd(res.totalMonthlyPiti, 2)}</div>
                <div className="mt-0.5 text-[11px] opacity-85">P&amp;I {fmtUsd(res.monthlyPi, 2)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/30">
                <div className="text-[11px] font-semibold uppercase text-indigo-700 dark:text-indigo-300">{t('kpiFundingFee')}</div>
                <div className="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-200">{fmtUsd(res.fundingFeeAmount)}</div>
                <div className="mt-0.5 text-[11px] text-indigo-700 dark:text-indigo-400">{res.fundingFeeRatePct}%</div>
              </div>
              <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
                <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">{t('kpiLoanAmt')}</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{fmtUsd(res.totalLoanAmount)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30">
                <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">{t('kpiCashClose')}</div>
                <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">{fmtUsd(res.cashToClose)}</div>
              </div>
            </div>
          )}

          {tab === 'irrrl' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl p-3.5 bg-emerald-600 text-white shadow-sm">
                <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiIrrrlSave')}</div>
                <div className="mt-1 text-xl font-extrabold">{fmtUsd(res.irrrlMonthlySavings, 2)}/m</div>
              </div>
              <div className="rounded-xl p-3.5 border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/30">
                <div className="text-[11px] font-semibold uppercase text-indigo-700 dark:text-indigo-300">{t('kpiRecoup')}</div>
                <div className="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-200">
                  {res.irrrlRecoupmentMonths !== null ? `${res.irrrlRecoupmentMonths} mo` : '—'}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-400">
                  {res.irrrlPasses36MoRule ? t('pass36Mo') : t('fail36Mo')}
                </div>
              </div>
              <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
                <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">{t('kpiIrrrlFee')}</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{fmtUsd(res.irrrlFundingFeeAmount)}</div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{res.irrrlFundingFeeRatePct}%</div>
              </div>
              <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
                <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{t('kpiIrrrl5Yr')}</div>
                <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{fmtUsd(res.irrrl5YrNetSavings)}</div>
              </div>
            </div>
          )}

          {tab === 'concessions' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl p-3.5 bg-indigo-600 text-white shadow-sm">
                <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiMax4Pct')}</div>
                <div className="mt-1 text-xl font-extrabold">{fmtUsd(res.maxSellerConcessions4Pct)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
                <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{t('kpiYr1Buydown')}</div>
                <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{fmtUsd(res.buydownYr1Payment, 2)}</div>
                <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">Yr 2: {fmtUsd(res.buydownYr2Payment, 2)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30">
                <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">{t('kpiBuydownCost')}</div>
                <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">{fmtUsd(res.buydownSubsidyCost)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
                <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">{t('kpiNetBuyerCash')}</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{fmtUsd(res.netBuyerCashAfterConcessions)}</div>
              </div>
            </div>
          )}

          {tab === 'bah' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl p-3.5 bg-emerald-600 text-white shadow-sm">
                <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiBahLoan')}</div>
                <div className="mt-1 text-xl font-extrabold">{fmtUsd(res.bahMaxLoanAmount)}</div>
                <div className="mt-0.5 text-[11px] opacity-85">{res.bahCoveragePct.toFixed(1)}% PITI</div>
              </div>
              <div className="rounded-xl p-3.5 border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/30">
                <div className="text-[11px] font-semibold uppercase text-indigo-700 dark:text-indigo-300">{t('kpiResidualEst')}</div>
                <div className="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-200">{fmtUsd(res.estimatedResidualIncome)}</div>
                <div className="mt-0.5 text-[11px] text-indigo-700 dark:text-indigo-400">
                  {res.passesResidualTest ? t('passResidual') : t('failResidual')}
                </div>
              </div>
              <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
                <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">{t('kpiResidualReq')}</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{fmtUsd(res.vaResidualRequired)}</div>
              </div>
              <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30">
                <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">{t('kpiDti')}</div>
                <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">{res.dtiPct.toFixed(1)}%</div>
              </div>
            </div>
          )}

          {/* 4-Program Comparison Table */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
              {t('compTableTitle')}
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/60 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2">{t('colProgram')}</th>
                  <th className="px-3 py-2 text-right">{t('colDown')}</th>
                  <th className="px-3 py-2 text-right">{t('colMi')}</th>
                  <th className="px-3 py-2 text-right">{t('colPiti')}</th>
                  <th className="px-3 py-2 text-right">{t('colLifetime')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {res.comparisons.map((row) => (
                  <tr key={row.id} className="bg-white dark:bg-slate-900">
                    <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">{compLabels[row.id]}</td>
                    <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">{fmtUsd(row.downPayment)}</td>
                    <td className="px-3 py-2 text-right text-emerald-700 dark:text-emerald-400 font-semibold">{fmtUsd(row.monthlyMi, 2)}</td>
                    <td className="px-3 py-2 text-right font-bold text-slate-900 dark:text-white">{fmtUsd(row.monthlyPiti, 2)}</td>
                    <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">{fmtUsd(row.lifetimeInterestAndFees)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Adaptive SVG #2: IRRRL 60-Month Recoupment & Cumulative Net Savings Curve */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('chart2Title')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('chart2Subtitle')}</p>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-44 mt-2" role="img" aria-label={t('chart2Title')}>
              <line x1={padL} y1={zeroY} x2={svgW - padR} y2={zeroY} strokeWidth={1.5} strokeDasharray="4 4" className="stroke-slate-400 dark:stroke-slate-500" />
              <path d={irrrlPath} fill="none" strokeWidth={2.5} className="stroke-emerald-600 dark:stroke-emerald-400" />
              {res.irrrlCurve.map((pt, i) => (
                <g key={pt.month}>
                  <circle cx={ix(i)} cy={iy(pt.cumulativeNetSavings)} r={3} className="fill-emerald-600 dark:fill-emerald-400" />
                  {i % 2 === 0 && (
                    <text x={ix(i)} y={svgH - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {pt.month}m
                    </text>
                  )}
                </g>
              ))}
              <text x={padL - 6} y={zeroY + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">$0</text>
              <text x={padL - 6} y={padT + 6} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">{fmtUsd(maxVal)}</text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
