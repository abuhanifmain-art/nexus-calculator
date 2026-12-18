"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
  Calculator, Download, Printer, Share2, Info, ChevronDown, ChevronUp,
  TrendingDown, ShieldAlert, FileSpreadsheet, CheckCircle2, AlertCircle,
  Landmark, Home, Building2, RefreshCw, Sparkles, AlertTriangle, BarChart3,
  Receipt, Activity, Table2, User, Users, PiggyBank
} from "lucide-react";
import {
  calculateUkMortgage,
  buildUkMortgageCsv,
  type UkRepaymentType,
  type UkPaymentFrequency,
  type UkRegion,
  type UkBuyerType,
} from '@/lib/utils/ukMortgageEngine';

function parseNum(s: string, fallback = 0): number {
  const n = parseFloat(s.replace(/,/g, '').trim());
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

const formatGBP = (val: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(
    Number.isFinite(val) ? val : 0
  );

const formatGBPDec = (val: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(val) ? val : 0);

type ActiveTab = 'overview' | 'stamp-duty' | 'stress-test' | 'schedule';

export function MortgageCalculatorUkTool() {
  const t = useTranslations('MortgageCalculatorUk');

  // Core Inputs (zero-safe string state)
  const [propertyValueStr, setPropertyValueStr] = useState<string>('300000');
  const [depositStr, setDepositStr] = useState<string>('30000');
  const [depositPctStr, setDepositPctStr] = useState<string>('10');
  const [interestRateStr, setInterestRateStr] = useState<string>('4.5');
  const [termYearsStr, setTermYearsStr] = useState<string>('25');
  const [repaymentType, setRepaymentType] = useState<UkRepaymentType>('repayment');
  const [paymentFrequency, setPaymentFrequency] = useState<UkPaymentFrequency>('monthly');

  // UK Nation & Stamp Duty Buyer Profile
  const [region, setRegion] = useState<UkRegion>('england-ni');
  const [buyerType, setBuyerType] = useState<UkBuyerType>('first-time-buyer');
  const [nonUkResident, setNonUkResident] = useState<boolean>(false);

  // Intro Deal & SVR (Remortgage Simulator)
  const [introYears, setIntroYears] = useState<number>(5);
  const [svrRateStr, setSvrRateStr] = useState<string>('7.49');

  // Advanced Options
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [monthlyOverpayStr, setMonthlyOverpayStr] = useState<string>('0');
  const [annualOverpayStr, setAnnualOverpayStr] = useState<string>('0');
  const [oneOffOverpayStr, setOneOffOverpayStr] = useState<string>('0');
  const [oneOffMonthStr, setOneOffMonthStr] = useState<string>('12');
  const [offsetSavingsStr, setOffsetSavingsStr] = useState<string>('0');

  const [productFeeStr, setProductFeeStr] = useState<string>('999');
  const [brokerFeeStr, setBrokerFeeStr] = useState<string>('0');
  const [legalFeeStr, setLegalFeeStr] = useState<string>('1500');
  const [capitalizeProductFee, setCapitalizeProductFee] = useState<boolean>(false);

  const [incomeSingleStr, setIncomeSingleStr] = useState<string>('55000');
  const [incomeJointStr, setIncomeJointStr] = useState<string>('25000');
  const [monthlyRentStr, setMonthlyRentStr] = useState<string>('0');

  // UI state
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [scheduleMode, setScheduleMode] = useState<'annual' | 'period'>('annual');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Hydrate URL parameters cleanly on mount (syncs depositPct too)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const pvParam = params.get('pv');
    const dpParam = params.get('dp');
    let pvVal = 300000;

    if (pvParam && Number.isFinite(Number(pvParam)) && Number(pvParam) >= 0) {
      pvVal = Number(pvParam);
      setPropertyValueStr(String(pvVal));
    }
    if (dpParam && Number.isFinite(Number(dpParam)) && Number(dpParam) >= 0) {
      const dpVal = Number(dpParam);
      setDepositStr(String(dpVal));
      if (pvVal > 0) {
        setDepositPctStr(Number(((dpVal / pvVal) * 100).toFixed(2)).toString());
      }
    }
    if (params.get('ir') && Number.isFinite(Number(params.get('ir')))) setInterestRateStr(params.get('ir')!);
    if (params.get('term') && Number.isFinite(Number(params.get('term')))) setTermYearsStr(params.get('term')!);

    const typeParam = params.get('type');
    if (typeParam === 'repayment' || typeParam === 'interest-only') setRepaymentType(typeParam);

    const freqParam = params.get('freq');
    if (freqParam === 'monthly' || freqParam === 'fortnightly' || freqParam === 'weekly') {
      setPaymentFrequency(freqParam);
    }

    const regParam = params.get('region');
    if (regParam === 'england-ni' || regParam === 'scotland' || regParam === 'wales') setRegion(regParam);

    const buyerParam = params.get('buyer');
    if (buyerParam === 'first-time-buyer' || buyerParam === 'home-mover' || buyerParam === 'additional') {
      setBuyerType(buyerParam);
    }
    if (params.get('nonuk') === '1') setNonUkResident(true);

    if (params.get('intro') && Number.isFinite(Number(params.get('intro')))) {
      setIntroYears(Math.max(0, Math.min(10, Math.round(Number(params.get('intro'))))));
    }
    if (params.get('svr') && Number.isFinite(Number(params.get('svr')))) setSvrRateStr(params.get('svr')!);
    if (params.get('om')) { setMonthlyOverpayStr(params.get('om')!); setShowAdvanced(true); }
    if (params.get('oa')) { setAnnualOverpayStr(params.get('oa')!); setShowAdvanced(true); }
    if (params.get('oo')) { setOneOffOverpayStr(params.get('oo')!); setShowAdvanced(true); }
    if (params.get('oom')) setOneOffMonthStr(params.get('oom')!);
    if (params.get('offset')) { setOffsetSavingsStr(params.get('offset')!); setShowAdvanced(true); }
    if (params.get('rent')) { setMonthlyRentStr(params.get('rent')!); setShowAdvanced(true); }
  }, []);

  // Parsed numeric values
  const propertyValue = parseNum(propertyValueStr, 0);
  const deposit = parseNum(depositStr, 0);
  const interestRate = parseNum(interestRateStr, 0);
  const termYears = parseNum(termYearsStr, 0);
  const svrRate = parseNum(svrRateStr, 7.49);
  const monthlyOverpayment = parseNum(monthlyOverpayStr, 0);
  const annualOverpayment = parseNum(annualOverpayStr, 0);
  const oneOffOverpayment = parseNum(oneOffOverpayStr, 0);
  const oneOffMonth = Math.max(1, Math.round(parseNum(oneOffMonthStr, 12)));
  const offsetSavings = parseNum(offsetSavingsStr, 0);
  const productFee = parseNum(productFeeStr, 0);
  const brokerFee = parseNum(brokerFeeStr, 0);
  const legalFee = parseNum(legalFeeStr, 0);
  const incomeSingle = parseNum(incomeSingleStr, 0);
  const incomeJoint = parseNum(incomeJointStr, 0);
  const monthlyRent = parseNum(monthlyRentStr, 0);

  // Synced Property Value / Deposit / Deposit % handlers
  const handlePropertyValueChange = (valStr: string) => {
    setPropertyValueStr(valStr);
    const pv = parseNum(valStr, 0);
    const pct = parseNum(depositPctStr, 0);
    if (pv >= 0 && pct >= 0 && pct <= 100) {
      setDepositStr(String(Math.round((pct / 100) * pv)));
    }
  };

  const handleDepositChange = (valStr: string) => {
    setDepositStr(valStr);
    const dp = parseNum(valStr, 0);
    if (propertyValue > 0) {
      const pct = Math.min(100, (dp / propertyValue) * 100);
      setDepositPctStr(Number(pct.toFixed(2)).toString());
    }
  };

  const handleDepositPctChange = (valStr: string) => {
    setDepositPctStr(valStr);
    const pct = Math.min(100, parseNum(valStr, 0));
    if (propertyValue > 0) {
      setDepositStr(String(Math.round((pct / 100) * propertyValue)));
    }
  };

  // Quick UK Buyer Presets
  const applyPreset = (preset: 'ftb' | 'mover' | 'remortgage' | 'btl') => {
    if (preset === 'ftb') {
      setPropertyValueStr('300000');
      setDepositStr('30000');
      setDepositPctStr('10');
      setInterestRateStr('4.5');
      setTermYearsStr('30');
      setRepaymentType('repayment');
      setPaymentFrequency('monthly');
      setBuyerType('first-time-buyer');
      setIntroYears(5);
      setSvrRateStr('7.49');
      setMonthlyOverpayStr('0');
      setOffsetSavingsStr('0');
      setProductFeeStr('999');
      setLegalFeeStr('1500');
      setIncomeSingleStr('45000');
      setIncomeJointStr('30000');
      setMonthlyRentStr('0');
    } else if (preset === 'mover') {
      setPropertyValueStr('425000');
      setDepositStr('85000');
      setDepositPctStr('20');
      setInterestRateStr('4.25');
      setTermYearsStr('25');
      setRepaymentType('repayment');
      setPaymentFrequency('monthly');
      setBuyerType('home-mover');
      setIntroYears(5);
      setSvrRateStr('7.49');
      setMonthlyOverpayStr('150');
      setOffsetSavingsStr('0');
      setProductFeeStr('999');
      setLegalFeeStr('2000');
      setIncomeSingleStr('55000');
      setIncomeJointStr('40000');
      setMonthlyRentStr('0');
    } else if (preset === 'remortgage') {
      setPropertyValueStr('350000');
      setDepositStr('105000');
      setDepositPctStr('30');
      setInterestRateStr('4.15');
      setTermYearsStr('20');
      setRepaymentType('repayment');
      setPaymentFrequency('monthly');
      setBuyerType('home-mover');
      setIntroYears(2);
      setSvrRateStr('7.75');
      setMonthlyOverpayStr('200');
      setOffsetSavingsStr('0');
      setProductFeeStr('999');
      setLegalFeeStr('0');
      setIncomeSingleStr('65000');
      setIncomeJointStr('0');
      setMonthlyRentStr('0');
      setActiveTab('stress-test');
    } else {
      setPropertyValueStr('280000');
      setDepositStr('70000');
      setDepositPctStr('25');
      setInterestRateStr('5.15');
      setTermYearsStr('25');
      setRepaymentType('interest-only');
      setPaymentFrequency('monthly');
      setBuyerType('additional');
      setIntroYears(5);
      setSvrRateStr('7.99');
      setMonthlyOverpayStr('0');
      setOffsetSavingsStr('0');
      setProductFeeStr('1499');
      setLegalFeeStr('1800');
      setIncomeSingleStr('60000');
      setIncomeJointStr('0');
      setMonthlyRentStr('1450');
      setShowAdvanced(true);
    }
    setCurrentPage(1);
  };

  // Run Pure UK Mortgage Engine
  const result = useMemo(
    () =>
      calculateUkMortgage({
        propertyValue,
        deposit,
        interestRate,
        termYears,
        repaymentType,
        paymentFrequency,
        introYears,
        svrRate,
        region,
        buyerType,
        nonUkResident,
        productFee,
        brokerFee,
        legalFee,
        capitalizeProductFee,
        monthlyOverpayment,
        annualOverpayment,
        oneOffOverpayment,
        oneOffMonth,
        offsetSavings,
        incomeSingle,
        incomeJoint,
        monthlyRent,
      }),
    [
      propertyValue, deposit, interestRate, termYears, repaymentType, paymentFrequency,
      introYears, svrRate, region, buyerType, nonUkResident, productFee, brokerFee,
      legalFee, capitalizeProductFee, monthlyOverpayment, annualOverpayment,
      oneOffOverpayment, oneOffMonth, offsetSavings, incomeSingle, incomeJoint, monthlyRent,
    ]
  );

  // Pagination safety: clamp currentPage when schedule length shrinks
  const ITEMS_PER_PAGE = 12;
  const totalPages = Math.max(1, Math.ceil(result.schedule.length / ITEMS_PER_PAGE));
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const paginatedSchedule = useMemo(() => {
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    return result.schedule.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [result.schedule, currentPage]);

  const triggerNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleShareLink = () => {
    if (typeof window === 'undefined') return;
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams({
      pv: String(Math.round(propertyValue)),
      dp: String(Math.round(deposit)),
      ir: String(interestRate),
      term: String(Math.round(termYears)),
      type: repaymentType,
      freq: paymentFrequency,
      region,
      buyer: buyerType,
      intro: String(introYears),
      svr: String(svrRate),
    });
    if (nonUkResident) params.set('nonuk', '1');
    if (monthlyOverpayment > 0) params.set('om', String(monthlyOverpayment));
    if (annualOverpayment > 0) params.set('oa', String(annualOverpayment));
    if (oneOffOverpayment > 0) {
      params.set('oo', String(oneOffOverpayment));
      params.set('oom', String(oneOffMonth));
    }
    if (offsetSavings > 0) params.set('offset', String(offsetSavings));
    if (monthlyRent > 0) params.set('rent', String(monthlyRent));

    navigator.clipboard?.writeText(`${baseUrl}?${params.toString()}`);
    setCopied(true);
    triggerNotification('success', t('shareToast'));
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCSV = () => {
    if (!result.valid || result.schedule.length === 0) return;
    const csv = buildUkMortgageCsv(result.schedule);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `nexus_uk_mortgage_schedule_${Math.round(result.loanAmount)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerNotification('success', t('csvToast'));
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') window.print();
  };

  const freqUnitLabel =
    paymentFrequency === 'weekly'
      ? t('perWeek')
      : paymentFrequency === 'fortnightly'
      ? t('perFortnight')
      : t('perMonth');

  // SVG Dual-Curve Balance Chart geometry
  const chartGeom = useMemo(() => {
    const pts = result.chartSeries;
    if (pts.length < 2) return null;
    const W = 640;
    const H = 240;
    const padL = 62;
    const padR = 18;
    const padT = 18;
    const padB = 34;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const maxY = Math.max(1, result.loanAmount);
    const maxYear = Math.max(1, pts[pts.length - 1].year);

    const xOf = (yr: number) => padL + (yr / maxYear) * innerW;
    const yOf = (val: number) => padT + innerH - (Math.max(0, val) / maxY) * innerH;

    const baselinePath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.year).toFixed(1)} ${yOf(p.baselineBalance).toFixed(1)}`)
      .join(' ');
    const actualPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.year).toFixed(1)} ${yOf(p.actualBalance).toFixed(1)}`)
      .join(' ');
    const areaPath =
      `${actualPath} L ${xOf(pts[pts.length - 1].year).toFixed(1)} ${(padT + innerH).toFixed(1)} ` +
      `L ${xOf(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      val: maxY * f,
      y: yOf(maxY * f),
    }));

    const xStep = maxYear <= 10 ? 2 : maxYear <= 25 ? 5 : 10;
    const xTicks: number[] = [];
    for (let yr = 0; yr <= maxYear; yr += xStep) xTicks.push(yr);
    if (xTicks[xTicks.length - 1] !== maxYear) xTicks.push(maxYear);

    return { W, H, padL, padR, padT, padB, innerW, innerH, xOf, yOf, baselinePath, actualPath, areaPath, yTicks, xTicks };
  }, [result.chartSeries, result.loanAmount]);

  // Composition breakdown totals (zero double counting of capitalised fees!)
  const compositionTotal = Math.max(
    1,
    result.loanAmount + result.totalInterest + result.upfrontFees + result.stampDuty.totalTax
  );
  const compSlices = [
    { label: t('principalSlice'), value: result.loanAmount, color: '#518231', pct: (result.loanAmount / compositionTotal) * 100 },
    { label: t('interestSlice'), value: result.totalInterest, color: '#2563eb', pct: (result.totalInterest / compositionTotal) * 100 },
    { label: t('stampDutySlice'), value: result.stampDuty.totalTax, color: '#f59e0b', pct: (result.stampDuty.totalTax / compositionTotal) * 100 },
    { label: t('upfrontFeesSlice'), value: result.upfrontFees, color: '#8b5cf6', pct: (result.upfrontFees / compositionTotal) * 100 },
  ];

  const activePoint =
    hoveredYear !== null
      ? result.chartSeries.find((p) => p.year === hoveredYear) || null
      : null;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-white transition-all ${
            notification.type === 'success' ? 'bg-[#518231]' : 'bg-red-600'
          }`}
        >
          {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {/* Quick UK Scenario Presets Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mr-1">
          <Sparkles size={14} className="text-[#518231]" />
          {t('presetsTitle')}:
        </span>
        <button
          type="button"
          onClick={() => applyPreset('ftb')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#518231] hover:text-[#518231] transition-colors"
        >
          <Home size={13} /> {t('presetFtb')}
        </button>
        <button
          type="button"
          onClick={() => applyPreset('mover')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#518231] hover:text-[#518231] transition-colors"
        >
          <Landmark size={13} /> {t('presetMover')}
        </button>
        <button
          type="button"
          onClick={() => applyPreset('remortgage')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#518231] hover:text-[#518231] transition-colors"
        >
          <RefreshCw size={13} /> {t('presetRemortgage')}
        </button>
        <button
          type="button"
          onClick={() => applyPreset('btl')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#518231] hover:text-[#518231] transition-colors"
        >
          <Building2 size={13} /> {t('presetBtl')}
        </button>
      </div>

      {/* Main Grid: Inputs (7 cols) vs Sticky Results Dashboard (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Inputs */}
        <div className="lg:col-span-7 space-y-5">
          {/* Card 1: Core Mortgage & Property Parameters */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
            <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <Calculator className="text-[#518231]" size={19} />
              {t('parametersTitle')}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Property Value */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex justify-between">
                  <span>{t('propertyValue')}</span>
                  <span className="text-[#518231] dark:text-[#78b34f] font-bold">{formatGBP(propertyValue)}</span>
                </label>
                <div className="relative rounded-lg">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-semibold">£</div>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={5000}
                    value={propertyValueStr}
                    onChange={(e) => handlePropertyValueChange(e.target.value)}
                    className="block w-full pl-8 pr-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231] text-sm font-medium"
                    aria-label={t('propertyValue')}
                  />
                </div>
                <input
                  type="range"
                  min={50000}
                  max={2000000}
                  step={5000}
                  value={Math.min(2000000, Math.max(50000, propertyValue))}
                  onChange={(e) => handlePropertyValueChange(e.target.value)}
                  className="w-full accent-[#518231] cursor-pointer"
                />
              </div>

              {/* Deposit (£ and %) */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex justify-between">
                  <span>{t('deposit')} ({result.depositPercent.toFixed(1)}%)</span>
                  <span className="text-[#518231] dark:text-[#78b34f] font-bold">{formatGBP(deposit)}</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2 relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-semibold">£</div>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step={1000}
                      value={depositStr}
                      onChange={(e) => handleDepositChange(e.target.value)}
                      className="block w-full pl-8 pr-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231] text-sm font-medium"
                      aria-label={t('deposit')}
                    />
                  </div>
                  <div className="relative rounded-lg">
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={100}
                      step={1}
                      value={depositPctStr}
                      onChange={(e) => handleDepositPctChange(e.target.value)}
                      className="block w-full pl-2.5 pr-6 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231] text-sm text-center font-medium"
                      aria-label={`${t('deposit')} %`}
                    />
                    <div className="absolute inset-y-0 right-2.5 flex items-center pointer-events-none text-slate-400 text-xs font-semibold">%</div>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1000, propertyValue)}
                  step={1000}
                  value={Math.min(propertyValue, deposit)}
                  onChange={(e) => handleDepositChange(e.target.value)}
                  className="w-full accent-[#518231] cursor-pointer"
                />
              </div>

              {/* Interest Rate */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex justify-between">
                  <span>{t('interestRate')}</span>
                  <span className="text-[#518231] dark:text-[#78b34f] font-bold">{interestRate.toFixed(2)}%</span>
                </label>
                <div className="relative rounded-lg">
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={25}
                    step={0.05}
                    value={interestRateStr}
                    onChange={(e) => setInterestRateStr(e.target.value)}
                    className="block w-full px-3 pr-8 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231] text-sm font-medium"
                    aria-label={t('interestRate')}
                  />
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400 font-semibold">%</div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={12}
                  step={0.05}
                  value={Math.min(12, interestRate)}
                  onChange={(e) => setInterestRateStr(e.target.value)}
                  className="w-full accent-[#518231] cursor-pointer"
                />
              </div>

              {/* Mortgage Term */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex justify-between">
                  <span>{t('mortgageTerm')}</span>
                  <span className="text-[#518231] dark:text-[#78b34f] font-bold">
                    {Math.round(termYears)} {t('years')}
                  </span>
                </label>
                <div className="relative rounded-lg">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={45}
                    step={1}
                    value={termYearsStr}
                    onChange={(e) => setTermYearsStr(e.target.value)}
                    className="block w-full px-3 pr-16 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231] text-sm font-medium"
                    aria-label={t('mortgageTerm')}
                  />
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400 text-xs font-semibold">
                    {t('years')}
                  </div>
                </div>
                <input
                  type="range"
                  min={1}
                  max={40}
                  step={1}
                  value={Math.min(40, Math.max(1, Math.round(termYears)))}
                  onChange={(e) => setTermYearsStr(e.target.value)}
                  className="w-full accent-[#518231] cursor-pointer"
                />
              </div>

              {/* Repayment Type */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('repaymentType')}</label>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setRepaymentType('repayment')}
                    className={`py-2 text-xs font-semibold rounded-md transition-all ${
                      repaymentType === 'repayment'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {t('repayment')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRepaymentType('interest-only')}
                    className={`py-2 text-xs font-semibold rounded-md transition-all ${
                      repaymentType === 'interest-only'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {t('interestOnly')}
                  </button>
                </div>
              </div>

              {/* Payment Frequency */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('paymentFrequency')}</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-lg">
                  {(['monthly', 'fortnightly', 'weekly'] as const).map((freq) => (
                    <button
                      type="button"
                      key={freq}
                      onClick={() => setPaymentFrequency(freq)}
                      className={`py-2 text-[11px] font-semibold rounded-md transition-all ${
                        paymentFrequency === freq
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {t(freq)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* UK Property Tax (SDLT / LBTT / LTT) & Intro Fixed/SVR Bar */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Receipt size={14} className="text-[#518231]" />
                {t('stampDutyProfileTitle')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t('ukNation')}</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value as UkRegion)}
                    className="block w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#518231]"
                  >
                    <option value="england-ni">{t('englandNi')}</option>
                    <option value="scotland">{t('scotland')}</option>
                    <option value="wales">{t('wales')}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t('buyerType')}</label>
                  <select
                    value={buyerType}
                    onChange={(e) => setBuyerType(e.target.value as UkBuyerType)}
                    className="block w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#518231]"
                  >
                    <option value="first-time-buyer">{t('firstTimeBuyer')}</option>
                    <option value="home-mover">{t('homeMover')}</option>
                    <option value="additional">{t('additionalBtl')}</option>
                  </select>
                </div>
              </div>

              {region === 'england-ni' && (
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={nonUkResident}
                    onChange={(e) => setNonUkResident(e.target.checked)}
                    className="accent-[#518231] rounded"
                  />
                  <span>{t('nonUkResident')}</span>
                </label>
              )}
            </div>

            {/* Intro Fixed/Tracker Deal -> SVR Remortgage Simulator */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <RefreshCw size={14} className="text-[#518231]" />
                {t('introDealSection')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t('introPeriod')}</label>
                  <select
                    value={introYears}
                    onChange={(e) => setIntroYears(Number(e.target.value))}
                    className="block w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#518231]"
                  >
                    <option value={0}>{t('fullTermSingleRate')}</option>
                    <option value={2}>{t('yearsFixed', { years: 2 })}</option>
                    <option value={3}>{t('yearsFixed', { years: 3 })}</option>
                    <option value={5}>{t('yearsFixed', { years: 5 })}</option>
                    <option value={10}>{t('yearsFixed', { years: 10 })}</option>
                  </select>
                </div>

                {introYears > 0 && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t('revertSvrRate')}</label>
                    <div className="relative rounded-lg">
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={20}
                        step={0.1}
                        value={svrRateStr}
                        onChange={(e) => setSvrRateStr(e.target.value)}
                        className="block w-full px-3 pr-8 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#518231]"
                      />
                      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400 text-xs font-semibold">%</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Collapsible Advanced Options (Overpayments, Offset, Fees, FCA & BTL) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full px-5 sm:px-6 py-4 flex items-center justify-between font-bold text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <span className="flex items-center gap-2 text-left">
                <PiggyBank className="text-[#518231] shrink-0" size={18} />
                <span>{t('advancedToggle')}</span>
              </span>
              {showAdvanced ? <ChevronUp size={18} className="shrink-0" /> : <ChevronDown size={18} className="shrink-0" />}
            </button>

            {showAdvanced && (
              <div className="p-5 sm:p-6 border-t border-slate-100 dark:border-slate-800 space-y-6">
                {/* 1. Overpayments & Offset */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {t('overpaymentSection')}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium">{t('monthlyOverpayment')}</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs">£</span>
                        <input
                          type="number"
                          min={0}
                          value={monthlyOverpayStr}
                          onChange={(e) => setMonthlyOverpayStr(e.target.value)}
                          className="block w-full pl-6 pr-2 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium">{t('annualOverpayment')}</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs">£</span>
                        <input
                          type="number"
                          min={0}
                          value={annualOverpayStr}
                          onChange={(e) => setAnnualOverpayStr(e.target.value)}
                          className="block w-full pl-6 pr-2 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium">{t('oneOffLumpSum')}</label>
                      <div className="grid grid-cols-5 gap-1">
                        <div className="col-span-3 relative">
                          <span className="absolute inset-y-0 left-0 pl-2 flex items-center text-slate-400 text-xs">£</span>
                          <input
                            type="number"
                            min={0}
                            value={oneOffOverpayStr}
                            onChange={(e) => setOneOffOverpayStr(e.target.value)}
                            className="block w-full pl-5 pr-1 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                          />
                        </div>
                        <input
                          type="number"
                          min={1}
                          value={oneOffMonthStr}
                          onChange={(e) => setOneOffMonthStr(e.target.value)}
                          title={t('lumpSumMonth')}
                          placeholder="12"
                          className="col-span-2 block w-full px-1.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs text-center"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium">{t('offsetSavings')}</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs">£</span>
                        <input
                          type="number"
                          min={0}
                          value={offsetSavingsStr}
                          onChange={(e) => setOffsetSavingsStr(e.target.value)}
                          className="block w-full pl-6 pr-2 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('offsetHint')}</p>
                </div>

                {/* 2. Lender & Buying Costs */}
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {t('feesSection')}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium">{t('productFee')}</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs">£</span>
                        <input
                          type="number"
                          min={0}
                          value={productFeeStr}
                          onChange={(e) => setProductFeeStr(e.target.value)}
                          className="block w-full pl-6 pr-2 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium">{t('brokerFee')}</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs">£</span>
                        <input
                          type="number"
                          min={0}
                          value={brokerFeeStr}
                          onChange={(e) => setBrokerFeeStr(e.target.value)}
                          className="block w-full pl-6 pr-2 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium">{t('legalFee')}</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs">£</span>
                        <input
                          type="number"
                          min={0}
                          value={legalFeeStr}
                          onChange={(e) => setLegalFeeStr(e.target.value)}
                          className="block w-full pl-6 pr-2 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>
                  </div>
                  <label className="flex items-start gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={capitalizeProductFee}
                      onChange={(e) => setCapitalizeProductFee(e.target.checked)}
                      className="accent-[#518231] mt-0.5"
                    />
                    <span>{t('capitalizeProductFee')}</span>
                  </label>
                  {productFee > 0 && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('capitalizeCostHint', {
                        fee: formatGBP(productFee),
                        extra: formatGBP(result.feeInterestCostIfCapitalized),
                      })}
                    </p>
                  )}
                </div>

                {/* 3. FCA Salary Multiple & Buy-to-Let ICR */}
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {t('affordabilitySection')}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1">
                        <User size={12} /> {t('incomeSingle')}
                      </label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs">£</span>
                        <input
                          type="number"
                          min={0}
                          value={incomeSingleStr}
                          onChange={(e) => setIncomeSingleStr(e.target.value)}
                          className="block w-full pl-6 pr-2 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1">
                        <Users size={12} /> {t('incomeJoint')}
                      </label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs">£</span>
                        <input
                          type="number"
                          min={0}
                          value={incomeJointStr}
                          onChange={(e) => setIncomeJointStr(e.target.value)}
                          className="block w-full pl-6 pr-2 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1">
                        <Building2 size={12} /> {t('btlRentLabel')}
                      </label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs">£</span>
                        <input
                          type="number"
                          min={0}
                          value={monthlyRentStr}
                          onChange={(e) => setMonthlyRentStr(e.target.value)}
                          className="block w-full pl-6 pr-2 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('btlRentHint')}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Results Dashboard */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          {!result.valid ? (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 text-sm text-amber-800 dark:text-amber-200 flex gap-3">
              <AlertTriangle className="shrink-0 mt-0.5" size={18} />
              <p>{t('invalidBanner')}</p>
            </div>
          ) : (
            <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 text-white rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
              {/* Hero Payment */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                    {t('calculatedPayment')}
                  </span>
                  {result.hasIntroRevert && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#518231]/25 text-[#9ad96e] border border-[#518231]/40">
                      {t('introPaymentBadge', { years: result.introYears, rate: interestRate.toFixed(2) })}
                    </span>
                  )}
                </div>
                <div className="flex items-baseline flex-wrap gap-1.5">
                  <span className="text-4xl font-black text-white tracking-tight">
                    {formatGBPDec(result.introPeriodicPayment)}
                  </span>
                  <span className="text-xs font-medium text-slate-400">{freqUnitLabel}</span>
                </div>
                {result.hasIntroRevert && result.svrPeriodicPayment > 0 && (
                  <p className="text-xs text-amber-300 font-medium">
                    {t('thenSvrBadge', {
                      amount: formatGBPDec(result.svrPeriodicPayment),
                      rate: result.svrRate.toFixed(2),
                    })}
                  </p>
                )}
              </div>

              {/* 6-Cell Microstats Grid */}
              <div className="grid grid-cols-2 gap-3.5 border-t border-b border-slate-800 py-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">{t('ltvLabel')}</span>
                  <span className="text-white font-bold font-mono text-sm">
                    {result.ltvInfo.currentLtv.toFixed(1)}%{' '}
                    <span className="text-[10px] text-slate-400">({result.ltvInfo.bandLabel})</span>
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">{t('loanAmountLabel')}</span>
                  <span className="text-white font-bold font-mono text-sm">{formatGBP(result.loanAmount)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">
                    {t('stampDutyLabel', { tax: result.stampDuty.taxName })}
                  </span>
                  <span className="text-amber-300 font-bold font-mono text-sm">
                    {formatGBP(result.stampDuty.totalTax)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">{t('totalUpfrontCash')}</span>
                  <span className="text-emerald-300 font-bold font-mono text-sm">
                    {formatGBP(result.totalUpfrontCashNeeded)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">{t('totalInterestLabel')}</span>
                  <span className="text-white font-bold font-mono text-sm">{formatGBP(result.totalInterest)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">{t('totalRepaidLabel')}</span>
                  <span className="text-white font-bold font-mono text-sm">{formatGBP(result.totalPayments)}</span>
                </div>
              </div>

              {/* Interest-Only Balloon Capital Reminder */}
              {repaymentType === 'interest-only' && result.remainingBalloonBalance > 0 && (
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs flex items-start gap-2.5">
                  <Info size={15} className="text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-blue-200">
                      {t('balloonBalanceLabel')}: {formatGBP(result.remainingBalloonBalance)}
                    </p>
                    <p className="text-blue-300/80 text-[11px]">{t('balloonNote')}</p>
                  </div>
                </div>
              )}

              {/* Overpayment / Offset Savings Summary */}
              {result.interestSaved > 0 && (
                <div className="bg-[#518231]/15 border border-[#518231]/40 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#9ad96e]">
                    <TrendingDown size={15} />
                    <span>{t('savingsBannerTitle')}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t('interestSaved')}</span>
                      <span className="font-bold text-white text-sm font-mono">{formatGBP(result.interestSaved)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t('timeSaved')}</span>
                      <span className="font-bold text-white text-sm font-mono">
                        {result.yearsSaved} {t('yrsShort')} {result.remainingMonthsSaved} {t('mosShort')}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* UK 10% Overpayment ERC Allowance Guard */}
              {result.totalOverpayments > 0 && (
                result.ercWarning && result.ercBreachYear !== null ? (
                  <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs flex items-start gap-2.5 text-red-200">
                    <AlertTriangle size={15} className="text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">{t('ercWarningTitle')}</p>
                      <p className="text-[11px] opacity-90">
                        {t('ercWarningBody', {
                          year: result.ercBreachYear,
                          excess: formatGBP(result.ercBreachAmount),
                        })}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 size={14} className="shrink-0" />
                    <span>{t('ercSafeBadge', { cap: formatGBP(result.ercFirstYearCap) })}</span>
                  </div>
                )
              )}

              {/* Diagnostics: LTV Tier, FCA LTI & BTL ICR */}
              <div className="space-y-2.5 text-xs">
                {/* LTV Analysis */}
                <div className="flex gap-2 p-3 bg-slate-800/60 rounded-xl border border-slate-800">
                  <Info className="text-blue-400 shrink-0 mt-0.5" size={14} />
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-200">{t('ltvAnalysisTitle')}</p>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      {result.ltvInfo.isAbove95Ltv
                        ? t('ltvAbove95', { extra: formatGBP(result.ltvInfo.extraDepositForNextTier) })
                        : result.ltvInfo.nextTierLtv !== null
                        ? t('ltvNextTierTip', {
                            extra: formatGBP(result.ltvInfo.extraDepositForNextTier),
                            tier: result.ltvInfo.nextTierLtv,
                          })
                        : t('ltvBestTier')}
                    </p>
                  </div>
                </div>

                {/* FCA Affordability */}
                <div
                  className={`flex gap-2 p-3 rounded-xl border ${
                    result.affordabilityStatus === 'high'
                      ? 'bg-red-500/10 border-red-500/30 text-red-200'
                      : result.affordabilityStatus === 'moderate'
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                      : result.affordabilityStatus === 'low'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-slate-800/50 border-slate-800 text-slate-300'
                  }`}
                >
                  <ShieldAlert className="shrink-0 mt-0.5" size={14} />
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold">{t('affordabilityTitle')}</p>
                      {result.totalIncome > 0 && (
                        <span className="text-[10px] font-mono opacity-80">
                          {t('maxBorrowing45x', { amount: formatGBP(result.maxBorrowing45x) })}
                        </span>
                      )}
                    </div>
                    <p className="opacity-85 text-[11px] leading-relaxed">
                      {result.affordabilityStatus === 'none'
                        ? t('affordabilityNone')
                        : result.affordabilityStatus === 'low'
                        ? t('affordabilityLow', { ratio: result.loanToIncomeRatio.toFixed(1) })
                        : result.affordabilityStatus === 'moderate'
                        ? t('affordabilityModerate', { ratio: result.loanToIncomeRatio.toFixed(1) })
                        : t('affordabilityHigh', { ratio: result.loanToIncomeRatio.toFixed(1) })}
                    </p>
                  </div>
                </div>

                {/* Buy-to-Let Yield & ICR Check (shown when monthlyRent > 0) */}
                {result.monthlyRent > 0 && (
                  <div
                    className={`flex gap-2 p-3 rounded-xl border ${
                      result.btlStressStatus === 'fail'
                        ? 'bg-red-500/10 border-red-500/30 text-red-200'
                        : result.btlStressStatus === 'pass-basic'
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                    }`}
                  >
                    <Building2 className="shrink-0 mt-0.5" size={14} />
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold">{t('btlTitle')}</p>
                        <span className="font-mono text-[11px]">
                          {t('grossYield')}: {result.grossRentalYieldPct.toFixed(2)}% | {t('icrStress55')}:{' '}
                          {result.btlIcrAtStressRatePct.toFixed(0)}%
                        </span>
                      </div>
                      <p className="opacity-85 text-[11px]">
                        {result.btlStressStatus === 'pass-higher'
                          ? t('btlPassHigher')
                          : result.btlStressStatus === 'pass-basic'
                          ? t('btlPassBasic')
                          : t('btlFail')}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons: Share, Print, Export CSV */}
              <div className="grid grid-cols-3 gap-2 pt-1 print:hidden">
                <button
                  type="button"
                  onClick={handleShareLink}
                  className="flex flex-col items-center justify-center py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all border border-slate-700 gap-1"
                >
                  <Share2 size={15} />
                  <span className="text-[10px] font-semibold">{copied ? t('copied') : t('shareLink')}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex flex-col items-center justify-center py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all border border-slate-700 gap-1"
                >
                  <Printer size={15} />
                  <span className="text-[10px] font-semibold">{t('printPdf')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="flex flex-col items-center justify-center py-2.5 bg-[#518231] hover:bg-[#436a28] rounded-xl transition-all gap-1"
                >
                  <FileSpreadsheet size={15} />
                  <span className="text-[10px] font-bold">{t('exportCsv')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4-TAB INTERACTIVE DEEP-DIVE WORKSPACE */}
      {result.valid && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          {/* Tab Strip */}
          <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 print:hidden">
            {(
              [
                { id: 'overview', label: t('tabOverview'), icon: BarChart3 },
                { id: 'stamp-duty', label: t('tabStampDuty', { tax: result.stampDuty.taxName }), icon: Receipt },
                { id: 'stress-test', label: t('tabStressTest'), icon: Activity },
                { id: 'schedule', label: t('tabSchedule'), icon: Table2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 sm:px-5 py-3.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#518231] text-[#518231] dark:text-[#86c959] bg-white dark:bg-slate-900'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6">
            {/* TAB 1: OVERVIEW & NATIVE SVG CHARTS */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Dual-Curve Remaining Balance SVG Chart */}
                  <div className="lg:col-span-7 bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {t('balanceChartTitle')}
                      </h3>
                      <div className="flex items-center gap-4 text-[11px] font-semibold">
                        <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                          <span className="w-3 h-1 rounded bg-[#518231] inline-block" />
                          {t('legendActual')}
                        </span>
                        {result.hasAcceleration && (
                          <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                            <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" />
                            {t('legendStandard')}
                          </span>
                        )}
                      </div>
                    </div>

                    {chartGeom && (
                      <div className="relative">
                        {activePoint && (
                          <div className="absolute top-2 right-2 z-10 px-3 py-1.5 rounded-lg bg-slate-900/95 text-white text-[11px] font-mono shadow-md pointer-events-none">
                            <div className="font-bold text-[#9ad96e]">
                              {t('yearPrefix')} {activePoint.year}
                            </div>
                            <div>{t('balanceCol')}: {formatGBP(activePoint.actualBalance)}</div>
                            {result.hasAcceleration && (
                              <div className="text-slate-300">
                                {t('legendStandard')}: {formatGBP(activePoint.baselineBalance)}
                              </div>
                            )}
                          </div>
                        )}
                        <svg
                          viewBox={`0 0 ${chartGeom.W} ${chartGeom.H}`}
                          className="w-full h-auto overflow-visible"
                          role="img"
                          aria-label={t('balanceChartTitle')}
                        >
                          <defs>
                            <linearGradient id="ukMortgageAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#518231" stopOpacity="0.28" />
                              <stop offset="100%" stopColor="#518231" stopOpacity="0.02" />
                            </linearGradient>
                          </defs>
                          {/* Horizontal grid lines */}
                          {chartGeom.yTicks.map((tick, idx) => (
                            <g key={idx}>
                              <line
                                x1={chartGeom.padL}
                                x2={chartGeom.W - chartGeom.padR}
                                y1={tick.y}
                                y2={tick.y}
                                stroke="currentColor"
                                className="text-slate-200 dark:text-slate-800"
                                strokeWidth="1"
                              />
                              <text
                                x={chartGeom.padL - 8}
                                y={tick.y + 4}
                                textAnchor="end"
                                className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                              >
                                £{Math.round(tick.val / 1000)}k
                              </text>
                            </g>
                          ))}
                          {/* X axis ticks */}
                          {chartGeom.xTicks.map((yr) => (
                            <text
                              key={yr}
                              x={chartGeom.xOf(yr)}
                              y={chartGeom.H - 10}
                              textAnchor="middle"
                              className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                            >
                              {t('yearPrefix')} {yr}
                            </text>
                          ))}
                          {/* Baseline dashed curve */}
                          {result.hasAcceleration && (
                            <path
                              d={chartGeom.baselinePath}
                              fill="none"
                              stroke="#94a3b8"
                              strokeWidth="2"
                              strokeDasharray="6 4"
                            />
                          )}
                          {/* Active area & curve */}
                          <path d={chartGeom.areaPath} fill="url(#ukMortgageAreaGrad)" />
                          <path
                            d={chartGeom.actualPath}
                            fill="none"
                            stroke="#518231"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                          />
                          {/* Interactive hover targets */}
                          {result.chartSeries.map((pt) => (
                            <circle
                              key={pt.year}
                              cx={chartGeom.xOf(pt.year)}
                              cy={chartGeom.yOf(pt.actualBalance)}
                              r={hoveredYear === pt.year ? 5 : 3}
                              fill={hoveredYear === pt.year ? '#518231' : 'transparent'}
                              stroke={hoveredYear === pt.year ? '#ffffff' : 'transparent'}
                              strokeWidth="1.5"
                              className="cursor-pointer"
                              onMouseEnter={() => setHoveredYear(pt.year)}
                              onMouseLeave={() => setHoveredYear(null)}
                            />
                          ))}
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Cost Composition Breakdown */}
                  <div className="lg:col-span-5 bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {t('compositionChartTitle')}
                    </h3>
                    {/* Stacked bar */}
                    <div className="h-5 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                      {compSlices.map((sl, i) =>
                        sl.value > 0 ? (
                          <div
                            key={i}
                            style={{ width: `${Math.max(1.5, sl.pct)}%`, backgroundColor: sl.color }}
                            title={`${sl.label}: ${formatGBP(sl.value)}`}
                          />
                        ) : null
                      )}
                    </div>
                    <div className="space-y-2.5 text-xs">
                      {compSlices.map((sl, i) => (
                        <div key={i} className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
                            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: sl.color }} />
                            {sl.label}
                          </span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {formatGBP(sl.value)}{' '}
                            <span className="text-slate-400 font-normal">({sl.pct.toFixed(1)}%)</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Remortgage End-of-Intro Deal Card */}
                {result.hasIntroRevert ? (
                  <div className="p-4 sm:p-5 rounded-xl bg-emerald-50/60 dark:bg-[#518231]/10 border border-[#518231]/30 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <RefreshCw size={16} className="text-[#518231]" />
                      {t('remortgageSnapshotTitle', { years: result.introYears })}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">{t('balanceAtDealEnd')}</span>
                        <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono">
                          {formatGBP(result.balanceAtDealEnd)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">{t('ltvAtDealEnd')}</span>
                        <span className="text-base font-extrabold text-[#518231] dark:text-[#86c959] font-mono">
                          {result.ltvAtDealEnd.toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">{t('paidDuringIntro')}</span>
                        <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono">
                          {formatGBP(result.totalPaidDuringIntro)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">{t('svrPaymentAfter')}</span>
                        <span className="text-base font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                          {formatGBPDec(result.svrPeriodicPayment)}
                        </span>
                      </div>
                    </div>
                    {result.svrMonthlyShock > 0 && (
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                        {t('svrShockDelta', { amount: formatGBPDec(result.svrMonthlyShock) })}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t('noIntroSelected')}</p>
                )}
              </div>
            )}

            {/* TAB 2: STAMP DUTY (SDLT / LBTT / LTT) & UPFRONT CASH */}
            {activeTab === 'stamp-duty' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {t('taxBreakdownTitle', { tax: result.stampDuty.taxName })}
                    </h3>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                      {t('effectiveTaxRate')}: {result.stampDuty.effectiveRatePct.toFixed(2)}%
                    </span>
                  </div>

                  {result.stampDuty.ftbReliefLostOverLimit && (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex gap-2">
                      <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                      <span>{t('ftbCliffWarning')}</span>
                    </div>
                  )}

                  {result.stampDuty.adsExtraTax > 0 && (
                    <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-200">
                      {t('scotlandAdsNote', { ads: formatGBP(result.stampDuty.adsExtraTax) })}
                    </div>
                  )}

                  {region === 'wales' && buyerType === 'first-time-buyer' && (
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300">
                      {t('walesNoFtbNote')}
                    </div>
                  )}

                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] uppercase text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-3">{t('bandCol')}</th>
                          <th className="px-4 py-3 text-right">{t('rateCol')}</th>
                          <th className="px-4 py-3 text-right">{t('taxableCol')}</th>
                          <th className="px-4 py-3 text-right">{t('taxDueCol')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                        {result.stampDuty.bands.map((b, idx) => (
                          <tr key={idx} className={b.taxableSlice > 0 ? '' : 'opacity-45'}>
                            <td className="px-4 py-2.5 font-sans font-medium text-slate-700 dark:text-slate-200">
                              {b.to === null
                                ? `${t('overLabel')} ${formatGBP(b.from)}`
                                : `${formatGBP(b.from)} ${t('upToLabel')} ${formatGBP(b.to)}`}
                            </td>
                            <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">
                              {b.ratePct}%
                            </td>
                            <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">
                              {formatGBP(b.taxableSlice)}
                            </td>
                            <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                              {formatGBP(Math.round(b.taxDue))}
                            </td>
                          </tr>
                        ))}
                        {result.stampDuty.adsExtraTax > 0 && (
                          <tr>
                            <td className="px-4 py-2.5 font-sans font-semibold text-amber-700 dark:text-amber-300">
                              Scotland ADS (Additional Dwelling Supplement)
                            </td>
                            <td className="px-4 py-2.5 text-right">8%</td>
                            <td className="px-4 py-2.5 text-right">{formatGBP(propertyValue)}</td>
                            <td className="px-4 py-2.5 text-right font-bold text-amber-700 dark:text-amber-300">
                              {formatGBP(result.stampDuty.adsExtraTax)}
                            </td>
                          </tr>
                        )}
                        <tr className="bg-slate-50 dark:bg-slate-950 font-bold">
                          <td colSpan={3} className="px-4 py-3 font-sans text-slate-900 dark:text-white">
                            {t('totalTaxRow', { tax: result.stampDuty.taxName })}
                          </td>
                          <td className="px-4 py-3 text-right text-base text-[#518231] dark:text-[#86c959]">
                            {formatGBP(result.stampDuty.totalTax)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Upfront Cash Budget Summary */}
                <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('upfrontCashSummaryTitle')}</h3>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between py-2 border-b border-slate-200 dark:border-slate-800">
                      <span className="text-slate-600 dark:text-slate-300">{t('depositRow')}</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{formatGBP(deposit)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-200 dark:border-slate-800">
                      <span className="text-slate-600 dark:text-slate-300">
                        {t('propertyTaxRow', { tax: result.stampDuty.taxName })}
                      </span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                        {formatGBP(result.stampDuty.totalTax)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-200 dark:border-slate-800">
                      <span className="text-slate-600 dark:text-slate-300">{t('upfrontFeesRow')}</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {formatGBP(result.upfrontFees)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 text-sm font-extrabold">
                      <span className="text-slate-900 dark:text-white">{t('totalCashRow')}</span>
                      <span className="font-mono text-[#518231] dark:text-[#86c959]">
                        {formatGBP(result.totalUpfrontCashNeeded)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: BANK OF ENGLAND STRESS TEST & REMORTGAGE */}
            {activeTab === 'stress-test' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {t('stressTestTitle')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('stressTestSubtitle')}</p>
                </div>

                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] uppercase text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3">{t('rateChangeCol')}</th>
                        <th className="px-4 py-3 text-right">{t('newRateCol')}</th>
                        <th className="px-4 py-3 text-right">{t('monthlyPaymentCol')}</th>
                        <th className="px-4 py-3 text-right">{t('monthlyDiffCol')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                      {result.stressTests.map((st, idx) => {
                        const isBase = st.deltaPct === 0;
                        return (
                          <tr
                            key={idx}
                            className={
                              isBase
                                ? 'bg-emerald-50/70 dark:bg-[#518231]/15 font-bold'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                            }
                          >
                            <td className="px-4 py-3 font-sans">
                              {isBase ? (
                                <span className="px-2 py-0.5 rounded bg-[#518231] text-white text-[10px] font-bold">
                                  {t('currentRateTag')}
                                </span>
                              ) : (
                                <span className={st.deltaPct > 0 ? 'text-red-600 dark:text-red-400 font-bold' : 'text-emerald-600 dark:text-emerald-400 font-bold'}>
                                  {st.deltaPct > 0 ? `+${st.deltaPct.toFixed(1)}%` : `${st.deltaPct.toFixed(1)}%`}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right text-slate-900 dark:text-white">
                              {st.ratePct.toFixed(2)}%
                            </td>
                            <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">
                              {formatGBPDec(st.monthlyEquivalent)}
                            </td>
                            <td
                              className={`px-4 py-3 text-right font-bold ${
                                st.deltaPerMonth > 0.5
                                  ? 'text-red-600 dark:text-red-400'
                                  : st.deltaPerMonth < -0.5
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-500'
                              }`}
                            >
                              {st.deltaPerMonth > 0.5
                                ? `+${formatGBPDec(st.deltaPerMonth)}`
                                : st.deltaPerMonth < -0.5
                                ? `-${formatGBPDec(Math.abs(st.deltaPerMonth))}`
                                : '£0.00'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: AMORTIZATION SCHEDULE (ANNUAL & PERIOD-BY-PERIOD) */}
            {activeTab === 'schedule' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {t('scheduleTitle')}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t('scheduleSubtitle')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="inline-flex bg-slate-100 dark:bg-slate-950 p-1 rounded-lg text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setScheduleMode('annual')}
                        className={`px-3 py-1.5 rounded-md transition-all ${
                          scheduleMode === 'annual'
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {t('annualView')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setScheduleMode('period')}
                        className={`px-3 py-1.5 rounded-md transition-all ${
                          scheduleMode === 'period'
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {t('monthlyView')}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#518231] hover:bg-[#436a28] text-white rounded-lg transition-colors"
                    >
                      <Download size={14} /> {t('exportCsv')}
                    </button>
                  </div>
                </div>

                {scheduleMode === 'annual' ? (
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                    <table className="w-full text-xs text-left border-collapse min-w-[620px]">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] uppercase text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="px-3.5 py-3">{t('yearCol')}</th>
                          <th className="px-3.5 py-3 text-right">{t('paymentCol')}</th>
                          <th className="px-3.5 py-3 text-right">{t('principalCol')}</th>
                          <th className="px-3.5 py-3 text-right">{t('interestCol')}</th>
                          <th className="px-3.5 py-3 text-right">{t('overpayCol')}</th>
                          <th className="px-3.5 py-3 text-right">{t('balanceCol')}</th>
                          <th className="px-3.5 py-3 text-center">{t('ercStatusCol')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                        {result.yearlySchedule.map((yr) => (
                          <tr key={yr.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                            <td className="px-3.5 py-2.5 font-bold text-slate-800 dark:text-slate-200">
                              {t('yearPrefix')} {yr.year}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                              {formatGBP(yr.totalPayment)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                              {formatGBP(yr.principal)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300">
                              {formatGBP(yr.interest)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right text-[#518231] dark:text-[#86c959] font-semibold">
                              {yr.overpayment > 0 ? `+${formatGBP(yr.overpayment)}` : '£0'}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                              {formatGBP(yr.endingBalance)}
                            </td>
                            <td className="px-3.5 py-2.5 text-center font-sans">
                              {yr.exceedsErcLimit ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300">
                                  {t('ercAlert')}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">
                                  {t('ercOk')}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                      <table className="w-full text-xs text-left border-collapse min-w-[640px]">
                        <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] uppercase text-slate-500 dark:text-slate-400">
                          <tr>
                            <th className="px-3.5 py-3">{t('periodCol')}</th>
                            <th className="px-3.5 py-3 text-right">{t('rateColShort')}</th>
                            <th className="px-3.5 py-3 text-right">{t('paymentCol')}</th>
                            <th className="px-3.5 py-3 text-right">{t('principalCol')}</th>
                            <th className="px-3.5 py-3 text-right">{t('interestCol')}</th>
                            <th className="px-3.5 py-3 text-right">{t('overpayCol')}</th>
                            <th className="px-3.5 py-3 text-right">{t('balanceCol')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                          {paginatedSchedule.map((row) => (
                            <tr key={row.period} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                              <td className="px-3.5 py-2.5 font-semibold text-slate-700 dark:text-slate-300">
                                {paymentFrequency === 'monthly'
                                  ? `${t('monthPrefix')} ${row.period}`
                                  : `${t('periodPrefix')} ${row.period}`}
                              </td>
                              <td className="px-3.5 py-2.5 text-right text-slate-500">{row.ratePct.toFixed(2)}%</td>
                              <td className="px-3.5 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                                {formatGBPDec(row.totalPayment)}
                              </td>
                              <td className="px-3.5 py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                                {formatGBPDec(row.principal)}
                              </td>
                              <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300">
                                {formatGBPDec(row.interest)}
                              </td>
                              <td
                                className={`px-3.5 py-2.5 text-right font-bold ${
                                  row.overpayment > 0 ? 'text-[#518231] dark:text-[#86c959]' : 'text-slate-400'
                                }`}
                              >
                                {row.overpayment > 0 ? `+${formatGBPDec(row.overpayment)}` : '£0.00'}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                                {formatGBPDec(row.endingBalance)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                        >
                          {t('previous')}
                        </button>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                          {t('pageOf', { page: currentPage, total: totalPages })}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          disabled={currentPage === totalPages}
                          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                        >
                          {t('next')}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
