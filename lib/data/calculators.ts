import { CalculatorDef } from "../types";
import { programmaticPresets } from "./programmaticPresets";
import { unitConverterCalculators } from "./unitConverters";
import { highRpmCalculators } from "./highRpmCalculators";

const baseCalculators: CalculatorDef[] = [
  {
    slug: "confidence-interval-calculator",
    slugs: {
      en: "confidence-interval-calculator",
      es: "calculadora-de-intervalo-de-confianza",
      de: "konfidenzintervall-rechner",
      fr: "calculateur-d-intervalle-de-confiance"
    },
    title: "Confidence Interval Calculator",
    category: "Statistics & Probability",
    description: "Calculate confidence intervals for population means, proportions, and differences. Supports Z-interval, T-interval, proportion CI, two-sample comparisons, and paired samples with step-by-step solutions.",
    meta: {
      title: "Confidence Interval Calculator – Z, T & Proportion CI",
      description: "Free confidence interval calculator. Compute 95% CI, 99% CI for means (Z & T), proportions, two means, two proportions, and paired samples. Includes step-by-step solutions.",
      keywords: "confidence interval calculator, 95% confidence interval, margin of error calculator, z interval, t interval, proportion confidence interval, two sample confidence interval, confidence level calculator",
      lastUpdated: "2026-09-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "t-test-calculator",
    slugs: {
      en: "t-test-calculator",
      es: "calculadora-prueba-t",
      de: "t-test-rechner",
      fr: "calculatrice-test-t"
    },
    title: "T-Test Calculator",
    category: "Statistics & Probability",
    description: "Perform One-Sample, Independent, Paired, and Welch's t-tests. Calculate p-values, confidence intervals, effect size (Cohen's d), and test statistical hypotheses.",
    meta: {
      title: "T-Test Calculator | One Sample, Independent, Paired & Welch",
      description: "Use our free T-Test Calculator to perform one-sample, paired, independent, and Welch's t-tests. Includes p-values, confidence intervals, and hypothesis testing.",
      keywords: "t-test calculator, independent t-test, paired t-test, welchs t-test, p-value calculator, hypothesis testing, cohens d, student t-test",
      lastUpdated: "2026-08-05"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "z-score-calculator",
    slugs: {
      en: "z-score-calculator",
      es: "calculadora-de-valor-z",
      de: "z-score-rechner",
      fr: "calculatrice-score-z"
    },
    title: "Z-Score Calculator",
    category: "Statistics & Probability",
    description: "Calculate standard scores, percentiles, probabilities, and confidence intervals. Includes dataset analysis and interactive normal distribution curves.",
    meta: {
      title: "Z-Score Calculator | Standard Score & Percentile",
      description: "Free online Z-score calculator to compute standard scores, percentiles, probabilities, confidence intervals, and detect outliers. Includes interactive bell curves.",
      keywords: "z-score calculator, standard score calculator, normal distribution, percentiles, statistics calculator, bell curve",
      lastUpdated: "2026-08-04"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "variance-calculator",
    slugs: {
      en: "variance-calculator",
      es: "calculadora-de-varianza",
      de: "varianz-rechner",
      fr: "calculatrice-de-variance"
    },
    title: "Variance Calculator",
    category: "Statistics & Probability",
    description: "Calculate population variance, sample variance, standard deviation, and key dispersion metrics with step-by-step solutions and interactive data visualizations.",
    meta: {
      title: "Variance Calculator | Population & Sample Variance",
      description: "Free Variance Calculator to compute sample variance, population variance, standard deviation, mean absolute deviation, and coefficient of variation with step-by-step solutions.",
      keywords: "variance calculator, population variance, sample variance, standard deviation calculator, statistics dispersion, IQR, mean absolute deviation",
      lastUpdated: "2026-08-05"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "mean-calculator",
    slugs: {
      en: "mean-calculator",
      es: "calculadora-de-media",
      de: "mittelwertrechner",
      fr: "calculatrice-de-moyenne"
    },
    title: "Mean Calculator",
    category: "Statistics & Probability",
    description: "Calculate arithmetic, weighted, geometric, harmonic, and trimmed means. Includes comprehensive dataset analysis, descriptive statistics, and interactive distributions.",
    meta: {
      title: "Mean Calculator | Arithmetic, Weighted, Geometric & Harmonic Mean",
      description: "Use our free Mean Calculator to calculate arithmetic, weighted, geometric, harmonic, and grouped means. Includes descriptive statistics, interactive charts, and step-by-step solutions.",
      keywords: "mean calculator, arithmetic mean, weighted mean, geometric mean, harmonic mean, grouped data mean, central tendency, descriptive statistics",
      lastUpdated: "2026-08-06"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "median-calculator",
    slugs: {
      en: "median-calculator",
      es: "calculadora-de-mediana",
      de: "median-rechner",
      fr: "calculatrice-de-mediane"
    },

    title: "Median Calculator",
    category: "Statistics & Probability",
    description: "Calculate the median, quartiles, percentiles, and five-number summary. Includes interactive box plots, histograms, and outlier detection.",
    meta: {
      title: "Median Calculator | Find the Median with Step-by-Step Solutions",
      description: "Use our free Median Calculator to calculate the median, quartiles, interquartile range (IQR), percentiles, and five-number summary. Includes interactive charts and step-by-step solutions.",
      keywords: "median calculator, interquartile range, IQR, quartile calculator, five number summary, percentile calculator, robust statistics, descriptive statistics",
      lastUpdated: "2026-08-06"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "mode-calculator",
    slugs: {
      en: "mode-calculator",
      es: "calculadora-de-moda",
      de: "modus-rechner",
      fr: "calculatrice-de-mode"
    },
    title: "Mode Calculator",
    category: "Statistics & Probability",
    description: "Calculate single, bi-modal, multi-modal, and grouped data modes. Generate frequency tables and interactive charts.",
    meta: {
      title: "Mode Calculator | Find Single, Multiple & Grouped Data Modes",
      description: "Use our free Mode Calculator to calculate single, bi-modal, multi-modal, and grouped data modes. Generate frequency tables, interactive charts, and descriptive statistics.",
      keywords: "mode calculator, frequency distribution, multimodal, bimodal, grouped data mode, descriptive statistics",
      lastUpdated: "2026-08-06"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "probability-calculator",
    slugs: {
      en: "probability-calculator",
      es: "calculadora-de-probabilidad",
      de: "wahrscheinlichkeitsrechner",
      fr: "calculatrice-de-probabilite"
    },
    title: "Probability Calculator",
    category: "Statistics & Probability",
    description: "Calculate basic probability, conditional probability, Bayes theorem, expected value, odds, union, intersection, and more with interactive simulators.",
    meta: {
      title: "Advanced Probability Calculator | Bayes, Expected Value, & Simulators",
      description: "Free online probability calculator. Compute conditional probability, Bayes theorem, expected value, odds, and run coin/dice/card simulators.",
      keywords: "probability calculator, conditional probability, bayes theorem calculator, expected value, odds calculator, coin toss simulator",
      lastUpdated: "2026-08-04"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "irr-calculator",
    slugs: {
      en: "irr-calculator",
      es: "calculadora-tir",
      de: "irr-rechner",
      fr: "calculatrice-tri"
    },
    title: "IRR Calculator",
    category: "Financial",
    description: "Calculate Internal Rate of Return (IRR), Modified IRR (MIRR), Irregular-Date XIRR, Net Present Value (NPV), Profitability Index, MOIC, and Payback Period.",
    meta: {
      title: "IRR Calculator 2026: MIRR, XIRR, NPV & Payback",
      description: "Free 2026 IRR, MIRR, XIRR & NPV Calculator: solve irregular-date cash flows, multiple-IRR warnings, WACC hurdle tests, Profitability Index, MOIC & payback.",
      keywords: "irr calculator 2026, internal rate of return, mirr calculator, xirr calculator, npv wacc hurdle, moic payback period",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de TIR",
        description: "Calcula la Tasa Interna de Retorno (TIR), TIR Modificada (TIRM), XIRR con fechas irregulares, Valor Actual Neto (VAN), Índice de Rentabilidad, MOIC y Payback.",
        meta: {
          title: "Calculadora TIR 2026: VAN, TIRM, XIRR y Payback",
          description: "Calculadora financiera 2026 de TIR, TIRM, XIRR y VAN: analiza flujos irregulares, múltiples TIR, WACC, Índice de Rentabilidad, MOIC y plazo de recuperación.",
          keywords: "calculadora tir 2026, tasa interna de retorno, tirm mirr, xirr fechas irregulares, van wacc",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice TRI",
        description: "Calculez le Taux de Rendement Interne (TRI), le TRIM (MIRR), le XIRR à dates irrégulières, la Valeur Actuelle Nette (VAN), l'indice de profitabilité et le MOIC.",
        meta: {
          title: "Calculatrice TRI 2026 : VAN, TRIM, XIRR & Délai",
          description: "Calculatrice 2026 de TRI, TRIM, XIRR et VAN : simulez des flux irréguliers, détectez les TRI multiples, testez votre WACC, indice de profitabilité et MOIC.",
          keywords: "calculatrice tri 2026, taux de rendement interne, trim mirr, xirr dates irregulieres, van wacc",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "IRR-Rechner (Interner Zinsfuß)",
        description: "Berechnen Sie den Internen Zinsfuß (IRR), Modifizierten IRR (MIRR), XIRR für unregelmäßige Daten, Kapitalwert (NPV), Profitabilitätsindex, MOIC und Amortisation.",
        meta: {
          title: "IRR-Rechner 2026: Interner Zinsfuß, MIRR & NPV",
          description: "Kostenloser 2026 IRR-, MIRR-, XIRR- und Kapitalwert-Rechner (NPV): unregelmäßige Cashflows, Mehrfach-IRR-Prüfung, WACC-Hürde, MOIC und Amortisationszeit.",
          keywords: "irr rechner 2026, interner zinsfuss berechnen, mirr xirr rechner, kapitalwert npv wacc",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "initialInvestment", label: "Initial Investment (Period 0)", type: "currency", defaultValue: 100000, min: 0, max: 1000000000 },
      { id: "discountRate", label: "Discount / Hurdle Rate (WACC %)", type: "percent", defaultValue: 8, min: -50, max: 200 },
      { id: "financeRate", label: "MIRR Finance Rate (%)", type: "percent", defaultValue: 8, min: -50, max: 200 },
      { id: "reinvestRate", label: "MIRR Reinvestment Rate (%)", type: "percent", defaultValue: 8, min: -50, max: 200 },
      { id: "cashFlow1", label: "Year 1 Cash Flow", type: "currency", defaultValue: 30000 },
      { id: "cashFlow2", label: "Year 2 Cash Flow", type: "currency", defaultValue: 35000 },
      { id: "cashFlow3", label: "Year 3 Cash Flow", type: "currency", defaultValue: 40000 }
    ],
    logicModule: "financial"
  },
  {
    slug: "lease-calculator",
    slugs: {
      en: "lease-calculator",
      es: "calculadora-de-arrendamiento",
      de: "leasingrechner",
      fr: "calculatrice-de-location"
    },
    title: "Car Lease Calculator",
    category: "Financial",
    description: "Calculate monthly car lease payments with separate MSRP and negotiated price, convert Money Factor to APR, score German Leasingfaktor, and compare Lease vs. Buy.",
    meta: {
      title: "Car Lease Calculator 2026 — Payment & Money Factor",
      description: "2026 Car Lease Calculator: compute monthly lease payments with separate MSRP & negotiated price, Money Factor, Leasingfaktor, Lease vs. Buy & CSV.",
      keywords: "car lease calculator 2026, auto lease calculator, money factor to apr, lease vs buy calculator, residual value msrp, leasingfaktor",
      lastUpdated: "2026-12-20"
    },
    translations: {
      es: {
        title: "Calculadora de Leasing de Auto",
        description: "Calcula cuotas mensuales de arrendamiento con MSRP y precio negociado separados, Money Factor, Leasingfaktor y comparativa Leasing vs. Compra.",
        meta: {
          title: "Calculadora de Leasing 2026 — Cuota y Renting",
          description: "Calculadora de leasing de auto 2026: calcula cuota mensual, valor residual sobre MSRP, Money Factor, Leasingfaktor, comparativa Leasing vs. Compra y CSV.",
          keywords: "calculadora de leasing 2026, calculadora arrendamiento auto, valor residual msrp, money factor, leasing vs compra",
        },
      },
      fr: {
        title: "Calculatrice de Leasing Auto (LOA / LLD)",
        description: "Estimez votre loyer mensuel LOA/LLD, calculez la valeur résiduelle sur prix catalogue, convertissez Money Factor et comparez Leasing vs. Crédit Auto.",
        meta: {
          title: "Calculatrice Leasing Auto 2026 — LOA, LLD & Taux",
          description: "Calculatrice leasing auto 2026 (LOA/LLD) : loyer mensuel, valeur résiduelle, Money Factor, indice Leasingfaktor, comparatif Leasing vs. Crédit et CSV.",
          keywords: "calculatrice leasing auto 2026, simulateur loa lld, valeur residuelle, money factor taeg, leasing vs credit auto",
        },
      },
      de: {
        title: "Auto-Leasingrechner",
        description: "Berechnen Sie monatliche Leasingrate, echten deutschen Leasingfaktor (inkl. Sonderzahlung & Überführung), Restwert und den Vergleich Leasing vs. Autokauf.",
        meta: {
          title: "Leasingrechner Auto 2026 – Rate & Leasingfaktor",
          description: "Auto-Leasingrechner 2026: Monatsrate, echten Leasingfaktor (inkl. Sonderzahlung & Überführung), Restwert, Kauf-vs.-Leasing-Vergleich & CSV-Export.",
          keywords: "leasingrechner auto 2026, leasingfaktor berechnen, effektiver leasingfaktor, leasingrate rechner, leasing vs kauf",
        },
      },
    },
    defaultValues: {
      msrp: 40000,
      negotiatedPrice: 38000,
      downPayment: 2000,
      termMonths: 36,
      aprPct: 4.8,
    },
    fields: [
      { id: "msrp", label: "Vehicle MSRP / List Price", type: "currency", defaultValue: 40000, min: 0 },
      { id: "negotiatedPrice", label: "Negotiated Selling Price", type: "currency", defaultValue: 38000, min: 0 },
      { id: "downPayment", label: "Down Payment", type: "currency", defaultValue: 2000, min: 0 },
      { id: "termMonths", label: "Lease Term (Months)", type: "number", defaultValue: 36, min: 6, max: 84 },
      { id: "aprPct", label: "Interest Rate (APR %)", type: "percent", defaultValue: 4.8, min: 0, max: 30 },
    ],
    logicModule: "financial"
  },
  {
    slug: "real-estate-calculator",
    slugs: {
      en: "real-estate-calculator",
      es: "calculadora-bienes-raices",
      de: "immobilienrechner",
      fr: "calculatrice-immobilier"
    },
    title: "Real Estate Calculator",
    category: "Financial",
    description: "Underwrite rental properties with NOI, Cap Rate, true Cash-on-Cash Return (incl. closing costs & rehab), DSCR 1.25x, 1% Rule, 10-year IRR, and leveraged vs. index fund comparison.",
    meta: {
      title: "Real Estate Calculator 2026 — Cash Flow & IRR",
      description: "Free 2026 real estate investment calculator: NOI, Cap Rate, Cash-on-Cash, DSCR 1.25x, 1% Rule, closing costs, 10-year appreciation & exit IRR.",
      keywords: "real estate calculator 2026, rental property calculator, cap rate calculator, cash on cash return, real estate irr calculator, dscr 1 percent rule",
      lastUpdated: "2026-12-24"
    },
    translations: {
      es: {
        title: "Calculadora de Bienes Raíces",
        description: "Analiza pisos e inmuebles en alquiler con NOI, Cap Rate, Cash-on-Cash real (con ITP y reforma), DSCR 1,25x, regla del 1%, TIR a 10 años y comparativa con bolsa.",
        meta: {
          title: "Calculadora Inmobiliaria 2026 — ROI y Cash Flow",
          description: "Calcula flujo de caja, Cap Rate, Cash-on-Cash real con gastos ITP/notaría, DSCR, TIR a 10 años y compara apalancamiento frente a fondos indexados.",
          keywords: "calculadora bienes raices 2026, calculadora inversion inmobiliaria, rentabilidad alquiler, cap rate, cash on cash, tir inmobiliaria"
        }
      },
      fr: {
        title: "Calculatrice Immobilier",
        description: "Évaluez vos investissements locatifs : cash flow net, taux de capitalisation, rendement Cash-on-Cash (avec frais de notaire & travaux), DSCR et TRI sur 10 ans.",
        meta: {
          title: "Calculatrice Immobilier 2026 — Cash Flow & TRI",
          description: "Simulez votre investissement locatif 2026 : cash flow mensuel, NOI, Cap Rate, Cash-on-Cash frais de notaire inclus, DSCR, TRI à 10 ans et effet de levier.",
          keywords: "calculatrice immobilier 2026, rentabilite locative, cash flow immobilier, tri immobilier, frais de notaire, effet de levier"
        }
      },
      de: {
        title: "Immobilienrechner",
        description: "Prüfen Sie Kapitalanlagen mit Kaufnebenkosten, NOI, Cap Rate, Eigenkapitalrendite (Cash-on-Cash), DSCR 1,25x, 10-Jahres-IRR und ETF-Vergleich.",
        meta: {
          title: "Immobilienrechner 2026 – Rendite & Cashflow",
          description: "Immobilien-Renditerechner 2026: Cashflow, Kaufnebenkosten, Cap Rate, Eigenkapitalrendite, DSCR, 10-Jahres-IRR & Hebelwirkung vs. ETF-Anlage.",
          keywords: "immobilienrechner 2026, renditerechner immobilien, cashflow immobilien, eigenkapitalrendite, kaufnebenkosten, irr immobilien"
        }
      }
    },
    fields: [
      { id: "purchasePrice", label: "Purchase Price", type: "currency", defaultValue: 400000, min: 0, step: 5000 },
      { id: "downPaymentPercent", label: "Down Payment (%)", type: "percent", defaultValue: 25, min: 0, max: 100, step: 1 },
      { id: "closingCostsPct", label: "Closing Costs (%)", type: "percent", defaultValue: 3, min: 0, max: 25, step: 0.5 },
      { id: "interestRate", label: "Interest Rate (%)", type: "percent", defaultValue: 6.5, min: 0, max: 20, step: 0.1 },
      { id: "grossMonthlyRent", label: "Gross Monthly Rent", type: "currency", defaultValue: 3800, min: 0, step: 50 }
    ],
    logicModule: "financial"
  },
  {
    slug: "margin-calculator",
    slugs: {
      en: "margin-calculator",
      es: "calculadora-de-margen",
      de: "margenrechner",
      fr: "calculatrice-de-marge"
    },
    title: "Margin Calculator",
    category: "Financial",
    description: "Calculate gross profit margin, markup, VAT-inclusive shelf pricing, discount erosion, e-commerce unit economics, and break-even ROAS.",
    meta: {
      title: "Margin Calculator 2026 — Profit Margin & Markup",
      description: "2026 Margin Calculator: solve gross margin, markup, VAT-inclusive shelf price, discount erosion, net margin, break-even ROAS & price ladder CSV.",
      keywords: "margin calculator 2026, profit margin calculator, gross margin vs markup, vat retail pricing, break even roas, unit economics calculator",
      lastUpdated: "2026-12-20"
    },
    translations: {
      es: {
        title: "Calculadora de Margen",
        description: "Calcula margen bruto, markup, PVP con IVA, erosión por descuentos, margen neto por unidad y ROAS de equilibrio.",
        meta: {
          title: "Calculadora de Margen 2026 — Bruto, Neto y IVA",
          description: "Calculadora de margen 2026: calcula margen bruto, markup, PVP con IVA, erosión por descuento, margen neto, ROAS de equilibrio y tabla de precios CSV.",
          keywords: "calculadora de margen 2026, margen bruto vs markup, calcular pvp con iva, margen neto ecommerce, roas equilibrio",
        },
      },
      fr: {
        title: "Calculatrice de Marge",
        description: "Calculez taux de marque, taux de marge (markup), prix HT/TTC avec TVA, impact des remises, marge nette et ROAS seuil.",
        meta: {
          title: "Calculatrice de Marge 2026 — Taux de Marque",
          description: "Calculatrice de marge 2026 : calculez taux de marque, taux de marge (markup), prix HT/TTC (TVA), impact des remises, marge nette et ROAS seuil CSV.",
          keywords: "calculatrice de marge 2026, taux de marque vs taux de marge, marge brute ht ttc, coefficient multiplicateur, marge nette",
        },
      },
      de: {
        title: "Margenrechner",
        description: "Berechnen Sie Bruttomarge (Handelsspanne), Kalkulationsaufschlag, Ladenpreis inkl. MwSt, Rabatt-Effekt, Deckungsbeitrag und Nettomarge.",
        meta: {
          title: "Margenrechner 2026 – Marge, Aufschlag & MwSt",
          description: "Margenrechner 2026: Bruttomarge (Handelsspanne), Kalkulationsaufschlag, Ladenpreis inkl. MwSt, Rabatt-Effekt, Nettomarge, Break-Even-ROAS & CSV.",
          keywords: "margenrechner 2026, bruttomarge handelsspanne berechnen, aufschlag kalkulationsfaktor, ladenpreis mwst, break even roas",
        },
      },
    },
    defaultValues: {
      cost: 60,
      sellingPrice: 100,
      targetMarginPct: 40,
      vatRatePct: 0,
      monthlyUnits: 500,
    },
    fields: [
      { id: "cost", label: "Unit Cost (COGS)", type: "currency", defaultValue: 60, min: 0 },
      { id: "sellingPrice", label: "Selling Price", type: "currency", defaultValue: 100, min: 0 },
      { id: "targetMarginPct", label: "Target Gross Margin (%)", type: "percent", defaultValue: 40, min: 0, max: 99.9 },
      { id: "vatRatePct", label: "VAT / Sales Tax (%)", type: "percent", defaultValue: 0, min: 0, max: 50 },
      { id: "monthlyUnits", label: "Monthly Units Sold", type: "number", defaultValue: 500, min: 1 },
    ],
    logicModule: "financial"
  },
  {
    slug: "cash-back-vs-low-interest-calculator",
    slugs: {
      en: "cash-back-vs-low-interest-calculator",
      es: "calculadora-reembolso-vs-bajo-interes",
      de: "cashback-oder-niedriger-zinssatz-rechner",
      fr: "calculatrice-remise-en-argent-ou-taux-bas"
    },
    title: "Cash Back vs Low Interest Calculator",
    category: "Financial",
    description: "Compare dealer cash back rebates vs. 0% or low-APR auto financing with pre- vs. post-rebate sales tax laws, early-payoff crossover month, breakeven rebate, credit union refinance hybrid, and 36–72 month term matrix.",
    meta: {
      title: "Cash Back vs Low Interest Calculator 2026: 0% APR",
      description: "Free 2026 cash back vs low interest auto loan calculator. Compare dealer rebates vs 0% APR with pre/post-rebate sales tax, payoff crossover, refi hack & CSV.",
      keywords: "cash back vs low interest calculator 2026, dealer rebate vs 0 apr, auto loan incentive calculator, rebate sales tax california texas, cash back then refinance",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Reembolso vs. Bajo Interés",
        description: "Compara bonos en efectivo de concesionario frente a financiamiento 0% o bajo interés considerando impuestos sobre rebaja, punto de cruce por pago anticipado y refinanciamiento.",
        meta: {
          title: "Reembolso vs Bajo Interés 2026: Auto 0% APR o Bono",
          description: "Calculadora 2026 de reembolso en efectivo vs bajo interés (0% APR) para autos: impuestos sobre rebaja, punto de equilibrio, refinanciamiento y tabla CSV.",
          keywords: "calculadora reembolso vs bajo interes 2026, bono efectivo o 0 apr auto, financiamiento concesionario vs banco, impuesto venta rebaja auto",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice Remise en Argent ou Taux Bas",
        description: "Comparez remise constructeur et crédit auto à taux bas (0 % ou 0,9 %) avec taxes de vente, mois d'équilibre en cas de revente anticipée, rachat bancaire et tableau CSV.",
        meta: {
          title: "Remise ou Taux Bas 2026 : Calculatrice Prêt Auto",
          description: "Calculatrice 2026 remise constructeur vs crédit auto à taux bas (0 % ou 0,9 %) : coût total, mois d'équilibre, rachat de crédit, barème 36–72 mois et CSV.",
          keywords: "calculatrice remise en argent ou taux bas 2026, remise constructeur vs credit 0 pourcent, comparateur pret auto, rachat credit auto",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Cashback vs. Niedrigzins Autokredit-Rechner",
        description: "Vergleichen Sie Händler-Barzahlungsrabatt mit 0-%- oder Niedrigzins-Finanzierung inklusive Break-even-Rabatt, vorzeitiger Ablösung, Umschuldungs-Hack und 36–72-Monats-Matrix.",
        meta: {
          title: "Cashback vs Niedrigzins 2026: Autokredit-Vergleich",
          description: "Autokredit-Vergleich 2026: Barzahlungsrabatt vs. 0-%- oder 0,9-%-Händlerfinanzierung mit Break-even-Rabatt, vorzeitiger Ablösung, Umschuldung und CSV.",
          keywords: "cashback vs niedrigzins rechner 2026, barzahlungsrabatt oder 0 prozent finanzierung, autokredit vergleich, haendlerrabatt break even",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "vehiclePrice", label: "Vehicle Price", type: "currency", defaultValue: 42000, min: 1000, step: 500 },
      { id: "cashBackAmount", label: "Cash Back Rebate", type: "currency", defaultValue: 3500, min: 0, step: 250 },
      { id: "lowAprPct", label: "Low Promotional APR (%)", type: "percent", defaultValue: 1.9, min: 0, max: 25, step: 0.1 },
      { id: "standardAprPct", label: "Standard Bank APR (%)", type: "percent", defaultValue: 6.49, min: 0, max: 35, step: 0.1 },
      { id: "loanTermMonths", label: "Loan Term (Months)", type: "number", defaultValue: 60, min: 12, max: 96, step: 12 },
      { id: "downPayment", label: "Down Payment", type: "currency", defaultValue: 4000, min: 0, step: 500 },
      { id: "salesTaxPct", label: "Sales Tax (%)", type: "percent", defaultValue: 7.5, min: 0, max: 25, step: 0.25 },
    ],
    logicModule: "financial"
  },
  {
    slug: "roth-ira-calculator",
    slugs: {
      en: "roth-ira-calculator",
      es: "calculadora-roth-ira",
      de: "roth-ira-rechner",
      fr: "calculatrice-roth-ira"
    },
    title: "Roth IRA Calculator",
    category: "Financial",
    description: "Project tax-free Roth IRA retirement growth under 2026 IRS Notice 2025-67 limits ($7,500 / $8,600 catch-up), compare Traditional IRA & taxable accounts, and check MAGI phase-outs.",
    meta: {
      title: "Roth IRA Calculator 2026 — Tax-Free Growth & MAGI",
      description: "2026 Roth IRA Calculator: IRS $7,500 / $8,600 catch-up limits, inflation-adjusted wealth, Roth vs. Traditional vs. Taxable comparison, MAGI phase-out & CSV.",
      keywords: "roth ira calculator 2026, 2026 roth ira contribution limit 7500, roth ira catch up 8600, roth ira magi phase out 2026, backdoor roth pro rata calculator",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora Roth IRA",
        description: "Proyecta el crecimiento libre de impuestos de tu Roth IRA con los límites IRS 2026 ($7.500 / $8.600 desde los 50 años), compara cuentas y verifica tu elegibilidad MAGI.",
        meta: {
          title: "Calculadora Roth IRA 2026 — Crecimiento y MAGI",
          description: "Calculadora Roth IRA 2026: límites IRS $7.500 y $8.600 (+50 años), valor real con inflación, Roth vs. Tradicional vs. bróker gravado, MAGI y CSV.",
          keywords: "calculadora roth ira 2026, limite roth ira 2026 7500, jubilacion libre impuestos, magi roth ira 2026, backdoor roth ira",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice Roth IRA",
        description: "Simulez la croissance exonérée d'impôt d'un Roth IRA selon les plafonds IRS 2026 (7 500 $ / 8 600 $ dès 50 ans), comparez avec un PEA/CTO et vérifiez les seuils MAGI.",
        meta: {
          title: "Calculatrice Roth IRA 2026 — Croissance & MAGI",
          description: "Calculatrice Roth IRA 2026 : plafonds IRS 7 500 $ et 8 600 $ (50+ ans), rendement réel, comparatif Traditional IRA / compte-titres, seuils MAGI et CSV.",
          keywords: "calculatrice roth ira 2026, plafond roth ira 2026 7500, retraite sans impot us, seuils magi roth ira, backdoor roth ira",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Roth IRA Rechner",
        description: "Berechnen Sie steuerfreies Altersvorsorge-Wachstum nach IRS-Grenzen 2026 (7.500 $ / 8.600 $ ab 50), vergleichen Sie mit ETF-Depot (Teilfreistellung) und prüfen Sie MAGI-Grenzen.",
        meta: {
          title: "Roth IRA Rechner 2026 — Steuerfrei & Depot-Check",
          description: "Roth IRA Rechner 2026: IRS-Limits 7.500 $ & 8.600 $ (ab 50 J.), inflationsbereinigte Rente, Vergleich zu ETF-Depot (Abgeltungsteuer) & Traditional IRA + CSV.",
          keywords: "roth ira rechner 2026, roth ira limit 2026 7500, steuerfreies rentenwachstum, roth ira vs etf depot deutschland, magi grenzen 2026",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "currentAge", label: "Current Age", type: "years", defaultValue: 30, min: 18, max: 85 },
      { id: "retirementAge", label: "Retirement Age", type: "years", defaultValue: 65, min: 19, max: 95 },
      { id: "currentBalance", label: "Current Roth IRA Balance", type: "currency", defaultValue: 10000, min: 0 },
      { id: "annualContribution", label: "Annual Contribution (2026 Limit $7,500)", type: "currency", defaultValue: 7500, min: 0 },
      { id: "expectedReturnPct", label: "Expected Annual Return (%)", type: "percent", defaultValue: 8.0, min: 0, max: 20, step: 0.25 },
      { id: "inflationRatePct", label: "Expected Inflation Rate (%)", type: "percent", defaultValue: 2.5, min: 0, max: 10, step: 0.1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "retirement-calculator",
    slugs: {
      en: "retirement-calculator",
      es: "calculadora-de-jubilacion",
      de: "rentenrechner",
      fr: "calculatrice-de-retraite"
    },
    title: "Retirement Calculator",
    category: "Financial",
    description: "Plan full-lifecycle retirement savings and drawdown to age 92+ with inflation-adjusted real purchasing power, 2026 Social Security & IRS limits, savings-gap solver, and crash stress tests.",
    meta: {
      title: "Retirement Calculator 2026: Nest Egg, Income & Gap",
      description: "2026 Retirement Calculator: model nominal & real nest egg, drawdown to age 92+, 2026 SSA & IRS limits, monthly savings solver, crash stress test & CSV.",
      keywords: "retirement calculator 2026, retirement income calculator, inflation adjusted retirement savings, 4 percent rule calculator, retirement gap solver, sequence of returns",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Jubilación",
        description: "Planifica tu ahorro y desacumulación hasta los 92+ años ajustados por inflación, edad legal 2026 (66 años y 10 meses), brecha pensional, regla del 4 % y pruebas de estrés.",
        meta: {
          title: "Calculadora de Jubilación 2026: Ahorro y Pensión",
          description: "Calculadora de jubilación 2026: proyecta capital nominal y real, desacumulación hasta 92+ años, edad legal 66a 10m, brecha pensional, regla del 4 % y CSV.",
          keywords: "calculadora de jubilacion 2026, ahorro para el retiro, regla del 4 por ciento, edad jubilacion espana 2026, brecha pensional, plan de pensiones"
        }
      },
      fr: {
        title: "Calculatrice de Retraite",
        description: "Simulez votre capital retraite nominal et réel, la phase de décumulation jusqu'à 92+ ans, l'âge légal 2026 (64 ans), la règle des 4 %, l'effort d'épargne requis et les tests de krach.",
        meta: {
          title: "Calculatrice de Retraite 2026 : Capital & Revenu",
          description: "Calculatrice de retraite 2026 : capital nominal et réel net d'inflation, décumulation 92+ ans, âge légal 64 ans, règle des 4 %, effort mensuel et CSV.",
          keywords: "calculatrice de retraite 2026, capital retraite reel, regle des 4 pourcent, age legal retraite 64 ans, epargne retraite per, test de krach"
        }
      },
      de: {
        title: "Rentenrechner",
        description: "Berechnen Sie Ihre Rentenlücke 2026, reales Alterskapital nach Inflation, Entnahmephase bis 92+ Jahre, Rentenwert 42,52 € (48 % Niveau), Sparraten-Rechner & Krisen-Stresstest.",
        meta: {
          title: "Rentenrechner 2026: Rentenlücke & Kapitalbedarf",
          description: "Rentenrechner 2026: Rentenlücke schließen, reales Kapital nach Inflation, Entnahme bis 92+, Rentenwert 42,52 € (48 % Niveau), 4-%-Regel, Stresstest & CSV.",
          keywords: "rentenrechner 2026, rentenluecke berechnen, altersvorsorge rechner, rentenwert 42 52 euro, regelaltersgrenze 67, entnahmeplan 4 prozent regel"
        }
      }
    },
    defaultValues: {
      currentAge: 35,
      retirementAge: 67,
      currentSavings: 65000,
      monthlyContribution: 900,
      preRetirementReturnPct: 7.0,
      inflationRatePct: 2.5,
      desiredMonthlyIncomeToday: 5500
    },
    fields: [
      { id: "currentAge", label: "Current Age", type: "number", defaultValue: 35, min: 18, max: 80 },
      { id: "retirementAge", label: "Target Retirement Age", type: "number", defaultValue: 67, min: 40, max: 88 },
      { id: "currentSavings", label: "Current Retirement Savings", type: "currency", defaultValue: 65000, min: 0 },
      { id: "monthlyContribution", label: "Monthly Contribution", type: "currency", defaultValue: 900, min: 0 },
      { id: "preRetirementReturnPct", label: "Expected Annual Return (%)", type: "percent", defaultValue: 7.0, min: 0, max: 20, step: 0.25 },
      { id: "inflationRatePct", label: "Expected Inflation Rate (%)", type: "percent", defaultValue: 2.5, min: 0, max: 12, step: 0.1 },
      { id: "desiredMonthlyIncomeToday", label: "Target Monthly Income (Today's Money)", type: "currency", defaultValue: 5500, min: 0 }
    ],
    logicModule: "financial"
  },
  {
    slug: "amortization-calculator",
    slugs: {
      en: "amortization-calculator",
      es: "calculadora-de-amortizacion",
      de: "tilgungsrechner",
      fr: "calculatrice-amortissement"
    },
    title: "Amortization Calculator",
    category: "Financial",
    description: "Generate monthly and annual loan amortization schedules comparing French fixed-payment vs. German fixed-principal loans, Canadian semi-annual compounding, 3-layer extra payoffs, biweekly savings, and CSV export.",
    meta: {
      title: "Amortization Calculator 2026: Schedule & Payoff",
      description: "Free 2026 amortization calculator with monthly & yearly schedules, French vs. German methods, Canadian compounding, extra payoffs, biweekly savings & CSV.",
      keywords: "amortization calculator 2026, loan amortization schedule, extra payment payoff, french vs german amortization, sondertilgung, biweekly payoff csv",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Amortización",
        description: "Genera tablas mensuales y anuales comparando sistema francés vs. alemán, capitalización canadiense, abonos extraordinarios, ahorro quincenal y exportación CSV.",
        meta: {
          title: "Calculadora Amortización 2026: Tabla y Abonos",
          description: "Calcula cuadros de amortización 2026 mensuales y anuales: sistema francés vs. alemán, abonos extra mensuales o anuales, ahorro quincenal y descarga CSV.",
          keywords: "calculadora amortizacion 2026, tabla amortizacion prestamo, sistema frances vs aleman, abono extra capital, pago quincenal",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice d’Amortissement",
        description: "Créez votre tableau d’amortissement mensuel et annuel : mensualités constantes (français) vs. amortissement constant (allemand), remboursements anticipés et CSV.",
        meta: {
          title: "Calculatrice Amortissement 2026 : Tableau Prêt",
          description: "Générez votre tableau d’amortissement 2026 : mensualités constantes vs. amortissement constant, versements anticipés, bihebdomadaire, Canada et export CSV.",
          keywords: "calculatrice amortissement 2026, tableau amortissement pret, annuite constante vs amortissement constant, remboursement anticipe",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Tilgungsrechner",
        description: "Erstellen Sie exakte Monats- und Jahrestilgungspläne für Annuitätendarlehen vs. Ratentilgung inklusive 3-stufiger Sondertilgung, 14-tägiger Zahlung und CSV-Export.",
        meta: {
          title: "Tilgungsrechner 2026: Tilgungsplan & Sondert.",
          description: "Kostenloser Tilgungsrechner 2026: Annuitätendarlehen vs. Ratentilgung, monatliche & jährliche Sondertilgung, Kipppunkt, kanadische Verzinsung & CSV-Export.",
          keywords: "tilgungsrechner 2026, tilgungsplan erstellen, annuitaetendarlehen vs ratentilgung, sondertilgung berechnen, restschuld",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "loanAmount", label: "Loan Amount", type: "currency", defaultValue: 350000, min: 0, step: 1000 },
      { id: "interestRate", label: "Interest Rate (APR %)", type: "percent", defaultValue: 6.5, min: 0, max: 50, step: 0.05 },
      { id: "termYears", label: "Loan Term (Years)", type: "years", defaultValue: 30, min: 1, max: 50, step: 1 },
      { id: "method", label: "Amortization Method", type: "select", defaultValue: "fixedPayment" },
      { id: "compounding", label: "Compounding Convention", type: "select", defaultValue: "monthly" },
      { id: "extraMonthly", label: "Extra Monthly Payment", type: "currency", defaultValue: 250, min: 0, step: 50 },
      { id: "extraYearly", label: "Extra Annual Payment", type: "currency", defaultValue: 2000, min: 0, step: 250 },
    ],
    logicModule: "financial"
  },
  {
    slug: "investment-calculator",
    slugs: {
      en: "investment-calculator",
      es: "calculadora-de-inversiones",
      de: "investmentanlage-rechner",
      fr: "calculatrice-investissement"
    },
    title: "Investment Calculator",
    category: "Financial",
    description: "Project future portfolio growth with compound interest, inflation-adjusted purchasing power, ETF fee drag (TER), capital gains tax, annual contribution step-ups, and 4% rule passive income.",
    meta: {
      title: "Investment Calculator 2026: Real ROI & 4% Rule",
      description: "Free 2026 investment calculator with inflation adjustment, ETF fee drag (TER), capital gains tax, contribution step-ups, 4% rule passive income & CSV export.",
      keywords: "investment calculator 2026, compound return calculator, inflation adjusted roi, etf fee drag ter, 4 percent rule passive income, portfolio projection",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Inversiones",
        description: "Proyecta el crecimiento de tu cartera con interés compuesto, ajuste por inflación, comisión ETF (TER), impuestos a ganancias de capital y regla del 4%.",
        meta: {
          title: "Calculadora Inversiones 2026: ROI Real y 4%",
          description: "Calcula tu cartera 2026 con interés compuesto, inflación real, comisiones ETF (TER), impuesto a plusvalías, aportaciones crecientes y renta regla del 4%.",
          keywords: "calculadora inversiones 2026, roi real inflacion, comision etf ter, regla del 4 por ciento, interes compuesto cartera",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice d’Investissement",
        description: "Projetez la croissance de votre portefeuille avec intérêts composés, inflation réelle, frais ETF (TER), fiscalité des plus-values et rente règle des 4 %.",
        meta: {
          title: "Calculatrice Investissement 2026 : ROI & 4%",
          description: "Simulez votre portefeuille 2026 : intérêts composés, pouvoir d’achat réel, frais ETF (TER), fiscalité des plus-values, règle des 4 % et export CSV.",
          keywords: "calculatrice investissement 2026, rendement reel inflation, frais etf ter, regle des 4 pourcent, interets composes portefeuille",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Investmentanlage-Rechner",
        description: "Berechnen Sie Depotwachstum mit Zinseszins, realer Kaufkraft nach Inflation, ETF-Kosten (TER), Abgeltungsteuer, Sparplan-Dynamik und 4-%-Entnahmeregel.",
        meta: {
          title: "Investmentanlage-Rechner 2026: Rendite & 4%",
          description: "Kostenloser Investmentrechner 2026: Zinseszins, Inflation, ETF-TER-Kosten, Abgeltungsteuer, Sparplan-Dynamik, 4-%-Regel-Rente und CSV-Export.",
          keywords: "investmentanlage rechner 2026, etf sparplan rendite ter, abgeltungsteuer zinseszins, 4 prozent regel rente, kaufkraft depot",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "startingAmount", label: "Starting Principal", type: "currency", defaultValue: 10000, min: 0, max: 100000000 },
      { id: "additionalContribution", label: "Recurring Monthly Contribution", type: "currency", defaultValue: 500, min: 0, max: 1000000 },
      { id: "expectedReturnPct", label: "Expected Annual Return (%)", type: "percent", defaultValue: 7, min: -20, max: 50 },
      { id: "inflationRatePct", label: "Annual Inflation Rate (%)", type: "percent", defaultValue: 3, min: 0, max: 25 },
      { id: "expenseRatioPct", label: "ETF Expense Ratio TER (%)", type: "percent", defaultValue: 0.05, min: 0, max: 5, step: 0.05 },
      { id: "capitalGainsTaxPct", label: "Capital Gains Tax (%)", type: "percent", defaultValue: 15, min: 0, max: 50, step: 1 },
      { id: "yearsToGrow", label: "Investment Horizon (Years)", type: "years", defaultValue: 20, min: 1, max: 60 }
    ],
    logicModule: "financial"
  },
  {
    slug: "inflation-calculator",
    slugs: {
      en: "inflation-calculator",
      es: "calculadora-de-inflacion",
      de: "inflationsrechner",
      fr: "calculatrice-inflation"
    },
    title: "Inflation Calculator",
    category: "Financial",
    description: "Project future costs and purchasing-power decay, compare 1970–2026 Historical CPI (US, Eurozone, UK, Switzerland), and calculate after-tax Fisher real yield.",
    meta: {
      title: "Inflation Calculator 2026 — CPI & Purchasing Power",
      description: "2026 Inflation Calculator: project future cost & purchasing power, check 1970–2026 Historical CPI (US, Eurozone, UK, CHF), compute after-tax Fisher real yield & CSV.",
      keywords: "inflation calculator 2026, historical cpi calculator, purchasing power calculator, fisher real interest rate, euro inflation calculator, rule of 72 inflation",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Inflación",
        description: "Proyecta el costo futuro y la pérdida de poder adquisitivo, consulta el IPC histórico (1970–2026 EE.UU., Eurozona, Reino Unido, Suiza) y calcula la rentabilidad real neta.",
        meta: {
          title: "Calculadora de Inflación 2026 — IPC y Poder Real",
          description: "Calculadora de Inflación 2026: costo futuro, pérdida de poder adquisitivo, IPC histórico 1970–2026 (EE.UU./Eurozona), ecuación de Fisher tras impuestos y CSV.",
          keywords: "calculadora de inflacion 2026, poder adquisitivo, ipc historico eurozona, ecuacion de fisher rentabilidad real, costo futuro inflacion",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice d'Inflation",
        description: "Projetez coût futur et pouvoir d'achat, comparez l'IPC historique (1970–2026 US, Zone Euro, Royaume-Uni, Suisse) et calculez le rendement réel après impôt (PFU).",
        meta: {
          title: "Calculatrice d'Inflation 2026 — IPC & Pouvoir",
          description: "Calculatrice d'Inflation 2026 : coût futur, perte de pouvoir d'achat, IPC historique 1970–2026 (Zone Euro/US/Suisse), taux réel Fisher après PFU et CSV.",
          keywords: "calculatrice inflation 2026, pouvoir d achat euro, ipc historique insee eurostat, relation de fisher taux reel, regle de 72 inflation",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Euro-Inflationsrechner (Kaufkraft & VPI)",
        description: "Berechnen Sie Kaufkraftverlust und zukünftige Kosten in Euro, vergleichen Sie historische Verbraucherpreisindizes (1970–2026) und den Realzins nach Abgeltungsteuer.",
        meta: {
          title: "Euro-Inflationsrechner 2026 – Kaufkraft & VPI",
          description: "Euro-Inflationsrechner 2026: Kaufkraftverlust berechnen, historischer HVPI/VPI (1996–2026), Realzins nach Abgeltungsteuer (Fisher-Gleichung), 72er-Regel & CSV.",
          keywords: "euro inflationsrechner 2026, kaufkraft berechnen, inflationsrechner euro, kaufkraftverlust tabelle, vpi hvpi rechner, realzins nach steuer",
          lastUpdated: "2026-12-25"
        }
      }
    },
    defaultValues: {
      startingAmount: 30000,
      annualInflationPct: 4.0,
      years: 15,
      nominalReturnPct: 5.0,
      taxRatePct: 22
    },
    fields: [
      { id: "startingAmount", label: "Starting Amount", type: "currency", defaultValue: 30000, min: 0 },
      { id: "annualInflationPct", label: "Annual Inflation Rate (%)", type: "percent", defaultValue: 4.0, min: -10, max: 50, step: 0.1 },
      { id: "years", label: "Time Horizon (Years)", type: "number", defaultValue: 15, min: 1, max: 60 },
      { id: "nominalReturnPct", label: "Nominal Return / Raise (%)", type: "percent", defaultValue: 5.0, min: -50, max: 100, step: 0.1 },
      { id: "taxRatePct", label: "Tax Rate (%)", type: "percent", defaultValue: 22, min: 0, max: 70, step: 1 },
      { id: "cpiRegion", label: "Historical CPI Region", type: "select", defaultValue: "US_CPI", options: [{ label: "US BLS CPI-U (1970–2026)", value: "US_CPI" }, { label: "Eurozone HICP (1996–2026)", value: "EUR_HICP" }, { label: "UK ONS CPI (1988–2026)", value: "UK_CPI" }, { label: "Swiss BFS LIK (1990–2026)", value: "CHF_LIK" }] },
      { id: "startYear", label: "Historical Base Year", type: "number", defaultValue: 2000, min: 1970, max: 2026 }
    ],
    logicModule: "financial"
  },
  {
    slug: "finance-calculator",
    slugs: {
      en: "finance-calculator",
      es: "calculadora-financiera",
      de: "finanzrechner",
      fr: "calculatrice-financiere"
    },
    title: "Finance Calculator",
    category: "Financial",
    description: "Solve Time Value of Money (TVM) equations for Future Value (FV), Present Value (PV), Periodic Payment (PMT), Interest Rate (I/Y), and Periods (N) with full schedules.",
    meta: {
      title: "Finance Calculator 2026 — TVM (FV, PV, PMT, I/Y, N)",
      description: "2026 TVM Finance Calculator: solve Future Value (FV), Present Value (PV), Payment (PMT), Interest Rate (I/Y) & Periods (N) with P/Y, C/Y, END/BGN & CSV.",
      keywords: "finance calculator 2026, financial calculator, tvm calculator, time value of money, future value calculator, present value calculator, pmt calculator, interest rate solver",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora Financiera",
        description: "Resuelva las 5 variables del Valor del Dinero en el Tiempo (TVM): Valor Futuro (FV), Valor Presente (PV), Cuota (PMT), Tasa (I/Y) y Períodos (N) con tablas y CSV.",
        meta: {
          title: "Calculadora Financiera 2026 — TVM (FV, PV, PMT)",
          description: "Calculadora financiera TVM 2026: calcule Valor Futuro (FV), Valor Presente (PV), Pago (PMT), Tasa (I/Y) y Períodos (N) con TAE, inflación y tabla CSV.",
          keywords: "calculadora financiera 2026, valor del dinero en el tiempo, tvm calculadora, valor futuro, valor presente, cuota periodica, tasa interes",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice Financière",
        description: "Résolvez les 5 variables TVM : Valeur Future (FV), Valeur Actuelle (PV), Mensualité (PMT), Taux (I/Y) et Périodes (N) avec capitalisation P/Y, C/Y et export CSV.",
        meta: {
          title: "Calculatrice Financière 2026 — TVM (FV, PV, PMT)",
          description: "Calculatrice financière TVM 2026 : Valeur Future (FV), Valeur Actuelle (PV), Mensualité (PMT), Taux (I/Y), Périodes (N), capitalisation continue, inflation et CSV.",
          keywords: "calculatrice financiere 2026, valeur temporelle argent, tvm calculateur, valeur future, valeur actuelle, mensualite pmt, taux effectif",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Finanzrechner",
        description: "Berechnen Sie alle 5 TVM-Größen: Endwert (FV), Barwert (PV), Rate (PMT), Zinssatz (I/Y) und Laufzeit (N) mit vorschüssig/nachschüssig, Inflation und CSV-Plan.",
        meta: {
          title: "Finanzrechner 2026 – TVM (FV, PV, PMT, I/Y, N)",
          description: "Finanzrechner 2026 (TVM): Endwert (FV), Barwert (PV), Rate (PMT), Zinssatz (I/Y) & Laufzeit (N) mit P/Y, C/Y, Effektivzins, Inflation und CSV-Export.",
          keywords: "finanzrechner 2026, tvm rechner, zeitwert des geldes, endwert berechnen, barwert formel, ratenrechner, zinssatz berechnen",
          lastUpdated: "2026-12-25"
        }
      }
    },
    defaultValues: {
      n: 240,
      iy: 7.2,
      pv: -25000,
      pmt: -1000,
      fv: 0
    },
    fields: [
      { id: "n", label: "Number of Periods (N)", type: "number", defaultValue: 240, min: 1, max: 1200, unit: "periods" },
      { id: "iy", label: "Annual Interest Rate (I/Y)", type: "percent", defaultValue: 7.2, min: -50, max: 100, step: 0.1, unit: "%" },
      { id: "pv", label: "Present Value (PV)", type: "currency", defaultValue: -25000, unit: "$" },
      { id: "pmt", label: "Periodic Payment (PMT)", type: "currency", defaultValue: -1000, unit: "$" },
      { id: "fv", label: "Future Value (FV)", type: "currency", defaultValue: 0, unit: "$" },
      { id: "py", label: "Payments per Year (P/Y)", type: "number", defaultValue: 12, min: 1, max: 365 },
      { id: "cy", label: "Compounding per Year (C/Y)", type: "select", defaultValue: "12", options: [{ label: "Monthly (12/yr)", value: "12" }, { label: "Annually (1/yr)", value: "1" }, { label: "Quarterly (4/yr)", value: "4" }, { label: "Continuous", value: "continuous" }] }
    ],
    logicModule: "financial"
  },
  {
    slug: "estate-tax-calculator",
    slugs: {
      en: "estate-tax-calculator",
      es: "calculadora-de-impuestos-sucesorios",
      de: "erbschaftssteuerrechner",
      fr: "calculateur-droits-de-succession"
    },
    title: "Estate Tax Calculator",
    category: "Financial",
    description: "Calculate 2026 US Federal ($15M/$30M portability) & State estate taxes, annual $19k/$38k gifting shields, plus Germany ErbStG, France CGI, and Spain ISD inheritance taxes.",
    meta: {
      title: "Estate Tax Calculator 2026 — 15M Cap & Gifting",
      description: "Free 2026 Estate Tax Calculator: IRS Rev. Proc. 2025-32 15M/30M federal exemption, state estate tax, 19k/38k gifting shield, plus DE/FR/ES inheritance tax.",
      keywords: "estate tax calculator 2026, 2026 federal estate tax exemption 15 million, 2026 annual gift exclusion 19000, state estate tax calculator, inheritance tax germany france spain",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Impuesto de Sucesiones",
        description: "Calcula el Impuesto de Sucesiones en España (escala 7,65%–34% y bonificación 99% Madrid/Andalucía), EE. UU. 2026 (15M USD), Francia y Alemania con CSV.",
        meta: {
          title: "Impuesto de Sucesiones 2026 — Herencia y Tramos",
          description: "Calcula gratis el Impuesto de Sucesiones en 2026: herencias en España (tarifa estatal y bonificación 99%), EE. UU. (15M USD), Francia y Alemania con donaciones.",
          keywords: "calculadora impuesto de sucesiones 2026, impuesto herencias espana madrid andalucia, tramos sucesiones 7.65 34, donaciones herencia, estate tax 2026 15 millones",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Droits de Succession",
        description: "Calculez vos droits de succession en 2026 : abattement enfant 100 000 €, conjoint exonéré (TEPA), barème 5%–45%, plus Allemagne, Espagne et USA (15M USD).",
        meta: {
          title: "Droits de Succession 2026 — Abattement & Barème",
          description: "Calculez gratuitement les droits de succession en 2026 : abattement 100 000 € par enfant, conjoint 0%, barème progressif CGI, donations et succession USA 15M.",
          keywords: "calculateur droits de succession 2026, abattement 100000 euros enfant, bareme succession 5 45 pourcent, loi tepa conjoint exonere, donation 15 ans",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Erbschaftsteuer Rechner (§ 16/19 ErbStG)",
        description: "Berechne 2026 deine Erbschaftsteuer in Deutschland (Freibetrag 500k/400k €, Steuerklassen I–III, Härteausgleich) sowie US Estate Tax 2026 (15M USD), FR & ES.",
        meta: {
          title: "Erbschaftsteuer Rechner 2026 — Freibetrag & Satz",
          description: "Berechne 2026 gratis Erbschaftsteuer nach § 16/19 ErbStG: 500.000 €/400.000 € Freibeträge, Steuerklassen I–III, Härteausgleich, Schenkung & US 15M Estate Tax.",
          keywords: "erbschaftssteuerrechner 2026, freibetrag erbschaftsteuer 400000 500000, steuerklasse 1 2 3 erbstg, haerteausgleich 19 erbstg, schenkungsteuer 10 jahre",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "realEstateValue", label: "Real Estate Value", type: "number", defaultValue: 4500000 },
      { id: "investmentsValue", label: "Investments & Stocks", type: "number", defaultValue: 8500000 },
      { id: "cashAndRetirementValue", label: "Cash & Retirement Accounts", type: "number", defaultValue: 2000000 },
      { id: "debtsAndMortgages", label: "Debts & Mortgages", type: "number", defaultValue: 400000 },
      { id: "charitableBequests", label: "Charitable Bequests", type: "number", defaultValue: 500000 },
      { id: "euGrossShare", label: "EU Inherited Share (€)", type: "number", defaultValue: 500000 }
    ],
    logicModule: "financial"
  },
  {
    slug: "income-tax-calculator",
    slugs: {
      en: "income-tax-calculator",
      es: "calculadora-de-impuestos",
      de: "einkommensteuer-rechner",
      fr: "calculatrice-impot-revenu"
    },
    title: "Income Tax Calculator",
    category: "Financial",
    description: "Calculate 2026 progressive income tax, FICA/social security, marginal vs. effective rates, bonus take-home pay, pre-tax shields, and state/country comparisons.",
    meta: {
      title: "Income Tax Calculator 2026 — Brackets & Net Pay",
      description: "Free 2026 income tax calculator for US IRS, Spain IRPF, France IR, Germany EStG & UK HMRC: progressive brackets, FICA/social security, bonus tax & net pay.",
      keywords: "income tax calculator 2026, 2026 tax brackets, take home pay calculator, marginal vs effective tax rate, federal state fica calculator",
      lastUpdated: "2026-12-24"
    },
    translations: {
      es: {
        title: "Calculadora de Impuestos sobre la Renta",
        description: "Calcula el IRPF 2026 por tramos progresivos, Seguridad Social, sueldo neto mensual, impacto fiscal de bonus y comparativa de escenarios.",
        meta: {
          title: "Calculadora de Impuestos 2026 — IRPF y Neto",
          description: "Calcula tu IRPF 2026 y sueldo neto real en España, EE. UU., Francia, Alemania o Reino Unido: tramos progresivos, tipo marginal, efectivo y Seguridad Social.",
          keywords: "calculadora de impuestos 2026, calculadora irpf 2026, salario neto, tramos irpf, tipo marginal efectivo, retencion nomina"
        }
      },
      fr: {
        title: "Calculatrice d'Impôt sur le Revenu",
        description: "Simulez votre impôt sur le revenu 2026 par tranches progressives, quotient familial, cotisations sociales, prime nette et comparatif fiscal.",
        meta: {
          title: "Impôt sur le Revenu 2026 — Barème & Salaire Net",
          description: "Calculatrice d'impôt sur le revenu 2026 : barème progressif, quotient familial, abattement 10%, cotisations sociales, taux marginal et salaire net.",
          keywords: "impot sur le revenu 2026, bareme impot 2026, calculatrice impot revenu, quotient familial, salaire brut net, taux marginal"
        }
      },
      de: {
        title: "Einkommensteuer-Rechner",
        description: "Berechnen Sie Ihre Einkommensteuer 2026 nach § 32a EStG, Ehegattensplitting, Solidaritätszuschlag, Kirchensteuer, Sozialabgaben und Netto-Gehalt.",
        meta: {
          title: "Einkommensteuer-Rechner 2026 – Brutto-Netto",
          description: "Einkommensteuer-Rechner 2026 nach § 32a EStG (Grundfreibetrag 12.348 €): Grenzsteuersatz, Durchschnittssteuersatz, Soli, Kirchensteuer & Netto.",
          keywords: "einkommensteuer rechner 2026, brutto netto rechner 2026, 32a estg, grundfreibetrag 2026, grenzsteuersatz, ehegattensplitting"
        }
      }
    },
    fields: [
      { id: "grossIncome", label: "Gross Annual Income", type: "currency", defaultValue: 85000, min: 0, step: 1000 },
      { id: "preTaxContributions", label: "Pre-Tax Deductions (401k / HSA)", type: "currency", defaultValue: 6000, min: 0, step: 500 },
      { id: "stateLocalRatePct", label: "State / Local Tax Rate (%)", type: "percent", defaultValue: 5, min: 0, max: 25, step: 0.1 },
      { id: "customDeduction", label: "Standard / Itemized Deduction", type: "currency", defaultValue: 16100, min: 0, step: 500 },
      { id: "bonusOrRaiseAmount", label: "Bonus / Raise Amount", type: "currency", defaultValue: 10000, min: 0, step: 500 }
    ],
    logicModule: "financial"
  },
  {
    slug: "compound-interest-calculator",
    slugs: {
      en: "compound-interest-calculator",
      es: "calculadora-interes-compuesto",
      de: "zinseszinsrechner",
      fr: "calculatrice-interets-composes"
    },
    title: "Compound Interest Calculator",
    category: "Financial",
    description: "Calculate compound interest growth across annual, monthly, daily, and continuous compounding with inflation-adjusted real purchasing power, tax drag, Rule of 72, and goal solver.",
    meta: {
      title: "Compound Interest Calculator 2026: APY & Real Goal",
      description: "Free 2026 Compound Interest Calculator: model daily, monthly, annual & continuous APY growth with inflation-adjusted real value, tax drag, Rule of 72 & CSV.",
      keywords: "compound interest calculator 2026, apy calculator, continuous compounding, real inflation adjusted return, rule of 72 calculator, investment growth schedule",
      lastUpdated: "2026-12-25"
    },
    fields: [
      { id: "initialPrincipal", label: "Initial Principal", type: "currency", defaultValue: 10000, unit: "$", min: 0 },
      { id: "monthlyContribution", label: "Monthly Contribution", type: "currency", defaultValue: 500, unit: "$", min: 0 },
      { id: "annualRatePct", label: "Annual Return (%)", type: "percent", defaultValue: 7.0, unit: "%", min: 0, max: 40 },
      { id: "years", label: "Time Horizon (Years)", type: "number", defaultValue: 20, min: 1, max: 80 },
      { id: "inflationRatePct", label: "Annual Inflation (%)", type: "percent", defaultValue: 2.5, unit: "%", min: 0, max: 20 },
      { id: "taxDragPct", label: "Annual Tax Drag (%)", type: "percent", defaultValue: 0, unit: "%", min: 0, max: 55 },
      { id: "targetGoal", label: "Target Wealth Goal", type: "currency", defaultValue: 1000000, unit: "$", min: 0 }
    ],
    logicModule: "financial",
    translations: {
      es: {
        title: "Calculadora de Interés Compuesto",
        description: "Calcula el crecimiento del interés compuesto diario, mensual, anual o continuo con poder adquisitivo real, impacto fiscal IRPF, regla del 72 y planificador de metas.",
        meta: {
          title: "Calculadora Interés Compuesto 2026: TAE y Metas",
          description: "Calculadora gratuita 2026 de interés compuesto: simula crecimiento diario, mensual o continuo, TAE efectiva, poder adquisitivo real, fiscalidad IRPF y metas.",
          keywords: "calculadora interes compuesto 2026, tae efectiva, capitalizacion continua, interes simple vs compuesto, regla del 72, rentabilidad real inflacion",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur d’Intérêts Composés",
        description: "Simulez la croissance de votre épargne en intérêts composés (mensuels, journaliers, annuels ou continus), corrigée de l’inflation et de la fiscalité (PEA/PFU) avec règle de 72.",
        meta: {
          title: "Intérêts Composés 2026 : Calculateur & Rendement",
          description: "Calculateur gratuit 2026 d’intérêts composés : simulez capitalisation mensuelle, journalière ou continue, pouvoir d’achat réel, fiscalité PEA/PFU et règle de 72.",
          keywords: "calculateur interets composes 2026, capitalisation continue, pouvoir achat reel inflation, regle de 72, rendement pea pfu, simulation epargne",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Zinseszinsrechner",
        description: "Berechnen Sie Ihr Vermögenswachstum mit monatlichem, täglichem oder stetigem Zinseszins inkl. realer Kaufkraft, Teilfreistellung/Steuerlast, 72er-Regel und Sparziel-Rechner.",
        meta: {
          title: "Zinseszinsrechner 2026: Rendite, Steuer & Real",
          description: "Kostenloser 2026 Zinseszinsrechner: Berechnen Sie monatlichen, täglichen & stetigen Zinseszins inkl. Inflation, Teilfreistellung/Steuer, 72er-Regel & Sparziel.",
          keywords: "zinseszinsrechner 2026, effektivzins apy, etf sparplan zinseszins, teilfreistellung steuer, 72er regel, reale kaufkraft inflation",
          lastUpdated: "2026-12-25"
        }
      }
    }
  },
  {
    slug: "salary-calculator",
    slugs: {
      en: "salary-calculator",
      es: "calculadora-de-salario",
      de: "gehaltsrechner",
      fr: "calculatrice-de-salaire"
    },
    title: "Salary Calculator",
    category: "Financial",
    description: "Convert wages across hourly, daily, weekly, biweekly, semi-monthly, 12/13/14-month, and annual pay with estimated net take-home, commute job-offer comparison, and freelance equivalency.",
    meta: {
      title: "Salary Calculator 2026 — Hourly, Monthly & Annual",
      description: "2026 Salary Calculator: convert hourly, daily, weekly, biweekly, 12/13/14-month & annual pay with net estimates, commute offer compare, freelance rate & CSV.",
      keywords: "salary calculator 2026, hourly to annual salary, monthly salary converter, gross to net pay, 13th 14th salary, job offer commute comparison",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Salario",
        description: "Convierte sueldos entre hora, día, semana, quincena, bisemanal, 12 o 14 pagas y anual con estimación de neto, comparador de ofertas con traslado y tarifa de autónomo.",
        meta: {
          title: "Calculadora de Salario 2026 — Anual, 12 y 14 Pagas",
          description: "Calculadora de salario 2026: convierte tarifa por hora, quincenal, 12 o 14 pagas y anual con neto estimado, comparador de ofertas, tarifa autónomo y CSV.",
          keywords: "calculadora de salario 2026, conversor sueldo anual a mensual, 12 y 14 pagas, sueldo por hora, tarifa autonomo freelance, sueldo neto estimado",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Salaire",
        description: "Convertissez votre rémunération (horaire, journalier, hebdo, 2 semaines, 12/13/14 mois, annuel) aux 35h/38h/40h/42h avec estimation du net, comparateur d'offres et TJM indépendant.",
        meta: {
          title: "Calculatrice de Salaire 2026 — Horaire & Annuel",
          description: "Calculatrice de salaire 2026 : conversion taux horaire, 151,67h (35h), 12 ou 13 mois, paie aux 2 semaines, estimation du net, comparateur d'offres et TJM CSV.",
          keywords: "calculatrice de salaire 2026, convertisseur taux horaire annuel, salaire 151.67 heures, salaire 13 mois, tjm independant, paie aux deux semaines",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Gehaltsrechner",
        description: "Rechnen Sie Stunden-, Tages-, Wochen-, 12/13/14-Monats- und Jahresgehalt (35–42 Std.) um – inklusive Netto-Schätzung, Jobangebots-Pendelvergleich & Freiberufler-Stundensatz.",
        meta: {
          title: "Gehaltsrechner 2026: Stunden-, Monats- & Jahreslohn",
          description: "Gehaltsrechner 2026: Stundenlohn, Monatsgehalt (12×/13×/14×), Jahresbrutto & Netto-Schätzung (35–42 Std.), Pendel-Jobvergleich, Freiberufler-Satz & CSV.",
          keywords: "gehaltsrechner 2026, stundenlohn jahresgehalt umrechner, 13 monatsgehalt, 14 gehalt oesterreich, brutto netto schaetzung, freiberufler stundensatz",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      amount: 50000,
      period: "annually",
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
    },
    fields: [
      { id: "amount", label: "Compensation Amount", type: "currency", defaultValue: 50000, min: 1 },
      { id: "hoursPerWeek", label: "Hours per Week", type: "number", defaultValue: 40, min: 1, max: 120 },
      { id: "daysPerWeek", label: "Days per Week", type: "number", defaultValue: 5, min: 1, max: 7 },
      { id: "unpaidWeeks", label: "Unpaid Weeks per Year", type: "number", defaultValue: 0, min: 0, max: 51 },
      { id: "effectiveTaxSocialPct", label: "Effective Tax & Social (%)", type: "percent", defaultValue: 25, min: 0, max: 75 },
      { id: "annualPreTaxDeductions", label: "Annual Pre-Tax Deductions", type: "currency", defaultValue: 0, min: 0 },
      { id: "paidWeeksPerYear", label: "Paid Weeks per Year", type: "number", defaultValue: 52, min: 1, max: 52 },
    ],
    logicModule: "financial"
  },
  {
    slug: "interest-rate-calculator",
    slugs: {
      en: "interest-rate-calculator",
      es: "calculadora-tasa-de-interes",
      de: "zinssatzrechner",
      fr: "calculatrice-taux-interet"
    },
    title: "Interest Rate Calculator",
    category: "Financial",
    description: "Reverse-engineer true loan APR and EAR from any monthly payment, solve required investment growth rates with recurring deposits, or convert nominal APR to effective APY.",
    meta: {
      title: "Interest Rate Calculator 2026 — Loan APR & APY",
      description: "2026 Interest Rate Calculator: reverse-solve loan APR & EAR from monthly payments, find required investment return with deposits, convert APR to APY & CSV.",
      keywords: "interest rate calculator 2026, loan interest rate calculator, reverse apr calculator, required rate of return, apr to apy converter, effective annual rate",
      lastUpdated: "2026-12-20"
    },
    translations: {
      es: {
        title: "Calculadora de Tasa de Interés",
        description: "Despeja el TIN y la TAE real de cualquier préstamo desde la cuota mensual, calcula la rentabilidad anual necesaria con aportaciones o convierte TIN a TAE.",
        meta: {
          title: "Calculadora Tasa de Interés 2026 — TIN y TAE",
          description: "Calculadora de tasa de interés 2026: despeja el TIN y la TAE real de préstamos, calcula la rentabilidad anual con aportaciones, convierte TIN a TAE y CSV.",
          keywords: "calculadora tasa de interes 2026, calcular tin y tae prestamo, tasa anual equivalente, rentabilidad requerida, conversor tin tae",
        },
      },
      fr: {
        title: "Calculatrice de Taux d'Intérêt",
        description: "Retrouvez le taux nominal et le TAEG d'un prêt à partir de la mensualité, calculez le taux composé requis (TCAC) avec versements ou convertissez nominal en effectif.",
        meta: {
          title: "Calculatrice Taux d'Intérêt 2026 — TAEG & TCAC",
          description: "Calculatrice taux d'intérêt 2026 : retrouvez le taux nominal et TAEG d'un prêt, calculez le TCAC requis avec versements, convertissez nominal/effectif et CSV.",
          keywords: "calculatrice taux d'interet 2026, calculer taeg pret, taux nominal effectif, tcac requis, rendement annuel compose",
        },
      },
      de: {
        title: "Zinssatzrechner",
        description: "Berechnen Sie Sollzins und Effektivzins aus Darlehen und Monatsrate, lösen Sie die Zielrendite für Sparpläne oder rechnen Sie Nominalzins in Effektivzins um.",
        meta: {
          title: "Zinssatzrechner 2026 – Kredit- & Sparzins",
          description: "Zinssatzrechner 2026: Sollzins & Effektivzins aus Monatsrate berechnen, Zielrendite für Sparpläne lösen, Nominalzins in Effektivzins umrechnen & CSV-Export.",
          keywords: "zinssatzrechner 2026, kreditzins berechnen, effektiver jahreszins rechner, zielrendite sparplan, nominalzins effektivzins umrechnen",
        },
      },
    },
    defaultValues: {
      loanAmount: 25000,
      monthlyPayment: 450,
      termMonths: 72,
      upfrontFees: 0,
      targetValue: 40000,
    },
    fields: [
      { id: "loanAmount", label: "Loan Amount / Principal", type: "currency", defaultValue: 25000, min: 0 },
      { id: "monthlyPayment", label: "Monthly Payment", type: "currency", defaultValue: 450, min: 0 },
      { id: "termMonths", label: "Loan Term (Months)", type: "number", defaultValue: 72, min: 1, max: 600 },
      { id: "upfrontFees", label: "Upfront Fees", type: "currency", defaultValue: 0, min: 0 },
      { id: "targetValue", label: "Target Future Value", type: "currency", defaultValue: 40000, min: 0 },
    ],
    logicModule: "financial"
  },
  {
    slug: "sales-tax-calculator",
    slugs: {
      en: "sales-tax-calculator",
      es: "calculadora-impuesto-ventas",
      de: "umsatzsteuerrechner",
      fr: "calculatrice-taxe-de-vente"
    },
    title: "Sales Tax Calculator",
    category: "Financial",
    description: "Calculate sales tax forward or reverse across all 50 US states (2026 rates), state/local splits, pre-tax discounts vs. coupons, mixed-rate receipts, and EU USt/TVA/IVA.",
    meta: {
      title: "Sales Tax Calculator 2026: Add, Reverse & 50 States",
      description: "2026 Sales Tax Calculator: add or reverse-extract sales tax with 50 US state + local rates, pre-tax discounts vs. coupons, mixed-rate receipt builder & CSV.",
      keywords: "sales tax calculator 2026, reverse sales tax calculator, 50 state sales tax rates 2026, louisiana 5 percent sales tax, pre tax discount vs coupon, receipt tax calculator",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Impuesto sobre Ventas",
        description: "Calcula el impuesto sobre ventas o IVA (21 %, 10 %, 4 % e IGIC 7 %) de forma directa o inversa, separa tipos mixtos en facturas, descuentos previos y tasa efectiva.",
        meta: {
          title: "Calculadora Impuesto Ventas 2026: Sumar y Extraer",
          description: "Calculadora de impuesto sobre ventas e IVA 2026: suma o extrae impuestos al instante, tipos 21 %/10 %/4 % e IGIC 7 %, 50 estados EE. UU., ticket mixto y CSV.",
          keywords: "calculadora impuesto ventas 2026, extraer iva precio bruto, impuesto inverso, tipos iva espana 2026, alimentos basicos 4 por ciento, igic canarias"
        }
      },
      fr: {
        title: "Calculatrice de Taxe de Vente",
        description: "Calculez taxe de vente et TVA (20 %, 10 %, 5,5 %, 2,1 % et TPS/TVQ Québec) en HT vers TTC ou inversé TTC vers HT, ticket multi-taux, remises et taux effectif.",
        meta: {
          title: "Calculatrice Taxe de Vente 2026 : HT, TTC & TVA",
          description: "Calculatrice taxe de vente et TVA 2026 : calcul HT vers TTC et inversé TTC vers HT, taux France 20 %/10 %/5,5 %, 50 États US, ticket multi-taux et CSV.",
          keywords: "calculatrice taxe de vente 2026, calcul ht ttc tva, extraire tva montant ttc, taux tva france 2026, tps tvq quebec, taxe vente etats unis"
        }
      },
      de: {
        title: "Umsatzsteuerrechner",
        description: "Berechnen Sie Umsatzsteuer 2026 vorwärts (Netto zu Brutto) und rückwärts (Brutto zu Netto) inkl. 7 % Gastronomie-Speisen ab 2026, 19 % Regelsatz und Mischbeleg.",
        meta: {
          title: "Umsatzsteuerrechner 2026: Netto, Brutto & 7 %/19 %",
          description: "Umsatzsteuerrechner 2026: Netto-Brutto-Rechner & Rückwärtsrechnung inkl. 7 % Gastronomie-Speisen seit 2026, 19 % Getränke/Regelsatz, Mischbeleg & CSV.",
          keywords: "umsatzsteuerrechner 2026, umsatzsteuer herausrechnen, netto brutto rechner, 7 prozent gastronomie 2026, ust 19 prozent, mischbeleg umsatzsteuer"
        }
      }
    },
    defaultValues: {
      amount: 250,
      stateRatePct: 6.25,
      localRatePct: 1.95,
      preTaxDiscountPct: 0,
      postTaxCoupon: 0,
      knownGrossPaid: 108.2
    },
    fields: [
      { id: "amount", label: "Price / Subtotal Amount", type: "currency", defaultValue: 250, min: 0 },
      { id: "stateRatePct", label: "State / National Tax Rate (%)", type: "percent", defaultValue: 6.25, min: 0, max: 50, step: 0.05 },
      { id: "localRatePct", label: "Local / County Tax Rate (%)", type: "percent", defaultValue: 1.95, min: 0, max: 25, step: 0.05 },
      { id: "preTaxDiscountPct", label: "Pre-Tax Store Discount (%)", type: "percent", defaultValue: 0, min: 0, max: 100, step: 1 },
      { id: "postTaxCoupon", label: "Post-Tax Manufacturer Coupon", type: "currency", defaultValue: 0, min: 0 },
      { id: "knownGrossPaid", label: "Total Paid (Rate Finder)", type: "currency", defaultValue: 108.2, min: 0 }
    ],
    logicModule: "financial"
  },
  {
    slug: "graphing-calculator",
    slugs: {
      en: "graphing-calculator",
      es: "calculadora-grafica",
      de: "grafikrechner",
      fr: "calculatrice-graphique"
    },
    title: "Graphing Calculator",
    category: "Math",
    description: "Plot equations, analyze functions, and visualize mathematically across a customizable interactive grid.",
    meta: {
      title: "Free Online Graphing Calculator | Math Visualizer",
      description: "Interactive online graphing calculator. Plot functions, explore math equations, intersect points, and visualize math visually with our free visual graph toolkit.",
      keywords: "graphing calculator, function plotter, graph equation, visual math",
      lastUpdated: "2025-01-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "scientific-calculator",
    slugs: {
      en: "scientific-calculator",
      es: "calculadora-cientifica",
      de: "wissenschaftlicher-taschenrechner",
      fr: "calculatrice-scientifique"
    },
    title: "Scientific Calculator",
    category: "Math",
    description: "Advanced scientific calculator for complex mathematical operations, trigonometry, and logarithms.",
    meta: {
      title: "Scientific Calculator | Advanced Online Math Tool",
      description: "Free online scientific calculator with advanced math functions like trigonometry, logarithms, exponentiation, and more.",
      keywords: "scientific calculator, online math calculator, trigonometry, scientific notation calculator, pi, exponents",
      lastUpdated: "2025-01-01"
    },
    fields: [], // Handled by custom view
    logicModule: "math"
  },
  {
    slug: "percentage-calculator",
    slugs: {
      en: "percentage-calculator",
      es: "calculadora-de-porcentajes",
      de: "prozentrechner",
      fr: "calculatrice-de-pourcentage"
    },
    title: "Percentage Calculator",
    category: "Math",
    description: "Easily find percentages, calculate percentage increases or decreases, and find what percent a number is of another.",
    meta: {
      title: "Percentage Calculator | Find Percent Increase/Decrease",
      description: "Free online percentage calculator. Find percent of a number, percentage change (increase/decrease), and what percent a number is of another.",
      keywords: "percentage calculator, what percent, percent increase calculator, percent decrease, find percentage, math calculator",
      lastUpdated: "2025-01-01"
    },
    fields: [],
    logicModule: "math"
  },
  // NOTE: random-number-generator is a Developer Tool only.
  // It lives under /tools/random-number-generator — NOT /calculators/.
  // Removed from this array to prevent sitemap slug collision and crawl budget waste.
  {
    slug: "triangle-calculator",
    slugs: {
      en: "triangle-calculator",
      es: "calculadora-de-triangulos",
      de: "dreiecksrechner",
      fr: "calculatrice-de-triangle"
    },
    title: "Triangle Calculator",
    category: "Math",
    description: "Solve any triangle instantly. Find missing sides, angles, area, and perimeter using SSS, SAS, or Base and Height methods.",
    meta: {
      title: "Triangle Calculator | Find Angles, Sides & Area",
      description: "Free online triangle calculator. Solve triangles using 3 sides (SSS), 2 sides and an angle (SAS), or calculate area with base and height.",
      keywords: "triangle calculator, solve triangle, triangle area calculator, calculate triangle sides, SSS, SAS, geometry calculator",
      lastUpdated: "2025-01-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "standard-deviation-calculator",
    slugs: {
      en: "standard-deviation-calculator",
      es: "calculadora-de-desviacion-estandar",
      de: "standardabweichungs-rechner",
      fr: "calculatrice-decart-type"
    },
    title: "Standard Deviation Calculator",
    category: "Statistics & Probability",
    description: "Calculate standard deviation, variance, mean, count, and sum. Supports population and sample data sets.",
    meta: {
      title: "Standard Deviation Calculator | Population & Sample",
      description: "Free online standard deviation calculator. Instantly find the sample and population standard deviation, mean, variance, and count from any data set.",
      keywords: "standard deviation calculator, sample standard deviation, population standard deviation, variance calculator, mean calculator, stats calculator",
      lastUpdated: "2025-01-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "calorie-calculator",
    slugs: {
      en: "calorie-calculator",
      es: "calculadora-de-calorias",
      de: "kalorienrechner",
      fr: "calculateur-de-calories"
    },
    title: "Calorie Calculator",
    category: "Health",
    description: "Calculate daily calories for weight loss, maintenance, or muscle gain using Mifflin-St Jeor, Harris-Benedict, or Katch-McArdle—with macros, 7-day Zig-Zag cycling, and goal date.",
    meta: {
      title: "Calorie Calculator — Daily Weight Loss, TDEE & BMR Plan",
      description: "Free Calorie Calculator for weight loss, maintenance & muscle gain. Get exact Mifflin-St Jeor BMR, TDEE, daily protein/macros, Zig-Zag plan & target date.",
      keywords: "calorie calculator, weight loss calorie calculator, daily calorie intake, TDEE calculator, BMR calculator, maintenance calories, macro calculator, zig zag calorie cycling",
      lastUpdated: "2026-12-13"
    },
    fields: [
      { id: "age", label: "Age (Years)", type: "number", defaultValue: 30, min: 15, max: 100, unit: "years" },
      { id: "weight_kg", label: "Weight (kg)", type: "number", defaultValue: 75, min: 25, max: 350, unit: "kg" },
      { id: "height_cm", label: "Height (cm)", type: "number", defaultValue: 175, min: 100, max: 250, unit: "cm" },
      { id: "activity", label: "Activity Multiplier", type: "number", defaultValue: 1.55, min: 1.2, max: 1.9, step: 0.05 }
    ],
    logicModule: "health"
  },
  {
    slug: "body-fat-calculator",
    slugs: {
      en: "body-fat-calculator",
      es: "calculadora-de-grasa-corporal",
      de: "koerperfettanteil-rechner",
      fr: "calculatrice-indice-masse-grasse"
    },
    title: "Body Fat Calculator",
    category: "Health",
    description: "Calculate your body fat percentage, lean body mass, and fat mass using the highly accurate U.S. Navy Method based on your measurements.",
    meta: {
      title: "Body Fat Calculator | Find Your Body Fat Percentage",
      description: "Free online body fat calculator using the U.S. Navy method. Calculate your lean body mass, fat mass, and body fat category instantly with your waist and neck measurements.",
      keywords: "body fat calculator, calculate body fat percentage, US Navy method, lean body mass, fat mass, body fat category, fitness calculator",
      lastUpdated: "2025-03-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "bmr-calculator",
    slugs: {
      en: "bmr-calculator",
      es: "calculadora-de-tmb",
      de: "grundumsatzrechner",
      fr: "calculateur-de-metabolisme-de-base"
    },
    title: "BMR Calculator",
    category: "Health",
    description: "Calculate your Basal Metabolic Rate (BMR) instantly. Determine exactly how many calories your body burns at complete rest.",
    meta: {
      title: "BMR Calculator: Find Your Basal Metabolic Rate (Accurate)",
      description: "Free online BMR Calculator. Accurately determine how many calories your body burns at rest. Essential for weight loss, muscle gain, and diet planning.",
      keywords: "bmr calculator, basal metabolic rate, resting metabolic rate, rmr calculator, calories burned resting, metabolism calculator",
      lastUpdated: "2025-03-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "ideal-weight-calculator",
    slugs: {
      en: "ideal-weight-calculator",
      es: "calculadora-de-peso-ideal",
      de: "idealgewicht-rechner",
      fr: "calculateur-de-poids-ideal"
    },
    title: "Ideal Weight Calculator",
    category: "Health",
    description: "Discover your Ideal Body Weight (IBW) using scientifically proven clinical formulas including Robinson, Miller, Hamwi, and Devine.",
    meta: {
      title: "Ideal Weight Calculator | Find Your Healthy IBW",
      description: "Free online ideal weight calculator. Calculate your perfect healthy body weight range based on your exact height and gender using medical formulas.",
      keywords: "ideal weight calculator, perfect weight, IBW calculator, healthy weight calculator, Robinson formula, Devine formula, body weight",
      lastUpdated: "2025-03-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "pace-calculator",
    slugs: {
      en: "pace-calculator",
      es: "calculadora-de-ritmo",
      de: "pace-rechner",
      fr: "calculateur-allure"
    },
    title: "Pace Calculator",
    category: "Sports",
    description: "Calculate your running pace, total time, or distance. Perfect for runners training for a 5K, 10K, half-marathon, or full marathon.",
    meta: {
      title: "Pace Calculator | Running Pace, Time & Distance",
      description: "Free online running pace calculator. Enter your distance and time to find your pace, or use pace and distance to predict your race finish time.",
      keywords: "pace calculator, running pace, marathon pace, distance calculator, finish time calculator, 5k pace, half marathon pace",
      lastUpdated: "2025-06-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "height-calculator",
    slugs: {
      en: "height-calculator",
      es: "calculadora-de-altura",
      de: "groessenrechner",
      fr: "calculateur-de-taille"
    },
    title: "Height Calculator",
    category: "Health",
    description: "Convert height between cm, meters, and feet/inches, predict child adult stature with Khamis-Roche & Mid-Parental formulas, compare silhouettes, and check regional height percentiles.",
    meta: {
      title: "Height Calculator — cm to Feet & Child Height Predictor",
      description: "Free Height Calculator & Converter: convert cm to feet and inches, predict child adult height with Khamis-Roche & Mid-Parental formulas, and check percentiles.",
      keywords: "height calculator, height calculator cm to feet, feet to cm, child height predictor, khamis roche height calculator, mid parental height, height percentile calculator, height comparison",
      lastUpdated: "2026-12-13"
    },
    fields: [
      { id: "heightCm", label: "Height (cm)", type: "number", defaultValue: 175, min: 40, max: 260, unit: "cm" },
      { id: "fatherCm", label: "Father's Height (cm)", type: "number", defaultValue: 178, min: 120, max: 235, unit: "cm" },
      { id: "motherCm", label: "Mother's Height (cm)", type: "number", defaultValue: 164, min: 120, max: 220, unit: "cm" }
    ],
    logicModule: "math"
  },
  {
    slug: "ovulation-calculator",
    slugs: {
      en: "ovulation-calculator",
      es: "calculadora-de-ovulacion",
      de: "eisprungrechner",
      fr: "calculateur-d-ovulation"
    },
    title: "Ovulation Calculator",
    category: "Health",
    description: "Calculate your exact ovulation day and fertile window based on your menstrual cycle.",
    meta: {
      title: "Ovulation Calculator | Find Your Fertile Window",
      description: "Free online ovulation calculator. Instantly discover your most fertile days, exact ovulation date, and expected next period to maximize conception chances.",
      keywords: "ovulation calculator, fertile window, when do I ovulate, getting pregnant, menstrual cycle calculator, fertility calculator",
      lastUpdated: "2025-01-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "pregnancy-calculator",
    slugs: {
      en: "pregnancy-calculator",
      es: "calculadora-de-embarazo",
      de: "schwangerschaftsrechner",
      fr: "calculateur-de-grossesse"
    },
    title: "Pregnancy Calculator",
    category: "Health",
    description: "Calculate your estimated due date, current trimester, and exact weeks of pregnancy using your Last Menstrual Period (LMP), Conception Date, or IVF Transfer.",
    meta: {
      title: "Pregnancy Calculator | Calculate Your Due Date",
      description: "Free online pregnancy due date calculator. Instantly discover your baby's estimated due date, your current trimester, and pregnancy timeline.",
      keywords: "pregnancy calculator, due date calculator, estimated due date, EDD calculator, weeks pregnant, baby due date, ivf due date",
      lastUpdated: "2025-01-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "pregnancy-conception-calculator",
    slugs: {
      en: "pregnancy-conception-calculator",
      es: "calculadora-de-concepcion",
      de: "empfaengnisrechner",
      fr: "calculateur-de-date-de-conception"
    },
    title: "Pregnancy Conception",
    category: "Health",
    description: "Calculate your exact date of conception and fertility window based on your due date, last menstrual period, or ultrasound scan.",
    meta: {
      title: "Conception Calculator | Find Out When You Conceived",
      description: "Free online pregnancy conception calculator. Reverse calculate exactly when you got pregnant based on your EDD, LMP, or clinical ultrasound.",
      keywords: "conception calculator, fertility window, pregnancy math, when did i get pregnant, date of conception",
      lastUpdated: "2025-06-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "due-date-calculator",
    slugs: {
      en: "due-date-calculator",
      es: "calculadora-de-fecha-de-parto",
      de: "geburtsterminrechner",
      fr: "calculateur-de-date-d-accouchement"
    },
    title: "Due Date Calculator",
    category: "Health",
    description: "Calculate your estimated baby due date using your last menstrual period (LMP), conception date, or IVF transfer.",
    meta: {
      title: "Due Date Calculator | Calculate EDD, Zodiac & More",
      description: "Free online due date calculator. Quickly and accurately determine your estimated due date, fetal milestones, expected zodiac sign, and birthstone.",
      keywords: "due date calculator, baby due date, EDD calculator, calculate my due date, expected delivery date, pregnancy calculator, baby zodiac sign",
      lastUpdated: "2025-06-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "date-calculator",
    slugs: {
      en: "date-calculator",
      es: "calculadora-de-fechas",
      de: "datumsrechner",
      fr: "calculateur-de-date"
    },
    title: "Date Calculator",
    category: "Math",
    description: "Calculate the exact number of days, months, and years between two dates, or add/subtract time from a specific date with our free Date Calculator.",
    meta: {
      title: "Date Calculator | Add, Subtract & Find Days Between Dates",
      description: "Free online date calculator. Calculate the exact duration between two dates, or add/subtract days, weeks, months, and years to a specific starting date.",
      keywords: "date calculator, days between dates, time calculator, add days to date, subtract days from date, duration calculator",
      lastUpdated: "2025-01-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "time-calculator",
    slugs: {
      en: "time-calculator",
      es: "calculadora-de-tiempo",
      de: "zeitrechner",
      fr: "calculateur-de-temps"
    },
    title: "Time Calculator",
    category: "Math",
    description: "Calculate exact elapsed time between two clocks (with overnight and break deduction), add/subtract up to 20 durations, project clock times, and convert decimal hours.",
    meta: {
      title: "Time Calculator — Add, Subtract & Hours Between Times",
      description: "Free Time Calculator: find hours between two times (with midnight & breaks), add or subtract multiple durations, project clock times & convert decimal hours.",
      keywords: "time calculator, add and subtract time, time difference calculator, hours between two times, add hours and minutes, decimal hours converter, base 60 time math",
      lastUpdated: "2026-12-14"
    },
    fields: [
      {
        id: "hours1",
        label: "Duration 1 (Hours)",
        type: "number",
        defaultValue: 1,
        min: 0,
        step: 1,
        unit: "h",
        helpText: "First duration hours for sexagesimal addition or subtraction"
      },
      {
        id: "minutes1",
        label: "Duration 1 (Minutes)",
        type: "number",
        defaultValue: 45,
        min: 0,
        step: 1,
        unit: "min",
        helpText: "First duration minutes (base-60 automatic carry)"
      },
      {
        id: "hours2",
        label: "Duration 2 (Hours)",
        type: "number",
        defaultValue: 1,
        min: 0,
        step: 1,
        unit: "h",
        helpText: "Second duration hours to add or subtract"
      },
      {
        id: "minutes2",
        label: "Duration 2 (Minutes)",
        type: "number",
        defaultValue: 35,
        min: 0,
        step: 1,
        unit: "min",
        helpText: "Second duration minutes to add or subtract"
      }
    ],
    logicModule: "math"
  },
  {
    slug: "hours-calculator",
    slugs: {
      en: "hours-calculator",
      es: "calculadora-de-horas",
      de: "stundenrechner",
      fr: "calculateur-d-heures"
    },
    title: "Hours Calculator",
    category: "Math",
    description: "Calculate your total work hours by entering your start time, end time, and break duration. Instantly convert to decimal hours.",
    meta: {
      title: "Hours Calculator | Calculate Work & Timesheet Hours",
      description: "Free online hours calculator. Calculate total time worked, deduct lunch breaks, and convert to standardized decimal hours for payroll and wages.",
      keywords: "hours calculator, calculate work hours, timesheet calculator, payroll calculator, decimal hours, time card, work hours",
      lastUpdated: "2025-06-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "gpa-calculator",
    slugs: {
      en: "gpa-calculator",
      es: "calculadora-de-gpa",
      de: "gpa-rechner",
      fr: "calculateur-de-gpa"
    },
    title: "GPA Calculator",
    category: "Math",
    description: "Calculate your high school or college GPA easily. Add your courses, grades, credits, and class weights to find your exact Grade Point Average (GPA).",
    meta: {
      title: "GPA Calculator | Calculate High School & College GPA",
      description: "Free online GPA Calculator. Calculate your Grade Point Average on a 4.0 scale. Include AP, IB, and Honors courses to calculate weighted and unweighted GPA.",
      keywords: "gpa calculator, grade point average, college gpa, high school gpa, weighted gpa, unweighted gpa, grading scale",
      lastUpdated: "2025-06-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "grade-calculator",
    slugs: {
      en: "grade-calculator",
      es: "calculadora-de-calificaciones",
      de: "notenrechner",
      fr: "calculateur-de-notes"
    },
    title: "Grade Calculator",
    category: "Math",
    description: "Calculate your current class grade, weighted average, and exactly what you need to score on your final exam to pass or get an A in the class.",
    meta: {
      title: "Grade Calculator | Weighted Class & Final Exam Calculator",
      description: "Free online grade calculator. Easily calculate your current weighted class grade or find out exactly what you need on your final exam to reach your target grade.",
      keywords: "grade calculator, class grade, final exam calculator, weighted grade, current grade, passing grade, high school grade, college grade",
      lastUpdated: "2025-06-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "concrete-calculator",
    slugs: {
      en: "concrete-calculator",
      es: "calculadora-de-concreto",
      de: "betonrechner",
      fr: "calculateur-de-beton"
    },
    title: "Concrete Calculator",
    category: "Math",
    description: "Calculate the exact amount of concrete needed for your project in cubic yards and cubic meters. Estimate bags required for slabs, footings, and columns.",
    meta: {
      title: "Concrete Calculator | Calculate Cubic Yards & Bags",
      description: "Free online concrete calculator. Calculate the exact volume of concrete you need for slabs, columns, and footings in cubic yards, meters, and premixed bags.",
      keywords: "concrete calculator, cubic yards of concrete, calculate concrete slabs, concrete bags calculator, volume calculator, cement calculator, footing calculation",
      lastUpdated: "2025-06-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "subnet-calculator",
    slugs: {
      en: "subnet-calculator",
      es: "calculadora-de-subredes",
      de: "subnetz-rechner",
      fr: "calculateur-de-sous-reseau"
    },
    title: "Subnet Calculator",
    category: "Other",
    description: "Calculate IPv4 subnets, network addresses, broadcast addresses, and usable host ranges based on IP address and CIDR block.",
    meta: {
      title: "Subnet Calculator | IPv4, CIDR, & IP Range Calculator",
      description: "Free online IP Subnet Calculator. Easily calculate subnets, network masks, broadcast addresses, and usable host ranges using CIDR notation.",
      keywords: "subnet calculator, ip calculator, cidr calculator, network address, broadcast address, ipv4 subnetting, usable ip range, network mask",
      lastUpdated: "2025-01-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "ip-subnet-calculator",
    slugs: {
      en: "ip-subnet-calculator",
      es: "calculadora-de-subred-ip",
      de: "ip-subnetz-rechner",
      fr: "calculateur-de-sous-reseau-ip"
    },
    title: "IP Subnet Calculator",
    category: "Other",
    description: "Calculate IPv4 subnetting parameters, CIDR ranges, network/broadcast addresses, wildcard masks, usable host bounds, binary bitmasks, special ranges, and VLSM plans.",
    meta: {
      title: "IP Subnet Calculator | Advanced CIDR & VLSM Calculator",
      description: "Free online IP Subnet Calculator. Calculate IPv4 subnets, host addresses, wildcard masks, and binary bitmasks. Supports variable-length subnet masking (VLSM) and special range validation.",
      keywords: "ip subnet calculator, subnet calculator, cidr calculator, vlsm calculator, ip range calculator, network classes, binary subnetting, networking tools, subnet planner",
      lastUpdated: "2026-05-25"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "macro-calculator",
    slugs: {
      en: "macro-calculator",
      es: "calculadora-de-macros",
      de: "makro-rechner",
      fr: "calculateur-de-macros"
    },
    title: "Macro Calculator",
    category: "Health",
    description: "Calculate your daily macronutrient (protein, carbohydrates, fats) and calorie targets based on age, height, weight, activity level, and fitness goals.",
    meta: {
      title: "Macro Calculator | Personalized Macronutrient Ratio Finder",
      description: "Free online Macro Calculator. Calculate your daily protein, carbohydrate, and fat targets based on your fitness goals, activity levels, and custom diet distributions.",
      keywords: "macro calculator, macronutrient calculator, protein calculator, carb calculator, fat calculator, weight loss macros, muscle gain macros, bodybuilding macros, keto macros, low carb macros",
      lastUpdated: "2026-05-25"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "carbohydrate-calculator",
    slugs: {
      en: "carbohydrate-calculator",
      es: "calculadora-de-carbohidratos",
      de: "kohlenhydrat-rechner",
      fr: "calculateur-de-glucides"
    },
    title: "Carbohydrate Calculator",
    category: "Health",
    description: "Calculate your optimal daily carbohydrate intake, net carbs, carb cycling plans, and per-meal distributions based on your biometric profile and fitness goals.",
    meta: {
      title: "Carbohydrate Calculator | Daily Carb & Net Carb Finder",
      description: "Free online Carbohydrate Calculator. Calculate daily carbohydrate requirements, net carbs, and carb cycling schedules. Offers diabetic blood sugar awareness and meal planners.",
      keywords: "carb calculator, carbohydrate calculator, net carbs calculator, carb cycling calculator, diabetic carbs, ketogenic diet carbs, low carb calculator, carbohydrates, fitness nutrition",
      lastUpdated: "2026-05-25"
    },
    fields: [],
    logicModule: "math"
  },
  // NOTE: password-generator is a Developer Tool only.
  // It lives under /tools/password-generator — NOT /calculators/.
  // Removed from this array to prevent sitemap slug collision and crawl budget waste.
  {
    slug: "conversion-calculator",
    slugs: {
      en: "conversion-calculator",
      es: "calculadora-de-conversiones",
      fr: "convertisseur-d-unites",
      de: "einheitenumrechner"
    },
    title: "Unit Converter & Conversion Calculator",
    category: "Other",
    description: "Convert 153 Metric (SI) and Imperial units across 13 categories: length, weight, temperature, volume, area, speed, time, data, pressure, energy, power, fuel, and angle.",
    meta: {
      title: "Unit Converter & Conversion Calculator — 150+ SI Units",
      description: "Free online Unit Converter & Conversion Calculator. Convert 150+ Metric (SI) & Imperial units across 13 categories with live formulas and zero drift.",
      keywords: "conversion calculator, unit converter, metric to imperial converter, length converter, weight converter, temperature converter, volume converter, area converter, speed converter, pressure converter, data storage converter",
      lastUpdated: "2026-12-13"
    },
    fields: [
      {
        id: "lengthCm",
        label: "Length (cm → in)",
        type: "number",
        defaultValue: 100,
        unit: "cm",
        helpText: "Centimeters to convert into inches, feet, and meters"
      },
      {
        id: "weightKg",
        label: "Weight / Mass (kg → lbs)",
        type: "number",
        defaultValue: 70,
        unit: "kg",
        helpText: "Kilograms to convert into pounds and ounces"
      },
      {
        id: "tempC",
        label: "Temperature (°C → °F)",
        type: "number",
        defaultValue: 25,
        unit: "°C",
        helpText: "Celsius temperature to convert into Fahrenheit and Kelvin"
      },
      {
        id: "volumeL",
        label: "Volume (L → US gal)",
        type: "number",
        defaultValue: 10,
        unit: "L",
        helpText: "Liters to convert into US and UK Imperial gallons"
      }
    ],
    logicModule: "math"
  },
  {
    slug: "currency-calculator",
    slugs: {
      en: "currency-calculator",
      es: "calculadora-de-divisas",
      fr: "convertisseur-de-devises",
      de: "waehrungsrechner"
    },
    title: "Currency Calculator",
    category: "Financial",
    description: "Convert 160+ global currencies at live mid-market exchange rates, simulate Visa, bank, airport, and DCC FX markups, and compare 8 major currencies side-by-side.",
    meta: {
      title: "Currency Calculator 2026: Live FX & Markup Fee",
      description: "Free 2026 live currency converter for 160+ currencies: compare mid-market FX rates against Visa, bank wires, airport kiosks & hidden DCC markups with CSV.",
      keywords: "currency calculator 2026, live exchange rate converter, bank fx markup fee, hidden dcc conversion fee, mid market currency rate, multi currency board",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Divisas",
        description: "Convierte más de 160 divisas al tipo de cambio interbancario en vivo, simula comisiones bancarias, Visa, aeropuertos y recargos ocultos DCC al instante.",
        meta: {
          title: "Calculadora de Divisas 2026: Cambio y Comisión",
          description: "Conversor de divisas 2026 para 160+ monedas: compara el tipo interbancario real frente a bancos, tarjetas Visa, casas de cambio y recargos ocultos DCC.",
          keywords: "calculadora de divisas 2026, tipo de cambio interbancario, comision cambio moneda banco, recargo oculto dcc, conversor dolar euro",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Convertisseur de Devises",
        description: "Convertissez 160+ devises au taux interbancaire réel, simulez les marges Visa, banques, aéroports et frais cachés DCC avec tableau multi-devises.",
        meta: {
          title: "Convertisseur Devises 2026 : Taux & Frais FX",
          description: "Convertisseur de devises 2026 (160+ monnaies) : comparez le taux interbancaire réel face aux banques, cartes Visa, bureaux d’aéroport et pièges DCC.",
          keywords: "convertisseur devises 2026, taux change interbancaire, frais change banque visa, conversion dynamique dcc, euro dollar taux reel",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Währungsrechner",
        description: "Rechnen Sie 160+ Währungen zum echten Devisenmittelkurs um, vergleichen Sie Bank-, Visa-, Flughafen- und DCC-Aufschläge und prüfen Sie versteckte FX-Kosten.",
        meta: {
          title: "Währungsrechner 2026: Wechselkurs & FX-Gebühr",
          description: "Kostenloser Währungsrechner 2026 für 160+ Währungen: echter Mittelkurs vs. Banküberweisung, Kreditkarte, Flughafen-Wechselstube & versteckte DCC-Gebühren.",
          keywords: "waehrungsrechner 2026, devisenmittelkurs wechselkurs, bank fremdwaehrungsgebuehr, dcc wechselkursfalle, dollar euro umrechner",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "amount", label: "Amount to Convert", type: "currency", defaultValue: 1000, min: 0 },
      { id: "fromCurrency", label: "From Currency", type: "select", defaultValue: "USD" },
      { id: "toCurrency", label: "To Currency", type: "select", defaultValue: "EUR" },
      { id: "markupPct", label: "Bank / Card FX Markup (%)", type: "percent", defaultValue: 2.5, min: 0, max: 25, step: 0.1 },
      { id: "fixedFeeSource", label: "Fixed Wire / Transfer Fee", type: "currency", defaultValue: 15, min: 0, step: 1 },
      { id: "channelPreset", label: "FX Channel Preset", type: "select", defaultValue: "traditionalBank" },
      { id: "multiCurrencyCompare", label: "Compare Top 8 Currencies", type: "select", defaultValue: "enabled" }
    ],
    logicModule: "financial"
  },
  {
    slug: "rent-calculator",
    slugs: {
      en: "rent-calculator",
      es: "calculadora-de-alquiler",
      fr: "calculateur-de-loyer",
      de: "mietrechner"
    },
    title: "Rent Calculator",
    category: "Financial",
    description: "Calculate how much rent you can afford after taxes and debts using the 30% net rule, 40x NYC & 3x EU landlord tests, after-tax 50/30/20 budget, and move-in cash estimator.",
    meta: {
       title: "Rent Calculator 2026 — How Much Rent Can I Afford?",
       description: "2026 Rent Affordability Calculator: check 30% net vs. 40x gross NYC rule, debt-adjusted DTI cap, utilities, move-in cash, 50/30/20 donut chart & 5-year hikes.",
       keywords: "rent calculator 2026, how much rent can i afford, rent affordability calculator, 30 percent rule net pay, 40x rent rule nyc, 50 30 20 rent budget",
      lastUpdated: "2026-12-20"
    },
    translations: {
      es: {
        title: "Calculadora de Alquiler",
        description: "Calcula cuánto alquiler puedes pagar sobre tu salario neto o bruto con la regla del 30 %, filtro 40× y 3× neto, límite por deudas DTI, fianza y presupuesto 50/30/20.",
        meta: {
          title: "Calculadora de Alquiler 2026 — ¿Cuánto Puedo Pagar?",
          description: "Calculadora de alquiler 2026: analiza regla del 30 % neto, filtro 40× y 3× solvencia, gastos de suministros, fianza inicial, presupuesto 50/30/20 y subidas IPC.",
          keywords: "calculadora de alquiler 2026, cuanto alquiler puedo pagar, regla del 30 por ciento neto, tasa de esfuerzo alquiler, presupuesto 50 30 20",
        },
      },
      fr: {
        title: "Calculateur de Loyer",
        description: "Estimez votre loyer idéal charges comprises selon votre salaire net ou brut : règle 30 % net, critère 3× net GLI et 40× brut, crédits, dépôt et budget 50/30/20.",
        meta: {
          title: "Calculateur de Loyer 2026 — Budget 30 %, 3× & 40×",
          description: "Calculateur de loyer 2026 : testez la règle des 30 % net, le plafond GLI 3× net, le critère 40× brut, les charges, le dépôt de garantie et la révision IRL.",
          keywords: "calculateur de loyer 2026, budget logement net, regle 3 fois le loyer gli, taux d effort logement, budget 50 30 20",
        },
      },
      de: {
        title: "Mietrechner",
        description: "Berechnen Sie Ihre tragbare Warmmiete und Kaltmiete nach der 30-%-Netto-Regel, DACH-Drittelregel, Kreditquote, Kaution (§ 551 BGB) und 50/30/20-Budget.",
        meta: {
          title: "Mietrechner 2026 – Warmmiete, 30-%-Regel & Budget",
          description: "Mietrechner 2026: Prüfen Sie Warmmiete vs. Kaltmiete, 30-%-Netto-Regel, Drittelregel, laufende Kredite, Mietkaution, Indexmiete und 50/30/20-Budget.",
          keywords: "mietrechner 2026, wie viel miete kann ich mir leisten, warmmiete berechnen, 30 prozent regel netto, drittelregel miete, 50 30 20 budget",
        },
      },
    },
    defaultValues: {
      income: 60000,
      effectiveTaxRate: 22,
      monthlyDebts: 300,
      monthlyUtilities: 180,
      targetRent: 1350,
    },
    fields: [
      { id: "income", label: "Annual Household Income", type: "currency", defaultValue: 60000, min: 0 },
      { id: "effectiveTaxRate", label: "Effective Tax Rate (%)", type: "percent", defaultValue: 22, min: 0, max: 65, step: 1 },
      { id: "monthlyDebts", label: "Monthly Debt Payments", type: "currency", defaultValue: 300, min: 0 },
      { id: "monthlyUtilities", label: "Monthly Utilities & Fees", type: "currency", defaultValue: 180, min: 0 },
      { id: "targetRent", label: "Asking Base Rent", type: "currency", defaultValue: 1350, min: 0 },
    ],
    logicModule: "financial"
  },
  {
    slug: "social-security-calculator",
    slugs: {
      en: "social-security-calculator",
      es: "calculadora-de-seguro-social",
      fr: "calculateur-de-securite-sociale",
      de: "sozialversicherungsrechner"
    },
    title: "Social Security Calculator",
    category: "Financial",
    description: "Estimate 2026 US Social Security benefits using official SSA bend points ($1,286/$7,749), $184,500 wage base, 2.8% COLA, Age 62 vs. 67 vs. 70 break-even, 2026 earnings test, and IRS 0%–85% taxation.",
    meta: {
      title: "Social Security Calculator 2026 — 62 vs. 67 vs. 70",
      description: "Free 2026 Social Security Calculator: official 2026 SSA bend points, 2.8% COLA, 184,500 wage cap, Age 62 vs. 67 vs. 70 break-even curve, earnings test & tax.",
      keywords: "social security calculator 2026, 2026 social security cola 2.8, social security break even age 62 67 70, 2026 pia bend points 1286 7749, 2026 earnings test 24480, social security tax 85 percent",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Seguro Social (SSA)",
        description: "Calcula tu pensión del Seguro Social EE. UU. en 2026 con COLA del 2,8%, tope salarial 184.500 USD, punto de equilibrio 62 vs. 67 vs. 70, prueba de ingresos e IRPF.",
        meta: {
          title: "Calculadora Seguro Social 2026 — Pensión y Edad",
          description: "Calcula gratis tu pensión del Seguro Social en 2026: COLA 2,8%, puntos PIA 2026, punto de equilibrio edad 62 vs. 67 vs. 70, límite laboral 24.480 USD e impuestos.",
          keywords: "calculadora seguro social 2026, pension seguro social usa 2026, cola 2.8 2026, jubilarse a los 62 67 o 70, limite ingresos seguro social 24480, impuestos seguro social",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur Sécurité Sociale (Retraite USA)",
        description: "Estimez votre pension Social Security 2026 (COLA 2,8%, plafond 184 500 USD, seuils PIA 2026), seuil de rentabilité 62 vs 67 vs 70 ans et fiscalité IRS.",
        meta: {
          title: "Calculateur Sécurité Sociale 2026 — Retraite USA",
          description: "Calculez gratuitement votre pension Social Security 2026 : COLA 2,8%, plafonds SSA 2026, point mort 62 vs 67 vs 70 ans, plafond d'activité et fiscalité IRS.",
          keywords: "calculateur securite sociale 2026, retraite usa social security, cola 2026 2.8, age 62 67 ou 70 social security, fiscalite pension usa, simulateur retraite americaine",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Sozialversicherung & US-Rentenrechner",
        description: "Berechne 2026 US Social Security Renten (2,8% COLA, 184.500 USD Beitragsbemessung, PIA-Formel 2026), Break-even Alter 62 vs. 67 vs. 70, Zuverdienst & Steuer.",
        meta: {
          title: "Sozialversicherung & Rente Rechner 2026 — 62–70",
          description: "Berechne 2026 gratis US Social Security Rente: 2,8% COLA, 2026 PIA-Grenzen, Break-even Alter 62 vs. 67 vs. 70, Zuverdienstgrenze 24.480 USD & IRS-Steuer.",
          keywords: "sozialversicherungsrechner 2026, us rente social security rechner, rentenalter 62 67 70 break even, social security cola 2026, us rente steuer 85 prozent",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "birthYear", label: "Birth Year", type: "number", defaultValue: 1966 },
      { id: "avgAnnualEarnings", label: "Average Annual Earnings", type: "number", defaultValue: 75000 },
      { id: "yearsWorked", label: "Years Worked (10–35)", type: "number", defaultValue: 35 },
      { id: "claimAge", label: "Claiming Age (62–70)", type: "number", defaultValue: 67 },
      { id: "longevityAge", label: "Life Expectancy Age", type: "number", defaultValue: 88 },
      { id: "otherTaxableIncome", label: "Other Annual Retirement Income", type: "number", defaultValue: 45000 }
    ],
    logicModule: "financial"
  },
  {
    slug: "credit-cards-payoff",
    slugs: {
      en: "credit-cards-payoff",
      es: "pago-tarjetas-de-credito",
      fr: "remboursement-cartes-de-credit",
      de: "kreditkarten-abbezahlen"
    },
    title: "Credit Cards Payoff",
    category: "Financial",
    description: "Calculate your debt-free date, target monthly payoff payment, multi-card Debt Avalanche vs. Snowball savings, and 0% balance transfer breakeven.",
    meta: {
      title: "Credit Card Payoff Calculator 2026 — Debt-Free Date",
      description: "2026 Credit Card Payoff Calculator: find exact debt-free date, target monthly payment, multi-card Avalanche vs. Snowball savings, 0% transfer breakeven & CSV.",
      keywords: "credit card payoff calculator 2026, debt free date calculator, avalanche vs snowball credit cards, 0% balance transfer calculator, credit card interest",
      lastUpdated: "2026-12-24"
    },
    translations: {
      es: {
        title: "Calculadora de Pago de Tarjetas de Crédito",
        description: "Calcula el plazo exacto para liquidar tu tarjeta de crédito, cuota fija objetivo, método avalancha vs. bola de nieve para varias tarjetas y ahorro al refinanciar.",
        meta: {
          title: "Calculadora Pago Tarjeta Crédito 2026 — Cuotas",
          description: "Calculadora de pago de tarjetas de crédito 2026: plazo exacto sin deuda, cuota objetivo, avalancha vs. bola de nieve, transferencia 0% y tabla CSV.",
          keywords: "calculadora pago tarjeta de credito 2026, liquidar tarjeta revolving, cuota tarjeta credito, metodo avalancha bola de nieve, intereses TAE tarjeta"
        }
      },
      fr: {
        title: "Calculateur de Remboursement de Cartes de Crédit",
        description: "Simulez la durée exacte de remboursement, la mensualité cible, la méthode avalanche vs boule de neige multi-cartes, le transfert à 0% et l'export CSV.",
        meta: {
          title: "Remboursement Carte de Crédit 2026 — Calculateur",
          description: "Calculateur de remboursement carte de crédit 2026 : date sans dette, mensualité cible, avalanche vs boule de neige, transfert 0% TAEG et tableau CSV.",
          keywords: "remboursement carte de credit 2026, calculateur credit renouvelable, methode avalanche boule de neige, calcul interets TAEG, solder carte credit"
        }
      },
      de: {
        title: "Kreditkarten-Abzahlungsrechner",
        description: "Berechnen Sie Tilgungsdauer, feste Wunschrate, Lawinen- vs. Schneeball-Methode für mehrere Kreditkarten, Umschuldungs-Ersparnis und Tilgungsplan als CSV.",
        meta: {
          title: "Kreditkarten-Abzahlungsrechner 2026 – Tilgung",
          description: "Kreditkarten-Abzahlungsrechner 2026: Schuldenfrei-Datum, feste Monatsrate, Lawinen- vs. Schneeball-Methode, Ratenkredit-Umschuldung & CSV-Tilgungsplan.",
          keywords: "kreditkarten abzahlungsrechner 2026, kreditkarte abbezahlen, teilzahlung zinsen rechner, lawinen methode schneeball, kreditkarte umschulden"
        }
      }
    },
    defaultValues: {
      balance: 5000,
      aprPct: 21.99,
      monthlyPayment: 175,
      targetMonths: 24,
      extraMonthly: 0
    },
    fields: [
      { id: "balance", label: "Current Card Balance", type: "currency", defaultValue: 5000, min: 0 },
      { id: "aprPct", label: "Annual Interest Rate (APR %)", type: "percent", defaultValue: 21.99, min: 0, max: 100, step: 0.1 },
      { id: "monthlyPayment", label: "Fixed Monthly Payment", type: "currency", defaultValue: 175, min: 0 },
      { id: "targetMonths", label: "Target Payoff Timeline (Months)", type: "number", defaultValue: 24, min: 1, max: 600, step: 1 },
      { id: "extraMonthly", label: "Extra Monthly Payment", type: "currency", defaultValue: 0, min: 0 }
    ],
    logicModule: "financial"
  },
  {
    slug: "scientific-notation-calculator",
    slugs: {
      en: "scientific-notation-calculator",
      es: "calculadora-de-notacion-cientifica",
      de: "wissenschaftliche-schreibweise-rechner",
      fr: "calculatrice-de-notation-scientifique"
    },
    title: "Scientific Notation Calculator",
    category: "Math",
    description: "Convert numbers to scientific notation, e-notation, and perform mathematical operations.",
    meta: {
      title: "Scientific Notation Calculator | Converter & Math",
      description: "Free scientific notation calculator. Convert decimal numbers to scientific e-notation, or perform addition, subtraction, multiplication, and division on scientific notation.",
      keywords: "scientific notation calculator, e notation converter, standard form to scientific notation, scientific notation math",
      lastUpdated: "2025-03-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "half-life-calculator",
    slugs: {
      en: "half-life-calculator",
      es: "calculadora-de-vida-media",
      de: "halbwertszeit-rechner",
      fr: "calculateur-de-demi-vie"
    },
    title: "Half-Life Calculator",
    category: "Math",
    description: "Calculate the remaining quantity, initial quantity, half-life, elapsed time, or decay constant of radioactive isotopes with interactive decay charts and visual atom simulators.",
    meta: {
      title: "Half-Life Calculator | Radioactive Decay & Half-Life Solver",
      description: "Free online Half-Life Calculator. Instantly compute remaining mass, initial amount, elapsed decay time, half-life, or decay constant with step-by-step math and interactive graphs.",
      keywords: "half-life calculator, radioactive decay calculator, exponential decay formula, carbon-14 dating calculator, decay constant calculator, nuclear physics calculator, half life equation solver",
      lastUpdated: "2026-05-25"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "volume-calculator",
    slugs: {
      en: "volume-calculator",
      es: "calculadora-de-volumen",
      de: "volumenrechner",
      fr: "calculateur-de-volume"
    },
    title: "Volume Calculator",
    category: "Math",
    description: "Calculate the volume of 14 different geometric shapes with dynamic SVG diagrams, unit conversions, presets, and step-by-step solutions.",
    meta: {
      title: "Volume Calculator | Calculate 3D Shapes Volume",
      description: "Free online volume calculator. Easily compute the volume of a cylinder, sphere, cone, cube, capsule, frustum, and other 3D shapes with conversions.",
      keywords: "volume calculator, calculate volume, cylinder volume formula, sphere volume calculator, cone volume equation, cube volume, tank volume, geometry tools",
      lastUpdated: "2026-05-25"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "percent-error-calculator",
    slugs: {
      en: "percent-error-calculator",
      es: "calculadora-de-error-porcentual",
      de: "prozentualer-fehler-rechner",
      fr: "calculateur-d-erreur-pourcentage"
    },
    title: "Percent Error Calculator",
    category: "Math",
    description: "Calculate percent error, absolute error, and relative error between experimental and theoretical values with detailed steps and charts.",
    meta: {
      title: "Percent Error Calculator | Calculate Measurement Accuracy",
      description: "Free online percent error calculator. Compute absolute error, relative error, percent difference, and percentage deviation with formulas and steps.",
      keywords: "percent error calculator, how to calculate percent error, absolute error formula, relative error equation, percent difference, experimental error, physics lab tools, chemistry measurements, accuracy vs precision",
      lastUpdated: "2026-05-25"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "statistics-calculator",
    slugs: {
      en: "statistics-calculator",
      es: "calculadora-estadistica",
      de: "statistik-rechner",
      fr: "calculatrice-statistique"
    },
    title: "Statistics Calculator",
    category: "Math",
    description: "Calculate mean, median, mode, variance, standard deviation, quartiles, skewness, and more.",
    meta: {
      title: "Statistics Calculator | Mean, Variance, Std Dev",
      description: "Powerful statistics calculator with step-by-step solutions, box plots, histograms, and normal distribution charts.",
      keywords: "statistics calculator, mean median mode, standard deviation calculator, variance, step by step stats",
      lastUpdated: "2025-01-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "fraction-calculator",
    slugs: {
      en: "fraction-calculator",
      es: "calculadora-de-fracciones",
      de: "bruchrechner",
      fr: "calculatrice-de-fractions"
    },
    title: "Fraction Calculator",
    category: "Math",
    description: "Add, subtract, multiply, and divide fractions easily. Includes mixed numbers and simplification.",
    meta: {
      title: "Fraction Calculator | Add, Subtract & Multiply Fractions",
      description: "Free online fraction calculator. Easily solve fraction problems, simplify mixed numbers, and find common denominators.",
      keywords: "fraction calculator, add fractions, multiply fractions, simplify fractions, common denominator, mixed numbers",
      lastUpdated: "2025-01-01"
    },
    fields: [], // Handled by custom view
    logicModule: "math"
  },
  {
    slug: "age-calculator",
    slugs: {
      en: "age-calculator",
      es: "calculadora-de-edad",
      de: "alter-rechner",
      fr: "calculatrice-age"
    },
    title: "Age Calculator",
    category: "Other",
    description: "Calculate exact chronological age from date of birth (DOB) in years, months, weeks, days & live seconds, plus birthday countdown, child months, milestones & age difference.",
    meta: {
      title: "Age Calculator by Date of Birth (DOB) — Exact Age",
      description: "Free Age Calculator by Date of Birth (DOB): find exact age in years, months, weeks, days & live seconds, birthday countdown, child months & age difference.",
      keywords: "age calculator, age calculator by date of birth, age calculator dob, exact chronological age, age calculator of child, age difference calculator, birthday countdown, how old am i, months to years calculator",
      lastUpdated: "2026-12-13"
    },
    fields: [
      { id: "birthYear", label: "Birth Year", type: "number", defaultValue: 1990, min: 1900, max: 2100 },
      { id: "birthMonth", label: "Birth Month", type: "number", defaultValue: 1, min: 1, max: 12 },
      { id: "birthDay", label: "Birth Day", type: "number", defaultValue: 1, min: 1, max: 31 },
      { id: "targetYear", label: "Target Year", type: "number", defaultValue: 2026, min: 1900, max: 2200 }
    ],
    logicModule: "time",
    seoContent: `
## Why Date Formatting Breaks the Internet

If you've ever tried to sign up for a service online and input your birthday, you might have received an error telling you your date is completely invalid—or worse, it accepted the date but swapped the days and months! 

This is the classic **MM/DD/YYYY vs DD/MM/YYYY** problem.

### Global Localization at the Engine Level
Americans process dates by Month, then Day. Almost the entire rest of the human population processes dates strictly by Day, then Month. Trying to execute backend calculations (like chronological age computation) on a raw string like \`04/05/1990\` is an architectural disaster waiting to happen. Is the user in Germany meaning May 4th, or is the user in Texas meaning April 5th?

### How Nexus Calculator Fixes This
To engineer a flawless cross-border data transfer:
1. **Intl.DateTimeFormat API**: Under the hood, this Age Calculator identifies your current browser locale immediately. 
2. **Abstracted Execution**: The backend math relies purely on mathematical ISO UTC timestamps. It never sees a \`/\` or a \`-\`.
3. **Region-Rendered Views**: The UI you interact with directly wraps the internal UTC engine into your home country's specific date format dynamically using the \`react-day-picker\` localization schema injection.
    `
  },
  {
    slug: "auto-loan-calculator",
    slugs: {
      en: "auto-loan-calculator",
      es: "calculadora-prestamo-auto",
      de: "autokreditrechner",
      fr: "calculatrice-pret-auto"
    },
    title: "Auto Loan Calculator",
    category: "Financial",
    description: "Calculate out-the-door car payments with state sales tax, trade-in tax credit, negative equity, 36–84 month comparisons, affordability, rebate vs. 0% APR, and CSV amortization.",
    meta: {
      title: "Auto Loan Calculator 2026: OTD, Tax & Trade-In",
      description: "Free 2026 auto loan calculator with sales tax, trade-in credit, negative equity, reverse affordability, rebate vs. 0% APR, 36–84 mo terms & CSV export.",
      keywords: "auto loan calculator 2026, car payment calculator, out the door car loan, sales tax trade in credit, rebate vs 0 apr, auto amortization",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Préstamo de Auto",
        description: "Calcula cuotas llave en mano con impuestos, crédito por intercambio, capital negativo, asequibilidad inversa, bono efectivo vs. 0% APR y comparativa 36–84 meses.",
        meta: {
          title: "Calculadora Préstamo Auto 2026: Cuota e Imp.",
          description: "Calcula cuotas de préstamo automotriz 2026 con impuestos, intercambio, saldo negativo, asequibilidad inversa, bono efectivo vs. 0% APR y tabla 36–84 meses.",
          keywords: "calculadora prestamo auto 2026, cuota coche impuestos, bono efectivo vs 0 apr, intercambio vehiculo, tabla amortizacion auto",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice de Prêt Auto",
        description: "Calculez vos mensualités auto clé en main avec taxes, reprise, solde négatif, budget maximal inversé, remise cash vs. TAEG promo et tableau comparatif 36–84 mois.",
        meta: {
          title: "Calculatrice Prêt Auto 2026 : Mensualité & TAEG",
          description: "Simulez votre prêt auto 2026 : prix clé en main, taxe, reprise, budget maximum, duel remise cash vs. TAEG promo 0 %, comparatif 36–84 mois et export CSV.",
          keywords: "calculatrice pret auto 2026, mensualite credit voiture, reprise vehicule, remise cash vs taeg 0, tableau amortissement auto",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Autokreditrechner",
        description: "Berechnen Sie Autokredit-Raten inkl. Steuern, Inzahlungnahme, Restschuld-Übertrag, Maximalbudget, Bar-Rabatt vs. Aktionszins und 36–84 Monats-Laufzeiten.",
        meta: {
          title: "Autokreditrechner 2026: Rate, Zinsen & Tausch",
          description: "Kostenloser Autokreditrechner 2026: Monatsrate, Steuern, Inzahlungnahme, Maximalbudget, Bar-Rabatt vs. 0 %-Aktionszins, 36–84 Monate & Tilgungsplan CSV.",
          keywords: "autokreditrechner 2026, kfz kredit berechnen, bar rabatt vs 0 prozent finanzierung, inzahlungnahme autokredit, tilgungsplan auto",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "vehiclePrice", label: "Vehicle Price", type: "currency", defaultValue: 38000, min: 0, step: 500 },
      { id: "downPayment", label: "Down Payment", type: "currency", defaultValue: 5000, min: 0, step: 500 },
      { id: "tradeInValue", label: "Trade-In Value", type: "currency", defaultValue: 8000, min: 0, step: 500 },
      { id: "loanTerm", label: "Loan Term (Months)", type: "number", defaultValue: 60, min: 12, max: 84, step: 12 },
      { id: "interestRate", label: "Interest Rate (APR %)", type: "percent", defaultValue: 6.49, min: 0, max: 35, step: 0.05 },
      { id: "salesTaxRate", label: "Sales Tax Rate (%)", type: "percent", defaultValue: 7, min: 0, max: 25, step: 0.25 },
      { id: "extraMonthlyPayment", label: "Extra Monthly Payment", type: "currency", defaultValue: 100, min: 0, step: 25 },
    ],
    logicModule: "financial"
  },
  {
    slug: "payment-calculator",
    slugs: {
      en: "payment-calculator",
      es: "calculadora-de-pagos",
      de: "zahlungsrechner",
      fr: "calculatrice-de-paiement"
    },
    title: "Payment Calculator",
    category: "Financial",
    description: "Calculate fixed monthly loan payments, inverse payoff duration from a target budget, biweekly acceleration savings, Canadian semi-annual compounding, and CSV amortization schedules.",
    meta: {
      title: "Payment Calculator 2026 — Monthly Loan & Payoff",
      description: "2026 Payment Calculator: compute exact monthly loan payments, fixed-payment payoff time, biweekly acceleration savings, Canadian semi-annual compounding & CSV.",
      keywords: "payment calculator 2026, monthly payment calculator, loan payment calculator, fixed payment payoff, biweekly payment calculator, amortization schedule",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Pagos",
        description: "Calcula cuotas mensuales fijas, el plazo exacto para una cuota objetivo, el ahorro de pagos quincenales, amortización anticipada y cuadro de amortización CSV.",
        meta: {
          title: "Calculadora de Pagos 2026 — Cuota y Amortización",
          description: "Calculadora de pagos 2026: cuota mensual fija, cálculo inverso de plazo por presupuesto, pagos quincenales acelerados, abonos a capital y cuadro CSV.",
          keywords: "calculadora de pagos 2026, calcular cuota mensual, pago mensual prestamo, plazo por cuota fija, pagos quincenales, cuadro amortizacion",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Paiement",
        description: "Estimez votre mensualité fixe, la durée exacte pour un budget mensuel cible, le gain du paiement bi-hebdomadaire, la capitalisation canadienne et l'export CSV.",
        meta: {
          title: "Calculatrice de Paiement 2026 — Mensualité Prêt",
          description: "Calculatrice de paiement 2026 : mensualité fixe ou taux 0% (PTZ), durée pour budget fixe, paiement accéléré 2 semaines, capitalisation canadienne et CSV.",
          keywords: "calculatrice de paiement 2026, calcul mensualite pret, paiement mensuel fixe, paiement bihebdomadaire, capitalisation semestrielle canada, tableau amortissement",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Zahlungsrechner",
        description: "Berechnen Sie konstante Monatsraten, exakte Tilgungsdauer bei Wunschrate, Zinsersparnis durch Sondertilgung oder 14-tägige Zahlung sowie den CSV-Tilgungsplan.",
        meta: {
          title: "Zahlungsrechner 2026 – Kreditrate & Zinskosten",
          description: "Zahlungsrechner 2026: exakte Monatsrate, Laufzeit bei Wunschrate, Sondertilgung (§ 502 BGB), 14-Tage-Beschleuniger, Laufzeitvergleich & CSV-Tilgungsplan.",
          keywords: "zahlungsrechner 2026, kreditrate berechnen, annuitaetenrechner, wunschrate laufzeit, sondertilgung rechner, tilgungsplan csv",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      loanAmount: 20000,
      downPayment: 0,
      annualRatePct: 6.5,
      termMonths: 60,
      extraMonthlyPayment: 0,
    },
    fields: [
      { id: "loanAmount", label: "Loan or Purchase Amount", type: "currency", defaultValue: 20000, min: 100 },
      { id: "downPayment", label: "Down Payment", type: "currency", defaultValue: 0, min: 0 },
      { id: "annualRatePct", label: "Annual Interest Rate (%)", type: "percent", defaultValue: 6.5, min: 0, max: 60 },
      { id: "termMonths", label: "Loan Term (Months)", type: "number", defaultValue: 60, min: 1, max: 480 },
      { id: "extraMonthlyPayment", label: "Extra Monthly Principal", type: "currency", defaultValue: 0, min: 0 },
      { id: "oneTimePrepayment", label: "One-Time Lump Prepayment", type: "currency", defaultValue: 0, min: 0 },
      { id: "compoundingMode", label: "Compounding Convention", type: "select", defaultValue: "monthly", options: [{ label: "Monthly (US / EU Standard)", value: "monthly" }, { label: "Canadian Semi-Annual", value: "canadian_semiannual" }] },
    ],
    logicModule: "financial"
  },
  {
    slug: "interest-calculator",
    slugs: {
      en: "interest-calculator",
      es: "calculadora-de-interes",
      de: "zinsrechner",
      fr: "calculatrice-interets"
    },
    title: "Interest Calculator",
    category: "Financial",
    description: "Calculate simple, compound, and continuous interest with recurring deposits, 30/360 or Act/365 days, EAR/APY conversion, taxes, inflation, and CSV schedules.",
    meta: {
      title: "Interest Calculator 2026 — Compound & Simple Growth",
      description: "2026 Interest Calculator: compute simple, compound (daily/monthly/annual), and continuous interest with recurring deposits, tax, inflation, 7-mode matrix & CSV.",
      keywords: "interest calculator, compound interest calculator, simple interest calculator, continuous compounding, effective annual rate apy, 2026 interest schedule",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Interés",
        description: "Calcula interés simple, compuesto y continuo con aportes mensuales o anuales, días Act/365 o 30/360, TAE efectiva, impuestos, inflación y tabla CSV.",
        meta: {
          title: "Calculadora de Interés 2026 — Simple y Compuesto",
          description: "Calculadora de interés 2026: simula interés simple, compuesto y continuo con aportes periódicos, TAE efectiva, impuestos, inflación y matriz de 7 modos.",
          keywords: "calculadora de interes 2026, interes compuesto, interes simple, capitalizacion continua, calcular tae tea",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice d'Intérêts",
        description: "Calculez vos intérêts simples, composés (annuels à quotidiens) et continus avec versements réguliers, base 30/360, taux effectif, fiscalité et inflation.",
        meta: {
          title: "Calculatrice d'Intérêts 2026 — Simple et Composé",
          description: "Calculatrice d'intérêts 2026 : comparez 7 modes de capitalisation, ajoutez des versements mensuels, appliquez fiscalité et inflation et exportez en CSV.",
          keywords: "calculatrice interets 2026, interet compose, interet simple, capitalisation continue, taux effectif annuel",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Zinsrechner",
        description: "Berechnen Sie einfache Zinsen, Zinseszins und stetige Verzinsung mit Sparplan, deutscher 30/360-Zinsmethode, Effektivzins, Steuer, Inflation und CSV-Plan.",
        meta: {
          title: "Zinsrechner 2026 – Zinseszins, Sparplan & Steuer",
          description: "Zinsrechner 2026: Berechnen Sie einfache Zinsen, Zinseszins, Sparplanraten, 30/360-Zinstage, Steuerabzug, Inflation und vergleichen Sie alle 7 Zinsmodi.",
          keywords: "zinsrechner 2026, zinseszinsrechner, zinsen berechnen, sparplan rechner, 30/360 zinsmethode, effektivzins",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      principal: 10000,
      monthlyContribution: 100,
      interestRate: 5,
      years: 10,
      taxRate: 0,
    },
    fields: [
      { id: "principal", label: "Principal Amount", type: "currency", defaultValue: 10000, min: 0 },
      { id: "monthlyContribution", label: "Monthly Contribution", type: "currency", defaultValue: 100, min: 0 },
      { id: "annualContribution", label: "Annual Contribution", type: "currency", defaultValue: 0, min: 0 },
      { id: "interestRate", label: "Annual Interest Rate (%)", type: "percent", defaultValue: 5, min: 0, max: 100, step: 0.1 },
      { id: "years", label: "Time Period (Years)", type: "years", defaultValue: 10, min: 1, max: 100, step: 1 },
      { id: "taxRate", label: "Tax Rate on Interest (%)", type: "percent", defaultValue: 0, min: 0, max: 60, step: 0.5 },
      { id: "inflationRatePct", label: "Annual Inflation (%)", type: "percent", defaultValue: 2.5, min: 0, max: 30, step: 0.1 },
    ],
    logicModule: "financial"
  },
  {
    slug: "mortgage-calculator",
    slugs: {
      en: "mortgage-calculator",
      es: "calculadora-de-hipotecas",
      de: "hypothekenrechner",
      fr: "calculatrice-hypothecaire"
    },
    title: "Mortgage Calculator",
    category: "Financial",
    description: "Calculate monthly mortgage PITI payments, automatic 78% LTV PMI drop-off, cash to close, 15/20/30-year comparisons, extra payment & biweekly savings, and amortization CSV.",
    meta: {
      title: "Mortgage Calculator 2026: Monthly PITI, PMI & Payoff",
      description: "Free 2026 Mortgage Calculator: estimate monthly PITI, auto-drop PMI at 78% LTV, closing costs, 15/20/30-yr & biweekly savings, rate stress tests, and CSV.",
      keywords: "mortgage calculator 2026, monthly mortgage payment piti, pmi auto drop 78 ltv, 15 vs 30 year mortgage, biweekly mortgage payoff, amortization schedule csv",
      lastUpdated: "2026-12-25"
    },
    fields: [
      { id: "homePrice", label: "Home Price", type: "currency", defaultValue: 425000, unit: "$", min: 10000, step: 5000 },
      { id: "downPayment", label: "Down Payment", type: "currency", defaultValue: 85000, unit: "$", min: 0, step: 1000 },
      { id: "loanTerm", label: "Loan Term (Years)", type: "number", defaultValue: 30, min: 5, max: 40, step: 5 },
      { id: "interestRate", label: "Interest Rate (%)", type: "percent", defaultValue: 6.35, unit: "%", min: 0, max: 20, step: 0.05 },
      { id: "propertyTax", label: "Annual Property Tax", type: "currency", defaultValue: 4888, unit: "$", min: 0 },
      { id: "homeInsurance", label: "Annual Home Insurance", type: "currency", defaultValue: 1800, unit: "$", min: 0 },
      { id: "hoaFees", label: "Monthly HOA Fees", type: "currency", defaultValue: 150, unit: "$", min: 0 }
    ],
    logicModule: "financial",
    translations: {
      es: {
        title: "Calculadora de Hipotecas",
        description: "Calcula tu cuota hipotecaria 2026 con capital, intereses, IBI, seguro, comunidad, gastos ITP, comparativa 15/20/30 años, amortización anticipada y cuadro en CSV.",
        meta: {
          title: "Calculadora de Hipotecas 2026: Cuota, IBI y Plazos",
          description: "Calculadora gratuita 2026 de hipotecas: simula cuota mensual, IBI, seguro, comunidad, gastos ITP, comparativa 15/20/30 años, amortización anticipada y CSV.",
          keywords: "calculadora de hipotecas 2026, simulador hipoteca fija, cuota mensual hipoteca, gastos itp compra vivienda, cuadro amortizacion hipoteca",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice Hypothécaire",
        description: "Calculez votre mensualité de crédit immobilier 2026 (capital, intérêts, taxe foncière, assurance, frais de notaire), comparatif 15/20/30 ans, remboursement anticipé et CSV.",
        meta: {
          title: "Calculatrice Hypothécaire 2026 : Mensualité & Prêt",
          description: "Calculatrice gratuite 2026 de crédit immobilier : mensualité, taxe foncière, assurance, frais de notaire, comparatif 15/20/30 ans, remboursement anticipé et CSV.",
          keywords: "calculatrice hypothecaire 2026, simulateur credit immobilier, mensualite pret 25 ans hcsf, frais de notaire, tableau amortissement",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Hypothekenrechner",
        description: "Berechnen Sie Ihre Baufinanzierung 2026 mit Monatsrate, Tilgungsplan, Kaufnebenkosten, Grundsteuer, Hausgeld, Sondertilgung sowie 15/20/30-Jahres-Vergleich als CSV.",
        meta: {
          title: "Hypothekenrechner 2026: Rate, Tilgung & Nebenkosten",
          description: "Kostenloser 2026 Hypothekenrechner: Baufinanzierungs-Rate, Tilgungsplan, Kaufnebenkosten, Hausgeld, Sondertilgung, 15/20/30-Jahres-Vergleich & CSV-Export.",
          keywords: "hypothekenrechner 2026, baufinanzierung rechner, tilgungsplan pdf csv, kaufnebenkosten berechnen, sondertilgung zinsersparnis",
          lastUpdated: "2026-12-25"
        }
      }
    }
  },
  {
    slug: "canadian-mortgage-calculator",
    slugs: {
      en: "canadian-mortgage-calculator",
      es: "calculadora-de-hipotecas-canadiense",
      de: "kanadischer-hypothekenrechner",
      fr: "calculatrice-hypothecaire-canadienne"
    },
    title: "Canadian Mortgage Calculator",
    category: "Financial",
    description: "Calculate Canadian mortgage payments with Bank Act semi-annual compounding, CMHC default insurance & PST, OSFI B-20 stress test, provincial land transfer tax, accelerated biweekly savings, and 5-year renewal balance.",
    meta: {
      title: "Canada Mortgage Calculator 2026: CMHC & B-20 Test",
      description: "Free 2026 Canadian mortgage calculator with semi-annual compounding, CMHC insurance & PST, OSFI B-20 stress test, provincial LTT, and accelerated biweekly savings.",
      keywords: "canadian mortgage calculator 2026, semi-annual compounding mortgage canada, cmhc insurance calculator, osfi b-20 stress test, accelerated biweekly mortgage canada, ontario quebec bc alberta land transfer tax",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Hipotecas de Canadá",
        description: "Calcula pagos hipotecarios en Canadá con capitalización semestral legal, seguro CMHC e impuestos provinciales, prueba de estrés OSFI B-20, impuesto de transferencia y pagos quincenales acelerados.",
        meta: {
          title: "Hipoteca Canadá 2026: Semestral, CMHC y Stress Test",
          description: "Calculadora hipotecaria de Canadá 2026 con capitalización semestral, seguro CMHC e impuestos provinciales, prueba de estrés OSFI B-20 y pagos quincenales.",
          keywords: "calculadora hipoteca canada 2026, capitalizacion semestral canada, seguro cmhc hipoteca, prueba de estres osfi b-20, pagos quincenales acelerados canada",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice Hypothécaire Canadienne",
        description: "Calculez votre prêt hypothécaire au Canada avec capitalisation semestrielle, assurance prêt SCHL et TVQ/PST, test de résistance BSIF B-20, taxe de bienvenue, paiements accélérés et solde au renouvellement.",
        meta: {
          title: "Hypothèque Canada 2026 : SCHL, Stress Test & Taux",
          description: "Calculatrice hypothécaire Canada 2026 avec capitalisation semestrielle, prime SCHL et TVQ, test de résistance BSIF B-20, taxe de bienvenue et paiements accélérés.",
          keywords: "calculatrice hypothecaire canada 2026, calcul hypotheque quebec schl, capitalisation semestrielle hypotheque, test de resistance bsif b-20, taxe de bienvenue, paiement bimensuel accelere",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Kanadischer Hypothekenrechner",
        description: "Berechnen Sie kanadische Hypotheken mit gesetzlicher halbjährlicher Verzinsung, CMHC-Versicherung & PST, OSFI-B-20-Stresstest, Grunderwerbsteuer, beschleunigter Tilgung und Restschuld bei Verlängerung.",
        meta: {
          title: "Hypothekenrechner Kanada 2026: CMHC & Stresstest",
          description: "Kanadischer Hypothekenrechner 2026 mit halbjährlicher Verzinsung, CMHC-Versicherung, OSFI-B-20-Stresstest, Grunderwerbsteuer und beschleunigten Tilgungsplänen.",
          keywords: "kanadischer hypothekenrechner 2026, halbjaehrliche verzinsung kanada, cmhc hypothekenversicherung, osfi b-20 stresstest, grunderwerbsteuer ontario bc quebec alberta",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      {
        id: "homePrice",
        label: "Home Price (CAD)",
        type: "currency",
        defaultValue: 750000,
        min: 0,
        step: 5000,
      },
      {
        id: "downPayment",
        label: "Down Payment (CAD)",
        type: "currency",
        defaultValue: 75000,
        min: 0,
        step: 1000,
      },
      {
        id: "loanTerm",
        label: "Amortization Period (Years)",
        type: "number",
        defaultValue: 25,
        min: 5,
        max: 30,
        step: 1,
      },
      {
        id: "interestRate",
        label: "Contract Interest Rate (%)",
        type: "percent",
        defaultValue: 4.49,
        min: 0,
        max: 25,
        step: 0.05,
      },
      {
        id: "propertyTax",
        label: "Annual Property Tax (CAD)",
        type: "currency",
        defaultValue: 6375,
      },
      {
        id: "homeInsurance",
        label: "Monthly Heating & Condo Fees (CAD)",
        type: "currency",
        defaultValue: 250,
      },
      {
        id: "hoaFees",
        label: "Mortgage Term (Years)",
        type: "number",
        defaultValue: 5,
        min: 1,
        max: 10,
        step: 1,
      },
    ],
    logicModule: "financial",
  },
  {
    slug: "student-loan-calculator",
    slugs: {
      en: "student-loan-calculator",
      es: "calculadora-prestamos-estudiantiles",
      de: "studienkredit-rechner",
      fr: "calculatrice-pret-etudiant"
    },
    title: "Student Loan Calculator",
    category: "Financial",
    description: "Calculate student loan payments with 2026–2027 Federal Direct rates (6.52% / 8.07% / 9.07%), grace/deferment capitalization, extra payments, Avalanche vs. Snowball, and refinancing.",
    meta: {
      title: "Student Loan Calculator 2026 — Payoff & 6.52%",
      description: "2026 Student Loan Calculator: 2026–2027 Federal rates (6.52%/8.07%/9.07%), grace capitalization, extra payments, Avalanche vs. Snowball, IDR, refinance & CSV.",
      keywords: "student loan calculator 2026, federal student loan rates 2026 2027 6.52, student loan payoff calculator, grace period capitalization, avalanche vs snowball",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Préstamos Estudiantiles",
        description: "Calcula cuotas de préstamos universitarios, capitalización en carencia, pagos extra al capital, estrategia avalancha vs. bola de nieve, refinanciación y exportación CSV.",
        meta: {
          title: "Préstamos Estudiantiles 2026 — Cuota y Carencia",
          description: "Calculadora de préstamos estudiantiles 2026: cuota mensual, capitalización durante la carencia, abonos extra, avalancha vs. bola de nieve, refinanciación y CSV.",
          keywords: "calculadora prestamos estudiantiles 2026, cuota credito universitario, periodo de carencia intereses, amortizacion prestamo estudiante, avalancha bola de nieve",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice de Prêt Étudiant",
        description: "Simulez votre prêt étudiant : mensualités, différé partiel ou total (capitalisation), remboursements anticipés, stratégie avalanche vs boule de neige et export CSV.",
        meta: {
          title: "Prêt Étudiant 2026 — Mensualités & Différé",
          description: "Calculatrice prêt étudiant 2026 : mensualités, comparaison différé partiel vs total, capitalisation d'intérêts, remboursement anticipé, multi-prêts & CSV.",
          keywords: "calculatrice pret etudiant 2026, simulation credit etudiant, differe partiel ou total, pret etudiant garanti etat, remboursement anticipe pret etudiant",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Studienkredit-Rechner (KfW & BAföG)",
        description: "Berechnen Sie Studienkredit-Raten, Zinsaufschub in der Karenzzeit, Sondertilgungen, Umschuldung und vergleichen Sie KfW-Darlehen mit der BAföG-Obergrenze (10.010 €).",
        meta: {
          title: "Studienkredit Rechner 2026 — KfW, BAföG & Rate",
          description: "Studienkredit Rechner 2026: Monatsrate, Karenzzeit-Kapitalisierung (KfW), Sondertilgung, BAföG-Vergleich (10.010 € Deckel), Multi-Kredit-Tilgung & CSV-Export.",
          keywords: "studienkredit rechner 2026, kfw studienkredit rechner, bafoeg rueckzahlung 10010, karenzzeit zinsaufschub, sondertilgung studienkredit",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "principal", label: "Student Loan Principal", type: "currency", defaultValue: 35000, min: 100 },
      { id: "annualRatePct", label: "Annual Interest Rate (%)", type: "percent", defaultValue: 6.52, min: 0, max: 25, step: 0.05 },
      { id: "repaymentYears", label: "Repayment Term (Years)", type: "years", defaultValue: 10, min: 1, max: 30 },
      { id: "defermentMonths", label: "Grace / Deferment Period (Months)", type: "number", defaultValue: 6, min: 0, max: 72 },
      { id: "extraMonthlyPayment", label: "Extra Monthly Payment", type: "currency", defaultValue: 100, min: 0 },
      { id: "annualLumpSum", label: "Annual Lump-Sum Prepayment", type: "currency", defaultValue: 0, min: 0 }
    ],
    logicModule: "financial"
  },
  {
    slug: "loan-calculator",
    slugs: {
      en: "loan-calculator",
      es: "calculadora-de-prestamos",
      de: "kreditrechner",
      fr: "calculatrice-de-pret"
    },
    title: "Loan Calculator",
    category: "Financial",
    description: "Calculate amortized monthly or biweekly loan payments, True Effective APR with origination fees, extra-principal savings, deferred lump-sum loans, zero-coupon bonds, and CSV.",
    meta: {
      title: "Loan Calculator 2026: Monthly Payment, APR & Terms",
      description: "Free 2026 Loan Calculator: compute monthly or biweekly payments, True Effective APR with origination fees, extra-payment savings, deferred & bond loans, and CSV.",
      keywords: "loan calculator 2026, monthly loan payment, true apr with origination fee, deferred payment loan, zero coupon bond calculator, amortization schedule csv",
      lastUpdated: "2026-12-25"
    },
    fields: [
      { id: "loanAmount", label: "Loan Amount", type: "currency", defaultValue: 25000, unit: "$", min: 100 },
      { id: "termYears", label: "Loan Term (Years)", type: "number", defaultValue: 5, min: 0, max: 40 },
      { id: "termMonths", label: "Additional Months", type: "number", defaultValue: 0, min: 0, max: 11 },
      { id: "nominalRatePct", label: "Nominal Interest Rate (%)", type: "percent", defaultValue: 8.5, unit: "%", min: 0, max: 50 },
      { id: "originationFeePct", label: "Origination Fee (%)", type: "percent", defaultValue: 2.0, unit: "%", min: 0, max: 15 },
      { id: "extraPerPayment", label: "Extra Principal Payment", type: "currency", defaultValue: 0, unit: "$", min: 0 },
      { id: "payFreq", label: "Payments Per Year", type: "number", defaultValue: 12, min: 12, max: 52 }
    ],
    logicModule: "financial",
    translations: {
      es: {
        title: "Calculadora de Préstamos",
        description: "Calcula cuotas de préstamos amortizables, TAE real con comisión de apertura, amortización anticipada, préstamos de pago diferido, bonos cupón cero y cuadro anual CSV.",
        meta: {
          title: "Calculadora de Préstamos 2026: Cuota, TAE y Plazo",
          description: "Calculadora gratuita 2026 de préstamos: calcula cuota mensual o quincenal, TAE real con comisión de apertura, amortización anticipada, pago diferido, bonos y CSV.",
          keywords: "calculadora de prestamos 2026, simulador prestamo personal, calcular tae comision apertura, cuadro amortizacion prestamo, prestamo diferido",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculatrice de Prêt",
        description: "Calculez vos mensualités de prêt amortissable, votre TAEG réel avec frais de dossier, remboursement anticipé, crédit in fine, obligation zéro-coupon et tableau CSV.",
        meta: {
          title: "Calculatrice de Prêt 2026 : Mensualité, TAEG & Coût",
          description: "Calculatrice gratuite 2026 de prêt : mensualité, TAEG réel avec frais de dossier, remboursement anticipé, crédit in fine, obligation zéro-coupon et tableau CSV.",
          keywords: "calculatrice de pret 2026, simulateur credit amortissable, calcul taeg frais de dossier, pret in fine, tableau amortissement csv",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Kreditrechner",
        description: "Berechnen Sie Ratenkredit, echten Effektivzins inkl. Gebühren, Sondertilgung, endfälligen Kredit, Nullkuponanleihe und den jährlichen Tilgungsplan als CSV-Export.",
        meta: {
          title: "Kreditrechner 2026: Rate, Effektivzins & Tilgung",
          description: "Kostenloser 2026 Kreditrechner: Monatsrate, echter Effektivzins inkl. Gebühren, Sondertilgung, endfälliger Kredit, Nullkuponanleihe und Tilgungsplan als CSV.",
          keywords: "kreditrechner 2026, ratenkredit berechnen, effektivzins vs sollzins, tilgungsplan csv, endfaelliger kredit, sondertilgung",
          lastUpdated: "2026-12-25"
        }
      }
    }
  },
  {
    slug: "bmi-calculator",
    slugs: {
      en: "bmi-calculator",
      es: "calculadora-de-imc",
      de: "bmi-rechner",
      fr: "calculatrice-imc"
    },
    title: "BMI Calculator",
    category: "Health & Fitness",
    description: "Calculate your Body Mass Index (BMI) for adults (WHO Global & Asian-Pacific) and children/teens (CDC 2000 percentiles, ages 2–19) in kg/cm or lbs/ft-in.",
    meta: {
      title: "BMI Calculator — Adults, Kids, Men & Women (kg / lbs)",
      description: "Free BMI Calculator for men, women & kids (ages 2–19). Instant Metric (kg/cm) & Imperial (lbs/ft) WHO categories, CDC percentiles, healthy weight & WHtR.",
      keywords: "bmi calculator, body mass index calculator, bmi calculator kg with age, bmi calculator for women, bmi calculator for men, kids bmi percentile, healthy weight range, waist to height ratio",
      lastUpdated: "2026-12-13"
    },
    fields: [
      {
        id: "weightKg",
        label: "Weight (kg)",
        type: "number",
        defaultValue: 70,
        min: 10,
        max: 400,
        step: 0.1,
        unit: "kg",
        helpText: "Body weight in kilograms (switchable to pounds inside the calculator)"
      },
      {
        id: "heightCm",
        label: "Height (cm)",
        type: "number",
        defaultValue: 175,
        min: 40,
        max: 280,
        step: 0.5,
        unit: "cm",
        helpText: "Standing height in centimeters (switchable to feet and inches)"
      },
      {
        id: "age",
        label: "Age (Years)",
        type: "number",
        defaultValue: 28,
        min: 2,
        max: 120,
        step: 1,
        unit: "yrs",
        helpText: "Ages 2–19 automatically activate official CDC 2000 BMI-for-Age percentiles"
      },
      {
        id: "gender",
        label: "Biological Sex",
        type: "select",
        defaultValue: "male",
        options: [
          { label: "Male", value: "male" },
          { label: "Female", value: "female" }
        ],
        helpText: "Used for CDC pediatric growth percentiles and Deurenberg body fat estimation"
      }
    ],
    logicModule: "health",
    seoContent: `
## Understanding Body Mass Index (BMI)

Body Mass Index (BMI) is the standardized clinical screening ratio of body weight to height squared, maintained by the World Health Organization (WHO) for adults and paired with age- and sex-specific CDC 2000 growth percentiles for children and teens aged 2 to 19.

### The BMI Formula
- **Metric:** \`BMI = Weight (kg) / Height (m)²\`
- **Imperial:** \`BMI = 703 × Weight (lbs) / Height (inches)²\`
- **Oxford / New BMI (Height-Adjusted):** \`New BMI = 1.3 × Weight (kg) / Height (m)^2.5\`
    `,
  },
  // DUPLICATE REMOVED: student-loan-calculator was defined twice in this array.
  // The canonical entry with full seoContent is kept above (first occurrence).
  {
    slug: "depreciation-calculator",
    slugs: {
      en: "depreciation-calculator",
      es: "calculadora-depreciacion",
      de: "abschreibungsrechner",
      fr: "calculateur-amortissement"
    },
    title: "Depreciation Calculator",
    category: "Financial",
    description: "Calculate 2026 asset depreciation: Straight-Line, 200% DDB with switch, SYD, IRS MACRS, OBBBA 100% Bonus & Section 179, Tax-Shield NPV & CSV.",
    meta: {
      title: "Depreciation Calculator 2026: MACRS, Sec 179 & SL",
      description: "Calculate 2026 asset depreciation: Straight-Line, 200% DDB with switch, SYD, IRS MACRS, OBBBA 100% Bonus & Section 179, Tax-Shield NPV & CSV.",
      keywords: "depreciation calculator 2026, macrs depreciation calculator, section 179 limit 2026, 100 percent bonus depreciation obbba, double declining balance switch, tax shield npv",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Depreciación y Amortización",
        description: "Calcula la depreciación 2026: método lineal, doble decreciente con cambio óptimo, SYD, tablas AEAT LIS Art. 12, Pyme 2x, VAN escudo fiscal y CSV.",
        meta: {
          title: "Calculadora Depreciación 2026: Lineal, LIS y VNC",
          description: "Calcula la depreciación 2026: método lineal, doble decreciente con cambio óptimo, SYD, tablas AEAT LIS Art. 12, Pyme 2x, VAN escudo fiscal y CSV.",
          keywords: "calculadora depreciacion 2026, amortizacion lineal degresiva, tablas amortizacion aeat lis, amortizacion acelerada pyme 2x, valor neto contable vnc",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur d'Amortissement Comptable et Fiscal",
        description: "Simulez vos amortissements 2026 : linéaire, dégressif CGI (1,25/1,75/2,25) avec bascule automatique, prorata temporis, VNC, VAN bouclier IS et CSV.",
        meta: {
          title: "Calculateur Amortissement 2026 : Linéaire & VNC",
          description: "Simulez vos amortissements 2026 : linéaire, dégressif CGI (1,25/1,75/2,25) avec bascule automatique, prorata temporis, VNC, VAN bouclier IS et CSV.",
          keywords: "calculateur amortissement 2026, amortissement lineaire degressif cgi 39a, tableau amortissement vnc, prorata temporis, bascule lineaire",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Abschreibungsrechner (AfA)",
        description: "AfA-Rechner 2026: Lineare & 30% degressive AfA (Investitionsbooster), 75% E-Auto-AfA, 800-€-GWG, optimaler Wechsel auf linear, Steuer-Barwert & CSV.",
        meta: {
          title: "Abschreibungsrechner (AfA) 2026: 30% Degressiv",
          description: "AfA-Rechner 2026: Lineare & 30% degressive AfA (Investitionsbooster), 75% E-Auto-AfA, 800-€-GWG, optimaler Wechsel auf linear, Steuer-Barwert & CSV.",
          keywords: "abschreibungsrechner 2026, afa rechner degressiv 30 prozent, investitionsbooster estg, 75 prozent e auto afa, gwg grenze 800 euro, wechsel lineare afa",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "assetCost", label: "Asset Purchase Cost", type: "currency", defaultValue: 50000, min: 100, step: 500 },
      { id: "salvageValue", label: "Salvage / Residual Value", type: "currency", defaultValue: 5000, min: 0, step: 250 },
      { id: "usefulLifeYears", label: "Useful Life (Years)", type: "years", defaultValue: 5, min: 1, max: 50, step: 1 },
      { id: "purchaseMonth", label: "Purchase Month (1–12)", type: "number", defaultValue: 1, min: 1, max: 12, step: 1 },
      { id: "corporateTaxRatePct", label: "Tax Rate (%)", type: "percent", defaultValue: 25, min: 0, max: 55, step: 1 },
      { id: "discountRatePct", label: "Discount Rate / WACC (%)", type: "percent", defaultValue: 7, min: 0, max: 25, step: 0.5 },
      { id: "macrsClassYears", label: "IRS MACRS Property Class", type: "number", defaultValue: 5, min: 3, max: 15, step: 1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "business-loan-calculator",
    slugs: {
      en: "business-loan-calculator",
      es: "calculadora-prestamos-comerciales",
      de: "firmenkredit-rechner",
      fr: "calculateur-pret-professionnel"
    },
    title: "Business Loan Calculator",
    category: "Financial",
    description: "Calculate SBA and commercial business loan payments, True APR after origination fees, annuity vs. linear amortization, DSCR bankability, corporate tax shield, and MCA factor-rate APR.",
    meta: {
      title: "Business Loan Calculator 2026: SBA, APR & DSCR",
      description: "Free 2026 business loan calculator: SBA & commercial payments, True APR after fees, annuity vs. linear schedules, 1.25x DSCR, tax shield, MCA APR & CSV.",
      keywords: "business loan calculator 2026, sba 7a loan calculator, commercial loan calculator, business loan dscr calculator, factor rate to apr converter, small business financing",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Préstamos Comerciales",
        description: "Calcula cuotas de préstamos para empresas y pymes, TAE real con comisiones, amortización francesa o lineal, DSCR (1,25x), ahorro fiscal del IS y factor MCA.",
        meta: {
          title: "Préstamos Comerciales 2026: Cuota, TAE y DSCR",
          description: "Calculadora de préstamos comerciales 2026: cuota mensual, TAE real con comisiones, sistema francés vs. lineal, DSCR bancario 1,25x, escudo fiscal y CSV.",
          keywords: "calculadora prestamos comerciales 2026, prestamo empresas pymes, cuota tin tae prestamo negocio, dscr bancario, tabla amortizacion prestamo empresarial",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Prêt Professionnel",
        description: "Calculez mensualités de crédit professionnel, TAEG réel frais de dossier inclus, amortissement constant ou progressif, RCSD bancaire, bouclier fiscal IS et taux factor.",
        meta: {
          title: "Prêt Professionnel 2026 : TAEG, RCSD & MCA",
          description: "Calculateur de prêt professionnel 2026 : mensualité fixe ou linéaire, TAEG réel frais inclus, différé, RCSD (1,25x), bouclier fiscal IS, MCA et export CSV.",
          keywords: "calculateur pret professionnel 2026, simulation credit entreprise, taeg pret pro, tableau amortissement emprunt professionnel, rcsd dscr banque",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Firmenkredit-Rechner (Gewerbe & KfW)",
        description: "Berechnen Sie Raten, Effektivzins inkl. Gebühren, Annuitäten- vs. Tilgungsdarlehen, tilgungsfreie Anlaufzeit, DSCR-Bankfähigkeit, Steuervorteil und Factor-Rate-APR.",
        meta: {
          title: "Firmenkredit-Rechner 2026: Rate, Zins & DSCR",
          description: "Kostenloser Firmenkredit-Rechner 2026: Monatsrate, Effektivzins inkl. Gebühren, Annuität vs. KfW-Tilgung, DSCR (1,25x), Steuervorteil, MCA-APR & CSV.",
          keywords: "firmenkredit rechner 2026, gewerbedarlehen rechner, kfw tilgungsdarlehen berechnen, unternehmenskredit zinsen, dscr berechnen, effektivzins firmenkredit",
          lastUpdated: "2026-12-25"
        }
      }
    },
    defaultValues: {
      loanAmount: 250000,
      nominalAprPct: 9.75,
      termValue: 10,
      originationFeePct: 3.0,
      corporateTaxRatePct: 21
    },
    fields: [
      { id: "loanAmount", label: "Business Loan Amount", type: "currency", defaultValue: 250000, min: 1000 },
      { id: "nominalAprPct", label: "Nominal Interest Rate (%)", type: "percent", defaultValue: 9.75, min: 0, max: 100, step: 0.1 },
      { id: "termValue", label: "Loan Term (Years)", type: "number", defaultValue: 10, min: 1, max: 30 },
      { id: "originationFeePct", label: "Origination / SBA Guarantee Fee (%)", type: "percent", defaultValue: 3.0, min: 0, max: 25, step: 0.25 },
      { id: "interestOnlyMonths", label: "Interest-Only Grace Period (Months)", type: "number", defaultValue: 0, min: 0, max: 60 },
      { id: "extraMonthlyPayment", label: "Extra Monthly Principal", type: "currency", defaultValue: 0, min: 0 },
      { id: "corporateTaxRatePct", label: "Corporate Tax Rate (%)", type: "percent", defaultValue: 21, min: 0, max: 60, step: 1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "personal-loan-calculator",
    slugs: {
      en: "personal-loan-calculator",
      es: "calculadora-prestamos-personales",
      de: "privatkredit-rechner",
      fr: "calculateur-pret-personnel"
    },
    title: "Personal Loan Calculator",
    category: "Financial",
    description: "Calculate fixed monthly payments, True TILA APR & EU TAEG with origination fees, early payoff savings, credit card consolidation, and DTI affordability.",
    meta: {
      title: "Personal Loan Calculator 2026 — APR & Payment",
      description: "2026 Personal Loan Calculator: compute exact monthly payments, True TILA APR & TAEG with origination fees, early payoff savings, card consolidation, DTI & CSV.",
      keywords: "personal loan calculator 2026, personal loan apr calculator, origination fee apr, debt consolidation personal loan, monthly loan payment, amortization schedule",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Préstamos Personales",
        description: "Calcula la cuota mensual fija, la TAE real con comisión de apertura, ahorro por amortización anticipada, reunificación de tarjetas y ratio de endeudamiento.",
        meta: {
          title: "Préstamos Personales 2026 — Cuota, TIN y TAE",
          description: "Calculadora de préstamos personales 2026: cuota mensual exacta, TAE real con comisión de apertura, amortización anticipada, reunificación de tarjetas, DTI y CSV.",
          keywords: "calculadora prestamos personales 2026, calcular cuota prestamo, tin y tae prestamo, comision apertura tae, reunificar tarjetas, cuadro amortizacion",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculateur de Prêt Personnel",
        description: "Estimez votre mensualité constante, le TAEG actuariel avec frais de dossier, le gain d'un remboursement anticipé, le rachat de crédit et le taux d'endettement HCSF.",
        meta: {
          title: "Calculateur Prêt Personnel 2026 — Mensualité",
          description: "Calculateur prêt personnel 2026 : mensualité fixe, TAEG réel avec frais de dossier, remboursement anticipé, rachat crédit renouvelable, taux HCSF 35% et CSV.",
          keywords: "calculateur pret personnel 2026, simulation credit consommation, calcul mensualite taeg, frais dossier taeg, rachat credit, tableau amortissement",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Privatkredit-Rechner",
        description: "Berechnen Sie Monatsrate, Effektivzins nach § 16 PAngV, Sondertilgungs-Ersparnisse, Dispo-/Karten-Umschuldung und Ihre Haushalts-Belastungsquote (DTI).",
        meta: {
          title: "Privatkredit-Rechner 2026 – Rate & Effektivzins",
          description: "Privatkredit-Rechner 2026: exakte Monatsrate, Effektivzins (§ 16 PAngV), Sondertilgung, Dispo-Umschuldung, Bonitätsklassen, Tilgungsplan & CSV-Export.",
          keywords: "privatkredit rechner 2026, ratenkredit rechner, effektivzins pangv, sondertilgung berechnen, umschuldung rechner, tilgungsplan",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      loanAmount: 15000,
      nominalRatePct: 10.5,
      termMonths: 36,
      originationFeePct: 0,
      extraMonthlyPayment: 0,
    },
    fields: [
      { id: "loanAmount", label: "Loan Amount", type: "currency", defaultValue: 15000, min: 100 },
      { id: "nominalRatePct", label: "Nominal Interest Rate (%)", type: "percent", defaultValue: 10.5, min: 0, max: 60 },
      { id: "termMonths", label: "Loan Term (Months)", type: "number", defaultValue: 36, min: 1, max: 180 },
      { id: "originationFeePct", label: "Origination Fee (%)", type: "percent", defaultValue: 0, min: 0, max: 20 },
      { id: "originationFeeMode", label: "Origination Fee Treatment", type: "select", defaultValue: "deducted_from_proceeds", options: [{ label: "Deducted from Proceeds", value: "deducted_from_proceeds" }, { label: "Financed on Top", value: "financed_on_top" }] },
      { id: "extraMonthlyPayment", label: "Extra Monthly Payment", type: "currency", defaultValue: 0, min: 0 },
      { id: "oneTimePrepayment", label: "One-Time Prepayment", type: "currency", defaultValue: 0, min: 0 },
    ],
    logicModule: "financial"
  },
  {
    slug: "budget-calculator",
    slugs: {
      en: "budget-calculator",
      es: "calculadora-presupuesto",
      de: "budgetrechner",
      fr: "calculateur-budget"
    },
    title: "Budget Calculator",
    category: "Financial",
    description: "Plan your monthly or zero-based personal budget, apply 50/30/20 or 60/20/20 rules, prorate annual sinking funds, and calculate 3–6 month emergency funds and 5-year savings growth.",
    meta: {
      title: "Budget Calculator 2026: 50/30/20 & Zero-Based",
      description: "Free 2026 monthly & zero-based budget calculator: test 50/30/20 & 60/20/20 rules, prorated sinking funds, 3–6 mo emergency targets, 5-yr wealth & CSV export.",
      keywords: "budget calculator 2026, 50 30 20 budget rule, zero based budget planner, sinking funds calculator, emergency fund target, household budget csv",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Presupuesto",
        description: "Organiza tu presupuesto mensual o base cero con las reglas 50/30/20 y 60/20/20, fondos de previsión anual, meta de emergencia y patrimonio a 5 años.",
        meta: {
          title: "Calculadora Presupuesto 2026: 50/30/20 Mensual",
          description: "Planifica tu presupuesto mensual 2026 con las reglas 50/30/20, 60/20/20 o base cero: fondos de previsión, fondo de emergencia 6 meses, ahorro a 5 años y CSV.",
          keywords: "calculadora presupuesto 2026, regla 50 30 20 mensual, presupuesto base cero, fondo de emergencia 6 meses, gastos fijos y ahorro",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Budget",
        description: "Établissez votre budget mensuel ou base zéro (règles 50/30/20 et 60/20/20), provisionnez vos dépenses annuelles, fonds d’urgence 6 mois et épargne à 5 ans.",
        meta: {
          title: "Calculateur Budget 2026 : Règle 50/30/20",
          description: "Planifiez votre budget mensuel 2026 (50/30/20, 60/20/20 ou budget base zéro) : provisions annuelles, épargne de précaution 6 mois, capital à 5 ans et CSV.",
          keywords: "calculateur budget 2026, regle 50 30 20 budget, budget base zero mensuel, epargne de precaution 6 mois, gestion finances personnelles",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Budgetrechner",
        description: "Planen Sie Ihr Monatsbudget nach der 50/30/20-, 60/20/20- oder Null-Basis-Regel inklusive Rücklagen für Jahreskosten, Notgroschen und 5-Jahres-Vermögen.",
        meta: {
          title: "Budgetrechner 2026: 50/30/20 & Haushaltsplan",
          description: "Kostenloser Budgetrechner 2026 für 50/30/20-, 60/20/20- & Null-Basis-Haushaltspläne: Rücklagen, 6-Monats-Notgroschen, Sparquote, 5-Jahres-Aufbau & CSV.",
          keywords: "budgetrechner 2026, 50 30 20 regel haushaltsplan, notgroschen berechnen 6 monate, ruecklagen jahreskosten, monatsbudget rechner",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "primaryIncome", label: "Primary Monthly Net Income", type: "currency", defaultValue: 5000, min: 0, max: 1000000 },
      { id: "housing", label: "Housing (Rent / Mortgage)", type: "currency", defaultValue: 1350, min: 0, max: 500000 },
      { id: "groceries", label: "Essential Groceries", type: "currency", defaultValue: 380, min: 0, max: 100000 },
      { id: "diningOut", label: "Discretionary Wants", type: "currency", defaultValue: 1150, min: 0, max: 100000 },
      { id: "retirementInvest", label: "Monthly Savings & Investments", type: "currency", defaultValue: 1000, min: 0, max: 500000 },
      { id: "annualSinking", label: "Annual Sinking Funds", type: "currency", defaultValue: 1440, min: 0, max: 200000 },
      { id: "budgetRule", label: "Budget Rule Framework", type: "select", defaultValue: "50-30-20" }
    ],
    logicModule: "financial"
  },
  {
    slug: "apr-calculator",
    slugs: {
      en: "apr-calculator",
      es: "calculadora-tae",
      de: "effektivzins-rechner",
      fr: "calculateur-taeg"
    },
    title: "APR Calculator",
    category: "Financial",
    description: "Calculate true US Regulation Z APR and EU compounded effective rate (TAE / TAEG / § 16 PAngV) including origination fees, points, monthly insurance, early-payoff APR, and Offer A vs. B comparisons.",
    meta: {
      title: "APR Calculator 2026 — True Loan Rate & Fees",
      description: "2026 APR Calculator: compute US Reg Z APR & EU TAE/TAEG/PAngV effective rate with upfront or rolled-in fees, early-payoff horizon decay, Offer A vs. B & CSV.",
      keywords: "apr calculator 2026, true apr calculator, loan apr with fees, apr vs apy converter, early payoff apr, tae taeg pangv effektivzins",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora TAE y APR",
        description: "Calcula la TAE oficial (Banco de España / CAT) y el APR estadounidense incluyendo comisiones de apertura, seguros vinculados, gastos financiados y comparador Oferta A vs. B.",
        meta: {
          title: "Calculadora TAE y APR 2026 — Coste Real Préstamo",
          description: "Calculadora TAE y APR 2026: calcula la Tasa Anual Equivalente (TAE/CAT) y APR real con comisiones, seguros mensuales, amortización anticipada, Oferta A vs. B y CSV.",
          keywords: "calculadora tae 2026, calcular tae prestamo, calculadora apr, tae vs tin, coste financiero total cat, comparar hipotecas tae",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur TAEG & APR",
        description: "Calculez le TAEG réglementaire (Code de la consommation) et l'APR nominal en incluant frais de dossier, garantie, assurance emprunteur mensuelle et comparatif Offre A vs B.",
        meta: {
          title: "Calculateur TAEG & APR 2026 — Taux Réel Crédit",
          description: "Calculateur TAEG 2026 : simulez TAEG officiel et APR avec frais de dossier, garantie, assurance emprunteur, revente anticipée, Offre A vs B & CSV.",
          keywords: "calculateur taeg 2026, calcul taeg pret immobilier, taux annuel effectif global, apr vs taeg, frais dossier assurance emprunteur",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Effektivzins-Rechner (PAngV & APR)",
        description: "Berechnen Sie den gesetzlichen Effektivzins nach § 16 PAngV sowie den US-APR inklusive Disagio, Abschlussgebühren, laufenden Kosten, vorzeitiger Ablösung und Angebotsvergleich.",
        meta: {
          title: "Effektivzins-Rechner 2026 — PAngV & APR Vergleich",
          description: "Effektivzins-Rechner 2026: Effektiver Jahreszins (§ 16 PAngV) & US-APR mit Disagio, Gebühren, vorzeitiger Tilgung, Angebot A vs. B Vergleich & CSV.",
          keywords: "effektivzins rechner 2026, effektiver jahreszins pangv, apr rechner, sollzins vs effektivzins, disagio effektivzins, kreditvergleich effektivzins",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "loanAmount", label: "Loan Amount", type: "currency", defaultValue: 300000, min: 100 },
      { id: "statedRatePct", label: "Stated Nominal Rate (%)", type: "percent", defaultValue: 6.25, min: 0, max: 60, step: 0.05 },
      { id: "termValue", label: "Loan Term (Years)", type: "years", defaultValue: 30, min: 1, max: 40 },
      { id: "upfrontFees", label: "Upfront Origination & Closing Fees", type: "currency", defaultValue: 6500, min: 0 },
      { id: "monthlyFee", label: "Mandatory Monthly Fee / Insurance", type: "currency", defaultValue: 0, min: 0 },
      { id: "holdingHorizonYears", label: "Expected Holding Horizon (Years)", type: "years", defaultValue: 7, min: 1, max: 40 }
    ],
    logicModule: "financial"
  },
  {
    slug: "heloc-calculator",
    slugs: {
      en: "heloc-calculator",
      es: "calculadora-heloc",
      de: "heloc-rechner",
      fr: "calculateur-heloc"
    },
    title: "HELOC Calculator",
    category: "Financial",
    description: "Calculate 2026 Home Equity Line of Credit (HELOC) draw and repayment payments, CLTV borrowing limit, Prime-rate payment shock, extra draw principal savings, and blended rate vs. cash-out refinance.",
    meta: {
      title: "HELOC Calculator 2026: CLTV, Draw & Payment Shock",
      description: "Calculate 2026 HELOC draw & repayment payments, 85% CLTV equity limit, extra draw prepayment savings, Prime rate stress, blended rate vs. cash-out refi & CSV.",
      keywords: "heloc calculator 2026, home equity line of credit calculator, heloc payment shock, cltv limit calculator, heloc vs cash out refinance",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora HELOC y Línea de Equidad Hipotecaria",
        description: "Calcula cuotas de disposición y amortización HELOC 2026, límite 80% LTV, salto de cuota, amortización extra, tipo mixto frente a rehipoteca y test de estrés de tipos.",
        meta: {
          title: "Calculadora HELOC 2026: Equidad, Cuotas y Estrés",
          description: "Calcula tu línea HELOC o ampliación hipotecaria 2026: límite 80% LTV, salto de cuota (+99%), tipo mixto vs. rehipoteca, estrés de tipos, cuadro anual y CSV.",
          keywords: "calculadora heloc 2026, linea credito hipotecaria, ampliacion hipoteca, salto cuota heloc, rehipoteca vs heloc"
        }
      },
      fr: {
        title: "Calculateur HELOC & Crédit Hypothécaire de Trésorerie",
        description: "Estimez vos mensualités HELOC 2026 en phase de tirage et d’amortissement, quotité hypothécaire max 75%, choc de mensualité, taux mixte vs. rachat et stress-test de taux.",
        meta: {
          title: "Calculateur HELOC 2026 : Crédit Hypothécaire & Taux",
          description: "Simulez un crédit hypothécaire / HELOC 2026 : quotité max 75%, choc de mensualité tirage/amortissement, taux mixte vs. rachat, stress taux variables et CSV.",
          keywords: "calculateur heloc 2026, credit hypothecaire tresorerie, marge credit hypothecaire, choc mensualite tirage, taux mixte rachat credit"
        }
      },
      de: {
        title: "HELOC-Rechner & Kapitalbeschaffung auf Immobilien",
        description: "Berechnen Sie 2026 Ziehungs- und Tilgungsraten für HELOC / Nachrangdarlehen, 80%-Beleihungsgrenze, Ratensprung, Sondertilgung, Mischzins vs. Umschuldung und Zins-Stresstest.",
        meta: {
          title: "HELOC-Rechner 2026: Kapitalbeschaffung & Zins-Check",
          description: "Berechnen Sie 2026 HELOC & Kapitalbeschaffung: 80%-Beleihungsgrenze, Ratensprung nach Ziehungsphase, Mischzins vs. Umschuldung, Zins-Stresstest & CSV-Export.",
          keywords: "heloc rechner 2026, kapitalbeschaffung immobilie, nachrangdarlehen rechner, beleihungsgrenze 80 prozent, mischzins umschuldung"
        }
      }
    },
    fields: [
      { id: "homeValue", label: "Current Home Value", type: "number", defaultValue: 550000 },
      { id: "mortgageBalance", label: "Existing First Mortgage Balance", type: "number", defaultValue: 300000 },
      { id: "drawAmount", label: "HELOC Draw Amount", type: "number", defaultValue: 80000 },
      { id: "maxCltvPct", label: "Max Combined LTV Limit (%)", type: "number", defaultValue: 85 },
      { id: "helocRatePct", label: "HELOC Variable Rate (%)", type: "number", defaultValue: 8.25 },
      { id: "drawYears", label: "Draw Period (Years)", type: "number", defaultValue: 10 },
      { id: "repaymentYears", label: "Repayment Period (Years)", type: "number", defaultValue: 20 }
    ],
    logicModule: "financial"
  },
  {
    slug: "present-value-calculator",
    slugs: {
      en: "present-value-calculator",
      es: "calculadora-valor-presente",
      de: "barwertrechner",
      fr: "calculateur-valeur-actuelle"
    },
    title: "Present Value Calculator",
    category: "Financial",
    description: "Calculate Present Value (PV) of future lump sums, ordinary or due annuities, uneven DCF/NPV cash flows with profitability index, Gordon Growth perpetuities, and CSV.",
    meta: {
      title: "Present Value Calculator 2026: PV, DCF & NPV Model",
      description: "Free 2026 Present Value (PV) Calculator: discount future lump sums, ordinary/due annuities, uneven DCF/NPV cash flows, Gordon Growth perpetuities & CSV.",
      keywords: "present value calculator 2026, pv of annuity calculator, dcf npv calculator, gordon growth perpetuity, discount factor table, continuous discounting",
      lastUpdated: "2026-12-25"
    },
    fields: [
      { id: "futureValue", label: "Future Lump Sum (FV)", type: "currency", defaultValue: 50000, unit: "$", min: 0 },
      { id: "periodicPayment", label: "Periodic Cash Flow (PMT)", type: "currency", defaultValue: 3000, unit: "$", min: 0 },
      { id: "discountRatePct", label: "Discount Rate / WACC (%)", type: "percent", defaultValue: 6.5, unit: "%", min: 0, max: 40 },
      { id: "periods", label: "Time Horizon (Years)", type: "number", defaultValue: 10, min: 1, max: 60 },
      { id: "dcfInitialInvestment", label: "DCF Initial Investment (C0)", type: "currency", defaultValue: 50000, unit: "$", min: 0 },
      { id: "perpetuityCashFlow", label: "Perpetuity Year-1 Cash Flow", type: "currency", defaultValue: 5000, unit: "$", min: 0 },
      { id: "perpetuityGrowthPct", label: "Perpetuity Growth Rate (%)", type: "percent", defaultValue: 2.5, unit: "%", min: 0, max: 20 }
    ],
    logicModule: "financial",
    translations: {
      es: {
        title: "Calculadora de Valor Presente",
        description: "Calcula el Valor Presente (VP) de capitales futuros, rentas ordinarias o prepagables, flujos DCF/VAN con índice de rentabilidad, perpetuidad Gordon y tabla CSV.",
        meta: {
          title: "Calculadora Valor Presente 2026: VP, VAN y Rentas",
          description: "Calculadora gratuita 2026 de Valor Presente (VP): descuenta capitales futuros, rentas, flujos DCF/VAN con payback descontado, perpetuidad Gordon y CSV.",
          keywords: "calculadora valor presente 2026, valor actual neto van, descuento flujos dcf, perpetuidad gordon, factor de descuento, valor temporal dinero",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Valeur Actuelle",
        description: "Calculez la Valeur Actuelle (VA) d’un capital futur, d’annuités, de flux DCF/VAN irréguliers avec indice de profitabilité, rente perpétuelle Gordon et export CSV.",
        meta: {
          title: "Calculateur Valeur Actuelle 2026 : VAN, DCF & Taux",
          description: "Calculateur gratuit 2026 de Valeur Actuelle (VA) : actualisez capitaux futurs, annuités, flux DCF/VAN, rente perpétuelle croissante Gordon-Shapiro et CSV.",
          keywords: "calculateur valeur actuelle 2026, valeur actuelle nette van, modele dcf, rente perpetuelle gordon shapiro, taux actualisation, facteur actualisation",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Barwertrechner",
        description: "Berechnen Sie den Barwert (Present Value) künftiger Einmalzahlungen, Rentenbarwert, Kapitalwert (DCF/NPV) mit Amortisationsdauer, ewige Rente und CSV-Plan.",
        meta: {
          title: "Barwertrechner 2026: Abzinsen, Kapitalwert & Rente",
          description: "Kostenloser 2026 Barwertrechner: Berechnen Sie Barwert, Rentenbarwert, Kapitalwert (DCF/NPV) mit Amortisationsdauer, ewige Rente nach Gordon und CSV-Plan.",
          keywords: "barwertrechner 2026, rentenbarwert berechnen, kapitalwert npv dcf, ewige rente gordon growth, abzinsungsfaktor tabelle, diskontierung",
          lastUpdated: "2026-12-25"
        }
      }
    }
  },
  {
    slug: "percent-off-calculator",
    slugs: {
      en: "percent-off-calculator",
      es: "calculadora-descuento",
      de: "prozentsatz-rabatt-rechner",
      fr: "calculateur-pourcentage-reduction"
    },
    title: "Percent Off Calculator",
    category: "Financial",
    description: "Calculate single and stacked double discounts, promo coupons, US sales tax or EU VAT-inclusive prices, reverse original sticker price, BOGO equivalence, and retailer gross-margin breakeven volume.",
    meta: {
      title: "Percent Off Calculator 2026: Double Discount & Tax",
      description: "Free 2026 percent off calculator for single and stacked double discounts, promo coupons, US sales tax or EU VAT, reverse original price, margin & CSV.",
      keywords: "percent off calculator 2026, stacked discount calculator, double discount 30 plus 20, reverse original price calculator, bogo 50 off equivalent, retail margin discount",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Descuentos y Rebajas (%)",
        description: "Calcula descuentos simples y dobles acumulados, cupones fijos, IVA incluido o impuesto de venta, precio original inverso, equivalencia 3×2/2×1 y margen comercial.",
        meta: {
          title: "Calculadora de Descuentos 2026: Doble Rebaja e IVA",
          description: "Calculadora de descuentos 2026: rebajas acumuladas (30% + 20% = 44%), cupones, IVA o impuesto de venta, precio original inverso, margen comercial y CSV.",
          keywords: "calculadora de descuentos 2026, doble descuento acumulado, calcular precio original rebaja, equivalencia 3x2 descuento, margen comercial descuento",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Pourcentage de Réduction",
        description: "Calculez vos soldes, doubles démarques cumulées, codes promo, prix TTC/HT avec TVA incluse, prix initial inversé et impact sur la marge commerciale.",
        meta: {
          title: "Pourcentage de Réduction 2026 : Double Remise & TVA",
          description: "Calculateur de pourcentage de réduction 2026 : soldes 2e démarque (40 % + 20 % = 52 %), TVA incluse, prix d'origine inversé, marge commerciale et CSV.",
          keywords: "calculateur pourcentage reduction 2026, calcul soldes double demarque, retrouver prix initial avant solde, tva incluse remise, marge commerciale",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Prozent-Rabatt-Rechner & Doppelrabatt",
        description: "Berechnen Sie Einzel- und Doppelrabatte, Gutscheine, 19 % MwSt. brutto/netto, Ursprungspreis rückwärts sowie Handelsmarge und Break-even-Absatzmenge.",
        meta: {
          title: "Prozent-Rabatt-Rechner 2026: Doppelrabatt & MwSt.",
          description: "Prozent-Rabatt-Rechner 2026: Doppelrabatt (25 % + 15 % = 36,25 %), Gutschein, 19 % MwSt., Ursprungspreis rückwärts berechnen, Handelsmarge und CSV.",
          keywords: "prozent rabatt rechner 2026, doppelrabatt berechnen, ursprungspreis vor rabatt, mehrwertsteuer rabatt brutto netto, handelsmarge break even",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "originalPrice", label: "Original Price", type: "currency", defaultValue: 250, min: 0, step: 10 },
      { id: "primaryDiscountPct", label: "Primary Discount (%)", type: "percent", defaultValue: 30, min: 0, max: 100, step: 1 },
      { id: "extraDiscountPct", label: "Extra Stacked Discount (%)", type: "percent", defaultValue: 20, min: 0, max: 100, step: 1 },
      { id: "fixedCoupon", label: "Fixed Promo Coupon", type: "currency", defaultValue: 15, min: 0, step: 5 },
      { id: "salesTaxPct", label: "Sales Tax / VAT (%)", type: "percent", defaultValue: 8.25, min: 0, max: 50, step: 0.25 },
      { id: "quantity", label: "Quantity", type: "number", defaultValue: 1, min: 1, max: 10000, step: 1 },
      { id: "unitCost", label: "Merchant Unit Cost (COGS)", type: "currency", defaultValue: 100, min: 0, step: 5 },
    ],
    logicModule: "financial"
  },
  {
    slug: "401k-calculator",
    slugs: {
      en: "401k-calculator",
      es: "calculadora-401k",
      de: "401k-rechner",
      fr: "calculateur-401k"
    },
    title: "401(k) Calculator",
    category: "Financial",
    description: "Model 2026 401(k) retirement growth with official IRS Notice 2025-67 limits ($24,500 deferral, $8,000 catch-up, $11,250 ages 60-63 Super Catch-Up), employer match, Traditional vs. Roth tax optimizer, and fee drag.",
    meta: {
      title: "401(k) Calculator 2026 — Match, Roth & Catch-Up",
      description: "Free 2026 401(k) calculator with IRS Notice 2025-67 caps (24,500 deferral, 35,750 ages 60-63 Super Catch-Up, 72,000 total), employer match, Roth optimizer & CSV.",
      keywords: "401k calculator 2026, 2026 401k contribution limit 24500, super catch up 60 63 11250, 401k employer match calculator, traditional vs roth 401k, 401k fee drag",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora 401(k) y Plan de Jubilación",
        description: "Simula tu 401(k) en 2026 con límites IRS Notice 2025-67 (24.500 USD, Super Catch-Up 60–63), match patronal, comparador Tradicional vs. Roth y comisiones.",
        meta: {
          title: "Calculadora 401(k) 2026 — Match, Límites y Roth",
          description: "Calcula gratis tu 401(k) en 2026 con límites oficiales del IRS (24.500 USD y Super Catch-Up 60-63), contrapartida patronal, Tradicional vs. Roth y exportación CSV.",
          keywords: "calculadora 401k 2026, limite 401k 2026 24500, employer match patronal, tradicional vs roth 401k, plan de pensiones de empleo, jubilacion interes compuesto",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur 401(k) & PER Collectif",
        description: "Simulez votre capital retraite 401(k) ou PER en 2026 : plafonds IRS 2026 (24 500 USD), abondement employeur, comparateur fiscal, impact des frais et export CSV.",
        meta: {
          title: "Calculateur 401(k) & PER 2026 — Abondement",
          description: "Simulez gratuitement votre 401(k) ou PER collectif en 2026 : abondement employeur, plafonds IRS 2026, pouvoir d'achat réel, impact des frais de gestion et CSV.",
          keywords: "calculateur 401k 2026, simulateur PER collectif abondement, plafond 401k 2026 24500, capitalisation retraite, frais de gestion retraite, regle des 4 pourcent",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "401(k) & bAV Vorsorgerechner",
        description: "Berechne 2026 dein 401(k)- oder bAV-Endkapital mit IRS-Grenzen 2026 (24.500 USD), Arbeitgeberzuschuss, Traditional vs. Roth, TER-Kostenvergleich & CSV.",
        meta: {
          title: "401(k) & bAV Rechner 2026 — Zuschuss & Zinseszins",
          description: "Berechne 2026 dein 401(k)- oder bAV-Kapital: Arbeitgeberzuschuss, IRS-Limits 2026, reale Kaufkraft, TER-Gebührendrag, 4%-Rente und Tilgungs-/Sparplan als CSV.",
          keywords: "401k rechner 2026, betriebliche altersvorsorge bAV rechner, arbeitgeberzuschuss 15 prozent, traditional vs roth 401k, TER gebuehren altersvorsorge, rentensparen",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "currentAge", label: "Current Age", type: "number", defaultValue: 32 },
      { id: "retirementAge", label: "Retirement Age", type: "number", defaultValue: 65 },
      { id: "annualSalary", label: "Annual Gross Salary", type: "number", defaultValue: 85000 },
      { id: "employeeContribPct", label: "Employee Contribution (%)", type: "number", defaultValue: 10 },
      { id: "employerMatchPct", label: "Employer Match (%)", type: "number", defaultValue: 50 },
      { id: "annualReturnPct", label: "Expected Annual Return (%)", type: "number", defaultValue: 7.5 }
    ],
    logicModule: "financial"
  },
  {
    slug: "marriage-tax-calculator",
    slugs: {
      en: "marriage-tax-calculator",
      es: "calculadora-impuesto-matrimonio",
      de: "heiratsstrafe-rechner",
      fr: "calculateur-impot-mariage"
    },
    title: "Marriage Tax Calculator",
    category: "Financial",
    description: "Calculate your 2026 marriage tax penalty or bonus across US IRS, Spain IRPF, France Quotient Familial & Décote, and Germany § 32a EStG Ehegattensplitting.",
    meta: {
      title: "Marriage Tax Calculator 2026: Penalty or Bonus?",
      description: "Free 2026 Marriage Tax Calculator: compare Single vs. Married Jointly & Separately across US IRS 2026, Spain IRPF, France Quotient Familial & Germany Splitting.",
      keywords: "marriage tax calculator 2026, marriage penalty calculator, marriage tax bonus, married filing jointly vs single, salt cap marriage penalty, ehegattensplitting",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Impuesto por Matrimonio",
        description: "Compara declaración conjunta vs. individual en el IRPF 2026, bono o penalización fiscal en EE. UU., Francia y Alemania con curva de reparto salarial.",
        meta: {
          title: "Calculadora Impuesto Matrimonio 2026: IRPF",
          description: "Calcula gratis si conviene la declaración conjunta o individual en el IRPF 2026: reducción de 3.400 €, mínimo personal, hijos y simulador multi-país.",
          keywords: "calculadora impuesto matrimonio 2026, declaracion conjunta o individual irpf, bono fiscal matrimonio, penalizacion fiscal pareja, reduccion tributacion conjunta",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur d'Impôt Mariage et PACS",
        description: "Simulez le gain ou la pénalité d'impôt 2026 après mariage ou PACS : quotient familial, décote, taux individualisé PAS et comparateur multi-pays.",
        meta: {
          title: "Calculateur Impôt Mariage & PACS 2026",
          description: "Simulez gratuitement l'impact fiscal du mariage ou du PACS en 2026 : barème progressif, quotient familial 2 parts, décote couple et taux individualisé.",
          keywords: "calculateur impot mariage 2026, impot mariage ou pacs, quotient familial 2 parts, decote couple penalite, taux individualise pas",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Heiratsstrafe- & Ehegattensplitting-Rechner",
        description: "Berechnen Sie 2026 Splittingvorteil oder Heiratsstrafe nach § 32a EStG inkl. Soli, Kirchensteuer, Steuerklassen-Simulator (III/V vs. IV/IV mit Faktor) und US-Vergleich.",
        meta: {
          title: "Heiratsstrafe-Rechner 2026: Splitting-Bonus",
          description: "Kostenloser Heiratsstrafe- & Ehegattensplitting-Rechner 2026 (§ 32a EStG): Einzel- vs. Zusammenveranlagung, Steuerklassen III/V vs. IV mit Faktor & CSV.",
          keywords: "heiratsstrafe rechner 2026, ehegattensplitting rechner 2026, steuerklasse 3 5 vs 4 mit faktor, heiratsbonus berechnen, zusammenveranlagung vergleich",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "country", label: "Tax Regime (US / ES / FR / DE)", type: "select", defaultValue: "US", options: [{ label: "United States (IRS 2026)", value: "US" }, { label: "Spain (IRPF 2026)", value: "ES" }, { label: "France (Barème 2026)", value: "FR" }, { label: "Germany (§ 32a EStG 2026)", value: "DE" }] },
      { id: "partner1Income", label: "Partner 1 Annual Income", type: "number", defaultValue: 420000 },
      { id: "partner2Income", label: "Partner 2 Annual Income", type: "number", defaultValue: 420000 },
      { id: "partner1PreTax", label: "Partner 1 Pre-Tax Deductions", type: "number", defaultValue: 24500 },
      { id: "partner2PreTax", label: "Partner 2 Pre-Tax Deductions", type: "number", defaultValue: 24500 },
      { id: "dependentChildren", label: "Dependent Children", type: "number", defaultValue: 0 },
      { id: "stateLocalRatePct", label: "State / Church Tax Rate (%)", type: "percent", defaultValue: 5.0, min: 0, max: 20, step: 0.1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "annuity-calculator",
    slugs: {
      en: "annuity-calculator",
      es: "calculadora-anualidad",
      de: "annuitaetenrechner",
      fr: "calculateur-rente"
    },
    title: "Annuity Calculator",
    category: "Financial",
    description: "Calculate Future Value (FV), Present Value (PV), immediate annuity monthly payouts (PMT), two-stage deferred retirement income, M&E fee drag, COLA escalation, and tax exclusion ratio.",
    meta: {
      title: "Annuity Calculator 2026: FV, PV & Monthly Payout",
      description: "Free 2026 Annuity Calculator: solve Future Value, Present Value, immediate monthly payout (PMT), Ordinary vs. Due, 2-stage deferred annuity, fee drag, exclusion ratio & CSV.",
      keywords: "annuity calculator 2026, future value of annuity, present value of annuity, annuity payout calculator, ordinary vs annuity due, deferred annuity calculator",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Anualidad",
        description: "Calcula Valor Futuro (VF), Valor Actual (VA), cuota periódica garantizada (PMT), anualidad ordinaria vs. anticipada, diferida en 2 fases, comisiones y exclusión fiscal.",
        meta: {
          title: "Calculadora de Anualidad 2026: VF, VA y Cuota",
          description: "Calculadora de Anualidad 2026 gratuita: Valor Futuro, Valor Actual, cuota mensual garantizada, ordinaria vs. anticipada, renta diferida, inflación y CSV.",
          keywords: "calculadora de anualidad 2026, valor futuro anualidad, valor actual anualidad, calcular cuota anualidad, anualidad ordinaria anticipada"
        }
      },
      fr: {
        title: "Calculateur de Rente",
        description: "Calculez Valeur Actuelle (VA), Valeur Acquise (VF), arrérages mensuels garantis, rente à terme échu ou d'avance, rente différée en 2 phases, frais, inflation et CSV.",
        meta: {
          title: "Calculateur de Rente 2026 : VA, VF & Arrérages",
          description: "Calculateur de Rente 2026 gratuit : capital requis (VA), valeur future (VF), arrérages mensuels, terme échu vs d'avance, rente différée et export CSV.",
          keywords: "calculateur de rente 2026, valeur actuelle rente, valeur future rente, arrerages mensuels, rente terme echu avance"
        }
      },
      de: {
        title: "Annuitäten- & Rentenrechner",
        description: "Berechnen Sie Rentenbarwert, Rentenendwert, monatliche Annuitätenrate, nachschüssige vs. vorschüssige Zahlung, zweistufige aufgeschobene Rente, Inflation & CSV.",
        meta: {
          title: "Annuitätenrechner 2026: Barwert, Endwert & Rate",
          description: "Kostenloser Annuitäten- & Rentenrechner 2026: Barwert, Endwert, monatliche Auszahlung, nachschüssig vs. vorschüssig, Kapitalaufbau bis Rente & CSV.",
          keywords: "annuitaetenrechner 2026, rentenbarwert berechnen, rentenendwert rechner, nachschuessig vorschuessig rente, monatliche annuitaet"
        }
      }
    },
    fields: [
      { id: "startingPrincipal", label: "Starting Principal / Lump Sum", type: "number", defaultValue: 100000 },
      { id: "periodicContribution", label: "Periodic Contribution", type: "number", defaultValue: 1000 },
      { id: "annualRatePct", label: "Annual Interest Rate (%)", type: "number", defaultValue: 6.0 },
      { id: "years", label: "Duration (Years)", type: "number", defaultValue: 15 },
      { id: "timing", label: "Payment Timing", type: "select", defaultValue: "ordinary", options: [{ label: "End of Period (Ordinary)", value: "ordinary" }, { label: "Beginning of Period (Due)", value: "due" }] }
    ],
    logicModule: "financial"
  },
  {
    slug: "annuity-payout-calculator",
    slugs: {
      en: "annuity-payout-calculator",
      es: "calculadora-de-pagos-de-anualidades",
      de: "rentenauszahlungsrechner",
      fr: "calculateur-de-versement-de-rente"
    },
    title: "Annuity Payout Calculator",
    category: "Financial",
    description: "Calculate fixed-term annuity income, portfolio longevity and perpetuity floor, inflation-adjusted purchasing power, tax exclusion ratio, residual legacy, and required lump sum.",
    meta: {
      title: "Annuity Payout Calculator 2026: Income & Years",
      description: "Free 2026 annuity payout calculator: fixed-term income, longevity & perpetuity floor, inflation decay, IRS exclusion ratio, legacy target, reverse PV & CSV.",
      keywords: "annuity payout calculator 2026, retirement income payout calculator, fixed period annuity, annuity exclusion ratio, perpetuity calculator, lump sum drawdown",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Pagos de Anualidades",
        description: "Calcula tu renta de jubilación a plazo fijo, duración del capital y umbral perpetuo, poder adquisitivo tras inflación, impuestos, legado residual y capital necesario.",
        meta: {
          title: "Pagos de Anualidades 2026: Renta y Duración",
          description: "Calculadora de pagos de anualidades 2026: renta mensual a plazo fijo, duración del fondo y renta perpetua, inflación, fiscalidad, legado residual y CSV.",
          keywords: "calculadora pagos anualidades 2026, renta jubilacion mensual, duracion capital jubilacion, renta perpetua, desacumulacion patrimonio",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Versement de Rente",
        description: "Simulez votre versement de rente à durée fixe, la longévité du capital et le seuil perpétuel, l'inflation, la fiscalité, le capital résiduel et le capital requis.",
        meta: {
          title: "Versement de Rente 2026 : Revenu & Durée",
          description: "Calculateur de versement de rente 2026 : rente à durée fixe, longévité du capital, seuil perpétuel, inflation, fiscalité, capital requis et export CSV.",
          keywords: "calculateur versement rente 2026, rente certaine retraite, duree capital retraite, rente perpetuelle, decaissement per ferr",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Rentenauszahlungsrechner (Entnahmeplan)",
        description: "Berechnen Sie monatliche Rentenauszahlungen, Kapitalreichweite und Kapitalerhaltsgrenze, Kaufkraft nach Inflation, Steueranteil, Restkapital und benötigtes Startkapital.",
        meta: {
          title: "Rentenauszahlung 2026: Entnahmeplan & Laufzeit",
          description: "Kostenloser Rentenauszahlungsrechner 2026: monatlicher Entnahmeplan, ewige Rente, Restkapital, Kaufkraft nach Inflation, Steueranteil, Kapitalbedarf & CSV.",
          keywords: "rentenauszahlungsrechner 2026, entnahmeplan rechner, kapitalverzehr berechnen, ewige rente kapitalerhalt, auszahlplan altersvorsorge",
          lastUpdated: "2026-12-25"
        }
      }
    },
    defaultValues: {
      principal: 500000,
      annualReturnPct: 5.5,
      payoutYears: 20,
      inflationPct: 2.5,
      taxRatePct: 22
    },
    fields: [
      { id: "principal", label: "Starting Principal", type: "currency", defaultValue: 500000, min: 1000 },
      { id: "annualReturnPct", label: "Annual Return (%)", type: "percent", defaultValue: 5.5, min: 0, max: 40, step: 0.1 },
      { id: "payoutYears", label: "Payout Duration (Years)", type: "number", defaultValue: 20, min: 1, max: 60 },
      { id: "targetLegacyBalance", label: "Target Residual Legacy Balance", type: "currency", defaultValue: 0, min: 0 },
      { id: "inflationPct", label: "Expected Inflation (%)", type: "percent", defaultValue: 2.5, min: 0, max: 20, step: 0.25 },
      { id: "taxRatePct", label: "Effective Tax Rate (%)", type: "percent", defaultValue: 22, min: 0, max: 60, step: 1 },
      { id: "taxRegime", label: "Tax Regime (Non-Qualified vs. Qualified)", type: "select", defaultValue: "non_qualified" }
    ],
    logicModule: "financial"
  },
  {
    slug: "simple-interest-calculator",
    slugs: {
      en: "simple-interest-calculator",
      es: "calculadora-de-interes-simple",
      de: "einfacher-zinsrechner",
      fr: "calculateur-d-interet-simple"
    },
    title: "Simple Interest Calculator",
    category: "Financial",
    description: "Calculate simple interest (I = Prt) and solve algebraically for principal, rate, or time across 360/365/366 day-count conventions, after-tax yield, and simple vs. compound divergence.",
    meta: {
      title: "Simple Interest Calculator 2026: I = Prt & 360/365",
      description: "Free 2026 simple interest calculator (I = Prt). Solve for interest, principal, rate, or time with 360/365 day-count rules, after-tax yield, compound gap & CSV.",
      keywords: "simple interest calculator 2026, i = prt calculator, bankers rule 360 vs 365, simple vs compound interest, after tax simple interest, treasury bill simple interest",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Interés Simple",
        description: "Calcula interés simple (I = Prt) y despeja capital, tasa o tiempo con base comercial 360 vs. civil 365, rendimiento neto tras impuestos y comparativa frente a interés compuesto.",
        meta: {
          title: "Calculadora Interés Simple 2026: I = Prt y 360/365",
          description: "Calculadora de interés simple 2026 (I = Prt): despeja interés, capital, tasa o tiempo con base comercial 360 vs. 365, rendimiento neto, tabla y archivo CSV.",
          keywords: "calculadora interes simple 2026, formula interes simple prt, ano comercial 360 vs 365, interes simple vs compuesto, rendimiento neto impuestos",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur d'Intérêt Simple",
        description: "Calculez les intérêts simples (I = Prt) et résolvez capital, taux ou durée en base 360/365 jours avec fiscalité PFU 30 %, écart intérêts composés et export CSV.",
        meta: {
          title: "Intérêt Simple 2026 : Calculateur I = Prt & 360/365",
          description: "Calculateur d'intérêt simple 2026 (I = Prt) : résolvez capital, taux ou durée avec base 360/365 jours, fiscalité PFU 30 %, écart intérêts composés et CSV.",
          keywords: "calculateur interet simple 2026, formule interet simple prt, annee commerciale 360 vs 365, interet simple vs compose, pfu 30 pourcent",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Einfacher Zinsrechner",
        description: "Berechnen Sie einfache Zinsen (I = P·r·t) und lösen Sie nach Kapital, Zinssatz oder Laufzeit inkl. 30/360- vs. act/365-Methode, Abgeltungsteuer und Zinseszins-Vergleich.",
        meta: {
          title: "Einfacher Zinsrechner 2026: Formel, 30/360 & T-Bill",
          description: "Einfacher Zinsrechner 2026 (I = P·r·t): Kapital, Zinssatz oder Laufzeit berechnen inkl. 30/360- vs. act/365-Methode, Abgeltungsteuer, Zinseszins-Vergleich.",
          keywords: "einfacher zinsrechner 2026, zinsformel einfach prt, kaufmaennische zinsmethode 30 360, einfache zinsen vs zinseszins, abgeltungsteuer zinsen",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "principal", label: "Principal Amount", type: "currency", defaultValue: 10000, min: 0, step: 500 },
      { id: "annualRatePct", label: "Annual Interest Rate (%)", type: "percent", defaultValue: 6.0, min: 0, max: 100, step: 0.25 },
      { id: "timeValue", label: "Time Period", type: "number", defaultValue: 5, min: 0.01, step: 1 },
      { id: "timeUnit", label: "Time Unit", type: "select", defaultValue: "years" },
      { id: "dayCountBasis", label: "Day-Count Basis (365/360)", type: "number", defaultValue: 365, min: 360, max: 366, step: 1 },
      { id: "taxRatePct", label: "Interest Tax Rate (%)", type: "percent", defaultValue: 22, min: 0, max: 60, step: 0.5 },
      { id: "targetTotal", label: "Target Total Balance", type: "currency", defaultValue: 13000, min: 0, step: 500 },
    ],
    logicModule: "financial"
  },
  {
    slug: "debt-consolidation-calculator",
    slugs: {
      en: "debt-consolidation-calculator",
      es: "calculadora-de-consolidacion-de-deuda",
      de: "schuldenkonsolidierungsrechner",
      fr: "calculateur-de-consolidation-de-dettes"
    },
    title: "Debt Consolidation Calculator",
    category: "Financial",
    description: "Compare multiple high-APR credit cards and loans against one fixed consolidation loan. Calculate True APR with origination fees, stretch-trap risks, payoff timeline, and net interest savings.",
    meta: {
      title: "Debt Consolidation Calculator 2026: True APR",
      description: "Free 2026 debt consolidation calculator: compare multi-card APRs vs. one fixed loan, check true APR with origination fees, stretch traps & net savings.",
      keywords: "debt consolidation calculator 2026, credit card consolidation loan, true apr origination fee, term stretch trap, reunificacion deudas, umschuldung",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Consolidación de Deuda",
        description: "Compara tarjetas revolving y préstamos de alto interés frente a un único crédito de reunificación: TAE real con comisiones, trampa del plazo y ahorro neto.",
        meta: {
          title: "Consolidación de Deuda 2026: TAE Real y Ahorro",
          description: "Calcula tu reunificación de deudas 2026: compara tarjetas y préstamos frente a un préstamo fijo, verifica la TAE real con comisión de apertura y ahorro neto.",
          keywords: "consolidacion de deuda 2026, reunificacion de deudas calculadora, tae real comision apertura, unificar tarjetas revolving, ahorro intereses",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Consolidation de Dettes",
        description: "Comparez plusieurs crédits renouvelables face à un rachat de crédits unique : TAEG réel avec frais de dossier, piège d’allongement de durée et gain total.",
        meta: {
          title: "Consolidation de Dettes 2026 : TAEG & Gains",
          description: "Simulez un rachat de crédits 2026 : comparez vos cartes et prêts face à une mensualité unique, vérifiez le TAEG avec frais de dossier et les gains nets.",
          keywords: "consolidation de dettes 2026, rachat de credits simulateur, taeg reel frais dossier, regroupement credits renouvelables, gain interets",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Schuldenkonsolidierungsrechner",
        description: "Vergleichen Sie Dispo, Kreditkarten und Ratenkredite mit einem Umschuldungskredit: echter Effektivzins mit Gebühren, Laufzeitfalle und Netto-Zinsersparnis.",
        meta: {
          title: "Schuldenkonsolidierung 2026: Effektivzins",
          description: "Kostenloser Umschuldungsrechner 2026: Bündeln Sie Kreditkarten & Dispo in einen Ratenkredit, prüfen Sie Effektivzins mit Gebühren, Laufzeitfalle & Ersparnis.",
          keywords: "schuldenkonsolidierung 2026, umschuldungsrechner kreditkarten dispo, effektivzins gebuehren, kredite zusammenfassen ersparnis",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "totalBalance", label: "Combined Debt Balance", type: "currency", defaultValue: 10000, min: 0 },
      { id: "weightedAprPct", label: "Current Weighted Avg APR (%)", type: "percent", defaultValue: 23.5, min: 0, max: 100, step: 0.1 },
      { id: "currentMonthlyTotal", label: "Current Combined Monthly Payment", type: "currency", defaultValue: 330, min: 0 },
      { id: "newAprPct", label: "New Consolidation Loan APR (%)", type: "percent", defaultValue: 10.0, min: 0, max: 60, step: 0.1 },
      { id: "newTermMonths", label: "New Loan Term (Months)", type: "number", defaultValue: 36, min: 6, max: 180, step: 6 },
      { id: "originationFeePct", label: "Origination / Transfer Fee (%)", type: "percent", defaultValue: 0, min: 0, max: 20, step: 0.25 },
      { id: "rollFeesIntoLoan", label: "Roll Fees Into New Loan", type: "select", defaultValue: "false" }
    ],
    logicModule: "financial"
  },
  {
    slug: "debt-payoff-calculator",
    slugs: {
      en: "debt-payoff-calculator",
      es: "calculadora-pago-deudas",
      de: "schulden-tilgungs-rechner",
      fr: "calculateur-remboursement-dette"
    },
    title: "Debt Payoff Calculator",
    category: "Financial",
    description: "Compare Debt Avalanche vs. Debt Snowball vs. Consolidation Loan across up to 8 debts with freed-minimum rollover, one-time windfalls, exact debt-free date, and CSV export.",
    meta: {
      title: "Debt Payoff Calculator 2026: Snowball vs Avalanche",
      description: "Compare 2026 Debt Avalanche vs. Snowball vs. Consolidation Loan across up to 8 debts: exact debt-free date, interest saved, windfall impact, burn-down SVG & CSV.",
      keywords: "debt payoff calculator 2026, debt snowball vs avalanche, debt free date calculator, credit card debt payoff, debt consolidation vs avalanche",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Pago de Deudas (Avalancha vs. Bola de Nieve)",
        description: "Compara el método Avalancha, Bola de Nieve y Reunificación de Deudas hasta en 8 préstamos o tarjetas revolving con fecha exacta libre de deudas, ahorro real en intereses y CSV.",
        meta: {
          title: "Calculadora Pago Deudas 2026: Avalancha vs Nieve",
          description: "Compara método Avalancha vs. Bola de Nieve vs. Reunificación 2026 en hasta 8 deudas (tarjetas revolving, préstamos): fecha libre de deudas, ahorro real y CSV.",
          keywords: "calculadora pago deudas 2026, metodo avalancha vs bola de nieve, pagar tarjetas revolving, reunificacion de deudas, fecha libre de deudas"
        }
      },
      fr: {
        title: "Calculateur de Remboursement de Dette (Avalanche vs. Boule de Neige)",
        description: "Comparez les méthodes Avalanche, Boule de Neige et Rachat de Crédits sur jusqu’à 8 dettes avec report automatique des mensualités, date de libération et export CSV.",
        meta: {
          title: "Remboursement Dette 2026 : Avalanche vs Boule",
          description: "Comparez Avalanche vs. Boule de Neige vs. Rachat de Crédits 2026 sur jusqu’à 8 dettes : date de libération, intérêts économisés, premier gain, graphique & CSV.",
          keywords: "calculateur remboursement dette 2026, methode avalanche boule de neige, desendettement credit renouvelable, rachat de credits vs avalanche"
        }
      },
      de: {
        title: "Schuldenabbau-Rechner (Schuldenlawine vs. Schneeball)",
        description: "Vergleichen Sie Schuldenlawine, Schneeballmethode und Umschuldung für bis zu 8 Kredite (Dispo, Kreditkarte, Ratenkredit) mit exaktem Schuldenfrei-Datum, Zinsersparnis und CSV.",
        meta: {
          title: "Schuldenabbau-Rechner 2026: Lawine vs. Schneeball",
          description: "Vergleichen Sie 2026 Schuldenlawine vs. Schneeball vs. Umschuldung für bis zu 8 Kredite (Dispo, Ratenkredit): Schuldenfrei-Datum, Zinsersparnis, Grafik & CSV.",
          keywords: "schuldenabbau rechner 2026, schuldenlawine vs schneeballmethode, dispokredit abbauen, umschuldung vergleich, schuldenfrei datum"
        }
      }
    },
    fields: [
      { id: "debt1Balance", label: "High-APR Credit Card Balance", type: "number", defaultValue: 9500 },
      { id: "debt1Apr", label: "High-APR Interest Rate (%)", type: "number", defaultValue: 24.9 },
      { id: "debt2Balance", label: "Retail / Smallest Debt Balance", type: "number", defaultValue: 1800 },
      { id: "debt3Balance", label: "Auto / Personal Loan Balance", type: "number", defaultValue: 14000 },
      { id: "extraMonthlyPayment", label: "Extra Monthly Budget", type: "number", defaultValue: 300 },
      { id: "oneTimeWindfall", label: "One-Time Windfall Payment", type: "number", defaultValue: 0 },
      { id: "consolidationAprPct", label: "Consolidation Loan APR (%)", type: "number", defaultValue: 10.9 }
    ],
    logicModule: "financial"
  },
  {
    slug: "college-cost-calculator",
    slugs: {
      en: "college-cost-calculator",
      es: "calculadora-costo-universidad",
      de: "studienkostenrechner",
      fr: "calculateur-cout-etudes"
    },
    title: "College Cost Calculator",
    category: "Financial",
    description: "Project 4-year college Cost of Attendance with tuition inflation, scholarships/grants, 529 plan growth & drawdown, required monthly savings targets, 2026 IRS 529 superfunding rules, and student loan shortfall repayment.",
    meta: {
      title: "College Cost Calculator 2026: Tuition & 529 Plan",
      description: "Free 2026 college cost & 529 plan calculator. Project inflated 4-year tuition, room & board, scholarship aid, required monthly savings, loan gap & CSV.",
      keywords: "college cost calculator 2026, 529 plan calculator, college tuition inflation calculator, 529 superfunding 95000, secure 2.0 529 roth rollover 35000, college savings monthly deposit",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Costos Universitarios y Plan 529",
        description: "Proyecta el costo total universitario con inflación educativa, becas, crecimiento de un plan 529, ahorro mensual necesario, brecha de préstamo estudiantil y exportación CSV.",
        meta: {
          title: "Costos Universitarios 2026: Plan 529 y Matrícula",
          description: "Calculadora de costos universitarios y plan 529 (2026): proyecta matrícula con inflación, becas, ahorro mensual necesario, brecha de préstamo y tabla CSV.",
          keywords: "calculadora costo universidad 2026, plan 529 ahorro universitario, inflacion matricula universitaria, becas costo neto universidad, prestamo estudiantil",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Coût des Études Supérieures",
        description: "Estimez le coût total des études (frais de scolarité, logement, inflation, bourses), simulez votre épargne mensuelle requise ou plan 529 et calculez le reste à financer.",
        meta: {
          title: "Coût des Études 2026 : Calculateur & Épargne 529",
          description: "Calculateur du coût des études supérieures 2026 : simulez frais de scolarité, logement, bourses, épargne mensuelle requise, prêt étudiant et export CSV.",
          keywords: "calculateur cout etudes superieures 2026, epargne etudes enfants, plan 529 usa, frais scolarite master logement, pret etudiant",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Studienkostenrechner & Sparplan",
        description: "Berechnen Sie die Gesamtkosten eines Studiums inkl. Inflation, BAföG/Stipendium, monatlicher ETF-Sparrate, US-529-Plan-Vergleich, Finanzierungslücke und CSV-Export.",
        meta: {
          title: "Studienkostenrechner 2026: Kosten, BAföG & Sparplan",
          description: "Studienkostenrechner 2026: Berechnen Sie Gesamtkosten inkl. Inflation, BAföG/Stipendium, monatlicher ETF-Sparrate, Finanzierungslücke und CSV-Zeitplan.",
          keywords: "studienkostenrechner 2026, studium kosten rechner bafog, ausbildungssparplan etf kinder, 529 college plan usa, studienkredit luecke",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "yearsUntilCollege", label: "Years Until College", type: "number", defaultValue: 10, min: 0, max: 22, step: 1 },
      { id: "yearsInCollege", label: "Years in College", type: "number", defaultValue: 4, min: 1, max: 8, step: 1 },
      { id: "annualTuition", label: "Annual Tuition & Fees", type: "currency", defaultValue: 12290, min: 0, step: 500 },
      { id: "annualRoomBoard", label: "Annual Room & Board", type: "currency", defaultValue: 13400, min: 0, step: 500 },
      { id: "collegeInflationPct", label: "Education Inflation (%)", type: "percent", defaultValue: 4.0, min: 0, max: 15, step: 0.2 },
      { id: "current529Balance", label: "Current 529 Savings", type: "currency", defaultValue: 15000, min: 0, step: 1000 },
      { id: "monthlyContribution", label: "Monthly 529 Deposit", type: "currency", defaultValue: 350, min: 0, step: 25 },
    ],
    logicModule: "financial"
  },
  {
    slug: "mutual-fund-calculator",
    slugs: {
      en: "mutual-fund-calculator",
      es: "calculadora-fondos-mutuos",
      de: "investmentfonds-rechner",
      fr: "calculateur-fonds-communs"
    },
    title: "Mutual Fund Calculator",
    category: "Financial",
    description: "Calculate combined Lump Sum + SIP mutual fund returns, expense ratio (TER) & front-end load fee drag, Active vs. Index ETF alpha gap, real inflation-adjusted value, and target-corpus SIP.",
    meta: {
      title: "Mutual Fund Calculator 2026 — SIP & Expense Ratio",
      description: "Free 2026 mutual fund & SIP calculator: model Lump Sum + monthly SIP, expense ratio (TER) & load fee drag, active vs index ETF comparison, real value & goal SIP.",
      keywords: "mutual fund calculator 2026, sip calculator, expense ratio calculator, active vs index fund, ter fee drag, lumpsum mutual fund",
      lastUpdated: "2026-12-24"
    },
    translations: {
      es: {
        title: "Calculadora de Fondos Mutuos",
        description: "Calcula aportaciones iniciales y SIP mensuales, impacto del ratio de gastos (TER) y comisión de suscripción, comparativa activo vs. indexado y objetivo de patrimonio.",
        meta: {
          title: "Calculadora de Fondos Mutuos 2026 — SIP y Gastos",
          description: "Simula fondos mutuos e indexados en 2026: capital inicial + aportación mensual, drenaje de comisiones TER, activo vs. indexado, valor real y cuota objetivo.",
          keywords: "calculadora fondos mutuos 2026, fondos indexados, ratio de gastos ter, aportacion mensual sip, comisiones fondos inversion"
        }
      },
      fr: {
        title: "Calculateur de Fonds Communs de Placement",
        description: "Simulez vos placements en OPCVM, FCP ou ETF (versement initial + programmé DCA), l'impact des frais de gestion (TER) et d'entrée, et le capital cible.",
        meta: {
          title: "Calculateur Fonds Communs 2026 — OPCVM & TER",
          description: "Calculateur OPCVM, FCP et ETF 2026 : versement unique + programmé DCA, érosion des frais TER & d'entrée, fonds actif vs ETF indiciel et épargne cible.",
          keywords: "calculateur fonds communs 2026, simulateur opcvm fcp etf, frais de gestion ter, versements programmes dca, rendement fonds"
        }
      },
      de: {
        title: "Investmentfonds-Rechner",
        description: "Berechnen Sie Fondssparplan (SIP) + Einmalanlage mit Ausgabeaufschlag (Agio), laufender TER, 30% Teilfreistellung, Aktiv-vs.-ETF-Kostenvergleich und Sparziel.",
        meta: {
          title: "Investmentfonds-Rechner 2026 – Sparplan & TER",
          description: "Investmentfonds-Rechner 2026: Fondssparplan & Einmalanlage, Agio + TER-Kostenverlust, Aktivfonds vs. Welt-ETF, 30% Teilfreistellung & Ziel-Sparrate.",
          keywords: "investmentfonds rechner 2026, fondssparplan rechner, ausgabeaufschlag ter, aktivfonds vs etf, teilfreistellung 30 prozent"
        }
      }
    },
    fields: [
      { id: "initialInvestment", label: "Initial Lump Sum", type: "currency", defaultValue: 10000, min: 0, step: 1000 },
      { id: "monthlySip", label: "Monthly SIP", type: "currency", defaultValue: 500, min: 0, step: 50 },
      { id: "grossAnnualReturnPct", label: "Expected Annual Return (%)", type: "percent", defaultValue: 8.5, min: -15, max: 35, step: 0.25 },
      { id: "expenseRatioPct", label: "Expense Ratio / TER (%)", type: "percent", defaultValue: 0.05, min: 0, max: 10, step: 0.05 },
      { id: "years", label: "Investment Horizon (Years)", type: "number", defaultValue: 25, min: 1, max: 50, step: 1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "vat-calculator",
    slugs: {
      en: "vat-calculator",
      es: "calculadora-iva",
      de: "mehrwertsteuer-rechner",
      fr: "calculateur-tva"
    },
    title: "VAT Calculator",
    category: "Financial",
    description: "Add VAT to net prices, reverse-calculate VAT from gross totals, build mixed-rate invoices, and compute B2B Output vs. Input VAT returns across 35 countries.",
    meta: {
      title: "VAT Calculator 2026: Add, Reverse & Invoice VAT",
      description: "Free 2026 UK, EU & Global VAT Calculator: add or reverse-extract VAT, fix the gross subtraction trap, build mixed-rate invoices, and calculate B2B VAT returns.",
      keywords: "vat calculator 2026, reverse vat calculator, add remove vat, uk 20 percent vat, b2b vat return calculator, eu vat rates 2026",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de IVA",
        description: "Suma o extrae el IVA (21%, 10%, 4% y 35 países), evita el error de resta directa, genera facturas mixtas y calcula tu liquidación B2B de IVA repercutido y soportado.",
        meta: {
          title: "Calculadora de IVA 2026: Sumar, Quitar y Factura",
          description: "Calculadora de IVA 2026 para España, México y 35 países: suma o quita el 21% y 16% de IVA, arma facturas con tipos mixtos y calcula la liquidación B2B.",
          keywords: "calculadora de iva 2026, sacar iva 21 por ciento, quitar iva precio bruto, factura iva mixto, iva repercutido y soportado",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur TVA",
        description: "Convertissez HT en TTC, extrayez la TVA (20 %, 10 %, 5,5 %, 2,1 % et 35 pays), créez des devis multi-taux et calculez la TVA nette à décaisser ou crédit de TVA.",
        meta: {
          title: "Calculateur TVA 2026 : HT en TTC, Inverse & Devis",
          description: "Calculateur TVA 2026 (France 20 %, 10 %, 5,5 % et 35 pays) : passez de HT à TTC ou TTC à HT, créez une facture multi-taux et simulez la TVA collectée/déductible.",
          keywords: "calculateur tva 2026, ht en ttc, ttc en ht 20 pourcent, facture tva multi taux, tva collectee deductible",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Mehrwertsteuer-Rechner",
        description: "Berechnen Sie 19 % und 7 % Mehrwertsteuer (Netto zu Brutto & Brutto zu Netto), gemischte Rechnungen und die Umsatzsteuer-Zahllast mit Vorsteuerabzug für 35 Länder.",
        meta: {
          title: "Mehrwertsteuer-Rechner 2026: 19%, 7% & Netto",
          description: "Mehrwertsteuer-Rechner 2026 (19 %, 7 %, 8,1 % CH & 35 Länder): Netto-Brutto-Umrechnung, gemischte Rechnungen, CSV-Export und Umsatzsteuer-Voranmeldung B2B.",
          keywords: "mehrwertsteuer rechner 2026, mwst 19 prozent berechnen, brutto in netto umrechnen, vorsteuer umsatzsteuer zahllast",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "amount", label: "Amount (Net, Gross, or VAT)", type: "currency", defaultValue: 100, min: 0, max: 1000000000 },
      { id: "vatRate", label: "VAT / GST Rate (%)", type: "percent", defaultValue: 20, min: 0, max: 100 },
      { id: "quantity", label: "Quantity", type: "number", defaultValue: 1, min: 1, max: 1000000 },
      { id: "discountPct", label: "Pre-VAT Trade Discount (%)", type: "percent", defaultValue: 0, min: 0, max: 100 },
      { id: "taxableSalesNet", label: "B2B Taxable Sales (Net)", type: "currency", defaultValue: 50000, min: 0 },
      { id: "deductiblePurchasesNet", label: "B2B Deductible Purchases (Net)", type: "currency", defaultValue: 22000, min: 0 },
      { id: "reverseChargePurchasesNet", label: "Reverse-Charge B2B Purchases (Net)", type: "currency", defaultValue: 10000, min: 0 }
    ],
    logicModule: "financial"
  },
  {
    slug: "rmd-calculator",
    slugs: {
      en: "rmd-calculator",
      es: "calculadora-rmd",
      de: "rmd-rechner",
      fr: "calculateur-rmd"
    },
    title: "RMD Calculator",
    category: "Financial",
    description: "Calculate your 2026 Required Minimum Distribution (RMD) under SECURE 2.0 using IRS Table III, Table II (younger spouse), Canada RRIF/FERR rates, $111,000 QCD savings, and April-1 trap modeling.",
    meta: {
      title: "RMD Calculator 2026: IRS Tables & SECURE 2.0",
      description: "Free 2026 RMD Calculator: compute IRS Table III & Table II (younger spouse) withdrawals, SECURE 2.0 age 73/75 schedule to age 100, $111k QCD tax savings, April-1 trap & CSV.",
      keywords: "rmd calculator 2026, required minimum distribution calculator, secure 2.0 rmd age 73 75, irs uniform lifetime table, irs joint life table ii, qcd limit 2026 111000",
      lastUpdated: "2026-12-24"
    },
    translations: {
      es: {
        title: "Calculadora RMD (Distribución Mínima)",
        description: "Calcula tu Distribución Mínima Requerida (RMD) 2026 bajo SECURE 2.0 con Tablas III y II del IRS, proyección hasta los 100 años, ahorro fiscal QCD (111.000 $) y CSV.",
        meta: {
          title: "Calculadora RMD 2026: Tablas IRS y SECURE 2.0",
          description: "Calculadora RMD 2026 gratuita: Tablas III y II del IRS (cónyuge menor), edades SECURE 2.0 (73/75), trampa del 1 de abril, donación QCD (111.000 $) y tabla CSV.",
          keywords: "calculadora rmd 2026, distribucion minima requerida irs, tabla uniforme vida irs, secure act 2.0 edad 73 75, qcd 111000"
        }
      },
      fr: {
        title: "Calculateur RMD & FERR (Retrait Minimal)",
        description: "Calculez votre Distribution Minimale Requise (RMD) 2026 selon les tables IRS III & II (SECURE 2.0) ou le retrait minimal FERR canadien, avec projection jusqu'à 100 ans et QCD.",
        meta: {
          title: "Calculateur RMD 2026 : Tables IRS & FERR",
          description: "Calculateur RMD & FERR 2026 gratuit : tables IRS III & II (conjoint plus jeune), SECURE 2.0 (73/75 ans), retrait minimal FERR Canada, piège du 1er avril, QCD et CSV.",
          keywords: "calculateur rmd 2026, distribution minimale requise irs, retrait minimal ferr canada, table irs uniform lifetime, secure act 2.0"
        }
      },
      de: {
        title: "RMD-Rechner (US-Pflichtentnahme)",
        description: "Berechnen Sie Ihre 2026 Required Minimum Distribution (RMD) für 401(k) und Traditional IRA nach IRS-Tabelle III & II (SECURE 2.0), inkl. 100-Jahre-Plan, QCD (111.000 USD) & CSV.",
        meta: {
          title: "RMD-Rechner 2026: IRS-Tabelle & SECURE 2.0",
          description: "Kostenloser RMD-Rechner 2026 für 401(k) & Traditional IRA: IRS-Tabelle III & II (jüngerer Ehepartner), SECURE 2.0 Alter 73/75, April-Falle, 111.000 USD QCD & CSV.",
          keywords: "rmd rechner 2026, required minimum distribution tabelle, 401k pflichtentnahme, irs uniform lifetime table, secure 2.0 alter 73 75"
        }
      }
    },
    fields: [
      { id: "regime", label: "Tax Regime (US IRS / Canada RRIF)", type: "select", defaultValue: "US_IRS", options: [{ label: "US IRS (Table III / Table II)", value: "US_IRS" }, { label: "Canada CRA (RRIF / FERR)", value: "CA_RRIF" }] },
      { id: "priorDec31Balance", label: "Prior Dec 31 Account Balance", type: "number", defaultValue: 500000 },
      { id: "birthYear", label: "Owner Birth Year", type: "number", defaultValue: 1953 },
      { id: "expectedAnnualReturnPct", label: "Expected Annual Return (%)", type: "number", defaultValue: 5.5 },
      { id: "marginalTaxRatePct", label: "Marginal Tax Rate (%)", type: "number", defaultValue: 24 }
    ],
    logicModule: "financial"
  },
  {
    slug: "bond-calculator",
    slugs: {
      en: "bond-calculator",
      es: "calculadora-de-bonos",
      de: "anleihenrechner",
      fr: "calculateur-d-obligations"
    },
    title: "Bond Calculator",
    category: "Financial",
    description: "Calculate fair bond Clean & Dirty prices, Yield to Maturity (YTM), Effective Annual Yield (EAY), Macaulay & Modified Duration, Convexity, Callable YTC/YTW, and Muni TEY.",
    meta: {
      title: "Bond Calculator: Price, YTM, Duration & YTC (2026)",
      description: "Free 2026 bond calculator: compute fair Clean/Dirty price, YTM & EAY, Macaulay/Modified Duration, convexity, Callable YTC/YTW, and Muni TEY.",
      keywords: "bond calculator, bond price calculator, yield to maturity, ytm calculator, modified duration convexity, callable ytc ytw, muni tax equivalent yield 2026",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Bonos",
        description: "Calcula el precio limpio y sucio, TIR al vencimiento (YTM), Duración Modificada, convexidad, cupón corrido, Yield to Call (YTC) y rentabilidad neta.",
        meta: {
          title: "Calculadora de Bonos 2026: Precio, TIR y Duración",
          description: "Calcula en 2026 el precio limpio/sucio de un bono, TIR (YTM), Duración Modificada, convexidad, cupón corrido, bonos callable (YTC) y rentabilidad neta.",
          keywords: "calculadora de bonos 2026, precio bono tir ytm, duracion modificada convexidad, cupon corrido ytc",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculateur d'Obligations",
        description: "Calculez le cours pied de coupon, prix dirty (coupon couru), TRA/effectif, duration modifiée, convexité, rendement au rappel (YTC) et rendement net.",
        meta: {
          title: "Calculateur d'Obligations 2026 : Prix, TRA & YTC",
          description: "Calculez en 2026 le cours pied de coupon, TRA/effectif, duration modifiée, convexité, coupon couru, rendement au rappel (YTC) et rendement net.",
          keywords: "calculateur obligations 2026, prix obligation tra, duration modifiee convexite, coupon couru ytc",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Anleihenrechner",
        description: "Berechnen Sie fairen Clean- und Dirty-Kurs (Stückzinsen), YTM & Effektivzins, Modified Duration, Konvexität, Yield to Call (YTC) und Nettorendite.",
        meta: {
          title: "Anleihenrechner 2026: Kurs, YTM, Duration & YTC",
          description: "Anleihenrechner 2026: Berechnen Sie fairen Clean/Dirty-Kurs, YTM, Modified Duration, Konvexität, Stückzinsen, Yield to Call (YTC) & Nettorendite.",
          keywords: "anleihenrechner 2026, anleihekurs ytm berechnen, modified duration konvexitaet, stueckzinsen ytc",
          lastUpdated: "2026-12-25",
        },
      },
    },
    fields: [
      { id: "faceValue", label: "Face / Par Value", type: "currency", defaultValue: 1000, min: 1 },
      { id: "couponRatePct", label: "Annual Coupon Rate (%)", type: "percent", defaultValue: 5, min: 0, max: 50, step: 0.125 },
      { id: "yearsToMaturity", label: "Years to Maturity", type: "years", defaultValue: 10, min: 0.5, max: 100, step: 0.5 },
      { id: "frequency", label: "Coupons per Year", type: "number", defaultValue: 2, min: 1, max: 12, step: 1 },
      { id: "ytmInputPct", label: "Target Market YTM (%)", type: "percent", defaultValue: 6, min: -25, max: 150, step: 0.05 },
      { id: "daysSinceLastCoupon", label: "Days Since Last Coupon", type: "number", defaultValue: 0, min: 0, max: 365, step: 1 },
      { id: "taxRatePct", label: "Investor Tax Rate (%)", type: "percent", defaultValue: 24, min: 0, max: 60, step: 0.5 }
    ],
    logicModule: "financial"
  },
  {
    slug: "p-value-calculator",
    slugs: {
      en: "p-value-calculator",
      es: "calculadora-de-valor-p",
      de: "p-wert-rechner",
      fr: "calculateur-de-valeur-p"
    },
    title: "P-Value Calculator",
    category: "Math",
    description: "Calculate the p-value for Z, T, Chi-Square, and F tests to determine statistical significance.",
    meta: {
      title: "P-Value Calculator | Z-test, T-test, Chi-square, F-test",
      description: "Free online p-value calculator. Find out if your results are statistically significant by calculating the p-value from Z, T, F, and Chi-square statistics.",
      keywords: "p-value calculator, p value, z test p value, t test p value, chi square p value, f test p value, statistical significance",
      lastUpdated: "2025-06-01"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "average-return-calculator",
    slugs: {
      en: "average-return-calculator",
      es: "calculadora-rendimiento-promedio",
      de: "durchschnittliche-rendite-rechner",
      fr: "calculateur-rendement-moyen"
    },
    title: "Average Return Calculator",
    category: "Financial",
    description: "Calculate Geometric Mean (CAGR), Arithmetic Mean, Volatility Drag, Real Fisher Return, and Cash-Flow IRR for any investment portfolio.",
    meta: {
      title: "Average Return Calculator (2026) – CAGR & Drag",
      description: "Free 2026 Average Return Calculator: compare Geometric Mean (CAGR) vs Arithmetic Mean, measure Volatility Drag, Real Fisher inflation return, fees, and DCA IRR.",
      keywords: "average return calculator, geometric mean return, arithmetic vs geometric return, cagr calculator, volatility drag calculator, portfolio return, money-weighted irr",
      lastUpdated: "2026-12-25"
    },
    fields: [
      { id: "initialCapital", label: "Initial Portfolio Value", type: "currency", defaultValue: 10000, unit: "$", min: 0 },
      { id: "frequency", label: "Period Frequency", type: "select", defaultValue: "annual", options: [{ label: "Annual", value: "annual" }, { label: "Quarterly", value: "quarterly" }, { label: "Monthly", value: "monthly" }] },
      { id: "inflationPct", label: "Annual Inflation Rate", type: "percent", defaultValue: 2.5, unit: "%", min: -10, max: 50 },
      { id: "annualFeePct", label: "Annual Expense Ratio (TER)", type: "percent", defaultValue: 0.03, unit: "%", min: 0, max: 15 },
      { id: "taxRatePct", label: "Capital Gains Tax Rate", type: "percent", defaultValue: 15, unit: "%", min: 0, max: 60 },
      { id: "years", label: "Holding Horizon (Years)", type: "years", defaultValue: 7, unit: "yr", min: 0, max: 100 }
    ],
    logicModule: "financial",
    translations: {
      es: {
        title: "Calculadora de Rendimiento Promedio",
        description: "Calcule la media geométrica (CAGR), media aritmética, arrastre de volatilidad, retorno real Fisher y TIR de aportaciones periódicas.",
        meta: {
          title: "Calculadora Rendimiento Promedio (2026) – CAGR",
          description: "Calculadora gratuita 2026 de rendimiento promedio: compare media geométrica (CAGR) vs aritmética, arrastre de volatilidad, inflación real Fisher, comisiones y TIR.",
          keywords: "calculadora de rendimiento promedio, media geometrica vs aritmetica, cagr, arrastre de volatilidad, rentabilidad real fisher, tir cartera",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Rendement Moyen",
        description: "Calculez la moyenne géométrique (TCAC / CAGR), la moyenne arithmétique, le coût de volatilité, le rendement réel Fisher et le TRI DCA.",
        meta: {
          title: "Calculateur Rendement Moyen (2026) – TCAC & Vol.",
          description: "Calculateur gratuit 2026 de rendement moyen : comparez moyenne géométrique (TCAC) et arithmétique, coût de volatilité, inflation réelle Fisher, frais et TRI.",
          keywords: "calculateur rendement moyen, moyenne geometrique rendement, tcac cagr, cout de volatilite, rendement reel fisher, tri portefeuille",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Durchschnittliche-Rendite-Rechner",
        description: "Berechnen Sie geometrisches Mittel (CAGR), arithmetisches Mittel, Volatilitäts-Drag, reale Fisher-Rendite und Sparplan-IZF (IRR).",
        meta: {
          title: "Durchschnittliche Rendite Rechner (2026) – CAGR",
          description: "Kostenloser 2026 Rendite-Rechner: Geometrisches Mittel (CAGR) vs. Arithmetisches Mittel, Volatilitäts-Drag, reale Fisher-Rendite, TER-Gebühren und Sparplan-IZF.",
          keywords: "durchschnittliche rendite rechner, geometrische rendite, arithmetisches mittel, cagr rechner, volatilitaets drag, reale rendite fisher, izf irr",
          lastUpdated: "2026-12-25"
        }
      }
    }
  },
  {
    slug: "debt-to-income-ratio-calculator",
    slugs: {
      en: "debt-to-income-ratio-calculator",
      es: "calculadora-ratio-deuda-ingreso",
      de: "schulden-einkommens-verhaeltnis-rechner",
      fr: "calculateur-ratio-endettement"
    },
    title: "Debt-to-Income Ratio Calculator",
    category: "Financial",
    description: "Calculate your Front-End & Back-End Debt-to-Income (DTI) ratio, check 2026 mortgage limits (28/36, FHA, VA, QM, EU 35%), and solve exactly how to reach your target DTI.",
    meta: {
      title: "DTI Calculator 2026: Front/Back-End & Loan Limits",
      description: "Free 2026 Debt-to-Income (DTI) ratio calculator: check Front-End & Back-End DTI against 28/36 Conventional, FHA, VA, QM & EU 35% limits with Fix-My-DTI solver.",
      keywords: "debt to income ratio calculator, dti calculator 2026, front end vs back end dti, 28 36 rule mortgage, fha va dti limit, hcsf 35 taux endettement",
      lastUpdated: "2026-12-25"
    },
    fields: [
      { id: "grossMonthlyIncome", label: "Monthly Income (Gross/Net)", type: "currency", defaultValue: 9000, unit: "$", min: 0 },
      { id: "housingMonthlyDebt", label: "Housing Payment (PITI / Rent)", type: "currency", defaultValue: 2600, unit: "$", min: 0 },
      { id: "autoLoanMonthly", label: "Auto Loan Payment", type: "currency", defaultValue: 480, unit: "$", min: 0 },
      { id: "studentLoanMonthly", label: "Student Loan Payment", type: "currency", defaultValue: 270, unit: "$", min: 0 },
      { id: "creditCardMinMonthly", label: "Credit Card Minimums", type: "currency", defaultValue: 150, unit: "$", min: 0 },
      { id: "targetBackEndDtiPct", label: "Target Back-End DTI (%)", type: "percent", defaultValue: 36, unit: "%", min: 15, max: 55 },
      { id: "benchmarkMortgageRatePct", label: "Benchmark Mortgage Rate (%)", type: "percent", defaultValue: 6.35, unit: "%", min: 0, max: 20 }
    ],
    logicModule: "financial",
    translations: {
      es: {
        title: "Calculadora de Ratio Deuda-Ingreso (DTI)",
        description: "Calcula tu tasa de esfuerzo de vivienda (Front-End) y total (Back-End), comprueba el límite del 35% neto y descubre cómo reducir cuotas o ampliar tu hipoteca.",
        meta: {
          title: "Calculadora Ratio DTI 2026: Deuda-Ingreso y 35%",
          description: "Calculadora gratuita 2026 de ratio deuda-ingreso (DTI): evalúa tu tasa de esfuerzo de vivienda y total frente al tope 35% Banco de España y límites hipotecarios.",
          keywords: "calculadora ratio deuda ingreso, calculadora dti 2026, tasa de esfuerzo hipoteca 35, capacidad endeudamiento, ratio hipotecario españa",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Taux d’Endettement (DTI)",
        description: "Calculez votre taux d’endettement immobilier (HCSF 35% net) et votre reste à vivre, comparez les seuils bancaires 2026 et optimisez votre capacité d’emprunt.",
        meta: {
          title: "Taux d’Endettement 2026 : Calcul HCSF 35% & DTI",
          description: "Calculateur gratuit 2026 de taux d’endettement (DTI) : vérifiez la norme HCSF 35% net, le reste à vivre, la capacité d’emprunt et comment réduire votre taux.",
          keywords: "calculateur taux endettement 2026, norme hcsf 35 pourcent, reste a vivre credit immobilier, ratio dti france, capacite emprunt",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Schulden-Einkommens-Verhältnis-Rechner (DTI)",
        description: "Berechnen Sie Wohnkostenquote (Front-End) und Gesamt-DTI (Back-End), prüfen Sie die 35%-Netto-Bankgrenze und ermitteln Sie Ihren exakten Kreditspielraum 2026.",
        meta: {
          title: "DTI-Rechner 2026: Schulden-Einkommens-Quote",
          description: "Kostenloser 2026 DTI-Rechner: Berechnen Sie Wohnkostenquote & Gesamt-DTI, prüfen Sie die 35%-Netto-Bankgrenze sowie US-Limits und optimieren Sie Ihren Spielraum.",
          keywords: "schulden einkommens verhaeltnis rechner, dti rechner 2026, verschuldungsquote berechnen, 35 prozent regel baufinanzierung, kredittragfaehigkeit",
          lastUpdated: "2026-12-25"
        }
      }
    }
  },
  {
    slug: "boat-loan-calculator",
    slugs: {
      en: "boat-loan-calculator",
      es: "calculadora-prestamo-barco",
      de: "bootskredit-rechner",
      fr: "calculateur-pret-bateau"
    },
    title: "Boat Loan Calculator",
    category: "Financial",
    description: "Calculate monthly boat loan payments, extra-payment payoff savings, 5–20 year term comparisons, amortization schedules, and true marine ownership costs.",
    meta: {
      title: "Boat Loan Calculator 2026: Payment & True Cost",
      description: "Free 2026 boat loan calculator: 5–20 yr payments, trade-in tax credit, extra payoff savings, Year-3 underwater equity check, ownership TCO & CSV schedule.",
      keywords: "boat loan calculator 2026, marine financing calculator, yacht loan calculator, boat amortization schedule, boat ownership cost tco",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Préstamo de Barco",
        description: "Calcula cuotas mensuales de préstamo náutico a 5–20 años, ahorro por amortización anticipada, riesgo de patrimonio negativo al año 3 y costes reales de propiedad.",
        meta: {
          title: "Calculadora Préstamo Barco 2026: Cuota y Coste",
          description: "Calcula tu préstamo náutico 2026: cuotas a 5–20 años, ahorro con pagos extra, riesgo de saldo negativo al año 3, costes reales de amarre y seguro con CSV.",
          keywords: "calculadora prestamo barco 2026, financiacion nautica yate, cuota barco 15 anos, gastos amarre seguro barco",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Prêt Bateau",
        description: "Simulez votre financement bateau ou yacht sur 5 à 20 ans : mensualité, remboursement anticipé, risque d'équité négative à 3 ans, place de port et tableau CSV.",
        meta: {
          title: "Prêt Bateau 2026 : Mensualité, TCO & Amort.",
          description: "Simulez votre prêt bateau ou yacht 2026 sur 5 à 20 ans : mensualité, tableau d'amortissement, remboursement anticipé, équité à 3 ans, port et export CSV.",
          keywords: "pret bateau 2026, financement bateau yacht, simulateur credit nautique, cout annuel port entretien bateau",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Bootskredit-Rechner",
        description: "Berechnen Sie Monatsraten für Boots- und Yachtfinanzierungen über 5–20 Jahre inklusive Sondertilgung, 3-Jahres-Restwert-Check, Liegeplatz- und Wartungskosten.",
        meta: {
          title: "Bootskredit-Rechner 2026: Rate, Zins & TCO",
          description: "Kostenloser Bootskredit-Rechner 2026 für 5–20 Jahre: Monatsrate, Sondertilgung, Restwert-Check nach 3 Jahren, Liegeplatz- & Wartungskosten mit CSV-Export.",
          keywords: "bootskredit rechner 2026, yacht finanzierung berechnen, bootsdarlehen 15 jahre, liegeplatz wartung kosten",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "boatPrice", label: "Boat Purchase Price", type: "currency", defaultValue: 50000, min: 0, max: 10000000 },
      { id: "downPayment", label: "Cash Down Payment", type: "currency", defaultValue: 10000, min: 0, max: 5000000 },
      { id: "tradeInValue", label: "Trade-In Vessel Value", type: "currency", defaultValue: 0, min: 0, max: 5000000 },
      { id: "interestRatePct", label: "Interest Rate (APR %)", type: "percent", defaultValue: 6.99, min: 0, max: 40 },
      { id: "termMonths", label: "Loan Term (Months)", type: "number", defaultValue: 180, min: 6, max: 360 },
      { id: "salesTaxPct", label: "Sales Tax / VAT (%)", type: "percent", defaultValue: 7, min: 0, max: 35 },
      { id: "extraMonthlyPayment", label: "Extra Monthly Principal", type: "currency", defaultValue: 0, min: 0, max: 100000 }
    ],
    logicModule: "financial"
  },
  {
    slug: "rental-property-calculator",
    slugs: {
      en: "rental-property-calculator",
      es: "calculadora-propiedad-alquiler",
      de: "mietobjekt-rechner",
      fr: "calculateur-propriete-locative"
    },
    title: "Rental Property Calculator",
    category: "Financial",
    description: "Analyze rental property monthly cash flow, NOI, Cap Rate, Cash-on-Cash Return, DSCR, 10–30 year IRR, depreciation tax shields, and BRRRR refinance velocity.",
    meta: {
      title: "Rental Property Calculator (2026) – ROI & DSCR",
      description: "Free 2026 Rental Property Calculator: compute monthly cash flow, NOI, Cap Rate, Cash-on-Cash ROI with closing costs, DSCR, 10-year IRR, AfA/IRS depreciation & BRRRR.",
      keywords: "rental property calculator, cash on cash return calculator, rental cash flow calculator, dscr calculator, brrrr calculator, cap rate noi irr 2026",
      lastUpdated: "2026-12-25"
    },
    fields: [
      { id: "purchasePrice", label: "Purchase Price", type: "currency", defaultValue: 300000, unit: "$", min: 10000 },
      { id: "downPaymentPct", label: "Down Payment (%)", type: "percent", defaultValue: 20, unit: "%", min: 0, max: 100 },
      { id: "interestRatePct", label: "Mortgage Interest Rate", type: "percent", defaultValue: 6.5, unit: "%", min: 0, max: 25 },
      { id: "monthlyRent", label: "Gross Monthly Rent", type: "currency", defaultValue: 2600, unit: "$", min: 0 },
      { id: "vacancyRatePct", label: "Vacancy Rate (%)", type: "percent", defaultValue: 5, unit: "%", min: 0, max: 50 },
      { id: "closingCostsPct", label: "Closing Costs (%)", type: "percent", defaultValue: 3, unit: "%", min: 0, max: 25 }
    ],
    logicModule: "financial",
    translations: {
      es: {
        title: "Calculadora de Propiedad de Alquiler",
        description: "Analice flujo de caja mensual, NOI, Cap Rate, Cash-on-Cash con gastos de compra, DSCR, TIR a 10–30 años y refinanciación BRRRR en viviendas en alquiler.",
        meta: {
          title: "Calculadora Propiedad Alquiler (2026) – ROI y NOI",
          description: "Calculadora gratuita 2026 de alquiler: flujo de caja mensual, NOI, Cap Rate, Cash-on-Cash con ITP/gastos, DSCR, TIR a 10 años, amortización fiscal y BRRRR.",
          keywords: "calculadora propiedad alquiler, rentabilidad alquiler 2026, flujo de caja inmueble, cap rate cash on cash, tir inmobiliaria, dscr",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Propriété Locative",
        description: "Calculez cashflow mensuel, NOI, rendement net, Cash-on-Cash avec frais de notaire, DSCR, TRI sur 10–30 ans, amortissement LMNP et refinancement BRRRR.",
        meta: {
          title: "Calculateur Propriété Locative (2026) – Cashflow",
          description: "Calculateur gratuit 2026 d'investissement locatif : cashflow mensuel, NOI, rentabilité nette, Cash-on-Cash avec frais de notaire, DSCR, TRI 10 ans et LMNP.",
          keywords: "calculateur propriete locative, rentabilite locative 2026, cashflow immobilier, lmnp amortissement, frais de notaire tri, dscr locatif",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Mietobjekt-Rechner",
        description: "Berechnen Sie monatlichen Cashflow, Netto-Mietrendite, Eigenkapitalrendite inkl. Kaufnebenkosten, DSCR, 10-Jahres-IRR, 2 %/3 % AfA-Steuervorteil und BRRRR.",
        meta: {
          title: "Mietobjekt-Rechner (2026) – Cashflow & Rendite",
          description: "Kostenloser 2026 Mietobjekt-Rechner: Cashflow, Netto-Rendite, Eigenkapitalrendite inkl. Kaufnebenkosten, DSCR, 10-Jahres-IRR nach Spekulationsfrist & AfA.",
          keywords: "mietobjekt rechner 2026, immobilien rendite rechner, cashflow vermietung, eigenkapitalrendite kaufnebenkosten, afa steuervorteil, irr immobilie",
          lastUpdated: "2026-12-25"
        }
      }
    }
  },
  {
    slug: "fha-loan-calculator",
    slugs: {
      en: "fha-loan-calculator",
      es: "calculadora-prestamo-fha",
      de: "fha-kredit-rechner",
      fr: "calculateur-pret-fha"
    },
    title: "FHA Loan Calculator",
    category: "Financial",
    description: "Calculate 2026 FHA mortgage payments with official HUD ML 2023-05 auto-MIP (0.15%–0.75%), 1.75% UFMIP, 2026 1–4 unit loan limits ($541,287–$1,249,125), FHA vs. Conventional comparator, and 31%/43% DTI.",
    meta: {
      title: "FHA Loan Calculator 2026 — MIP, Limits & DTI",
      description: "Free 2026 FHA Loan Calculator with official HUD auto-MIP (0.15%–0.75%), 1.75% UFMIP, 11-year drop-off, 2026 FHA limits (541k–1.25M), Conventional vs. FHA & DTI.",
      keywords: "fha loan calculator 2026, 2026 fha loan limits 541287, fha mip calculator 0.55 0.50 0.15, fha vs conventional loan calculator, fha 3.5 down payment, fha 31 43 dti",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Préstamo FHA",
        description: "Calcula tu hipoteca FHA en 2026 con tabla oficial HUD MIP (0,15%–0,75%), 1,75% UFMIP, límites FHA 2026 (541.287–1.249.125 USD), FHA vs. Convencional y DTI.",
        meta: {
          title: "Calculadora Préstamo FHA 2026 — MIP, Cuota y DTI",
          description: "Calcula gratis tu hipoteca FHA en 2026: cuota mensual, prima UFMIP del 1,75% y MIP anual HUD (0,15%–0,75%), límites 2026, comparador FHA vs. Convencional y DTI.",
          keywords: "calculadora prestamo fha 2026, limites fha 2026 541287, seguro mip hipoteca fha, fha vs convencional, 3.5 por ciento enganche fha, ratio dti 31 43",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Prêt FHA",
        description: "Simulez un prêt immobilier FHA en 2026 : grille officielle HUD MIP (0,15%–0,75%), UFMIP 1,75%, plafonds 2026 (541k–1,25M USD), FHA vs Conventionnel & DTI.",
        meta: {
          title: "Calculateur Prêt FHA 2026 — MIP, Limites & DTI",
          description: "Calculez gratuitement votre prêt FHA en 2026 : mensualité PITI, UFMIP 1,75% et MIP annuel HUD (0,15%–0,75%), plafonds 2026, comparatif Conventionnel & DTI.",
          keywords: "calculateur pret fha 2026, limites pret fha 2026, assurance mip fha 1.75 0.55, fha vs pret conventionnel, apport 3.5 pourcent usa, ratio dti 31 43",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "FHA-Kreditrechner (US-Hypothek)",
        description: "Berechne 2026 US-FHA-Hypotheken mit offizieller HUD-MIP-Tabelle (0,15%–0,75%), 1,75% UFMIP, 2026 FHA-Limits (541.287–1.249.125 USD), Vergleich & DTI.",
        meta: {
          title: "FHA-Kreditrechner 2026 — Rate, MIP & US-Limits",
          description: "Berechne 2026 gratis US-FHA-Darlehen: Monatsrate, 1,75% UFMIP, automatische HUD-MIP (0,15%–0,75%), 2026 FHA-Grenzen, FHA vs. Konventionell & 31%/43%-DTI.",
          keywords: "fha kredit rechner 2026, fha hypothek usa rechner, fha mip versicherung 1.75 0.55, fha limits 2026 541287, us immobilienfinanzierung 3.5 anzahlung, dti 31 43",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "homePrice", label: "Home Price", type: "number", defaultValue: 375000 },
      { id: "downPaymentPct", label: "Down Payment (%)", type: "number", defaultValue: 3.5 },
      { id: "interestRatePct", label: "Interest Rate (%)", type: "number", defaultValue: 6.125 },
      { id: "loanTermYears", label: "Loan Term (Years)", type: "number", defaultValue: 30 },
      { id: "annualPropertyTax", label: "Annual Property Tax", type: "number", defaultValue: 4200 },
      { id: "annualHomeInsurance", label: "Annual Home Insurance", type: "number", defaultValue: 1500 }
    ],
    logicModule: "financial"
  },
  {
    slug: "down-payment-calculator",
    slugs: {
      en: "down-payment-calculator",
      es: "calculadora-pago-inicial",
      de: "anzahlung-rechner",
      fr: "calculateur-apport-initial"
    },
    title: "Down Payment Calculator",
    category: "Financial",
    description: "Calculate exact 2026 cash-to-close (down payment + closing costs), 3.5% FHA vs. 5%/10%/20% PMI-free tiers, reverse buying power, and HYSA savings timeline.",
    meta: {
      title: "Down Payment Calculator 2026 — Cash, PMI & Goal",
      description: "Free 2026 Down Payment Calculator: model cash-to-close, closing costs, 3.5% FHA vs. 20% PMI-free tiers, 2026 FHFA limits, buying power & HYSA timeline.",
      keywords: "down payment calculator 2026, cash to close calculator, 3.5 fha vs 20 percent down, pmi drop off 78 ltv, house down payment savings goal, closing costs calculator",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Pago Inicial y Entrada",
        description: "Calcula en 2026 el efectivo total para comprar vivienda o coche: entrada + ITP/gastos, comparativa 3,5%–20%, poder de compra inverso y plan de ahorro.",
        meta: {
          title: "Calculadora Pago Inicial 2026 — Entrada y Gastos",
          description: "Calcula gratis tu pago inicial en 2026: entrada de vivienda o coche, ITP y gastos de escritura, comparativa de tramos, poder de compra y tiempo de ahorro.",
          keywords: "calculadora pago inicial 2026, entrada hipoteca gastos itp, calculadora enganche casa auto, cuanto ahorrar para comprar piso, hipoteca 80 por ciento",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur d'Apport Initial & Frais de Notaire",
        description: "Simulez en 2026 votre apport personnel immobilier ou auto : apport + frais de notaire, comparaison 3,5%–20%, budget d'achat maximal et délai d'épargne.",
        meta: {
          title: "Calculateur Apport Initial 2026 — Notaire & Prêt",
          description: "Calculez gratuitement votre apport initial en 2026 : apport personnel, frais de notaire ancien ou neuf, comparatif 3,5% à 20%, capacité d'achat et épargne.",
          keywords: "calculateur apport initial 2026, apport personnel immobilier frais de notaire, combien apport pret immobilier, apport voiture credit auto, epargne achat maison",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Anzahlung & Eigenkapital Rechner",
        description: "Berechne 2026 Eigenkapital & Kaufnebenkosten für Haus oder Auto: 3,5%–20% Vergleich, umgekehrte Kaufkraft-Formel, Tagesgeld-Sparziel und CSV-Export.",
        meta: {
          title: "Anzahlung & Eigenkapital Rechner 2026 — Haus/Auto",
          description: "Berechne 2026 gratis Anzahlung, Eigenkapital & Kaufnebenkosten (Grunderwerbsteuer, Notar, Makler) für Haus oder Auto inkl. Vergleich, Kaufkraft & Sparplan.",
          keywords: "anzahlung rechner 2026, eigenkapital rechner hauskauf, kaufnebenkosten berechnen, anzahlung auto finanzierung, wie viel eigenkapital immobilie",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "purchasePrice", label: "Purchase Price", type: "number", defaultValue: 425000 },
      { id: "downPaymentPct", label: "Down Payment (%)", type: "number", defaultValue: 10 },
      { id: "closingCostsPct", label: "Closing Costs (%)", type: "number", defaultValue: 3.0 },
      { id: "interestRatePct", label: "Interest Rate (%)", type: "number", defaultValue: 6.5 },
      { id: "loanTermYears", label: "Loan Term (Years)", type: "number", defaultValue: 30 },
      { id: "pmiAnnualRatePct", label: "Annual PMI Rate (%)", type: "number", defaultValue: 0.65 }
    ],
    logicModule: "financial"
  },
  {
    slug: "future-value-calculator",
    slugs: {
      en: "future-value-calculator",
      es: "calculadora-valor-futuro",
      de: "zukunftswert-rechner",
      fr: "calculateur-valeur-future"
    },
    title: "Future Value Calculator",
    category: "Financial",
    description: "Calculate the future value (FV) of a lump sum and periodic annuity (ordinary vs. annuity due) with annual to continuous compounding, inflation-adjusted real FV, and a reverse goal solver.",
    meta: {
      title: "Future Value Calculator 2026: FV & Real Annuity",
      description: "Free 2026 future value (FV) calculator for lump sums & annuities: compare annual to continuous compounding, inflation-adjusted real FV, taxes & goal solver.",
      keywords: "future value calculator 2026, fv annuity due calculator, continuous compounding fv, real future value inflation, reverse fv goal solver, time value money",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Valor Futuro",
        description: "Calcula el valor futuro (VF) de un capital único y anualidades ordinarias o anticipadas, compara capitalización anual a continua, VF real ajustado y metas.",
        meta: {
          title: "Calculadora Valor Futuro 2026: VF y Anualidad",
          description: "Calcula el valor futuro (VF) 2026 de capitales y anualidades: capitalización anual a continua, valor real tras inflación e impuestos y buscador de metas.",
          keywords: "calculadora valor futuro 2026, valor futuro anualidad anticipada, capitalizacion continua vf, valor futuro real inflacion, meta ahorro",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Valeur Future",
        description: "Calculez la valeur future (VF) d’un capital et de versements périodiques (terme échu ou d’avance), capitalisation annuelle à continue, VF réelle et objectif.",
        meta: {
          title: "Calculateur Valeur Future 2026 : VF & Rente",
          description: "Calculez la valeur future (VF) 2026 d’un capital et d’une annuité : capitalisation annuelle à continue, pouvoir d’achat réel après inflation et objectif.",
          keywords: "calculateur valeur future 2026, valeur future annuite, capitalisation continue vf, valeur future reelle inflation, simulateur objectif capital",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Zukunftswert-Rechner",
        description: "Berechnen Sie den Zukunftswert (Endwert / FV) von Einmalanlagen und Sparraten (vorschüssig vs. nachschüssig), jährlicher bis stetiger Verzinsung & Realwert.",
        meta: {
          title: "Zukunftswert-Rechner 2026: Endwert & Rente",
          description: "Kostenloser Zukunftswert-Rechner 2026 (FV): Einmalanlage & Renten-Endwert, jährliche bis stetige Verzinsung, realer Endwert nach Inflation & Ziel-Solver.",
          keywords: "zukunftswert rechner 2026, endwert berechnen vorschuessig nachschuessig, stetige verzinsung endwert, realer zukunftswert inflation",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "presentValue", label: "Present Value (Starting Amount)", type: "currency", defaultValue: 10000, min: 0 },
      { id: "periodicDeposit", label: "Periodic Deposit (PMT)", type: "currency", defaultValue: 500, min: 0 },
      { id: "annualRatePct", label: "Nominal Annual Rate (%)", type: "percent", defaultValue: 7.5, min: -50, max: 100, step: 0.1 },
      { id: "years", label: "Time Horizon (Years)", type: "years", defaultValue: 20, min: 0.1, max: 100, step: 0.5 },
      { id: "compoundingFrequency", label: "Compounding Frequency", type: "select", defaultValue: "monthly" },
      { id: "inflationRatePct", label: "Annual Inflation Rate (%)", type: "percent", defaultValue: 2.5, min: 0, max: 25, step: 0.25 },
      { id: "capitalGainsTaxPct", label: "Capital Gains Tax (%)", type: "percent", defaultValue: 15, min: 0, max: 50, step: 1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "mortgage-amortization-calculator",
    slugs: {
      en: "mortgage-amortization-calculator",
      es: "calculadora-amortizacion-hipoteca",
      de: "hypothekentilgung-rechner",
      fr: "calculateur-amortissement-hypothecaire"
    },
    title: "Mortgage Amortization Calculator",
    category: "Financial",
    description: "Calculate monthly mortgage P&I, model extra payments and bi-weekly payoff, view tipping point and Year-10 balance, and export yearly or monthly CSV schedules.",
    meta: {
      title: "Mortgage Amortization Calculator 2026 — Schedule",
      description: "2026 Mortgage Amortization Calculator: generate yearly & monthly schedules, test extra monthly/lump-sum/bi-weekly payoff, PMI drop-off, 15–30 yr terms & CSV.",
      keywords: "mortgage amortization calculator 2026, mortgage amortization schedule, extra principal payment calculator, biweekly mortgage payoff, tipping point, piti pmi",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Amortización de Hipoteca",
        description: "Calcula cuota fija, cuadro de amortización mensual y anual, amortizaciones anticipadas, punto de inflexión, comparativa 15–30 años y exportación CSV.",
        meta: {
          title: "Amortización de Hipoteca 2026 — Cuadro Mensual",
          description: "Calculadora de amortización de hipoteca 2026: genera tabla mensual y anual, simula pagos extra, calcula el punto de inflexión, compara 15–30 años y exporta CSV.",
          keywords: "calculadora amortizacion hipoteca 2026, cuadro de amortizacion mensual, amortizacion anticipada hipoteca, sistema frances, punto de inflexion",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculateur d'Amortissement Hypothécaire",
        description: "Simulez votre mensualité fixe, tableau d'amortissement annuel et mensuel, remboursement anticipé, point de bascule, taux semestriel canadien et export CSV.",
        meta: {
          title: "Amortissement Hypothécaire 2026 — Tableau Prêt",
          description: "Calculateur d'amortissement hypothécaire 2026 : tableau annuel et mensuel, remboursement anticipé, point de bascule, capitalisation canadienne et export CSV.",
          keywords: "calculateur amortissement hypothecaire 2026, tableau amortissement pret immobilier, remboursement anticipe, point de bascule, taux canadien",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Hypothekentilgungs-Rechner",
        description: "Berechnen Sie Monatsrate, kompletten Tilgungsplan, anfängliche Tilgung %, jährliche Sondertilgungen, Restschuld nach Zinsbindung und Anschlusszins-Risiko.",
        meta: {
          title: "Hypothekentilgungs-Rechner 2026 – Tilgungsplan",
          description: "Hypothekentilgungs-Rechner 2026: Tilgungsplan monatlich/jährlich, anfängliche Tilgung %, Sondertilgung, Restschuld nach 10/15 Jahren Zinsbindung & CSV.",
          keywords: "hypothekentilgungs rechner 2026, tilgungsplan baufinanzierung, restschuld nach zinsbindung, anfaengliche tilgung, sondertilgung rechner",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      loanAmount: 400000,
      interestRate: 7.0,
      loanTerm: 30,
      extraMonthly: 0,
      homeValue: 500000,
    },
    fields: [
      { id: "loanAmount", label: "Mortgage Principal", type: "currency", defaultValue: 400000, min: 0 },
      { id: "homeValue", label: "Home Value (for LTV & PMI)", type: "currency", defaultValue: 500000, min: 0 },
      { id: "interestRate", label: "Annual Interest Rate (%)", type: "percent", defaultValue: 7.0, min: 0, max: 30, step: 0.05 },
      { id: "loanTerm", label: "Loan Term (Years)", type: "years", defaultValue: 30, min: 1, max: 50, step: 1 },
      { id: "extraMonthly", label: "Extra Monthly Principal", type: "currency", defaultValue: 0, min: 0 },
      { id: "extraAnnual", label: "Annual Extra Payment", type: "currency", defaultValue: 0, min: 0 },
      { id: "checkpointYears", label: "Checkpoint Year (Zinsbindung)", type: "years", defaultValue: 10, min: 1, max: 30, step: 1 },
    ],
    logicModule: "financial"
  },
  {
    slug: "house-affordability-calculator",
    slugs: {
      en: "house-affordability-calculator",
      es: "calculadora-asequibilidad-vivienda",
      de: "haus-erschwinglichkeits-rechner",
      fr: "calculateur-abordabilite-maison"
    },
    title: "House Affordability Calculator",
    category: "Financial",
    description: "Calculate your 2026 maximum home price under US 28/36 Conventional, FHA, VA, and EU (DE Nettoeinkommen, FR HCSF 35%, ES 80% LTV) underwriting with closing costs, PMI, and rate-shock stress tests.",
    meta: {
      title: "House Affordability Calculator 2026: DTI & Budget",
      description: "Calculate 2026 maximum home price using 28/36 Conventional, 31/43 FHA & VA rules, PMI, closing costs, cash-vs-DTI limits, rate-shock stress tests & CSV.",
      keywords: "house affordability calculator 2026, how much house can i afford, 28 36 rule calculator, mortgage affordability dti, home buying budget",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Asequibilidad de Vivienda",
        description: "Calcula qué casa puedes comprar en 2026 según ingresos netos (regla del 35%), ahorros disponibles (20% entrada + 10% ITP y gastos), 3 niveles de esfuerzo y estrés de tipos.",
        meta: {
          title: "Calculadora Asequibilidad Vivienda 2026: Hipoteca",
          description: "Calcula en 2026 qué vivienda puedes permitirte: regla del 35% de ingresos netos, límite 80% LTV y 30% de ahorros (ITP y gastos), estrés de tipos y CSV.",
          keywords: "calculadora asequibilidad vivienda 2026, que casa puedo comprar, regla 35 hipoteca, ahorros 30 vivienda itp, capacidad compra casa"
        }
      },
      fr: {
        title: "Calculateur de Capacité d’Achat Immobilier",
        description: "Estimez votre budget immobilier 2026 selon la règle HCSF 35% (assurance emprunteur incluse), durée max 25 ans, frais de notaire déduits de l’apport, reste à vivre et stress-test de taux.",
        meta: {
          title: "Capacité d’Achat Immobilier 2026 : Règle HCSF 35%",
          description: "Calculez votre capacité d’achat immobilier 2026 : plafond HCSF 35%, durée max 25 ans, assurance emprunteur, frais de notaire, reste à vivre, stress taux & CSV.",
          keywords: "capacite achat immobilier 2026, calculateur abordabilite maison, regle hcsf 35, frais de notaire apport, reste a vivre pret immobilier"
        }
      },
      de: {
        title: "Haus-Budgetrechner (Wie viel Haus kann ich mir leisten?)",
        description: "Berechnen Sie Ihr 2026 Immobilienbudget nach 35%-Nettoeinkommen-Regel, 10,5% Kaufnebenkosten aus dem Eigenkapital, 3 Budgetstufen, Laufzeitvergleich und Zins-Stresstest.",
        meta: {
          title: "Haus-Budgetrechner 2026: Wie viel Haus leisten?",
          description: "Berechnen Sie 2026 Ihr Haus-Budget: 35%-Nettoeinkommen-Regel, 10,5% Kaufnebenkosten, Eigenkapital-Limit, 3 Budgetstufen, Zins-Stresstest & CSV-Export.",
          keywords: "haus budgetrechner 2026, wie viel haus kann ich mir leisten, baufinanzierung budget, kaufnebenkosten eigenkapital, 35 prozent regel immobilie"
        }
      }
    },
    fields: [
      { id: "annualIncome", label: "Annual Household Income", type: "number", defaultValue: 120000 },
      { id: "monthlyDebts", label: "Monthly Debt Payments", type: "number", defaultValue: 500 },
      { id: "availableCash", label: "Total Available Cash (Down Payment + Closing)", type: "number", defaultValue: 75000 },
      { id: "interestRatePct", label: "Mortgage Interest Rate (%)", type: "number", defaultValue: 6.35 },
      { id: "loanTermYears", label: "Loan Term (Years)", type: "number", defaultValue: 30 },
      { id: "frontEndDtiPct", label: "Front-End DTI Limit (%)", type: "number", defaultValue: 28 },
      { id: "backEndDtiPct", label: "Back-End DTI Limit (%)", type: "number", defaultValue: 36 }
    ],
    logicModule: "financial"
  },
  {
    slug: "binary-calculator",
    slugs: {
      en: "binary-calculator",
      es: "calculadora-binaria",
      de: "binarrechner",
      fr: "calculatrice-binaire"
    },
    title: "Binary Calculator",
    category: "Math",
    description: "Perform binary arithmetic, conversions, bitwise operations, and explore logic gates.",
    meta: {
      title: "Binary Calculator | Signed & Unsigned Binary Math Solver",
      description: "Free online Binary Calculator. Perform binary addition, subtraction, multiplication, division, bitwise operations, and base conversions with step-by-step explanations.",
      keywords: "binary calculator, bitwise calculator, binary converter, signed binary calculator, binary arithmetic, two's complement, binary converter",
      lastUpdated: "2026-05-25"
    },
    fields: [],
    logicModule: "math"
  },
  {
    slug: "healthy-weight-calculator",
    slugs: {
      en: "healthy-weight-calculator",
      es: "calculadora-de-peso-saludable",
      de: "gesundes-gewicht-rechner",
      fr: "calculateur-de-poids-sante"
    },
    title: "Healthy Weight Calculator",
    category: "Health & Fitness",
    description: "Calculate your healthy weight range based on your height, age, gender, and frame size using multiple scientific formulas.",
    meta: {
      title: "Healthy Weight Calculator | Scientific Healthy Weight Range",
      description: "Free online Healthy Weight Calculator. Determine your healthy weight range, ideal target weight, and body frame size using clinically validated formulas.",
      keywords: "healthy weight calculator, ideal body weight, healthy weight range, body frame size, wrist circumference ratio, BMI calculation, healthy weight",
      lastUpdated: "2026-05-26"
    },
    fields: [],
    logicModule: "health"
  },
  {
    slug: "va-mortgage-calculator",
    slugs: {
      en: "va-mortgage-calculator",
      es: "calculadora-de-hipotecas-va",
      de: "va-hypothekenrechner",
      fr: "calculateur-de-pret-hypothecaire-va"
    },
    title: "VA Mortgage Calculator",
    category: "Financial",
    description: "Calculate 2026 VA home loan payments with 0% down and $0 PMI, official 2.15%/3.30%/0% VA Funding Fee schedule, FHFA $832,750 partial entitlement, residual income, and VA vs. FHA/Conventional comparison.",
    meta: {
      title: "VA Mortgage Calculator 2026: Funding Fee & 0% Down",
      description: "Calculate 2026 VA loan payments with 0% down & 0 PMI, 2.15%/3.30%/0% Funding Fee, FHFA 832,750 partial entitlement, residual income, VA vs. FHA/Conv & CSV.",
      keywords: "va mortgage calculator 2026, va loan calculator, va funding fee 2026, zero down va mortgage, va residual income, va vs fha loan",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Hipotecas VA (Veteranos)",
        description: "Calcula cuotas hipotecarias VA 2026 con 0% de entrada y sin PMI, tabla oficial de VA Funding Fee (2,15%/3,30%/0% exento), derecho parcial 2026, ingreso residual y comparativa frente a FHA y Convencional.",
        meta: {
          title: "Calculadora Hipoteca VA 2026: 0% Entrada y Sin PMI",
          description: "Calcula tu hipoteca VA 2026 sin entrada ni PMI: tarifa VA (2,15%/3,30%/0% exento), derecho parcial 2026, ingreso residual, comparativa VA vs. FHA/Conv y CSV.",
          keywords: "calculadora hipoteca va 2026, prestamo va veteranos, va funding fee, hipoteca sin entrada sin pmi, va vs fha"
        }
      },
      fr: {
        title: "Calculateur de Prêt Hypothécaire VA",
        description: "Estimez votre prêt hypothécaire VA 2026 (0% d’apport, sans PMI) avec barème officiel VA Funding Fee (2,15%/3,30%/0%), droit partiel 2026, revenu résiduel et comparatif FHA/Conventionnel.",
        meta: {
          title: "Calculateur Prêt VA 2026 : 0% Apport & Frais VA",
          description: "Simulez un prêt hypothécaire VA 2026 (0% apport, sans PMI) : barème VA Funding Fee (2,15%/3,30%/0%), droit partiel, revenu résiduel, comparatif FHA/Conv & CSV.",
          keywords: "calculateur pret va 2026, pret hypothecaire va, va funding fee, credit sans apport sans pmi, va vs fha"
        }
      },
      de: {
        title: "VA-Hypothekenrechner (US-Veteranen-Darlehen)",
        description: "Berechnen Sie 2026 US-VA-Hypotheken mit 0% Anzahlung und ohne PMI, offizieller VA Funding Fee (2,15%/3,30%/0%), Teilanspruch 2026, Resteinkommen und VA-vs.-FHA/Konventionell-Vergleich.",
        meta: {
          title: "VA-Hypothekenrechner 2026: 0% EK & Funding Fee",
          description: "Berechnen Sie 2026 US-VA-Hypotheken mit 0% Anzahlung & ohne PMI: VA Funding Fee (2,15%/3,30%/0%), Teilanspruch 2026, Resteinkommen, VA vs. FHA/Conv & CSV.",
          keywords: "va hypothekenrechner 2026, va darlehen usa, va funding fee, hypothek ohne anzahlung ohne pmi, va vs fha"
        }
      }
    },
    fields: [
      { id: "homePrice", label: "Home Purchase Price", type: "number", defaultValue: 450000 },
      { id: "downPaymentPct", label: "Down Payment (%)", type: "number", defaultValue: 0 },
      { id: "interestRatePct", label: "VA Interest Rate (%)", type: "number", defaultValue: 5.95 },
      { id: "loanTermYears", label: "Loan Term (Years)", type: "number", defaultValue: 30 },
      { id: "propertyTaxRatePct", label: "Annual Property Tax (%)", type: "number", defaultValue: 1.15 },
      { id: "annualHomeInsurance", label: "Annual Homeowners Insurance", type: "number", defaultValue: 1800 },
      { id: "extraMonthlyPrincipal", label: "Extra Monthly Principal", type: "number", defaultValue: 0 }
    ],
    logicModule: "financial"
  },
  {
    slug: "rent-vs-buy-calculator",
    slugs: {
      en: "rent-vs-buy-calculator",
      es: "calculadora-alquilar-vs-comprar",
      de: "mieten-vs-kaufen-rechner",
      fr: "calculateur-louer-vs-acheter"
    },
    title: "Rent vs. Buy Calculator",
    category: "Financial",
    description: "Compare renting vs. buying in 2026: exact break-even rent, 5% user-cost rule, OBBBA SALT cap, deductible PMI, after-tax ETF investing, and CSV.",
    meta: {
      title: "Rent vs Buy Calculator 2026: Break-Even & 5% Rule",
      description: "Compare renting vs. buying in 2026: exact break-even rent, 5% user-cost rule, OBBBA SALT cap, deductible PMI, after-tax ETF investing, and CSV.",
      keywords: "rent vs buy calculator 2026, should i rent or buy, 5 percent rule housing, break even rent calculator, OBBBA SALT cap mortgage, rent vs buy opportunity cost",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora Alquilar vs. Comprar Vivienda",
        description: "Compara alquilar vs. comprar vivienda en 2026: alquiler de equilibrio, regla del 5%, ITP Madrid 6% vs Cataluña 10%, IRPF ETF y tabla a 30 años.",
        meta: {
          title: "Alquilar o Comprar 2026: Punto de Equilibrio e ITP",
          description: "Compara alquilar vs. comprar vivienda en 2026: alquiler de equilibrio, regla del 5%, ITP Madrid 6% vs Cataluña 10%, IRPF ETF y tabla a 30 años.",
          keywords: "calculadora alquilar o comprar 2026, comprar o alquilar piso espana, itp madrid cataluna, regla del 5 por ciento vivienda, coste de oportunidad hipoteca",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur Louer ou Acheter Immobilier",
        description: "Comparez louer vs acheter en 2026 : seuil de rentabilité, frais de notaire DMTO 5% vs primo-accédant, règle des 5%, ETF PEA après impôt et CSV.",
        meta: {
          title: "Louer ou Acheter 2026 : Rentabilité & Notaire DMTO",
          description: "Comparez louer vs acheter en 2026 : seuil de rentabilité, frais de notaire DMTO 5% vs primo-accédant, règle des 5%, ETF PEA après impôt et CSV.",
          keywords: "calculateur louer ou acheter 2026, seuil rentabilite achat immobilier, frais de notaire dmto 5 pourcent, primo accedant, regle des 5 pourcent immobilier",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Mieten oder Kaufen Rechner",
        description: "Mieten vs. Kaufen 2026 exakt vergleichen: Break-Even-Miete, Kaufnebenkosten 3,5%–6,5% GrESt, Kaufpreisfaktor, ETF-Sparplan nach Steuern & CSV.",
        meta: {
          title: "Mieten oder Kaufen Rechner 2026: Kaufnebenkosten",
          description: "Mieten vs. Kaufen 2026 exakt vergleichen: Break-Even-Miete, Kaufnebenkosten 3,5%–6,5% GrESt, Kaufpreisfaktor, ETF-Sparplan nach Steuern & CSV.",
          keywords: "mieten oder kaufen rechner 2026, mieten vs kaufen etf vergleich, kaufnebenkosten grunderwerbsteuer bundeslaender, kaufpreisfaktor rechner, 5 prozent regel immobilie",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "homePrice", label: "Home Purchase Price", type: "currency", defaultValue: 450000, min: 25000, step: 5000 },
      { id: "monthlyRent", label: "Monthly Rent", type: "currency", defaultValue: 2650, min: 100, step: 50 },
      { id: "downPaymentPct", label: "Down Payment (%)", type: "percent", defaultValue: 20, min: 0, max: 100, step: 1 },
      { id: "mortgageRatePct", label: "Mortgage Interest Rate (%)", type: "percent", defaultValue: 6.25, min: 0, max: 20, step: 0.1 },
      { id: "buyingClosingCostPct", label: "Buying Closing Costs (%)", type: "percent", defaultValue: 3.0, min: 0, max: 25, step: 0.1 },
      { id: "investmentReturnPct", label: "Expected ETF Return (%)", type: "percent", defaultValue: 7.5, min: 0, max: 20, step: 0.25 },
      { id: "holdingPeriodYears", label: "Planned Holding Horizon (Years)", type: "years", defaultValue: 10, min: 1, max: 30, step: 1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "commission-calculator",
    slugs: {
      en: "commission-calculator",
      es: "calculadora-de-comisiones",
      de: "provisionsrechner",
      fr: "calculateur-de-commission"
    },
    title: "Commission Calculator",
    category: "Financial",
    description: "Calculate sales commissions, progressive quota accelerators, OTE, recoverable draws, 2026 IRS supplemental withholding, real estate splits, and margin commissions.",
    meta: {
      title: "Commission Calculator 2026: Tiers, OTE & Splits",
      description: "Calculate 2026 sales commissions, progressive quota accelerators, OTE, recoverable draws, 22% IRS supplemental tax, real estate splits, and margin payouts.",
      keywords: "commission calculator 2026, sales commission tiers, quota accelerator ote, recoverable draw calculator, real estate brokerage split, supplemental tax 22 percent",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Comisiones",
        description: "Calcula comisiones por ventas, tramos progresivos con aceleradores, OTE, anticipos recuperables, retenciones fiscales, división inmobiliaria y margen bruto.",
        meta: {
          title: "Calculadora de Comisiones 2026: Tramos y Ventas",
          description: "Calcula en 2026 comisiones por ventas, tramos aceleradores de cuota, OTE, anticipos recuperables, retenciones fiscales, división inmobiliaria y margen bruto.",
          keywords: "calculadora de comisiones 2026, comisiones escalonadas ventas, acelerador de cuota ote, comision inmobiliaria",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Commission",
        description: "Calculez vos commissions sur ventes, paliers progressifs avec accélérateurs, OTE, avances récupérables, partage d'agence immobilière et marge brute.",
        meta: {
          title: "Calculateur de Commission 2026 : Paliers & Immo",
          description: "Simulez vos commissions commerciales en 2026 : paliers progressifs, accélérateurs de quota, OTE, avances récupérables, partage d'agence immobilière et marge.",
          keywords: "calculateur de commission 2026, commission commerciale paliers, accelerateur quota ote, commission agence immobiliere",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Provisionsrechner",
        description: "Berechnen Sie Verkaufsprovisionen, Staffelprovisionen mit Akzeleratoren, OTE-Zielgehalt, Provisionsvorschüsse, Makler-Splits und Deckungsbeitrags-Provision.",
        meta: {
          title: "Provisionsrechner 2026: Staffel, OTE & Makler",
          description: "Berechnen Sie 2026 Verkaufsprovisionen, Staffel-Akzeleratoren, OTE-Zielgehalt, Vorschüsse, Makler-Splits, Netto-Auszahlung und Deckungsbeitrags-Provision.",
          keywords: "provisionsrechner 2026, staffelprovision vertrieb, ote zielgehalt rechner, maklerprovision split",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "baseSalary", label: "Annual Base Salary", type: "currency", defaultValue: 80000, min: 0 },
      { id: "annualQuota", label: "Annual Sales Quota", type: "currency", defaultValue: 800000, min: 1000 },
      { id: "closedRevenue", label: "Closed Revenue", type: "currency", defaultValue: 960000, min: 0 },
      { id: "tier1RatePct", label: "Tier 1 Rate (0-50% Quota)", type: "percent", defaultValue: 6, min: 0, max: 50, step: 0.5 },
      { id: "tier2RatePct", label: "Tier 2 Rate (50-100% Quota)", type: "percent", defaultValue: 10, min: 0, max: 60, step: 0.5 },
      { id: "tier3RatePct", label: "Accelerator Rate (100-125%)", type: "percent", defaultValue: 15, min: 0, max: 75, step: 0.5 },
      { id: "drawAmount", label: "Commission Draw Amount", type: "currency", defaultValue: 0, min: 0 }
    ],
    logicModule: "financial"
  },
  {
    slug: "mortgage-payoff-calculator",
    slugs: {
      en: "mortgage-payoff-calculator",
      es: "calculadora-pago-hipoteca",
      de: "hypotheken-tilgungsrechner",
      fr: "calculateur-remboursement-hypothecaire"
    },
    title: "Mortgage Payoff Calculator",
    category: "Financial",
    description: "Calculate early mortgage payoff savings with extra payments, true biweekly schedules, term reduction vs. recast, invest hurdle rates, and 2026 prepayment rules.",
    meta: {
      title: "Mortgage Payoff Calculator 2026: Extra & Biweekly",
      description: "2026 Mortgage Payoff Calculator: model extra payments, true biweekly plans, recast vs. term reduction, invest hurdle rate, refinance break-even & CSV.",
      keywords: "mortgage payoff calculator 2026, extra mortgage payments calculator, true biweekly mortgage, mortgage recast vs payoff, payoff vs invest calculator, refinance break-even",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Pago Anticipado de Hipoteca",
        description: "Calcula cuánto tiempo e intereses ahorras al amortizar capital extra, pagar quincenalmente, reducir plazo vs. cuota o subrogar tu hipoteca bajo la Ley 5/2019 LCCI.",
        meta: {
          title: "Calculadora Pago Anticipado Hipoteca 2026: Ahorro",
          description: "Calculadora de pago anticipado de hipoteca 2026: simula pagos extra, quincenal, reducir plazo vs. cuota, límites Ley 5/2019 LCCI, subrogación y CSV.",
          keywords: "calculadora pago anticipado hipoteca 2026, amortizacion anticipada hipoteca, reducir plazo o cuota, comision amortizacion ley 5/2019 lcci, amortizar o invertir"
        }
      },
      fr: {
        title: "Calculateur de Remboursement Anticipé Crédit Immobilier",
        description: "Simulez le remboursement anticipé de votre prêt immobilier : versements extra, réduction de durée vs mensualité, plafond IRA Art. R313-25 et économie d'assurance.",
        meta: {
          title: "Calculateur Remboursement Anticipé Crédit 2026",
          description: "Calculateur remboursement anticipé crédit immobilier 2026 : simulez versements extra, réduction durée vs mensualité, plafond IRA Art. R313-25 et CSV.",
          keywords: "calculateur remboursement anticipe credit immobilier 2026, indemnite remboursement anticipe ira r313-25, reduire duree ou mensualite, modulation echeance pret"
        }
      },
      de: {
        title: "Hypotheken-Tilgungsrechner",
        description: "Berechnen Sie Restschuld, Zeitgewinn und Zinsersparnis Ihrer Baufinanzierung mit Sondertilgung (5-%-Limit & § 489 BGB), Mehrtilgung, Tilgen vs. Anlegen & Umschuldung.",
        meta: {
          title: "Hypotheken-Tilgungsrechner 2026: Sondertilgung",
          description: "Hypotheken-Tilgungsrechner 2026: Sondertilgung (5 %-Limit & § 489 BGB), monatliche Mehrtilgung, Tilgen vs. Anlegen, Umschuldung & CSV-Tilgungsplan.",
          keywords: "hypotheken tilgungsrechner 2026, sondertilgung rechner, baufinanzierung schneller abbezahlen, paragraph 489 bgb, tilgen oder anlegen, umschuldung rechner"
        }
      }
    },
    defaultValues: {
      remainingBalance: 280000,
      originalLoanAmount: 350000,
      interestRate: 6.5,
      remainingYears: 25,
      extraMonthly: 250,
      extraAnnual: 2000,
      lumpSum: 15000
    },
    fields: [
      { id: "remainingBalance", label: "Remaining Balance", type: "currency", defaultValue: 280000, min: 1000 },
      { id: "originalLoanAmount", label: "Original Loan Amount", type: "currency", defaultValue: 350000, min: 1000 },
      { id: "interestRate", label: "Annual Interest Rate (%)", type: "percent", defaultValue: 6.5, min: 0, max: 25, step: 0.05 },
      { id: "remainingYears", label: "Remaining Term (Years)", type: "years", defaultValue: 25, min: 1, max: 45, step: 1 },
      { id: "extraMonthly", label: "Extra Monthly Payment", type: "currency", defaultValue: 250, min: 0 },
      { id: "extraAnnual", label: "Extra Annual Payment", type: "currency", defaultValue: 2000, min: 0 },
      { id: "lumpSum", label: "One-Time Lump Sum", type: "currency", defaultValue: 15000, min: 0 }
    ],
    logicModule: "financial"
  },
  {
    slug: "savings-calculator",
    slugs: {
      en: "savings-calculator",
      es: "calculadora-de-ahorros",
      de: "spar-rechner",
      fr: "calculatrice-epargne"
    },
    title: "Savings Calculator",
    category: "Financial",
    description: "Calculate compound savings growth, inflation-adjusted purchasing power, after-tax yield with allowances, reverse savings goals, and side-by-side plan comparisons.",
    meta: {
      title: "Savings Calculator 2026 — Compound Growth & Goal",
      description: "2026 Savings Calculator: project compound growth, inflation-adjusted real value, interest tax & allowances, reverse goal planner, A vs. B scenarios & CSV.",
      keywords: "savings calculator 2026, compound savings calculator, savings goal planner, inflation adjusted savings, recurring deposits calculator, after tax savings",
      lastUpdated: "2026-12-24"
    },
    translations: {
      es: {
        title: "Calculadora de Ahorros",
        description: "Proyecta el crecimiento de tus ahorros con interés compuesto, aportaciones periódicas, poder adquisitivo real tras inflación, impuestos y planificador de metas.",
        meta: {
          title: "Calculadora de Ahorros 2026 — Interés Compuesto",
          description: "Calculadora de ahorros 2026: simula interés compuesto, TAE efectiva, poder adquisitivo real tras inflación, retención IRPF, metas de ahorro y tabla CSV.",
          keywords: "calculadora de ahorros 2026, interes compuesto ahorros, TAE y TIN, planificador de metas ahorro, ahorro con inflacion, depositos periodicos"
        }
      },
      fr: {
        title: "Calculatrice d'Épargne",
        description: "Simulez la croissance de votre épargne avec intérêts composés, versements programmés, pouvoir d'achat réel net d'inflation, fiscalité et objectif financier.",
        meta: {
          title: "Calculatrice d'Épargne 2026 — Intérêts & Objectif",
          description: "Calculatrice d'épargne 2026 : intérêts composés, versements réguliers, pouvoir d'achat réel net d'inflation, PFU ou Livret A, objectif et export CSV.",
          keywords: "calculatrice epargne 2026, simulateur epargne, interets composes, versements programmes, pouvoir achat inflation, objectif financier"
        }
      },
      de: {
        title: "Sparrechner",
        description: "Berechnen Sie Endkapital, Zinseszins, reale Kaufkraft nach Inflation, Abgeltungssteuer mit Sparer-Pauschbetrag, Sparziel-Planer und Szenariovergleich.",
        meta: {
          title: "Sparrechner 2026 – Zinseszins, Sparplan & Ziel",
          description: "Sparrechner 2026: Endkapital, Effektivzins, reale Kaufkraft nach Inflation, 26,375 % Abgeltungssteuer mit 1.000 € Freibetrag, Sparziel-Planer & CSV.",
          keywords: "sparrechner 2026, sparplan berechnen, zinseszinsrechner, sparziel planer, inflationsbereinigte kaufkraft, abgeltungssteuer sparer pauschbetrag"
        }
      }
    },
    defaultValues: {
      initialDeposit: 5000,
      contributionAmount: 200,
      interestRate: 6.0,
      years: 10,
      inflationRate: 2.5
    },
    fields: [
      { id: "initialDeposit", label: "Initial Deposit", type: "currency", defaultValue: 5000, min: 0 },
      { id: "contributionAmount", label: "Monthly Contribution", type: "currency", defaultValue: 200, min: 0 },
      { id: "interestRate", label: "Annual Interest Rate (%)", type: "percent", defaultValue: 6.0, min: 0, max: 100, step: 0.1 },
      { id: "years", label: "Savings Horizon (Years)", type: "years", defaultValue: 10, min: 1, max: 80, step: 1 },
      { id: "inflationRate", label: "Annual Inflation Rate (%)", type: "percent", defaultValue: 2.5, min: 0, max: 30, step: 0.1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "cd-calculator",
    slugs: {
      en: "cd-calculator",
      es: "calculadora-de-cd",
      fr: "calculateur-de-compte-de-depot",
      de: "festgeldrechner"
    },
    title: "CD Calculator",
    category: "Financial",
    description: "Calculate Certificate of Deposit (CD) maturity value, APY vs. APR, rollover compounding, CD vs. HYSA rate-cut crossover, early withdrawal switch break-even, and CD ladders.",
    meta: {
      title: "CD Calculator 2026: APY, Rollover & Break-Even",
      description: "Calculate 2026 CD maturity value, APY vs. APR, multi-cycle rollover, after-tax and real returns, CD vs. HYSA rate-cut crossover, and early-break arbitrage.",
      keywords: "cd calculator 2026, certificate of deposit apy calculator, cd vs hysa rate cuts, cd early withdrawal break even, cd rollover calculator",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de CD",
        description: "Calcula el vencimiento de tu Certificado de Depósito (CD), APY vs. tasa nominal, renovación compuesta, cruce frente a cuentas de ahorro y penalidad por rescate.",
        meta: {
          title: "Calculadora de CD 2026: Interés, Plazo y Rescate",
          description: "Calcula en 2026 el vencimiento de tu CD, APY vs. tasa nominal, renovación automática, rendimiento neto tras impuestos e inflación y penalidad por rescate.",
          keywords: "calculadora de cd 2026, certificado de deposito apy, penalidad retiro anticipado cd, escalera de cd",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Compte de Dépôt",
        description: "Calculez l'échéance de votre compte de dépôt à terme (DAT / CAT), le renouvellement composé, le rendement net après PFU 30 % et le seuil de sortie anticipée.",
        meta: {
          title: "Compte de Dépôt 2026 : Intérêts, PFU & Arbitrage",
          description: "Simulez en 2026 votre compte de dépôt à terme (DAT / CAT) : intérêts composés, renouvellement, net après PFU 30 %, échelle de maturités et sortie anticipée.",
          keywords: "calculateur compte de depot 2026, compte a terme pfu 30, interets composes dat, arbitrage sortie anticipee",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Festgeldrechner",
        description: "Berechnen Sie Festgeld-Endkapital, Zinseszins bei Wiederanlage, Nettoertrag mit Sparer-Pauschbetrag, Festgeld vs. Tagesgeld bei Zinssenkungen und Zinstreppen.",
        meta: {
          title: "Festgeldrechner 2026: Zinsen, Anlage & Vergleich",
          description: "Berechnen Sie 2026 Festgeld-Zinsen, Zinseszins und Wiederanlage inkl. Abgeltungsteuer, Sparer-Pauschbetrag, Festgeld vs. Tagesgeld und Zinstreppe.",
          keywords: "festgeldrechner 2026, festgeld zinsen wiederanlage, festgeld vs tagesgeld, sparer pauschbetrag abgeltungsteuer",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "initialDeposit", label: "Initial Deposit", type: "currency", defaultValue: 25000, min: 100 },
      { id: "apyPct", label: "Annual Percentage Yield (APY %)", type: "percent", defaultValue: 4.4, min: 0, max: 25, step: 0.05 },
      { id: "termMonths", label: "CD Term (Months)", type: "number", defaultValue: 12, min: 3, max: 120, step: 3 },
      { id: "rolloverCycles", label: "Rollover Cycles", type: "number", defaultValue: 1, min: 1, max: 5, step: 1 },
      { id: "monthlyAddOn", label: "Monthly Add-On Deposit", type: "currency", defaultValue: 0, min: 0 },
      { id: "taxRatePct", label: "Marginal Tax Rate (%)", type: "percent", defaultValue: 24, min: 0, max: 60, step: 0.5 },
      { id: "inflationRatePct", label: "Expected Inflation (%)", type: "percent", defaultValue: 2.5, min: 0, max: 20, step: 0.1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "advanced-sleep-cycle-calculator",
    slugs: {
      en: "advanced-sleep-cycle-calculator",
      es: "calculadora-avanzada-ciclo-de-sueno",
      de: "erweiterter-schlafzyklus-rechner",
      fr: "calculatrice-avancee-cycle-de-sommeil"
    },
    title: "Advanced Sleep Cycle Calculator",
    category: "Health & Fitness",
    description: "Calculate the exact time to go to bed or wake up using 90-minute REM sleep cycles and age-based recommendations.",
    meta: {
      title: "Advanced Sleep Cycle Calculator | Best Time to Wake Up",
      description: "Free advanced sleep cycle calculator to prevent sleep inertia.",
      keywords: "sleep cycle calculator, best time to wake up, sleep calculator",
      lastUpdated: "2026-07-17"
    },
    fields: [],
    logicModule: "fitness"
  },
  {
    slug: "snow-day-calculator",
    slugs: {
      en: "snow-day-calculator",
      es: "calculadora-de-dia-de-nieve",
      de: "schneefreier-tag-rechner",
      fr: "calculateur-jour-de-neige"
    },
    title: "Snow Day Calculator",
    category: "Weather",
    description: "Estimate the probability of a school closure (snow day) based on snowfall forecast, temperature, wind speed, road conditions, and school district characteristics.",
    meta: {
      title: "Snow Day Calculator | School Closure Probability Predictor",
      description: "Calculate your school's closure probability during winter storms. Factors in snowfall accumulation, temperature, ice, wind chill, road conditions, school level, and region.",
      keywords: "snow day calculator, school closure predictor, snow day probability, school closing prediction, winter storm road conditions, snow accumulation guide",
      lastUpdated: "2026-07-18"
    },
    fields: [],
    logicModule: "weather"
  },
  {
    slug: "tip-calculator",
    slugs: {
      en: "tip-calculator",
      es: "calculadora-de-propinas",
      de: "trinkgeldrechner",
      fr: "calculateur-de-pourboire"
    },
    title: "Tip Calculator",
    category: "Financial",
    description: "Calculate pre-tax or post-tax tips (15%, 18%, 20%), split bills evenly or unevenly by item, apply coupons & service charges, and round cleanly.",
    meta: {
      title: "Tip Calculator 2026 — Pre-Tax Tip & Bill Split",
      description: "Free 2026 Tip Calculator & Fair Bill Splitter: calculate pre-tax or post-tax tips (15%, 18%, 20%), split uneven group checks by item, add discounts & round up.",
      keywords: "tip calculator 2026, bill splitter, uneven bill splitter, pre tax tip calculator, restaurant tip calculator, split check by item, gratuity calculator",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Propinas",
        description: "Calcule propinas antes o después de impuestos, divida cuentas iguales o por consumo individual, aplique descuentos y redondee al instante.",
        meta: {
          title: "Calculadora de Propinas 2026 — Cuenta y Reparto",
          description: "Calcule propinas 2026 antes o después de impuestos (10%, 15%, 20%), divida cuentas iguales o por consumo individual y exporte el resumen al instante.",
          keywords: "calculadora de propinas 2026, dividir cuenta restaurante, propina antes de impuestos, dividir cuenta por persona, porcentaje propina",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Pourboire",
        description: "Calculez le pourboire hors taxes ou TTC, partagez l'addition à parts égales ou par consommation individuelle, avec arrondi exact.",
        meta: {
          title: "Calculateur de Pourboire 2026 — Taxes & Partage",
          description: "Calculez un pourboire 2026 avant ou après taxes (10%, 15%, 18%, 20%), partagez l'addition par convive selon sa commande et copiez le récapitulatif.",
          keywords: "calculateur de pourboire 2026, partager addition restaurant, pourboire hors taxes, partage équitable addition",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Trinkgeldrechner",
        description: "Berechnen Sie Netto- oder Brutto-Trinkgeld, teilen Sie Rechnungen gleichmäßig oder fair nach Verzehr auf und runden Sie sauber auf.",
        meta: {
          title: "Trinkgeldrechner 2026 – Netto & Fair Aufteilen",
          description: "Kostenloser Trinkgeldrechner 2026 & Rechnungsteiler: 10%, 15%, 20% Trinkgeld, faire Aufteilung nach Einzelbestellung, Rabatte & Länderregeln.",
          keywords: "trinkgeldrechner 2026, trinkgeld berechnen, rechnung fair teilen, restaurant trinkgeld, gruppenrechnung aufteilen",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "bill_amount", label: "Bill Amount", type: "currency", defaultValue: 100, min: 0 },
      { id: "tip_percent", label: "Tip Percentage (%)", type: "percent", defaultValue: 18, min: 0, max: 100, step: 0.5 },
      { id: "split_count", label: "Split Between (People)", type: "number", defaultValue: 2, min: 1, max: 100 },
      { id: "tax_rate", label: "Sales Tax (%)", type: "percent", defaultValue: 0, min: 0, max: 50, step: 0.1 },
      { id: "discount_value", label: "Coupon / Discount", type: "currency", defaultValue: 0, min: 0 },
      { id: "service_charge_value", label: "Auto Service Charge (%)", type: "percent", defaultValue: 0, min: 0, max: 50, step: 0.5 },
      { id: "shared_amount", label: "Shared Appetizers / Drinks", type: "currency", defaultValue: 0, min: 0 }
    ],
    logicModule: "financial"
  },
  {
    slug: "zakat-calculator",
    slugs: {
      en: "zakat-calculator",
      es: "calculadora-de-zakat",
      de: "zakat-rechner",
      fr: "calculateur-de-zakat"
    },
    title: "Zakat Calculator",
    category: "Financial",
    description: "Calculate annual Islamic Zakat al-Maal (2.5% lunar / 2.5775% solar) across 14 currencies with Gold & Silver Nisab, 24K–14K gold purity, 25% long-term stock proxy, and Agricultural Ushur.",
    meta: {
      title: "Zakat Calculator 2026 — Gold & Silver Nisab",
      description: "2026 Zakat Calculator: compute 2.5% lunar or 2.5775% solar Zakat on cash, 24K–14K gold jewelry, silver, stocks/ETFs, crypto, business inventory & Ushur + CSV.",
      keywords: "zakat calculator 2026, gold nisab 85g 87.48g, silver nisab 595g 612.36g, zakat on gold jewelry 22k 18k, zakat on stocks 401k, ushur calculator",
      lastUpdated: "2026-12-25"
    },
    translations: {
      es: {
        title: "Calculadora de Zakat",
        description: "Calcula el Zakat anual (2,5 % lunar o 2,5775 % solar) en 14 divisas con Nisab en oro y plata, pureza de oro 24K–14K, inversiones, criptomonedas, Ushur agrícola y CSV.",
        meta: {
          title: "Calculadora de Zakat 2026 — Nisab Oro y Plata",
          description: "Calculadora de Zakat 2026: calcula el 2,5 % sobre ahorros, oro 24K–14K, plata, acciones, ETFs, criptomonedas y negocios descontando deudas exigibles + CSV.",
          keywords: "calculadora de zakat 2026, nisab oro 85g, nisab plata 595g, calcular azaque, zakat joyas 18k 22k, zakat acciones etf",
          lastUpdated: "2026-12-25"
        }
      },
      fr: {
        title: "Calculateur de Zakat",
        description: "Calculez votre Zakat al-Maal (2,5 % lunaire ou 2,5775 % solaire) dans 14 devises avec Nisab or/argent, pureté 24K–14K, épargne, actions, crypto, Ushur et export CSV.",
        meta: {
          title: "Calculateur Zakat 2026 — Nisab Or, Argent & 2,5%",
          description: "Calculateur de Zakat al-Maal 2026 : seuil du Nisab or (85g) et argent (595g), bijoux or 18K/22K, épargne, actions/ETF, dettes exigibles, Ushur et export CSV.",
          keywords: "calculateur zakat 2026, zakat al maal calcul, seuil nisab or argent 2026, zakat bijoux 18 carats, zakat epargne actions",
          lastUpdated: "2026-12-25"
        }
      },
      de: {
        title: "Zakat-Rechner",
        description: "Berechnen Sie Ihre jährliche Zakat (2,5 % Mondjahr / 2,5775 % Sonnenjahr) in 14 Währungen mit Gold- & Silber-Nisab, 24K–14K Feingold, ETF-Quote, Ushur und CSV-Export.",
        meta: {
          title: "Zakat-Rechner 2026 — Gold/Silber Nisab & 2,5 %",
          description: "Zakat-Rechner 2026: 2,5 % auf Ersparnisse, 24K–14K Goldschmuck, Silber, Aktien/ETFs (25-%-Quote), Krypto und Geschäftsvermögen abzüglich fälliger Schulden.",
          keywords: "zakat rechner 2026, nisab gold silber 2026, zakat berechnen 2 5 prozent, zakat goldschmuck 18k 22k, zakat aktien etf sparplan",
          lastUpdated: "2026-12-25"
        }
      }
    },
    fields: [
      { id: "cashAndBank", label: "Cash & Bank Savings", type: "currency", defaultValue: 18500, min: 0 },
      { id: "gold22k", label: "Gold Weight (22K Grams)", type: "number", defaultValue: 40, min: 0 },
      { id: "activeStocksAndCrypto", label: "Active Stocks & Crypto", type: "currency", defaultValue: 8000, min: 0 },
      { id: "longTermInvestments", label: "Long-Term ETFs / Retirement", type: "currency", defaultValue: 40000, min: 0 },
      { id: "immediateDebtsAndBills", label: "Immediate Deductible Debts", type: "currency", defaultValue: 2000, min: 0 },
      { id: "goldPricePerGram", label: "Gold Spot Price per Gram", type: "currency", defaultValue: 117, min: 1 }
    ],
    logicModule: "financial"
  },
  {
    slug: "projectile-motion-calculator",
    slugs: {
      en: "projectile-motion-calculator",
      es: "calculadora-de-movimiento-de-proyectiles",
      de: "projektilbewegung-rechner",
      fr: "calculateur-de-mouvement-de-projectile"
    },
    title: "Projectile Motion Calculator",
    category: "Physics",
    description: "Calculate and simulate 2D projectile motion. Model trajectory paths, horizontal range, maximum height, flight time, and velocities under drag or planetary gravity presets.",
    meta: {
      title: "Projectile Motion Calculator | Interactive Physics Simulator",
      description: "Free online Projectile Motion Calculator. Simulate 2D trajectories, calculate range, maximum height, peak time, velocity vectors, and impact parameters with drag.",
      keywords: "projectile motion calculator, projectile motion simulator, trajectory calculator, kinematics solver, flight path physics, physics calculator, projectile target simulator",
      lastUpdated: "2026-07-19"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "velocity-calculator",
    slugs: {
      en: "velocity-calculator",
      es: "calculadora-de-velocidad",
      de: "geschwindigkeitsrechner",
      fr: "calculateur-de-vitesse"
    },
    title: "Velocity Calculator",
    category: "Physics",
    description: "Solve constant velocity (v = d/t), constant acceleration kinematics (v = v₀ + at, v² = v₀² + 2ad), and multi-leg average velocity with live x(t) & v(t) graphs and Mach/SI conversions.",
    meta: {
      title: "Velocity Calculator — v = d/t, Acceleration & Kinematics",
      description: "Free Velocity Calculator: solve v = d/t, constant acceleration (v = v₀ + at), multi-leg average velocity & Mach conversions with live motion graphs & CSV.",
      keywords: "velocity calculator, speed calculator, v = u + at calculator, kinematics calculator, average velocity calculator, distance time velocity, mach converter, kinetic energy",
      lastUpdated: "2026-12-13"
    },
    fields: [
      { id: "d", label: "Displacement (Δd)", type: "number", defaultValue: 100, unit: "m" },
      { id: "t", label: "Time Duration (Δt)", type: "number", defaultValue: 9.58, min: 0.001, unit: "s" },
      { id: "v", label: "Velocity (v)", type: "number", defaultValue: 10.44, unit: "m/s" },
      { id: "a", label: "Acceleration (a)", type: "number", defaultValue: 0, unit: "m/s²" }
    ],
    logicModule: "physics"
  },
  {
    slug: "acceleration-calculator",
    slugs: {
      en: "acceleration-calculator",
      es: "calculadora-de-aceleracion",
      de: "beschleunigungsrechner",
      fr: "calculateur-d-acceleration"
    },
    title: "Acceleration Calculator",
    category: "Physics",
    description: "Calculate acceleration, initial/final velocity, or time duration. Features G-force gauge, animated motion timelines, presets, and interactive graphs.",
    meta: {
      title: "Acceleration Calculator | Physics G-Force & Motion Solver",
      description: "Free online Acceleration Calculator. Solve a = (vf - vi)/t, convert units, view interactive G-force arc gauges, and simulate vehicle speed acceleration timelines.",
      keywords: "acceleration calculator, average acceleration, deceleration calculator, g-force calculator, kinematics calculator, physics solver, final velocity calculator",
      lastUpdated: "2026-07-20"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "force-calculator",
    slugs: {
      en: "force-calculator",
      es: "calculadora-de-fuerza",
      de: "kraftrechner",
      fr: "calculateur-de-force"
    },
    title: "Force Calculator",
    category: "Physics",
    description: "Calculate force, mass, or acceleration using Newton's Second Law (F = m · a). Features arc force gauge, vector animation, real-world presets, and graphs.",
    meta: {
      title: "Force Calculator | Newton's Second Law (F = ma) Solver",
      description: "Free online Force Calculator. Instantly solve F = ma, convert units across N, lbf, kgf, and dyne, view vector motion animations, and compare real-world forces.",
      keywords: "force calculator, newtons second law calculator, f ma calculator, net force calculator, physics force solver, force mass acceleration calculator",
      lastUpdated: "2026-07-20"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "momentum-calculator",
    slugs: {
      en: "momentum-calculator",
      es: "calculadora-de-momento",
      de: "impulsrechner",
      fr: "calculateur-de-quantite-de-mouvement"
    },
    title: "Momentum Calculator",
    category: "Physics",
    description: "Calculate linear momentum (p = m · v), mass, or velocity. Features 1D collision explorer, momentum vs kinetic energy comparison, planet mode, and arc gauges.",
    meta: {
      title: "Momentum Calculator | Linear Momentum & Collision Simulator",
      description: "Free online Momentum Calculator. Solve p = mv, simulate 1D elastic and inelastic collisions, compare momentum vs kinetic energy, and analyze real-world speeds.",
      keywords: "momentum calculator, linear momentum calculator, p mv calculator, collision calculator, impulse calculator, momentum formula physics, kinetic energy momentum",
      lastUpdated: "2026-07-20"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "kinetic-energy-calculator",
    slugs: {
      en: "kinetic-energy-calculator",
      es: "calculadora-de-energia-cinetica",
      de: "kinetische-energie-rechner",
      fr: "calculateur-d-energie-cinetique"
    },
    title: "Kinetic Energy Calculator",
    category: "Physics",
    description: "Calculate kinetic energy (KE = ½m·v²), mass, or velocity. Features velocity impact simulator, energy breakdown panel, mechanical energy hub, and planet mode.",
    meta: {
      title: "Kinetic Energy Calculator | Motion Energy (KE = ½mv²) Solver",
      description: "Free online Kinetic Energy Calculator. Instantly solve KE = ½mv², analyze quadratic velocity impact graphs, convert units across J, kJ, MJ, and kWh, and explore real-world motion.",
      keywords: "kinetic energy calculator, ke calculator, motion energy calculator, kinetic energy formula, work energy theorem, velocity impact simulator",
      lastUpdated: "2026-07-20"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "potential-energy-calculator",
    slugs: {
      en: "potential-energy-calculator",
      es: "calculadora-de-energia-potencial",
      de: "potenzielle-energie-rechner",
      fr: "calculateur-d-energie-potentielle"
    },
    title: "Potential Energy Calculator",
    category: "Physics",
    description: "Calculate gravitational potential energy (PE = m·g·h), mass, height, or gravity. Features 10 planet presets, free-fall PE to KE converter, and mechanical energy hub.",
    meta: {
      title: "Potential Energy Calculator | Gravitational Energy (PE = mgh) Solver",
      description: "Free online Potential Energy Calculator. Instantly solve PE = mgh, explore 10 planet gravity presets, simulate free-fall energy conversion, and convert energy units across J, kJ, MJ, and kWh.",
      keywords: "potential energy calculator, pe calculator, gravitational potential energy calculator, pe mgh calculator, potential energy formula, mechanical energy hub",
      lastUpdated: "2026-07-20"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "free-fall-calculator",
    slugs: {
      en: "free-fall-calculator",
      es: "calculadora-de-caida-libre",
      de: "freier-fall-rechner",
      fr: "calculateur-de-chute-libre"
    },
    title: "Free Fall Calculator",
    category: "Physics",
    description: "Calculate fall time, final impact velocity, drop height, or gravity. Features animated drop simulator, 10 planet gravity presets, and kinematic motion charts.",
    meta: {
      title: "Free Fall Calculator | Falling Object Kinematics Solver",
      description: "Free online Free Fall Calculator. Instantly calculate fall time (t = sqrt(2h/g)), impact speed (vf = sqrt(2gh)), explore 10 planet gravity presets, and view animated drop simulations.",
      keywords: "free fall calculator, falling object calculator, gravity fall calculator, free fall time calculator, drop height calculator, kinematic equations physics",
      lastUpdated: "2026-07-20"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "work-calculator",
    slugs: {
      en: "work-calculator",
      es: "calculadora-de-trabajo",
      de: "arbeit-rechner",
      fr: "calculateur-de-travail"
    },
    title: "Work Calculator",
    category: "Physics",
    description: "Calculate mechanical work (W = F · d · cosθ), force, distance, or angle. Features interactive force direction simulator, work arc meter, and energy graphs.",
    meta: {
      title: "Work Calculator | Mechanical Work (W = F·d·cosθ) Solver",
      description: "Free online Work Calculator. Instantly solve W = Fd cosθ, analyze positive, negative, and zero work vectors, convert units across J, kJ, MJ, and kWh, and explore real-world forces.",
      keywords: "work calculator, physics work calculator, work done calculator, mechanical work calculator, work formula calculator, force direction simulator",
      lastUpdated: "2026-07-20"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "power-calculator",
    slugs: {
      en: "power-calculator",
      es: "calculadora-de-potencia",
      de: "leistung-rechner",
      fr: "calculateur-de-puissance"
    },
    title: "Power Calculator",
    category: "Physics",
    description: "Calculate mechanical and electrical power (P = W/t = F·v = V·I), work, or time. Features horsepower converter, real-world power explorer, and animated flow simulator.",
    meta: {
      title: "Power Calculator | Mechanical & Electrical Power (P = W/t) Solver",
      description: "Free online Power Calculator. Instantly solve P = W/t, P = Fv, P = VI, convert horsepower (hp to W), explore real-world power ratings across human, car engine, and rocket scales.",
      keywords: "power calculator, physics power calculator, mechanical power calculator, watt calculator, horsepower calculator, hp to watts converter",
      lastUpdated: "2026-07-20"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "density-calculator",
    slugs: {
      en: "density-calculator",
      es: "calculadora-de-densidad",
      de: "dichte-rechner",
      fr: "calculateur-de-masse-volumique"
    },
    title: "Density Calculator",
    category: "Physics",
    description: "Calculate density (rho = m/V), mass, or volume. Features 17+ material database, floating vs sinking buoyancy simulator, specific gravity converter, and ranking charts.",
    meta: {
      title: "Density Calculator | Mass Density & Specific Gravity Solver",
      description: "Free online Density Calculator. Instantly calculate density (rho = m/V), explore 17+ material presets (air, water, steel, gold), convert specific gravity, and simulate floating vs sinking buoyancy.",
      keywords: "density calculator, mass density calculator, density formula calculator, specific gravity calculator, buoyancy calculator, Archimedes principle",
      lastUpdated: "2026-07-20"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "weight-calculator",
    slugs: {
      en: "weight-calculator",
      es: "calculadora-de-peso",
      de: "gewicht-rechner",
      fr: "calculateur-de-poids"
    },
    title: "Weight Calculator",
    category: "Physics",
    description: "Calculate weight (W = m · g), mass, or planetary gravity. Features Astronaut mode, 10-planet weight explorer, mass vs weight visualizer, and ranking charts.",
    meta: {
      title: "Weight Calculator | Gravity & Planetary Weight (W = mg) Solver",
      description: "Free online Weight Calculator. Instantly solve W = mg, compare your weight on 10 Solar System planets (Earth, Moon, Mars, Jupiter), visualize mass vs weight, and convert units.",
      keywords: "weight calculator, gravity weight calculator, weight formula calculator, weight on other planets calculator, mass vs weight calculator, physics weight solver",
      lastUpdated: "2026-07-21"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "ohms-law-calculator",
    slugs: {
      en: "ohms-law-calculator",
      es: "calculadora-ley-de-ohm",
      de: "ohmsches-gesetz-rechner",
      fr: "calculateur-loi-d-ohm"
    },
    title: "Ohm's Law Calculator",
    category: "Physics",
    description: "Calculate voltage (V = IR), current, resistance, and electrical power (P = VI). Features Falstad animated DC circuit simulator, heat dissipation indicator, and 4-band resistor color codes.",
    meta: {
      title: "Ohm's Law Calculator | Voltage, Current, Resistance & Power (V=IR) Solver",
      description: "Free online Ohm's Law Calculator. Instantly calculate Voltage (V = IR), Current, Resistance, and Power (P = VI). Features PhET-style animated DC circuit simulator, resistor color bands, and battery presets.",
      keywords: "ohms law calculator, voltage calculator, current calculator, resistance calculator, electrical power calculator, VIR calculator, resistor color code calculator",
      lastUpdated: "2026-07-21"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "voltage-calculator",
    slugs: {
      en: "voltage-calculator",
      es: "calculadora-de-voltaje",
      de: "spannung-rechner",
      fr: "calculateur-de-tension"
    },
    title: "Voltage Calculator",
    category: "Physics",
    description: "Calculate electric voltage (V = IR, V = P/I, V = sqrt(PR)). Features animated digital multimeter voltmeter, 13-battery explorer, voltage safety gauge, and circuit graphs.",
    meta: {
      title: "Voltage Calculator | Electrical Voltage & Potential Difference (V = IR) Solver",
      description: "Free online Voltage Calculator. Instantly calculate Voltage from current (V = IR), power (V = P/I), or resistance (V = sqrt(PR)). Features digital multimeter display, battery presets, and safety indicators.",
      keywords: "voltage calculator, electrical voltage calculator, volt calculator, voltage formula calculator, circuit voltage solver, V = IR calculator",
      lastUpdated: "2026-07-21"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "current-calculator",
    slugs: {
      en: "current-calculator",
      es: "calculadora-de-corriente",
      de: "strom-rechner",
      fr: "calculateur-de-courant"
    },
    title: "Current Calculator",
    category: "Physics",
    description: "Calculate electric current (I = V/R, I = P/V, I = sqrt(P/R)). Features electron vs conventional flow dual animation, digital ammeter, smart fuse and AWG wire size recommender.",
    meta: {
      title: "Current Calculator | Electrical Current Draw & Amperage (I = V/R) Solver",
      description: "Free online Current Calculator. Instantly calculate electric current from voltage (I = V/R), power (I = P/V), or resistance (I = sqrt(P/R)). Features digital ammeter display, electron flow simulation, and fuse recommendations.",
      keywords: "current calculator, electrical current calculator, amp calculator, current formula calculator, current draw calculator, I = V/R calculator, fuse calculator",
      lastUpdated: "2026-07-21"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "resistance-calculator",
    slugs: {
      en: "resistance-calculator",
      es: "calculadora-de-resistencia",
      de: "widerstand-rechner",
      fr: "calculateur-de-resistance"
    },
    title: "Resistance Calculator",
    category: "Physics",
    description: "Calculate electrical resistance (R = V/I, R = P/I², R = V²/P). Features live resistor color code visualizer, series/parallel network builder, wire analyzer, and ohmmeter.",
    meta: {
      title: "Resistance Calculator | Electrical Resistance & Resistor (R = V/I) Solver",
      description: "Free online Resistance Calculator. Instantly calculate electrical resistance from voltage (R = V/I), power (R = P/I²), or wire resistivity. Features live 4-band resistor color code display and network builder.",
      keywords: "resistance calculator, electrical resistance calculator, ohm calculator, resistor calculator, resistance formula calculator, R = V/I calculator, wire resistance calculator",
      lastUpdated: "2026-07-21"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "electrical-power-calculator",
    slugs: {
      en: "electrical-power-calculator",
      es: "calculadora-de-potencia-electrica",
      de: "elektrische-leistung-rechner",
      fr: "calculateur-de-puissance-electrique"
    },
    title: "Electrical Power Calculator",
    category: "Physics",
    description: "Calculate DC and AC electrical power (W, VA, VAR), power factor, 3-phase power, electricity consumption costs, and solar inverter efficiency. Features interactive Power Triangle.",
    meta: {
      title: "Electrical Power Calculator | Real (W), Apparent (VA) & Reactive (VAR) Solver",
      description: "Free online Electrical Power Calculator. Instantly calculate Real Power (W), Apparent Power (VA), Reactive Power (VAR), 3-phase AC power, and electricity billing costs. Features interactive Power Triangle.",
      keywords: "electrical power calculator, watt calculator, electric power calculator, VA calculator, VAR calculator, 3-phase power calculator, electricity cost estimator",
      lastUpdated: "2026-07-21"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "electrical-energy-calculator",
    slugs: {
      en: "electrical-energy-calculator",
      es: "calculadora-de-energia-electrica",
      de: "elektrische-energie-rechner",
      fr: "calculateur-d-energie-electrique"
    },
    title: "Electrical Energy Calculator",
    category: "Physics",
    description: "Calculate electrical energy consumption (kWh, Joules, Wh), electricity billing costs, multi-device appliance breakdown, solar panel generation, battery runtime, and EV charging costs.",
    meta: {
      title: "Electrical Energy Calculator | kWh, Joules, Bill Estimator & Solar Solver",
      description: "Free online Electrical Energy Calculator. Instantly calculate electrical energy consumption (E = P·t), monthly electricity utility bill costs, multi-device appliance breakdown, solar array output, and battery runtime.",
      keywords: "electrical energy calculator, kWh calculator, energy consumption calculator, electricity bill estimator, watt hour calculator, joules calculator, battery runtime calculator",
      lastUpdated: "2026-07-21"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "voltage-drop-calculator",
    slugs: {
      en: "voltage-drop-calculator",
      es: "calculadora-de-caida-de-voltaje",
      de: "spannungsabfall-rechner",
      fr: "calculateur-de-chute-de-tension"
    },
    title: "Voltage Drop Calculator",
    category: "Physics",
    description: "Calculate DC, single-phase, and 3-phase AC voltage drop, percentage loss, end-of-line voltage, wire resistance, AWG size comparisons, temperature corrections, solar, and automotive wiring.",
    meta: {
      title: "Voltage Drop Calculator | DC, 1-Phase & 3-Phase AC Wire Loss Solver",
      description: "Free online Voltage Drop Calculator. Instantly calculate DC, 1-phase AC, and 3-phase AC cable voltage drop, load voltage, conductor resistance, NEC 3%/5% compliance, and wire size comparisons.",
      keywords: "voltage drop calculator, wire voltage drop calculator, cable voltage drop calculator, electrical voltage drop, AWG voltage drop, solar voltage drop calculator",
      lastUpdated: "2026-07-21"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "wire-resistance-calculator",
    slugs: {
      en: "wire-resistance-calculator",
      es: "calculadora-de-resistencia-de-cable",
      de: "drahtwiderstand-rechner",
      fr: "calculateur-de-resistance-de-fil"
    },
    title: "Wire Resistance Calculator",
    category: "Physics",
    description: "Calculate wire electrical resistance (R = rho*L/A), resistivity, AWG wire sizes, temperature-adjusted resistance, two-wire loop circuits, parallel conductors, copper vs aluminum comparisons, and power loss.",
    meta: {
      title: "Wire Resistance Calculator | Conductor Resistance (R = rho*L/A) & AWG Solver",
      description: "Free online Wire Resistance Calculator. Instantly calculate electrical wire resistance from resistivity, length, area (R = rho*L/A), AWG size, temperature, two-wire loops, and material comparisons.",
      keywords: "wire resistance calculator, cable resistance calculator, conductor resistance calculator, R = rho*L/A calculator, AWG wire resistance, copper wire resistance, resistivity calculator",
      lastUpdated: "2026-07-21"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "electricity-cost-calculator",
    slugs: {
      en: "electricity-cost-calculator",
      es: "calculadora-de-costo-de-electricidad",
      de: "stromkosten-rechner",
      fr: "calculateur-de-cout-d-electricite"
    },
    title: "Electricity Cost Calculator",
    category: "Physics",
    description: "Calculate electricity cost and energy bill for household appliances, multi-device loads, tiered tariffs, time-of-use rates, commercial demand charges, EV charging, solar offset, and 10-year cost projections.",
    meta: {
      title: "Electricity Cost Calculator | Energy Bill & Multi-Appliance Solver",
      description: "Free online Electricity Cost Calculator. Instantly calculate monthly electricity bill, appliance kWh energy cost, tiered & time-of-use tariffs, EV charging, solar offset savings, and 10-year cost projections.",
      keywords: "electricity cost calculator, electricity bill calculator, electric bill calculator, energy cost calculator, power consumption cost calculator, kWh cost calculator, EV charging cost calculator",
      lastUpdated: "2026-07-22"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "led-resistor-calculator",
    slugs: {
      en: "led-resistor-calculator",
      es: "calculadora-de-resistencia-led",
      de: "led-widerstand-rechner",
      fr: "calculateur-de-resistance-led"
    },
    title: "LED Resistor Calculator",
    category: "Physics",
    description: "Calculate current-limiting resistor values for single, series, and parallel LEDs, E12/E24 standard resistors, 4/5-band color codes, power ratings, microcontroller GPIO, and automotive circuits.",
    meta: {
      title: "LED Resistor Calculator | Series, Parallel & Color Code Solver",
      description: "Free online LED Resistor Calculator. Instantly calculate current-limiting LED resistors, E12/E24 standard resistor matching, 4-band and 5-band color codes, power dissipation, and series/parallel branch setups.",
      keywords: "led resistor calculator, led current limiting resistor, led series resistor calculator, led forward voltage, e24 resistor values, resistor color code calculator, arduino led resistor",
      lastUpdated: "2026-07-22"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "power-supply-calculator",
    slugs: {
      en: "power-supply-calculator",
      es: "calculadora-de-fuente-de-alimentacion",
      de: "netzteil-rechner",
      fr: "calculateur-d-alimentation-electrique"
    },
    title: "Power Supply Calculator",
    category: "Physics",
    description: "Calculate PC PSU wattage for RTX 5090/5080, RX 9070 XT & Ryzen 9000 with ATX 3.1 transient spikes, 80 PLUS efficiency curves, DC/AC multi-loads, LED strips, motor inrush, and UPS VA runtime.",
    meta: {
      title: "Power Supply Calculator — PC PSU Wattage & ATX 3.1 Sizer",
      description: "Free PC Power Supply (PSU) Calculator for RTX 5090/5080, RX 9070 XT & Ryzen 9000. Size ATX 3.1 wattage, 80 PLUS efficiency, DC/LED loads, and UPS VA runtime.",
      keywords: "power supply calculator, psu calculator, pc power supply calculator, pc wattage calculator, psu wattage calculator, atx 3.1 psu calculator, rtx 5090 psu, rtx 5080 psu, ups va calculator, dc power supply sizing",
      lastUpdated: "2026-12-13"
    },
    fields: [
      { id: "gpu", label: "GPU Board Power (TGP)", type: "number", defaultValue: 360, min: 0, unit: "W" },
      { id: "cpu", label: "CPU Peak Boost Power (PPT/PL2)", type: "number", defaultValue: 162, min: 0, unit: "W" },
      { id: "overhead", label: "Motherboard, RAM, NVMe & Cooling", type: "number", defaultValue: 125, min: 0, unit: "W" },
      { id: "margin", label: "Safety Margin Headroom", type: "number", defaultValue: 25, min: 0, max: 100, unit: "%" }
    ],
    logicModule: "physics"
  },
  {
    slug: "power-factor-calculator",
    slugs: {
      en: "power-factor-calculator",
      es: "calculadora-de-factor-de-potencia",
      de: "leistungsfaktor-rechner",
      fr: "calculateur-de-facteur-de-puissance"
    },
    title: "Power Factor Calculator",
    category: "Physics",
    description: "Calculate power factor, real power (kW), apparent power (kVA), reactive power (kVAR), phase angle (φ), 1-phase/3-phase AC current, capacitor bank sizing (μF), and multi-load vector aggregation.",
    meta: {
      title: "Power Factor Calculator | Correction & Capacitor Sizing Solver",
      description: "Free online Power Factor Calculator. Instantly calculate power factor (PF), real power (kW), apparent power (kVA), reactive power (kVAR), phase angle, 1-phase and 3-phase AC current, power factor correction, and capacitor bank sizing.",
      keywords: "power factor calculator, pf calculator, power factor correction calculator, reactive power calculator, apparent power calculator, capacitor bank sizing, 3 phase power factor calculator",
      lastUpdated: "2026-07-22"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "battery-runtime-calculator",
    slugs: {
      en: "battery-runtime-calculator",
      es: "calculadora-de-autonomia-de-bateria",
      de: "batterielaufzeit-rechner",
      fr: "calculateur-d-autonomie-de-batterie"
    },
    title: "Battery Runtime Calculator",
    category: "Physics",
    description: "Calculate battery backup runtime (hours), battery energy (Wh/kWh), capacity (Ah), depth of discharge (DoD), inverter losses, Peukert's Law, series/parallel battery banks, and charging time.",
    meta: {
      title: "Battery Runtime Calculator | Backup Time & Energy Storage Solver",
      description: "Free online Battery Runtime Calculator. Instantly calculate battery backup runtime (hours/minutes), stored energy (Wh & kWh), depth of discharge (DoD), inverter efficiency, Peukert's Law, series-parallel battery banks, and charging time.",
      keywords: "battery runtime calculator, battery life calculator, battery backup time calculator, battery capacity calculator, ups battery runtime calculator, inverter battery runtime calculator, peukert law calculator",
      lastUpdated: "2026-07-22"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "ups-calculator",
    slugs: {
      en: "ups-calculator",
      es: "calculadora-de-ups",
      de: "usv-rechner",
      fr: "calculateur-d-onduleur"
    },
    title: "UPS Calculator",
    category: "Physics",
    description: "Calculate UPS VA rating, Watts, safety margins, load utilization %, peak startup surges, battery backup runtime, N+1 modular redundancy, and generator compatibility.",
    meta: {
      title: "UPS Calculator | Sizing, Runtime & Backup Power Solver",
      description: "Free online UPS Calculator. Instantly calculate required UPS VA and Watt ratings, safety headroom, load utilization %, startup surges, battery backup runtime, N+1 redundancy, and generator compatibility.",
      keywords: "ups calculator, ups sizing calculator, ups runtime calculator, ups battery calculator, ups va calculator, ups capacity calculator, uninterruptible power supply calculator",
      lastUpdated: "2026-07-22"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "inverter-calculator",
    slugs: {
      en: "inverter-calculator",
      es: "calculadora-de-inversor",
      de: "wechselrichter-rechner",
      fr: "calculateur-d-onduleur-solaire"
    },
    title: "Inverter Calculator",
    category: "Physics",
    description: "Calculate inverter VA and Watt ratings, safety margins, appliance startup surges, 12V vs 24V vs 48V DC current draw, battery backup runtime, and solar hybrid array generation.",
    meta: {
      title: "Inverter Calculator | Sizing, Battery Runtime & Solar Backup Solver",
      description: "Free online Inverter Calculator. Instantly calculate required inverter VA and Watt ratings, safety headroom, 12V/24V/48V DC battery current draw, battery bank backup runtime, and solar hybrid array production.",
      keywords: "inverter calculator, inverter sizing calculator, inverter capacity calculator, inverter va calculator, solar inverter calculator, inverter battery runtime calculator, 12v vs 24v vs 48v inverter",
      lastUpdated: "2026-07-22"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "solar-panel-calculator",
    slugs: {
      en: "solar-panel-calculator",
      es: "calculadora-de-paneles-solares",
      de: "solarpanel-rechner",
      fr: "calculateur-de-panneau-solaire"
    },
    title: "Solar Panel Calculator",
    category: "Physics",
    description: "Calculate solar panel array capacity (kWp), panel count, daily/monthly/annual kWh energy production, required roof area (m²), stringing MPPT range, battery storage, and financial payback period.",
    meta: {
      title: "Solar Panel Calculator | System Sizing, Output & Payback Solver",
      description: "Free online Solar Panel Calculator. Instantly calculate required solar array capacity (kW), panel count, roof area, daily/annual energy output, MPPT stringing, battery backup autonomy, and financial payback period.",
      keywords: "solar panel calculator, solar panel sizing calculator, solar calculator, solar pv calculator, solar panel output calculator, solar panel count calculator, solar payback calculator",
      lastUpdated: "2026-07-22"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "molarity-calculator",
    slugs: {
      en: "molarity-calculator",
      es: "calculadora-de-molaridad",
      de: "molaritaets-rechner",
      fr: "calculateur-de-molarite"
    },
    title: "Molarity Calculator",
    category: "Chemistry",
    description: "Calculate molarity (M), solute moles (n), solution volume (L), mass (g), molar mass parser, dilution (M1V1=M2V2), and solution preparation protocols.",
    meta: {
      title: "Molarity Calculator | Moles, Volume, Mass & Dilution Solver",
      description: "Free online Molarity Calculator. Instantly calculate solution molarity (M = n / V), solute moles, volume, mass from grams, chemical formula molar mass parsing, dilution (M1V1 = M2V2), and stock solution preparation.",
      keywords: "molarity calculator, molar concentration calculator, moles to molarity calculator, molarity from mass calculator, dilution calculator, m1v1 m2v2 calculator, chemistry molarity calculator",
      lastUpdated: "2026-07-22"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "molality-calculator",
    slugs: {
      en: "molality-calculator",
      es: "calculadora-de-molalidad",
      de: "molalitaets-rechner",
      fr: "calculateur-de-molalite"
    },
    title: "Molality Calculator",
    category: "Chemistry",
    description: "Calculate molality (m = n / kg), solute moles, solvent mass, solute mass, molar mass parser, colligative properties (ΔTb, ΔTf), and molality vs molarity temperature sensitivity.",
    meta: {
      title: "Molality Calculator | Moles, Solvent Mass & Colligative Solver",
      description: "Free online Molality Calculator. Instantly calculate molality (m = n / kg solvent), solute moles, solvent mass, solute mass, chemical formula molar mass parsing, colligative properties (boiling elevation ΔTb & freezing depression ΔTf), and temperature sensitivity.",
      keywords: "molality calculator, molal concentration calculator, moles to molality calculator, molality from mass calculator, colligative properties calculator, boiling point elevation calculator, freezing point depression calculator",
      lastUpdated: "2026-07-22"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "mole-calculator",
    slugs: {
      en: "mole-calculator",
      es: "calculadora-de-moles",
      de: "mol-rechner",
      fr: "calculateur-de-moles"
    },
    title: "Mole Calculator",
    category: "Chemistry",
    description: "Calculate moles (n = m / M), substance mass, Avogadro's particles (N = n × Na), chemical formula molar mass parsing, atom counts, molecules, formula units, and ions.",
    meta: {
      title: "Mole Calculator | Moles, Mass, Molar Mass & Particles Solver",
      description: "Free online Mole Calculator. Instantly calculate moles from mass (n = m / M), mass from moles, Avogadro's particles (N = n × 6.022×10²³), chemical formula molar mass parsing, atom counts, molecules, formula units, and ions.",
      keywords: "mole calculator, moles calculator, calculate moles, mole equation calculator, moles from mass calculator, moles to particles calculator, avogadros number calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "molar-mass-calculator",
    slugs: {
      en: "molar-mass-calculator",
      es: "calculadora-de-masa-molar",
      de: "molare-masse-rechner",
      fr: "calculateur-de-masse-molaire"
    },
    title: "Molar Mass Calculator",
    category: "Chemistry",
    description: "Calculate molar mass from chemical formulas, molecular mass (u / Da), formula mass, elemental percentage composition breakdown, hydrate water of crystallization, and interactive periodic element quick picker.",
    meta: {
      title: "Molar Mass Calculator | Formula Mass & Percent Composition Solver",
      description: "Free online Molar Mass Calculator. Instantly calculate molar mass from chemical formulas, molecular weight (u/Da), formula mass, elemental percentage mass composition, hydrate water analysis (·xH2O), and periodic element explorer.",
      keywords: "molar mass calculator, molar mass from formula calculator, calculate molar mass, molecular mass calculator, formula mass calculator, percentage composition calculator, hydrate molar mass calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "percent-composition-calculator",
    slugs: {
      en: "percent-composition-calculator",
      es: "calculadora-de-composicion-porcentual",
      de: "prozentuale-zusammensetzung-rechner",
      fr: "calculateur-de-composition-centesimale"
    },
    title: "Percent Composition Calculator",
    category: "Chemistry",
    description: "Calculate percent composition by mass from chemical formulas, elemental mass contributions, sample mass analyzer, atom percent vs mass percent comparison, hydrate water percentage, and empirical formula connections.",
    meta: {
      title: "Percent Composition Calculator | Mass Percent & Chemical Analyzer",
      description: "Free online Percent Composition Calculator. Instantly calculate percentage composition by mass for each element in a compound, sample mass element distribution (g), atom vs mass ratio comparison, hydrate water breakdown (·xH2O), and empirical formula bridge.",
      keywords: "percent composition calculator, percentage composition calculator, calculate percent composition, percent composition by mass calculator, elemental percentage calculator, sample mass analyzer chemistry",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "molarity-dilution-calculator",
    slugs: {
      en: "molarity-dilution-calculator",
      es: "calculadora-de-dilucion-de-molaridad",
      de: "molaritaets-verduennungsrechner",
      fr: "calculateur-de-dilution-de-molarite"
    },
    title: "Molarity Dilution Calculator",
    category: "Chemistry",
    description: "Calculate solution dilutions using C1V1 = C2V2, required stock volume, solvent volume to add (Vwater), dilution factor, serial dilutions (1:10), and interactive liquid beaker particle visualizer.",
    meta: {
      title: "Molarity Dilution Calculator | C1V1 = C2V2 Solution Solver",
      description: "Free online Molarity Dilution Calculator. Instantly solve C1V1 = C2V2 dilution equations, required stock solution volume, solvent volume to add, dilution factor (DF), multi-step serial dilutions, and interactive particle beaker visualizer.",
      keywords: "molarity dilution calculator, c1v1 c2v2 calculator, dilution calculator, stock solution calculator, serial dilution calculator, solvent volume calculator, calculate solution dilution",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "dilution-calculator",
    slugs: {
      en: "dilution-calculator",
      es: "calculadora-de-dilucion",
      de: "verduennungsrechner",
      fr: "calculateur-de-dilution"
    },
    title: "Dilution Calculator",
    category: "Chemistry",
    description: "Universal dilution calculator supporting dilution factor (DF), dilution ratios (1:10), mass/volume/percentage concentration types, diluent volume, serial dilutions, and fluid visualizer.",
    meta: {
      title: "Dilution Calculator | Dilution Factor, Ratio & Concentration Solver",
      description: "Free online Universal Dilution Calculator. Instantly calculate dilution factor (DF), dilution ratio (1:10), final concentration, diluent volume, mass/percentage concentration, serial dilutions, and fluid diluent visualizer.",
      keywords: "dilution calculator, dilution factor calculator, dilution ratio calculator, solution dilution calculator, calculate dilution, diluent volume calculator, serial dilution calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "stoichiometry-calculator",
    slugs: {
      en: "stoichiometry-calculator",
      es: "calculadora-de-estequiometria",
      de: "stoechiometrie-rechner",
      fr: "calculateur-de-stoechiometrie"
    },
    title: "Stoichiometry Calculator",
    category: "Chemistry",
    description: "Universal stoichiometry calculator for chemical equation balancing, atom matrix, mole ratios, limiting reactant identification, theoretical yield, actual yield, percent yield, and solution/gas stoichiometry.",
    meta: {
      title: "Stoichiometry Calculator | Equation Balancer & Yield Solver",
      description: "Free online Stoichiometry Calculator. Instantly balance chemical equations, analyze mole ratios, convert mass to moles, identify limiting and excess reactants, calculate theoretical, actual, and percent yield, plus solution and gas stoichiometry.",
      keywords: "stoichiometry calculator, chemical equation balancer, mole ratio calculator, limiting reactant calculator, theoretical yield calculator, percent yield calculator, reaction stoichiometry",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "empirical-formula-calculator",
    slugs: {
      en: "empirical-formula-calculator",
      es: "calculadora-de-formula-empirica",
      de: "empirische-formel-rechner",
      fr: "calculateur-de-formule-brute"
    },
    title: "Empirical Formula Calculator",
    category: "Chemistry",
    description: "Calculate empirical and molecular formulas from percent composition, elemental mass (g), or mole quantities with fractional multiplier detection and element composition donut chart.",
    meta: {
      title: "Empirical Formula Calculator | Chemical Composition Solver",
      description: "Free online Empirical Formula Calculator. Instantly determine simplest whole-number empirical formulas and molecular formulas from percent composition, elemental mass, or mole quantities with multiplier detection.",
      keywords: "empirical formula calculator, calculate empirical formula, percent composition to empirical formula, molecular formula calculator, elemental composition solver, chemical formula calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "molecular-formula-calculator",
    slugs: {
      en: "molecular-formula-calculator",
      es: "calculadora-de-formula-molecular",
      de: "molekuelformel-rechner",
      fr: "calculateur-de-formule-moleculaire"
    },
    title: "Molecular Formula Calculator",
    category: "Chemistry",
    description: "Calculate molecular formulas from empirical formulas and molar mass (n = M/M_emp), relative molecular mass (Mr), percent composition, subscript GCD reduction, and molecular mass composition.",
    meta: {
      title: "Molecular Formula Calculator | Formula & Multiplier Solver",
      description: "Free online Molecular Formula Calculator. Instantly determine molecular formulas from empirical formulas and molar mass, molecular multiplier n, relative molecular mass Mr, subscript reduction, and mass composition charts.",
      keywords: "molecular formula calculator, calculate molecular formula, empirical to molecular formula, molecular multiplier calculator, molecular mass calculator, chemical formula calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "balancing-chemical-equations-calculator",
    slugs: {
      en: "balancing-chemical-equations-calculator",
      es: "calculadora-de-balanceo-de-ecuaciones-quimicas",
      de: "chemische-gleichungen-balancieren-rechner",
      fr: "calculateur-d-equilibrage-d-equations-chimiques"
    },
    title: "Balancing Chemical Equations Calculator",
    category: "Chemistry",
    description: "Automatically balance chemical equations, verify atom and charge conservation matrix, calculate stoichiometric coefficients, solve redox half-reactions, and generate step-by-step explanations.",
    meta: {
      title: "Balancing Chemical Equations Calculator | Reaction Balancer",
      description: "Free online Balancing Chemical Equations Calculator. Instantly balance chemical reactions with linear matrix algebra, verify atom and charge conservation, solve redox half-reactions, and view step-by-step solutions.",
      keywords: "balancing chemical equations calculator, chemical equation balancer, balance chemical equations, equation balancer, redox equation balancer, net ionic equation calculator, reaction balancer",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "ph-calculator",
    slugs: {
      en: "ph-calculator",
      es: "calculadora-de-ph",
      de: "ph-wert-rechner",
      fr: "calculateur-de-ph"
    },
    title: "pH Calculator",
    category: "Chemistry",
    description: "Calculate pH, pOH, hydrogen ion [H+], hydroxide [OH-], strong/weak acid & base equilibrium, Ka/Kb/pKa/pKb, Henderson-Hasselbalch buffer pH, dilution, and titration curves.",
    meta: {
      title: "pH Calculator | Acid-Base & Equilibrium Solver",
      description: "Free online pH Calculator. Instantly calculate pH, pOH, hydrogen ion concentration [H+], hydroxide [OH-], weak acid/base quadratic equilibrium, Henderson-Hasselbalch buffer pH, and titration curves.",
      keywords: "ph calculator, calculate ph, poh calculator, hydrogen ion concentration calculator, hydroxide ion concentration, weak acid ph calculator, buffer ph calculator, henderson hasselbalch calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "poh-calculator",
    slugs: {
      en: "poh-calculator",
      es: "calculadora-de-poh",
      de: "poh-wert-rechner",
      fr: "calculateur-de-poh"
    },
    title: "pOH Calculator",
    category: "Chemistry",
    description: "Calculate pOH, hydroxide ion [OH-], pH, hydrogen ion [H+], strong/weak base equilibrium, Kb/pKb, Henderson-Hasselbalch base buffer pOH, base dilution, and titration curves.",
    meta: {
      title: "pOH Calculator | Hydroxide Ion & Base Equilibrium Solver",
      description: "Free online pOH Calculator. Instantly calculate pOH, hydroxide ion concentration [OH-], pH, hydrogen ion [H+], weak base quadratic equilibrium, Henderson-Hasselbalch base buffer pOH, and titration curves.",
      keywords: "poh calculator, calculate poh, hydroxide ion concentration calculator, oh- concentration calculator, ph from poh calculator, weak base poh calculator, base buffer poh calculator, henderson hasselbalch base calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "pka-calculator",
    slugs: {
      en: "pka-calculator",
      es: "calculadora-de-pka",
      de: "pka-wert-rechner",
      fr: "calculateur-de-pka"
    },
    title: "pKa Calculator",
    category: "Chemistry",
    description: "Calculate pKa from Ka, convert between pKa and Ka, analyze weak acid equilibrium, acid strength, conjugate bases, Henderson-Hasselbalch equations, polyprotic acids, and titration curves.",
    meta: {
      title: "pKa Calculator | Acid Strength & Equilibrium Solver",
      description: "Free online pKa Calculator. Instantly calculate pKa from Ka, convert between pKa and Ka, analyze weak acid quadratic equilibrium, Henderson-Hasselbalch buffer pH, polyprotic species distribution, and titration curves.",
      keywords: "pka calculator, calculate pka, ka to pka calculator, pka to ka calculator, acid strength calculator, acid dissociation calculator, weak acid calculator, henderson hasselbalch calculator, polyprotic acid calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "henderson-hasselbalch-equation-calculator",
    slugs: {
      en: "henderson-hasselbalch-equation-calculator",
      es: "calculadora-de-ecuacion-de-henderson-hasselbalch",
      de: "henderson-hasselbalch-gleichung-rechner",
      fr: "calculateur-d-equation-de-henderson-hasselbalch"
    },
    title: "Henderson-Hasselbalch Equation Calculator",
    category: "Chemistry",
    description: "Calculate buffer pH, pKa, conjugate base [A-], weak acid [HA], acid/base ratio, buffer capacity (beta), buffer range, buffer preparation, and species distribution.",
    meta: {
      title: "Henderson-Hasselbalch Calculator | Buffer pH & Capacity Solver",
      description: "Free online Henderson-Hasselbalch Equation Calculator. Instantly calculate buffer pH, pKa, conjugate ratio [A-]/[HA], weak acid concentration, buffer capacity beta, buffer range, and species distribution.",
      keywords: "henderson hasselbalch calculator, henderson hasselbalch equation calculator, buffer ph calculator, buffer calculator, calculate buffer ph, ph buffer calculator, buffer capacity calculator, buffer ratio calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "buffer-calculator",
    slugs: {
      en: "buffer-calculator",
      es: "calculadora-de-tampon-quimico",
      de: "puffer-rechner",
      fr: "calculateur-de-tampon"
    },
    title: "Buffer Calculator",
    category: "Chemistry",
    description: "Calculate buffer pH, design and prepare buffer solutions, analyze buffer capacity (beta), simulate strong acid/base addition neutralization, buffer dilution, and species distribution.",
    meta: {
      title: "Buffer Calculator | Buffer Solution pH & Capacity Solver",
      description: "Free online Buffer Calculator. Instantly calculate buffer pH, design buffer solutions for target pH, prepare buffers from weak acids/conjugate bases, analyze buffer capacity beta, and simulate acid/base addition.",
      keywords: "buffer calculator, buffer ph calculator, buffer solution calculator, buffer capacity calculator, buffer preparation calculator, buffer design calculator, calculate buffer ph, acid base buffer calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "acid-base-calculator",
    slugs: {
      en: "acid-base-calculator",
      es: "calculadora-de-acido-base",
      de: "saeure-base-rechner",
      fr: "calculateur-acide-base"
    },
    title: "Acid-Base Calculator",
    category: "Chemistry",
    description: "Calculate pH, pOH, [H+], [OH-], Ka, Kb, pKa, pKb, strong/weak acid/base equilibrium, stoichiometric neutralization, titration curves, and species distribution.",
    meta: {
      title: "Acid-Base Calculator | Equilibrium, pH, Ka & Kb Solver",
      description: "Free online Acid-Base Calculator. Instantly calculate pH, pOH, hydrogen and hydroxide ion concentrations, Ka, Kb, pKa, pKb, weak acid/base equilibrium, stoichiometric neutralization, and titration curves.",
      keywords: "acid base calculator, acid base chemistry calculator, ph calculator, poh calculator, ka calculator, kb calculator, pka calculator, pkb calculator, weak acid calculator, weak base calculator, neutralization calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "ka-calculator",
    slugs: {
      en: "ka-calculator",
      es: "calculadora-de-ka",
      de: "ka-wert-rechner",
      fr: "calculateur-de-ka"
    },
    title: "Ka Calculator",
    category: "Chemistry",
    description: "Calculate acid dissociation constant Ka from equilibrium concentrations, pH, [H+], percent ionization, degree of ionization, and pKa with ICE tables and exact quadratic solvers.",
    meta: {
      title: "Ka Calculator | Acid Dissociation Constant & ICE Table Solver",
      description: "Free online Ka Calculator. Instantly calculate acid dissociation constant Ka, pKa, hydrogen ion concentration [H+], pH, equilibrium concentrations, percent ionization, and ICE tables.",
      keywords: "ka calculator, acid dissociation constant calculator, calculate ka, ka to pka calculator, pka to ka calculator, weak acid equilibrium calculator, percent ionization calculator, ice table calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "kb-calculator",
    slugs: {
      en: "kb-calculator",
      es: "calculadora-de-kb",
      de: "kb-wert-rechner",
      fr: "calculateur-de-kb"
    },
    title: "Kb Calculator",
    category: "Chemistry",
    description: "Calculate base dissociation constant Kb from equilibrium concentrations, pOH, pH, [OH-], [H+], percent ionization, degree of ionization, pKb, and conjugate acid Ka with ICE tables and exact quadratic solvers.",
    meta: {
      title: "Kb Calculator | Base Dissociation Constant & ICE Table Solver",
      description: "Free online Kb Calculator. Instantly calculate base dissociation constant Kb, pKb, hydroxide ion concentration [OH-], pOH, pH, equilibrium concentrations, percent ionization, conjugate acid Ka, and ICE tables.",
      keywords: "kb calculator, base dissociation constant calculator, calculate kb, kb to pkb calculator, pkb to kb calculator, weak base equilibrium calculator, percent ionization calculator, ice table calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "equilibrium-constant-calculator",
    slugs: {
      en: "equilibrium-constant-calculator",
      es: "calculadora-de-constante-de-equilibrio",
      de: "gleichgewichtskonstante-rechner",
      fr: "calculateur-de-constante-d-equilibre"
    },
    title: "Equilibrium Constant Calculator",
    category: "Chemistry",
    description: "Calculate equilibrium constants Kc, Kp, reaction quotient Qc, Qp, Kc to Kp conversions, ICE tables, Le Chatelier shifts, and van 't Hoff temperature effects.",
    meta: {
      title: "Equilibrium Constant Calculator | Kc, Kp & Reaction Quotient Solver",
      description: "Free online Equilibrium Constant Calculator. Instantly calculate Kc, Kp, reaction quotient Qc, Qp, convert between Kc and Kp, solve ICE tables, and predict reaction direction.",
      keywords: "equilibrium constant calculator, kc calculator, kp calculator, reaction quotient calculator, qc calculator, qp calculator, chemical equilibrium calculator, ice table solver, kc to kp calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "ksp-calculator",
    slugs: {
      en: "ksp-calculator",
      es: "calculadora-de-ksp",
      de: "ksp-rechner",
      fr: "calculateur-de-ksp"
    },
    title: "Ksp Calculator",
    category: "Chemistry",
    description: "Calculate solubility product constant Ksp, molar solubility s, mass solubility, Qsp precipitation prediction, and common-ion effect for sparingly soluble salts.",
    meta: {
      title: "Ksp Calculator | Solubility Product Constant & Qsp Solver",
      description: "Free online Ksp Calculator. Instantly calculate solubility product constant Ksp, molar solubility s, mass solubility (g/L), Qsp precipitation prediction, and common-ion effect.",
      keywords: "ksp calculator, solubility product calculator, molar solubility calculator, qsp calculator, precipitation calculator, common ion effect calculator, chemical solubility calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "solubility-calculator",
    slugs: {
      en: "solubility-calculator",
      es: "calculadora-de-solubilidad",
      de: "loeslichkeitsrechner",
      fr: "calculateur-de-solubilite"
    },
    title: "Solubility Calculator",
    category: "Chemistry",
    description: "Calculate mass solubility, molar solubility, solubility from Ksp, maximum dissolved mass for solvent volume V, saturation states, and temperature-solubility curves.",
    meta: {
      title: "Solubility Calculator | Mass, Molar & Ksp Solubility Solver",
      description: "Free online Solubility Calculator. Instantly convert mass solubility (g/L) to molar solubility (mol/L), calculate solubility from Ksp, solvent volume dissolved mass, and saturation ratio.",
      keywords: "solubility calculator, molar solubility calculator, mass solubility calculator, calculate solubility, solubility from ksp calculator, g/L to mol/L calculator, saturation ratio calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "nernst-equation-calculator",
    slugs: {
      en: "nernst-equation-calculator",
      es: "calculadora-de-ecuacion-de-nernst",
      de: "nernst-gleichung-rechner",
      fr: "calculateur-d-equation-de-nernst"
    },
    title: "Nernst Equation Calculator",
    category: "Chemistry",
    description: "Calculate non-standard cell potential E, electrode potentials, reaction quotient Q, Gibbs free energy ΔG, equilibrium constant K, and concentration cells.",
    meta: {
      title: "Nernst Equation Calculator | Cell & Electrode Potential Solver",
      description: "Free online Nernst Equation Calculator. Instantly calculate non-standard cell potential E, standard potential E°, reaction quotient Q, Gibbs free energy ΔG, and equilibrium constant K.",
      keywords: "nernst equation calculator, cell potential calculator, electrode potential calculator, q calculator, gibbs free energy electrochemistry, concentration cell calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "electrochemical-cell-calculator",
    slugs: {
      en: "electrochemical-cell-calculator",
      es: "calculadora-de-celda-electroquimica",
      de: "elektrochemische-zelle-rechner",
      fr: "calculateur-de-pile-electrochimique"
    },
    title: "Electrochemical Cell Calculator",
    category: "Chemistry",
    description: "Analyze Galvanic, Electrolytic, Concentration, and Custom cells. Calculate E°cell, Ecell, cell notation, Gibbs free energy ΔG, equilibrium constant K, and salt bridge ion flow.",
    meta: {
      title: "Electrochemical Cell Calculator | Galvanic & Electrolytic Cell Solver",
      description: "Free online Electrochemical Cell Calculator. Instantly build Galvanic, Electrolytic, and Concentration cells, generate standard cell notation, calculate E°cell, Ecell, ΔG, and K.",
      keywords: "electrochemical cell calculator, galvanic cell calculator, electrolytic cell calculator, cell potential calculator, cell notation generator, nernst equation cell solver",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "cell-potential-calculator",
    slugs: {
      en: "cell-potential-calculator",
      es: "calculadora-de-potencial-de-celda",
      de: "zellpotenzial-rechner",
      fr: "calculateur-de-potentiel-de-pile"
    },
    title: "Cell Potential Calculator",
    category: "Chemistry",
    description: "Calculate standard cell potential E°cell, non-standard potential Ecell, reduction potentials, Nernst equation, Gibbs free energy ΔG, and equilibrium constant K.",
    meta: {
      title: "Cell Potential Calculator | Standard E° & Nernst Cell Voltage",
      description: "Free online Cell Potential Calculator. Instantly calculate standard cell potential E°cell = E°cathode - E°anode, non-standard potential Ecell, reaction quotient Q, and Gibbs free energy ΔG.",
      keywords: "cell potential calculator, e°cell calculator, ecell calculator, standard reduction potential calculator, nernst potential calculator, galvanic voltage calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "faradays-law-calculator",
    slugs: {
      en: "faradays-law-calculator",
      es: "calculadora-de-ley-de-faraday",
      de: "faradaysches-gesetz-rechner",
      fr: "calculateur-de-loi-de-faraday"
    },
    title: "Faraday's Law Calculator",
    category: "Chemistry",
    description: "Calculate mass deposited m = MIt/nF, electric charge Q = It, moles of electrons, electrochemical equivalent Z, electroplating coating thickness, and current efficiency.",
    meta: {
      title: "Faraday's Law Calculator | Electrolysis & Electroplating Solver",
      description: "Free online Faraday's Law Calculator. Instantly calculate mass deposited m = MIt/nF, electric charge Q, electrolysis time, current efficiency %, and electroplating layer thickness.",
      keywords: "faradays law calculator, electrolysis calculator, electroplating calculator, mass deposited calculator, faraday constant calculator, electrochemical equivalent calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "electrolysis-calculator",
    slugs: {
      en: "electrolysis-calculator",
      es: "calculadora-de-electrolisis",
      de: "elektrolyse-rechner",
      fr: "calculateur-d-electrolyse"
    },
    title: "Electrolysis Calculator",
    category: "Chemistry",
    description: "Analyze aqueous and molten electrolysis, predict cathode/anode products, calculate gas volume, mass deposited, charge, current, time, and electrical energy.",
    meta: {
      title: "Electrolysis Calculator | Aqueous & Molten Cell Product Solver",
      description: "Free online Electrolysis Calculator. Instantly predict cathode and anode products for aqueous, molten, and water electrolysis, calculate gas volume V = nRT/P, product mass, and energy.",
      keywords: "electrolysis calculator, electrolytic cell calculator, water electrolysis calculator, gas volume calculator electrolysis, chlorine production calculator, preferential discharge calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "gibbs-free-energy-calculator",
    slugs: {
      en: "gibbs-free-energy-calculator",
      es: "calculadora-de-energia-libre-de-gibbs",
      de: "gibbs-energie-rechner",
      fr: "calculateur-d-energie-libre-de-gibbs"
    },
    title: "Gibbs Free Energy Calculator",
    category: "Chemistry",
    description: "Calculate Gibbs free energy ΔG = ΔH - TΔS, reaction spontaneity, equilibrium constant K, reaction quotient Q, crossover temperature, and electrochemical potential.",
    meta: {
      title: "Gibbs Free Energy Calculator | ΔG, Spontaneity & Equilibrium Solver",
      description: "Free online Gibbs Free Energy Calculator. Instantly calculate ΔG = ΔH - TΔS, determine reaction spontaneity, solve equilibrium constant K, crossover temperature, and cell potential Ecell.",
      keywords: "gibbs free energy calculator, delta g calculator, spontaneity calculator chemistry, enthalpy entropy gibbs calculator, equilibrium constant K calculator, crossover temperature calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "enthalpy-calculator",
    slugs: {
      en: "enthalpy-calculator",
      es: "calculadora-de-entalpia",
      de: "enthalpie-rechner",
      fr: "calculateur-d-enthalpie"
    },
    title: "Enthalpy Calculator",
    category: "Chemistry",
    description: "Calculate enthalpy change ΔH = H_products - H_reactants, reaction heat, Hess's Law, formation enthalpies, bond energies, calorimetry q = mcΔT, and exothermic/endothermic status.",
    meta: {
      title: "Enthalpy Calculator | ΔH, Heat of Reaction & Thermochemistry Solver",
      description: "Free online Enthalpy Calculator. Instantly calculate ΔH = H_products - H_reactants, heat of reaction q = mcΔT, Hess's Law, standard enthalpies of formation, bond energies, and phase changes.",
      keywords: "enthalpy calculator, delta H calculator, heat of reaction calculator, thermochemistry calculator, exothermic endothermic calculator, calorimetry q = mcΔT calculator, Hess law solver",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "heat-of-reaction-calculator",
    slugs: {
      en: "heat-of-reaction-calculator",
      es: "calculadora-de-calor-de-reaccion",
      de: "reaktionswaerme-rechner",
      fr: "calculateur-de-chaleur-de-reaction"
    },
    title: "Heat of Reaction Calculator",
    category: "Chemistry",
    description: "Calculate heat of reaction q_rxn, reaction enthalpy ΔH, coffee-cup calorimetry, bomb calorimetry q_v = ΔU, Hess's Law, bond energies, and stoichiometric heat scaling.",
    meta: {
      title: "Heat of Reaction Calculator | Reaction Enthalpy & Calorimetry Solver",
      description: "Free online Heat of Reaction Calculator. Instantly calculate reaction heat q_rxn, reaction enthalpy ΔH, calorimetry q = mcΔT, coffee-cup and bomb calorimetry, Hess's Law, and bond energies.",
      keywords: "heat of reaction calculator, reaction enthalpy calculator, q = mcΔT calculator, calorimetry calculator, coffee cup calorimetry calculator, bomb calorimetry calculator, exothermic endothermic calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "hess-law-calculator",
    slugs: {
      en: "hess-law-calculator",
      es: "calculadora-de-ley-de-hess",
      de: "hess-gesetz-rechner",
      fr: "calculateur-de-loi-de-hess"
    },
    title: "Hess's Law Calculator",
    category: "Chemistry",
    description: "Combine multi-step chemical equations, reverse and scale reaction steps, cancel intermediate species, and calculate target reaction enthalpy ΔH using Hess's Law.",
    meta: {
      title: "Hess's Law Calculator | Reaction Enthalpy & Multi-Step Solver",
      description: "Free online Hess's Law Calculator. Instantly combine chemical equations, reverse reactions ΔH ➔ -ΔH, scale reaction multipliers, cancel intermediate species, and solve target enthalpy ΔH.",
      keywords: "hess law calculator, hess's law solver, reaction enthalpy calculator, thermochemistry calculator, intermediate species cancellation, reaction algebra solver, state function enthalpy calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "calorimetry-calculator",
    slugs: {
      en: "calorimetry-calculator",
      es: "calculadora-de-calorimetria",
      de: "kalorimetrie-rechner",
      fr: "calculateur-de-calorimetrie"
    },
    title: "Calorimetry Calculator",
    category: "Chemistry",
    description: "Calculate heat transfer q = mcΔT, thermal equilibrium temperature, coffee-cup calorimetry, bomb calorimetry q_v = ΔU, calorimeter constants, and latent heat phase changes.",
    meta: {
      title: "Calorimetry Calculator | Heat Transfer & Thermochemistry Solver",
      description: "Free online Calorimetry Calculator. Instantly calculate q = mcΔT, thermal equilibrium T_eq, coffee-cup and bomb calorimetry, calorimeter constant calibration, and latent heat.",
      keywords: "calorimetry calculator, q = mcΔT calculator, specific heat calculator, heat capacity calculator, thermal equilibrium calculator, coffee cup calorimetry calculator, bomb calorimetry calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "specific-heat-calculator",
    slugs: {
      en: "specific-heat-calculator",
      es: "calculadora-de-calor-especifico",
      de: "spezifische-waerme-rechner",
      fr: "calculateur-de-chaleur-massique"
    },
    title: "Specific Heat Calculator",
    category: "Chemistry",
    description: "Calculate specific heat capacity c = q/(mΔT), heat transferred q = mcΔT, sample mass, temperature change, unknown material identification, and reference database comparison.",
    meta: {
      title: "Specific Heat Calculator | Calculate Specific Heat Capacity & Heat Transfer",
      description: "Free online Specific Heat Calculator. Instantly calculate specific heat capacity c, heat transferred q = mcΔT, mass m, temperature change ΔT, and identify unknown materials against reference database.",
      keywords: "specific heat calculator, specific heat capacity calculator, c = q/mΔT calculator, q = mcΔT calculator, heat transfer calculator, material specific heat identifier, specific heat of water",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "ideal-gas-law-calculator",
    slugs: {
      en: "ideal-gas-law-calculator",
      es: "calculadora-de-ley-de-gases-ideales",
      de: "ideales-gas-gesetz-rechner",
      fr: "calculateur-de-loi-des-gaz-parfaits"
    },
    title: "Ideal Gas Law Calculator",
    category: "Chemistry",
    description: "Calculate pressure P, volume V, moles n, absolute temperature T, gas constant R, gas density rho = PM/RT, molar mass M, and two-state combined gas law relationships.",
    meta: {
      title: "Ideal Gas Law Calculator | PV = nRT & Gas Property Solver",
      description: "Free online Ideal Gas Law Calculator. Instantly calculate pressure P, volume V, moles n, absolute temperature T, gas constant R, gas density rho, molar mass M, and two-state gas compression.",
      keywords: "ideal gas law calculator, PV = nRT calculator, gas law calculator, gas density calculator, molar mass from gas data calculator, combined gas law calculator, compressibility factor calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "combined-gas-law-calculator",
    slugs: {
      en: "combined-gas-law-calculator",
      es: "calculadora-de-ley-combinada-de-gases",
      de: "kombiniertes-gas-gesetz-rechner",
      fr: "calculateur-de-loi-combinee-des-gaz"
    },
    title: "Combined Gas Law Calculator",
    category: "Chemistry",
    description: "Calculate initial or final pressure P, volume V, or absolute temperature T using P1V1/T1 = P2V2/T2. Includes automatic Kelvin conversion, percentage changes, and gas process classification.",
    meta: {
      title: "Combined Gas Law Calculator | P1V1/T1 = P2V2/T2 Two-State Gas Solver",
      description: "Free online Combined Gas Law Calculator. Calculate unknown initial or final pressure, volume, or temperature between two states of a fixed gas sample (P1V1/T1 = P2V2/T2).",
      keywords: "combined gas law calculator, P1V1/T1 = P2V2/T2 calculator, two-state gas calculator, gas compression calculator, gas expansion calculator, boyles law calculator, charles law calculator, gay-lussac law calculator",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "boyles-law-calculator",
    slugs: {
      en: "boyles-law-calculator",
      es: "calculadora-de-ley-de-boyle",
      de: "boyle-mariotte-gesetz-rechner",
      fr: "calculateur-de-loi-de-boyle"
    },
    title: "Boyle's Law Calculator",
    category: "Chemistry",
    description: "Calculate initial or final pressure P or volume V using P1V1 = P2V2. Includes Boyle's constant k = PV calculation, compression vs expansion analysis, and isotherm curves.",
    meta: {
      title: "Boyle's Law Calculator | P1V1 = P2V2 Pressure-Volume Solver",
      description: "Free online Boyle's Law Calculator. Calculate unknown initial or final pressure or volume under constant temperature conditions (P1V1 = P2V2). Includes interactive P-V isotherms.",
      keywords: "boyles law calculator, P1V1 = P2V2 calculator, pressure volume calculator, gas compression calculator, gas expansion calculator, boyle mariotte law calculator, isothermal gas solver",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  },
  {
    slug: "charles-law-calculator",
    slugs: {
      en: "charles-law-calculator",
      es: "calculadora-de-ley-de-charles",
      de: "charles-gesetz-rechner",
      fr: "calculateur-de-loi-de-charles"
    },
    title: "Charles's Law Calculator",
    category: "Chemistry",
    description: "Calculate initial or final volume V or absolute temperature T using V1/T1 = V2/T2. Includes automatic Kelvin conversion, thermal expansion/contraction analysis, and V-T linear plots.",
    meta: {
      title: "Charles's Law Calculator | V1/T1 = V2/T2 Volume-Temperature Solver",
      description: "Free online Charles's Law Calculator. Calculate unknown initial or final volume or temperature under constant pressure conditions (V1/T1 = V2/T2). Includes absolute Kelvin conversion.",
      keywords: "charles law calculator, V1/T1 = V2/T2 calculator, volume temperature calculator, thermal expansion calculator, gas contraction calculator, gay-lussac law calculator, isobaric gas solver",
      lastUpdated: "2026-07-23"
    },
    fields: [],
    logicModule: "physics"
  }
];

// Hydrate programmatic presets with parent fields if not explicitly defined
const resolvedPresets: CalculatorDef[] = programmaticPresets.map((preset) => {
  if (preset.parentSlug && (!preset.fields || preset.fields.length === 0)) {
    const parent = baseCalculators.find((c) => c.slug === preset.parentSlug);
    if (parent && parent.fields) {
      const clonedFields = parent.fields.map((field) => ({
        ...field,
        defaultValue: preset.defaultValues?.[field.id] !== undefined 
          ? preset.defaultValues[field.id] 
          : field.defaultValue,
      }));
      return {
        ...preset,
        fields: clonedFields,
        logicModule: preset.logicModule || parent.logicModule,
      };
    }
  }
  return preset;
});

export const calculators: CalculatorDef[] = [
  ...baseCalculators,
  ...resolvedPresets,
  ...unitConverterCalculators,
  ...highRpmCalculators,
];

export const getCalculatorBySlug = (slug: string): CalculatorDef | undefined => {
  return calculators.find((c) => {
    // Check main slug (english/internal)
    if (c.slug === slug) return true;
    // Check all localized slugs
    if (c.slugs) {
      return Object.values(c.slugs).includes(slug);
    }
    return false;
  });
};

