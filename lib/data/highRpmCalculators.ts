import type { CalculatorDef } from '../types';

/**
 * 12 High-RPM Finance, EU Payroll (Brutto-Netto / Salaire Brut Net / Salario Neto)
 * & Fitness Calculators (48 localized pages across en/es/fr/de).
 */
export const highRpmCalculators: CalculatorDef[] = [
  {
    slug: 'roi-calculator',
    slugs: { en: 'roi-calculator', es: 'calculadora-de-roi', fr: 'calculateur-de-roi', de: 'roi-rechner' },
    title: 'ROI Calculator (Return on Investment)',
    category: 'Financial',
    description: 'Calculate Total & Annualized ROI (CAGR), after-fee, after-tax, and inflation-adjusted real return, marketing ROAS vs. true net profit ROI, and 3-project comparisons with CSV export.',
    meta: {
      title: 'ROI Calculator 2026: Annualized, After-Tax & ROAS',
      description: 'Calculate 2026 Total & Annualized ROI (CAGR), after-fee, after-tax & real return, marketing ROAS vs. net profit ROI, 3-project comparison, waterfall chart & CSV.',
      keywords: 'roi calculator 2026, return on investment calculator, annualized roi cagr, after tax roi, marketing roas vs roi, payback period calculator',
      lastUpdated: '2026-12-25',
    },
    translations: {
      es: {
        title: 'Calculadora de ROI (Retorno de Inversión)',
        description: 'Calcula el ROI total y anualizado (CAGR) neto tras comisiones, impuestos (IRPF Base del Ahorro) e inflación, ROAS vs. beneficio neto de marketing y comparativa de 3 proyectos.',
        meta: {
          title: 'Calculadora ROI 2026: Rentabilidad Neta y ROAS',
          description: 'Calcula tu ROI total y anualizado (CAGR) 2026 neto tras comisiones, IRPF e inflación, ROAS vs. beneficio real, comparador de 3 proyectos, cascada de valor y CSV.',
          keywords: 'calculadora roi 2026, retorno de inversion, roi anualizado cagr, roas vs roi marketing, rentabilidad neta tras impuestos',
        },
      },
      fr: {
        title: 'Calculateur de ROI (Retour sur Investissement)',
        description: 'Calculez le ROI total et annualisé (TCAC) net de frais, fiscalité (PFU 30% / PEA) et inflation, ROAS vs. profit net marketing et comparatif de 3 projets avec export CSV.',
        meta: {
          title: 'Calculateur ROI 2026 : Rendement Net, Taxe & ROAS',
          description: 'Calculez le ROI total et annualisé (TCAC) 2026 net de frais, PFU/PEA et inflation, ROAS vs. profit marketing réel, comparatif 3 projets, cascade et export CSV.',
          keywords: 'calculateur roi 2026, retour sur investissement, roi annualise tcac, roas vs roi marketing, rendement net impot pfu',
        },
      },
      de: {
        title: 'ROI-Rechner (Return on Investment)',
        description: 'Berechnen Sie Gesamt- und Jahres-ROI (p. a.) nach Gebühren, 26,38% Abgeltungsteuer und Inflation, Marketing-ROAS vs. echtem Nettogewinn sowie 3-Projekte-Vergleich inkl. CSV.',
        meta: {
          title: 'ROI-Rechner 2026: Rendite p. a., Steuer & ROAS',
          description: 'Berechnen Sie 2026 Gesamt- und Jahres-ROI (p. a.) nach Kosten, 26,38% Abgeltungsteuer & Inflation, ROAS vs. Nettogewinn, 3-Projekte-Vergleich, Wasserfall & CSV.',
          keywords: 'roi rechner 2026, return on investment berechnen, jahresrendite p a, roas vs roi marketing, nachsteuer rendite abgeltungsteuer',
        },
      },
    },
    fields: [
      { id: 'initialInvestment', label: 'Initial Investment', type: 'number', defaultValue: 50000 },
      { id: 'finalValue', label: 'Final Value', type: 'number', defaultValue: 82500 },
      { id: 'additionalCashFlows', label: 'Dividends / Cash Flows Returned', type: 'number', defaultValue: 4500 },
      { id: 'upfrontAndOngoingCosts', label: 'Fees & Ongoing Expenses', type: 'number', defaultValue: 2000 },
      { id: 'holdingYears', label: 'Holding Period (Years)', type: 'number', defaultValue: 4 },
      { id: 'taxRatePct', label: 'Capital Gains Tax Rate (%)', type: 'number', defaultValue: 15 },
      { id: 'inflationRatePct', label: 'Annual Inflation Rate (%)', type: 'number', defaultValue: 2.5 },
    ],
    logicModule: 'financial',
  },
  {
    slug: 'cagr-calculator',
    slugs: { en: 'cagr-calculator', es: 'calculadora-de-cagr', fr: 'calculateur-de-cagr', de: 'cagr-rechner' },
    title: 'CAGR Calculator (Compound Annual Growth Rate)',
    category: 'Financial',
    description: 'Calculate Nominal, inflation-adjusted Real (Fisher), and After-Tax CAGR, exact calendar date spans, reverse wealth/ARR targets, Volatility Drag vs. arithmetic mean, and 5 asset benchmarks.',
    meta: {
      title: 'CAGR Calculator 2026: Real Return & Reverse Solver',
      description: 'Calculate exact 2026 Nominal, Real & After-Tax CAGR, Rule of 72 doubling time, Volatility Drag vs. arithmetic mean, reverse projections, 5 asset benchmarks & CSV.',
      keywords: 'cagr calculator 2026, compound annual growth rate, real cagr inflation adjusted, reverse cagr calculator, volatility drag geometric vs arithmetic mean, doubling time',
      lastUpdated: '2026-12-25',
    },
    translations: {
      es: {
        title: 'Calculadora de CAGR (Tasa de Crecimiento Anual Compuesto)',
        description: 'Calcula la CAGR nominal, real ajustada por inflación (Fisher) y neta tras impuestos, periodos por fechas exactas, solver inverso, arrastre de volatilidad y comparativa de 5 activos.',
        meta: {
          title: 'Calculadora CAGR 2026: Tasa Real y Proyección',
          description: 'Calcula la CAGR nominal, real tras inflación y neta tras impuestos 2026, tiempo de duplicación, arrastre de volatilidad, solver inverso, 5 benchmarks y CSV.',
          keywords: 'calculadora cagr 2026, tasa crecimiento anual compuesto, cagr real inflacion, solver inverso cagr, arrastre volatilidad media geometrica',
        },
      },
      fr: {
        title: 'Calculateur de TCAC / CAGR (Taux de Croissance Annuel Composé)',
        description: 'Calculez le TCAC (CAGR) nominal, réel corrigé de l’inflation (Fisher) et net d’impôt, les durées par dates exactes, les solveurs inversés, le coût de volatilité et 5 indices de référence.',
        meta: {
          title: 'Calculateur TCAC / CAGR 2026 : Rendement Réel',
          description: 'Calculez gratuitement le TCAC (CAGR) nominal, réel (inflation) et net d’impôt 2026, temps de doublement, coût de volatilité, solver inversé, 5 indices et CSV.',
          keywords: 'calculateur cagr 2026, calculateur tcac, taux de croissance annuel compose, tcac reel inflation, cout volatilite moyenne geometrique',
        },
      },
      de: {
        title: 'CAGR-Rechner (Durchschnittliche jährliche Wachstumsrate)',
        description: 'Berechnen Sie nominalen, inflationsbereinigten realen (Fisher) und Nachsteuer-CAGR inkl. 18,46 % ETF-Steuer, exakte Datumszeiträume, Rückwärts-Prognosen, Volatilitäts-Drag und 5 Benchmarks.',
        meta: {
          title: 'CAGR-Rechner 2026: Rendite, Real-CAGR & Volatilität',
          description: 'Berechnen Sie 2026 Nominal-, Real- und Nachsteuer-CAGR (inkl. 18,46 % ETF-Steuer), Verdopplungszeit, Volatilitäts-Drag, Rückwärts-Prognose, 5 Benchmarks & CSV.',
          keywords: 'cagr rechner 2026, jaehrliche wachstumsrate berechnen, realer cagr inflation, volatilitaets drag geometrisches mittel, verdopplungszeit',
        },
      },
    },
    fields: [
      { id: 'startValue', label: 'Beginning Investment Value', type: 'number', defaultValue: 100000 },
      { id: 'endValue', label: 'Ending Investment Value', type: 'number', defaultValue: 259374 },
      { id: 'years', label: 'Investment Horizon (Years)', type: 'number', defaultValue: 10 },
      { id: 'inflationRatePct', label: 'Annual Inflation Rate (%)', type: 'number', defaultValue: 2.5 },
      { id: 'capitalGainsTaxPct', label: 'Capital Gains Tax Rate (%)', type: 'number', defaultValue: 15 },
      { id: 'targetCagrPct', label: 'Target CAGR for Reverse Projection (%)', type: 'number', defaultValue: 10 },
      { id: 'targetEndingValue', label: 'Target Ending Wealth / ARR', type: 'number', defaultValue: 500000 },
    ],
    logicModule: 'financial',
  },
  {
    slug: 'net-worth-calculator',
    slugs: { en: 'net-worth-calculator', es: 'calculadora-de-patrimonio-neto', fr: 'calculateur-de-patrimoine-net', de: 'nettovermoegen-rechner' },
    title: 'Net Worth Calculator',
    category: 'Financial',
    description: 'Calculate total, liquid, and after-tax spendable net worth, debt-to-asset ratio, 2026 Federal Reserve SCF & EU age percentiles, 4% FIRE coverage, and 30-year wealth trajectory.',
    meta: {
      title: 'Net Worth Calculator 2026: Assets & Debt Ratio',
      description: 'Free private 2026 Net Worth Calculator: tally 6 asset & 4 debt buckets, liquid & after-tax net worth, Fed SCF & EU age percentiles, 15-year wealth projection & CSV.',
      keywords: 'net worth calculator 2026, personal net worth, liquid net worth, debt to asset ratio, net worth percentile by age, federal reserve scf benchmarks',
      lastUpdated: '2026-12-25',
    },
    translations: {
      es: {
        title: 'Calculadora de Patrimonio Neto',
        description: 'Calcula patrimonio neto total, líquido y neto tras impuestos, ratio deuda/activo, percentiles por edad 2026, cobertura FIRE 4 % y proyección a 30 años.',
        meta: {
          title: 'Calculadora Patrimonio Neto 2026: Activo/Pasivo',
          description: 'Calcula gratis tu patrimonio neto 2026 en local: 6 activos y 4 pasivos, patrimonio líquido, percentiles Fed SCF / Europa por edad, proyección y CSV.',
          keywords: 'calculadora patrimonio neto 2026, patrimonio neto liquido, ratio deuda activo, percentiles patrimonio por edad, balance personal',
        },
      },
      fr: {
        title: 'Calculateur de Patrimoine Net',
        description: 'Calculez patrimoine net total, liquide et net d’impôt latent, ratio dette/actifs, percentiles par âge 2026 (Fed SCF & Europe), taux FIRE 4 % et projection sur 30 ans.',
        meta: {
          title: 'Calculateur Patrimoine Net 2026 : Actif & Dettes',
          description: 'Calculateur gratuit et privé de patrimoine net 2026 : 6 actifs, 4 passifs, patrimoine liquide, percentiles par âge Europe/USA, projection 15 ans et CSV.',
          keywords: 'calculateur patrimoine net 2026, bilan patrimonial personnel, ratio dette actifs, patrimoine median par age, patrimoine liquide',
        },
      },
      de: {
        title: 'Nettovermögen-Rechner',
        description: 'Berechnen Sie Gesamt-, liquides und Nachsteuer-Nettovermögen, Verschuldungsquote, 2026 Alters-Perzentile (Bundesbank PHF & Fed SCF), 4-%-FIRE-Deckung und 30-Jahres-Verlauf.',
        meta: {
          title: 'Nettovermögen-Rechner 2026: Bilanz & Quote',
          description: 'Kostenloser privater Nettovermögen-Rechner 2026: 6 Aktiva & 4 Passiva, liquides Reinvermögen, Alters-Perzentile (PHF/SCF), Zukunftsprognose & CSV.',
          keywords: 'nettovermoegen rechner 2026, reinvermoegen berechnen, verschuldungsquote, vermoegen nach alter median, bundesbank phf',
        },
      },
    },
    fields: [
      { id: 'cashSavings', label: 'Cash & High-Yield Savings', type: 'number', defaultValue: 34000 },
      { id: 'taxableInvestments', label: 'Taxable Brokerage & ETFs', type: 'number', defaultValue: 45000 },
      { id: 'preTaxRetirement', label: 'Pre-Tax Retirement (401k / IRA / Pension)', type: 'number', defaultValue: 136000 },
      { id: 'realEstateValue', label: 'Real Estate Market Value', type: 'number', defaultValue: 420000 },
      { id: 'mortgageBalance', label: 'Mortgage Remaining Principal', type: 'number', defaultValue: 295000 },
    ],
    logicModule: 'financial',
  },
  {
    slug: 'break-even-calculator',
    slugs: { en: 'break-even-calculator', es: 'calculadora-de-punto-de-equilibrio', fr: 'calculateur-de-seuil-de-rentabilite', de: 'break-even-rechner' },
    title: 'Break-Even Point Calculator',
    category: 'Financial',
    description: 'Calculate break-even units and revenue, contribution margin, Margin of Safety, Operating Leverage, multi-SKU sales mix, VAT net pricing, and cash-flow break-even.',
    meta: {
      title: 'Break-Even Calculator 2026: Units, Margin & CVP',
      description: '2026 Break-Even Calculator: compute break-even units & revenue, contribution margin, Margin of Safety, multi-SKU mix, 5x5 sensitivity matrix, cash-flow & CSV.',
      keywords: 'break even calculator 2026, break even point formula, contribution margin calculator, margin of safety, multi product break even, cash flow break even',
      lastUpdated: '2026-12-25',
    },
    translations: {
      es: {
        title: 'Calculadora de Punto de Equilibrio (Break-Even)',
        description: 'Calcula punto de equilibrio en unidades y ventas, margen de contribución, margen de seguridad, mezcla multi-producto, neto sin IVA (21 %) y equilibrio de caja.',
        meta: {
          title: 'Calculadora Punto de Equilibrio 2026: Unidades',
          description: 'Calculadora de punto de equilibrio 2026: unidades, ventas, margen de contribución, seguridad, neto sin IVA (21 %), mezcla multi-SKU, sensibilidad y CSV.',
          keywords: 'calculadora punto de equilibrio 2026, punto muerto empresa, margen de contribucion, margen de seguridad, equilibrio multi producto, flujo de caja',
        },
      },
      fr: {
        title: 'Calculateur de Seuil de Rentabilité (Point Mort)',
        description: 'Calculez seuil de rentabilité en unités et CA HT, marge sur coût variable, marge de sécurité, mix multi-produits, prix HT (TVA 20 %) et seuil de trésorerie.',
        meta: {
          title: 'Calculateur Seuil de Rentabilité 2026 : Point Mort',
          description: 'Calculateur de seuil de rentabilité 2026 : unités, CA HT, marge sur coût variable, sécurité, prix HT (TVA 20 %), mix multi-SKU, sensibilité et export CSV.',
          keywords: 'calculateur seuil de rentabilite 2026, point mort entreprise, marge sur cout variable, marge de securite, seuil rentabilite multi produits, tresorerie',
        },
      },
      de: {
        title: 'Break-Even-Point-Rechner (Gewinnschwelle)',
        description: 'Berechnen Sie Gewinnschwelle (Menge & Umsatz netto), Stückdeckungsbeitrag, Sicherheitsmarge, Multi-Produkt-Mix, 19 % USt-Abzug und Cashflow-Break-Even.',
        meta: {
          title: 'Break-Even-Rechner 2026: Gewinnschwelle & Marge',
          description: 'Break-Even-Rechner 2026: Gewinnschwelle in Stück & Umsatz netto, Deckungsbeitrag, Sicherheitsmarge, 19 %-USt-Nettopreis, Multi-SKU-Mix, Sensitivität & CSV.',
          keywords: 'break even rechner 2026, gewinnschwelle berechnen, stueckdeckungsbeitrag, sicherheitsmarge, mehrprodukt break even, cashflow break even',
        },
      },
    },
    defaultValues: {
      fixedCosts: 18000,
      sellingPrice: 75,
      variableCostPerUnit: 27,
      variableFeePct: 4,
      currentVolume: 500,
      targetProfit: 9000,
      startupCapex: 36000,
    },
    fields: [
      { id: 'fixedCosts', label: 'Monthly Fixed Costs', type: 'currency', defaultValue: 18000, min: 0 },
      { id: 'sellingPrice', label: 'Selling Price per Unit', type: 'currency', defaultValue: 75, min: 0 },
      { id: 'variableCostPerUnit', label: 'Direct Variable Cost per Unit', type: 'currency', defaultValue: 27, min: 0 },
      { id: 'variableFeePct', label: 'Payment / Marketplace Fee (%)', type: 'percent', defaultValue: 4, min: 0, max: 80, step: 0.5 },
      { id: 'currentVolume', label: 'Current Monthly Units Sold', type: 'number', defaultValue: 500, min: 0 },
      { id: 'targetProfit', label: 'Target Monthly Profit (EBIT)', type: 'currency', defaultValue: 9000, min: 0 },
      { id: 'startupCapex', label: 'Upfront Startup Investment (CapEx)', type: 'currency', defaultValue: 36000, min: 0 },
    ],
    logicModule: 'financial',
  },
  {
    slug: 'mortgage-refinance-calculator',
    slugs: { en: 'mortgage-refinance-calculator', es: 'calculadora-de-refinanciamiento-hipotecario', fr: 'calculateur-de-rachat-de-credit-immobilier', de: 'hypothek-umschulden-rechner' },
    title: 'Mortgage Refinance Calculator',
    category: 'Financial',
    description: 'Compare your existing mortgage against a refinance offer with Cash-Flow vs. True Net-Worth Break-Even, rolled-in closing costs, PMI removal, term-reset detection, 4-way matrix, and cash-out analysis.',
    meta: {
      title: 'Mortgage Refinance Calculator 2026 — Break-Even',
      description: '2026 Mortgage Refinance Calculator: compute monthly savings, Cash-Flow & True Net-Worth break-even, rolled-in closing fees, PMI removal, term-reset trap & CSV.',
      keywords: 'mortgage refinance calculator 2026, refinance break even calculator, cash out refinance calculator, term reset trap, rolled in closing costs, pmi removal',
      lastUpdated: '2026-12-25',
    },
    translations: {
      es: {
        title: 'Calculadora de Refinanciamiento Hipotecario',
        description: 'Compara tu hipoteca actual con una nueva oferta o subrogación: ahorro mensual, punto de equilibrio patrimonial, gastos financiados, trampa de plazo y liquidez.',
        meta: {
          title: 'Refinanciar Hipoteca 2026 — Ahorro y Equilibrio',
          description: 'Calculadora de refinanciación hipotecaria 2026: ahorro mensual, equilibrio de cuota y patrimonio neto, Ley 5/2019, trampa de reinicio de plazo, cash-out y CSV.',
          keywords: 'refinanciar hipoteca 2026, calculadora refinanciamiento hipotecario, subrogacion hipoteca ahorro, punto de equilibrio hipoteca, gastos subrogacion',
          lastUpdated: '2026-12-25',
        },
      },
      fr: {
        title: 'Calculateur de Rachat de Crédit Immobilier',
        description: 'Simulez votre rachat ou renégociation de prêt immobilier : économie mensuelle, point mort de trésorerie et patrimonial, plafond IRA, allongement de durée et CSV.',
        meta: {
          title: 'Rachat de Crédit Immobilier 2026 — Seuil & Gain',
          description: 'Simulateur de rachat de crédit immobilier 2026 : économie mensuelle, point mort patrimonial, plafond IRA (6 mois / 3 %), frais intégrés, comparatif 4 options et CSV.',
          keywords: 'rachat credit immobilier 2026, simulateur rachat credit immobilier, point mort rachat pret, indemnites remboursement anticipe ira, renegociation pret immobilier',
          lastUpdated: '2026-12-25',
        },
      },
      de: {
        title: 'Hypothek Umschulden Rechner',
        description: 'Vergleichen Sie Ihren laufenden Baukredit mit einer Umschuldung oder Anschlussfinanzierung: Monatsersparnis, Vermögens-Break-Even, § 489 BGB, Laufzeit-Falle und CSV.',
        meta: {
          title: 'Hypothek Umschulden Rechner 2026 — Zinsersparnis',
          description: 'Hypothek Umschulden Rechner 2026: Monatsersparnis, Raten- & Vermögens-Break-Even, § 489 BGB Sonderkündigung, Grundschuldabtretung, Laufzeit-Falle & CSV-Export.',
          keywords: 'hypothek umschulden rechner 2026, umschuldungsrechner baufinanzierung, anschlussfinanzierung rechner, 489 bgb umschuldung, break even baufinanzierung',
          lastUpdated: '2026-12-25',
        },
      },
    },
    defaultValues: {
      currentBalance: 350000,
      oldRatePct: 7.0,
      remainingYears: 25,
      newRatePct: 5.75,
      newTermYears: 25,
      closingCosts: 7500,
    },
    fields: [
      { id: 'currentBalance', label: 'Current Mortgage Balance', type: 'currency', defaultValue: 350000, min: 1000 },
      { id: 'oldRatePct', label: 'Current Interest Rate (%)', type: 'percent', defaultValue: 7.0, min: 0, max: 25, step: 0.05 },
      { id: 'remainingYears', label: 'Remaining Term (Years)', type: 'years', defaultValue: 25, min: 1, max: 40 },
      { id: 'newRatePct', label: 'New Refinance Rate (%)', type: 'percent', defaultValue: 5.75, min: 0, max: 25, step: 0.05 },
      { id: 'newTermYears', label: 'New Loan Term (Years)', type: 'years', defaultValue: 25, min: 1, max: 40 },
      { id: 'closingCosts', label: 'Closing Costs', type: 'currency', defaultValue: 7500, min: 0 },
    ],
    logicModule: 'financial',
  },
  {
    slug: 'cap-rate-calculator',
    slugs: { en: 'cap-rate-calculator', es: 'calculadora-de-cap-rate', fr: 'calculateur-de-taux-de-capitalisation', de: 'mietrendite-rechner' },
    title: 'Cap Rate Calculator (Real Estate)',
    category: 'Financial',
    description: 'Calculate real estate Capitalization Rate (Cap Rate %), Net Operating Income (NOI), all-in acquisition yield, reverse offer valuation, DSCR, and Cash-on-Cash leverage.',
    meta: {
      title: 'Cap Rate Calculator 2026 — Real Estate NOI & Yield',
      description: '2026 Real Estate Cap Rate Calculator: compute NOI, itemized OpEx, all-in closing yield, GRM, max offer valuation, DSCR (1.25x), Cash-on-Cash leverage & CSV.',
      keywords: 'cap rate calculator 2026, commercial real estate cap rate calculator, noi calculator, rental yield calculator, dscr calculator, grm real estate',
      lastUpdated: '2026-12-24',
    },
    translations: {
      es: {
        title: 'Calculadora de Cap Rate',
        description: 'Calcula la Tasa de Capitalización (Cap Rate %), Ingreso Operativo Neto (NOI), gastos operativos detallados, valoración inversa, DSCR y apalancamiento.',
        meta: {
          title: 'Calculadora Cap Rate 2026 — NOI y Rentabilidad',
          description: 'Calculadora de Cap Rate 2026: calcula NOI, gastos operativos, Cap Rate todo incluido, MRB, valoración inversa, DSCR, Cash-on-Cash y tabla CSV.',
          keywords: 'calculadora cap rate 2026, tasa capitalizacion inmobiliaria, rentabilidad alquiler neta, noi inmobiliario, dscr hipoteca',
        },
      },
      fr: {
        title: 'Calculateur de Taux de Capitalisation',
        description: 'Calculez le taux de capitalisation (Cap Rate %), le revenu net d’exploitation (RNE/NOI), la valeur d’offre maximale, le DSCR et l’effet de levier immobilier.',
        meta: {
          title: 'Taux de Capitalisation 2026 — Cap Rate & RNE',
          description: 'Calculateur de taux de capitalisation 2026 : RNE (NOI), charges détaillées, taux acte en main, MLB, valorisation inverse, DSCR, Cash-on-Cash et CSV.',
          keywords: 'calculateur taux capitalisation 2026, cap rate immobilier, rendement locatif net, rne immobilier, dscr credit immobilier',
        },
      },
      de: {
        title: 'Mietrendite-Rechner (Cap Rate)',
        description: 'Berechnen Sie Netto-Mietrendite (Cap Rate %), jährlichen Reinertrag (NOI), Kaufnebenkosten-Rendite, Kaufpreisfaktor, Ertragswert, DSCR und Zinshebel.',
        meta: {
          title: 'Mietrendite-Rechner 2026 – Cap Rate, NOI & Faktor',
          description: 'Mietrendite-Rechner 2026: Netto-Mietrendite (Cap Rate), NOI, Kaufnebenkosten, Kaufpreisfaktor, Maximalgebot, DSCR, Cash-on-Cash-Rendite & CSV.',
          keywords: 'mietrendite rechner 2026, netto mietrendite berechnen, cap rate immobilien, kaufpreisfaktor, noi immobilien, dscr berechnen',
        },
      },
    },
    defaultValues: {
      price: 2400000,
      monthlyRent: 21000,
      vacancy: 5,
      annualOpex: 92400,
      closingCostsPct: 3,
    },
    fields: [
      { id: 'price', label: 'Property Purchase Price', type: 'currency', defaultValue: 2400000, min: 1000 },
      { id: 'monthlyRent', label: 'Monthly Gross Rent', type: 'currency', defaultValue: 21000, min: 0 },
      { id: 'vacancy', label: 'Vacancy Allowance (%)', type: 'percent', defaultValue: 5, min: 0, max: 95, step: 0.5 },
      { id: 'annualOpex', label: 'Annual Operating Expenses', type: 'currency', defaultValue: 92400, min: 0 },
      { id: 'closingCostsPct', label: 'Acquisition / Closing Costs (%)', type: 'percent', defaultValue: 3, min: 0, max: 30, step: 0.5 },
    ],
    logicModule: 'financial',
  },
  {
    slug: 'take-home-pay-calculator',
    slugs: { en: 'take-home-pay-calculator', es: 'calculadora-de-salario-neto', fr: 'calculateur-salaire-brut-net', de: 'brutto-netto-rechner' },
    title: 'Take-Home Pay Calculator',
    category: 'Financial',
    description: 'Calculate 2026 net take-home pay from gross salary across US Federal/FICA, Germany Brutto-Netto (Steuerklasse I/III), France Cadre/Non-Cadre, Spain IRPF (12/14 pagas), and UK PAYE.',
    meta: {
      title: 'Take-Home Pay Calculator 2026: Gross to Net Pay',
      description: 'Calculate 2026 net take-home pay across US IRS/FICA, Germany Brutto-Netto, France Cadre, Spain IRPF 14 pagas & UK PAYE, plus reverse net-to-gross & raises.',
      keywords: 'take home pay calculator 2026, gross to net paycheck, brutto netto rechner 2026, salaire brut en net, salario neto irpf, reverse net to gross',
      lastUpdated: '2026-12-25',
    },
    translations: {
      es: {
        title: 'Calculadora de Salario Neto',
        description: 'Calcula tu sueldo neto mensual y anual en 2026 con IRPF y Seguridad Social (12 o 14 pagas), EE. UU., Alemania, Francia y Reino Unido, más cálculo inverso neto a bruto.',
        meta: {
          title: 'Calculadora de Salario Neto 2026: IRPF y 14 Pagas',
          description: 'Calcula tu salario neto 2026 en España (IRPF y Seguridad Social en 12 o 14 pagas), EE. UU., Alemania, Francia y Reino Unido, más sueldo bruto inverso y subidas.',
          keywords: 'calculadora salario neto 2026, sueldo bruto a neto irpf, 14 pagas nomina neta, neto a bruto inverso',
          lastUpdated: '2026-12-25',
        },
      },
      fr: {
        title: 'Calculateur Salaire Brut en Net',
        description: 'Convertissez votre salaire brut en net 2026 (Cadre / Non-Cadre, prélèvement à la source PAS) en France, Allemagne, Espagne, USA et UK avec calcul inverse.',
        meta: {
          title: 'Salaire Brut en Net 2026 : Cadre, PAS & Mensuel',
          description: 'Convertissez votre salaire brut en net 2026 (France Cadre/Non-Cadre et PAS, Allemagne, Espagne, USA, UK) avec calcul inverse net vers brut et hausses.',
          keywords: 'salaire brut en net 2026, calculateur salaire cadre non cadre, prelevement a la source pas, net en brut',
          lastUpdated: '2026-12-25',
        },
      },
      de: {
        title: 'Brutto-Netto-Rechner',
        description: 'Berechnen Sie Ihr Nettogehalt 2026 in Deutschland (Steuerklasse I/IV & III, Lohnsteuer, SV-Beiträge, bAV) sowie USA, Frankreich, Spanien & UK inklusive Netto-zu-Brutto.',
        meta: {
          title: 'Brutto-Netto-Rechner 2026: Steuerklasse & Abzüge',
          description: 'Berechnen Sie 2026 Ihr Nettogehalt in Deutschland (Steuerklasse I/IV & III, Lohnsteuer, SV, bAV) sowie USA, Frankreich, Spanien & UK inkl. Netto-zu-Brutto.',
          keywords: 'brutto netto rechner 2026, steuerklasse 1 3 nettogehalt, lohnsteuer sozialabgaben, netto zu brutto rechner',
          lastUpdated: '2026-12-25',
        },
      },
    },
    fields: [
      { id: 'grossAnnual', label: 'Annual Gross Salary', type: 'currency', defaultValue: 85000, min: 0 },
      { id: 'pensionPct', label: 'Pre-Tax 401(k) / Pension (%)', type: 'percent', defaultValue: 6, min: 0, max: 50, step: 0.5 },
      { id: 'preTaxBenefitsAnnual', label: 'Pre-Tax Health / HSA (Annual)', type: 'currency', defaultValue: 2400, min: 0 },
      { id: 'extraTaxPct', label: 'State / Church / Extra Tax (%)', type: 'percent', defaultValue: 5, min: 0, max: 25, step: 0.5 },
      { id: 'targetMonthlyNet', label: 'Target Monthly Net Pay', type: 'currency', defaultValue: 5500, min: 0 },
      { id: 'raiseAmount', label: 'Raise or Bonus Amount', type: 'currency', defaultValue: 10000, min: 0 },
      { id: 'country', label: 'Payroll Tax Regime', type: 'select', defaultValue: 'US' },
    ],
    logicModule: 'financial',
  },
  {
    slug: 'overtime-pay-calculator',
    slugs: { en: 'overtime-pay-calculator', es: 'calculadora-de-horas-extras', fr: 'calculateur-heures-supplementaires', de: 'ueberstunden-rechner' },
    title: 'Overtime Pay Calculator',
    category: 'Financial',
    description: 'Calculate weekly gross wages combining regular hours and overtime pay (1.25×, 1.5× time-and-a-half, or 2× double-time) plus blended hourly rate.',
    meta: {
      title: 'Overtime Pay Calculator – Time-and-a-Half (1.5×) & Double Time',
      description: 'Calculate overtime pay, regular pay, total weekly paycheck, and effective blended hourly wage with customizable overtime multipliers.',
      keywords: 'overtime pay calculator, time and a half calculator, double time pay, hourly overtime wages',
      lastUpdated: '2026-11-27',
    },
    translations: {
      es: {
        title: 'Calculadora de Horas Extras',
        description: 'Calcula tu pago semanal sumando horas regulares y horas extras con recargo personalizable (1,25×, 1,5× o 2×) más tarifa efectiva.',
        meta: { title: 'Calculadora de Horas Extras – Pago Semanal y Recargos (1,5× / 2×)', description: 'Calcula exactamente cuánto debes cobrar por horas extraordinarias y tu salario bruto semanal.', keywords: 'calculadora horas extras, pago horas extraordinarias, recargo 1.5x' },
      },
      fr: {
        title: 'Calculateur d’Heures Supplémentaires',
        description: 'Calculez votre rémunération hebdomadaire brute incluant heures normales, heures supplémentaires majorées (+25 %, +50 %, +100 %) et taux horaire moyen.',
        meta: { title: 'Calculateur d’Heures Supplémentaires – Majorations 25 % & 50 %', description: 'Estimez le montant brut de vos heures supplémentaires majorées et votre salaire hebdomadaire.', keywords: 'calculateur heures supplementaires, majoration heures sup 25 50' },
      },
      de: {
        title: 'Überstunden-Rechner (Zuschlag & Auszahlung)',
        description: 'Berechnen Sie Ihre wöchentliche Bruttovergütung aus regulärer Arbeitszeit und vergüteten Überstunden inkl. Zuschlag (1,25×, 1,5×, 2×).',
        meta: { title: 'Überstunden-Rechner – Überstundenvergütung & Zuschlag berechnen', description: 'Berechnen Sie Auszahlung, Zuschlagssatz und effektiven Stundenlohn für geleistete Überstunden.', keywords: 'ueberstunden rechner, ueberstunden auszahlen berechnen, ueberstundenzuschlag' },
      },
    },
    fields: [],
    logicModule: 'financial',
  },
  {
    slug: 'rule-of-72-calculator',
    slugs: { en: 'rule-of-72-calculator', es: 'calculadora-regla-del-72', fr: 'calculateur-regle-des-72', de: '72er-regel-rechner' },
    title: 'Rule of 72 Calculator (Doubling Time)',
    category: 'Financial',
    description: 'Estimate how many years it takes to double your investment using the Rule of 72 alongside exact logarithmic compounding and 20-year wealth projection.',
    meta: {
      title: 'Rule of 72 Calculator – Investment Doubling Time & Exact Compound Math',
      description: 'Compare the Rule of 72 shortcut (72 ÷ r) against exact logarithmic doubling time ln(2)/ln(1+r) for investments, savings, and inflation.',
      keywords: 'rule of 72 calculator, doubling time calculator, how long to double money, compound interest rule 72',
      lastUpdated: '2026-11-27',
    },
    translations: {
      es: {
        title: 'Calculadora de la Regla del 72',
        description: 'Calcula cuántos años tarda en duplicarse tu capital usando la Regla del 72 comparada con la fórmula logarítmica exacta y proyección a 20 años.',
        meta: { title: 'Calculadora Regla del 72 – Tiempo para Duplicar tu Dinero', description: 'Descubre en cuántos años se duplica tu inversión según la tasa anual con fórmula exacta.', keywords: 'regla del 72 calculadora, duplicar dinero interes compuesto' },
      },
      fr: {
        title: 'Calculateur de la Règle des 72',
        description: 'Calculez en combien d’années votre investissement double grâce à la règle des 72, comparée au calcul logarithmique exact et projection à 20 ans.',
        meta: { title: 'Calculateur Règle des 72 – Temps de Doublement du Capital', description: 'Comparez la règle des 72 et la formule logarithmique exacte pour estimer le doublement de votre épargne.', keywords: 'regle des 72 calculateur, temps doublement capital interets composes' },
      },
      de: {
        title: '72er-Regel-Rechner (Verdopplungszeit)',
        description: 'Berechnen Sie mit der 72er-Regel und der exakten Logarithmusformel, in wie vielen Jahren sich Ihr Kapital bei gegebener Rendite verdoppelt.',
        meta: { title: '72er-Regel-Rechner – Kapital-Verdopplungszeit exakt berechnen', description: 'Vergleichen Sie die 72er-Faustformel mit der exakten Zinseszins-Verdopplungszeit inkl. 20-Jahres-Prognose.', keywords: '72er regel rechner, verdopplungszeit berechnen, zinseszins faustformel' },
      },
    },
    fields: [],
    logicModule: 'financial',
  },
  {
    slug: 'tdee-calculator',
    slugs: { en: 'tdee-calculator', es: 'calculadora-tdee', fr: 'calculateur-tdee', de: 'tdee-kalorienverbrauch-rechner' },
    title: 'TDEE Calculator (Total Daily Energy Expenditure)',
    category: 'Fitness & Health',
    description: 'Calculate your Total Daily Energy Expenditure (TDEE) and Mifflin-St Jeor BMR with exact daily calorie targets for cutting, maintenance, and lean bulking.',
    meta: {
      title: 'TDEE Calculator – Total Daily Energy Expenditure & Calorie Targets',
      description: 'Calculate your TDEE and BMR using the Mifflin-St Jeor equation. Get personalized daily calorie goals for fat loss, maintenance, and muscle gain.',
      keywords: 'tdee calculator, total daily energy expenditure, maintenance calories, mifflin st jeor bmr',
      lastUpdated: '2026-11-27',
    },
    translations: {
      es: {
        title: 'Calculadora TDEE (Gasto Calórico Diario Total)',
        description: 'Calcula tu Gasto Energético Diario Total (TDEE) y TMB (Mifflin-St Jeor) con metas exactas de calorías para bajar grasa, mantener o ganar músculo.',
        meta: { title: 'Calculadora TDEE – Gasto Calórico Diario y Déficit Calórico', description: 'Calcula tu TDEE y calorías de mantenimiento según tu edad, peso, estatura y actividad física.', keywords: 'calculadora tdee, gasto calorico diario, calorias mantenimiento' },
      },
      fr: {
        title: 'Calculateur TDEE (Dépense Énergétique Journalière Totale)',
        description: 'Calculez votre dépense calorique quotidienne totale (TDEE) et métabolisme de base (Mifflin-St Jeor) pour perte de gras, maintien ou prise de masse.',
        meta: { title: 'Calculateur TDEE – Besoin Calorique Journalier & Métabolisme', description: 'Estimez précisément votre TDEE, métabolisme de base et objectifs caloriques quotidiens.', keywords: 'calculateur tdee, depense energetique journaliere, calories maintien' },
      },
      de: {
        title: 'TDEE-Rechner (Täglicher Gesamtumsatz & Kalorienverbrauch)',
        description: 'Berechnen Sie Ihren täglichen Gesamtumsatz (TDEE) und Grundumsatz nach Mifflin-St Jeor inkl. Kalorienzielen für Fettabbau und Muskelaufbau.',
        meta: { title: 'TDEE-Rechner – Gesamtumsatz & Kalorienbedarf exakt berechnen', description: 'Ermitteln Sie Ihren TDEE-Kalorienverbrauch, Grundumsatz (BMR) und optimales Kaloriendefizit.', keywords: 'tdee rechner, gesamtumsatz berechnen, kalorienverbrauch pro tag' },
      },
    },
    fields: [],
    logicModule: 'health',
  },
  {
    slug: 'one-rep-max-calculator',
    slugs: { en: 'one-rep-max-calculator', es: 'calculadora-1rm', fr: 'calculateur-1rm', de: '1rm-kraftrechner' },
    title: 'One Rep Max (1RM) Calculator',
    category: 'Fitness & Health',
    description: 'Estimate your 1-Repetition Maximum (1RM) for bench press, squat, and deadlift using Epley and Brzycki formulas plus a complete 60%–95% training load table.',
    meta: {
      title: '1RM Calculator – One Rep Max (Epley & Brzycki) & Training Loads',
      description: 'Safely calculate your One Rep Max (1RM) without attempting a maximal lift. Includes Epley, Brzycki, and percentage-based strength chart.',
      keywords: 'one rep max calculator, 1rm calculator, epley formula, brzycki formula, bench press max calculator',
      lastUpdated: '2026-11-27',
    },
    translations: {
      es: {
        title: 'Calculadora de 1RM (Repetición Máxima)',
        description: 'Estima tu Repetición Máxima (1RM) en press de banca, sentadilla y peso muerto con las fórmulas de Epley y Brzycki más tabla de cargas (70 %–95 %).',
        meta: { title: 'Calculadora 1RM – Repetición Máxima (Epley y Brzycki) y Cargas', description: 'Calcula tu 1RM sin riesgo de lesión y obtén tu tabla de porcentajes para fuerza e hipertrofia.', keywords: 'calculadora 1rm, repeticion maxima, formula epley brzycki' },
      },
      fr: {
        title: 'Calculateur 1RM (Répétition Maximale Musculation)',
        description: 'Estimez votre charge maximale (1RM) au développé couché, squat et soulevé de terre via Epley & Brzycki avec tableau complet des charges (70 %–95 %).',
        meta: { title: 'Calculateur 1RM Musculation – Formules Epley & Brzycki + Tableau', description: 'Calculez votre 1RM en sécurité et planifiez vos charges d’entraînement en force et hypertrophie.', keywords: 'calculateur 1rm, repetition maximale musculation, formule epley brzycki' },
      },
      de: {
        title: '1RM-Rechner (One Rep Max Kraftrechner)',
        description: 'Berechnen Sie Ihr Maximalgewicht (1RM) für Bankdrücken, Kniebeuge & Kreuzheben nach Epley und Brzycki inkl. Prozent-Trainingsgewichtstabelle.',
        meta: { title: '1RM-Rechner – One Rep Max (Epley & Brzycki) & Trainingsgewichte', description: 'Ermitteln Sie Ihr 1RM verletzungsfrei inkl. Trainingslasten für Maximalkraft & Hypertrophie (70 %–95 %).', keywords: '1rm rechner, one rep max berechnen, maximalgewicht rechner krafttraining' },
      },
    },
    fields: [],
    logicModule: 'health',
  },
  {
    slug: 'water-intake-calculator',
    slugs: { en: 'water-intake-calculator', es: 'calculadora-de-agua-diaria', fr: 'calculateur-besoin-en-eau', de: 'wasserbedarf-rechner' },
    title: 'Daily Water Intake Calculator',
    category: 'Fitness & Health',
    description: 'Calculate personalized daily hydration needs in liters, milliliters, fluid ounces, and glasses based on body weight, workout duration, and climate.',
    meta: {
      title: 'Daily Water Intake Calculator – Liters, Ounces & Glasses per Day',
      description: 'Find out how much water you should drink daily based on body weight, exercise sweat loss, and hot/humid climate adjustments.',
      keywords: 'water intake calculator, how much water should i drink, daily hydration calculator, water per day liters',
      lastUpdated: '2026-11-27',
    },
    translations: {
      es: {
        title: 'Calculadora de Agua Diaria (Hidratación)',
        description: 'Calcula cuántos litros, onzas y vasos de agua debes beber al día según tu peso corporal, minutos de ejercicio y clima.',
        meta: { title: 'Calculadora de Agua Diaria – Litros y Vasos Recomendados al Día', description: 'Estima tu necesidad diaria de hidratación según peso, entrenamiento y temperatura ambiental.', keywords: 'calculadora agua diaria, cuanta agua beber al dia, hidratacion litros' },
      },
      fr: {
        title: 'Calculateur de Besoin en Eau Quotidien',
        description: 'Calculez votre apport hydrique journalier en litres et verres de 250 mL selon votre poids, durée d’entraînement et climat.',
        meta: { title: 'Calculateur Besoin en Eau par Jour – Litres & Verres Recommandés', description: 'Déterminez combien de litres d’eau boire chaque jour selon votre poids et activité physique.', keywords: 'calculateur besoin en eau, combien de litres eau par jour, hydratation' },
      },
      de: {
        title: 'Wasserbedarf-Rechner (Trinkmenge pro Tag)',
        description: 'Berechnen Sie Ihren täglichen Flüssigkeitsbedarf in Litern, Millilitern und Gläsern anhand von Körpergewicht, Sportdauer und Klima.',
        meta: { title: 'Wasserbedarf-Rechner – Wie viel Wasser am Tag trinken?', description: 'Berechnen Sie Ihre optimale tägliche Trinkmenge in Litern individuell nach Gewicht, Sport & Wetter.', keywords: 'wasserbedarf rechner, trinkmenge pro tag berechnen, wieviel wasser trinken' },
      },
    },
    fields: [],
    logicModule: 'health',
  },
];
