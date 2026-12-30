// ═══════════════════════════════════════════════════════════════════════
// lib/data/programmaticPresets.ts
// Central registry of high-volume programmatic SEO (pSEO) presets.
// These preset calculators target high-intent long-tail keywords
// (e.g., "used car loan calculator", "15 year mortgage calculator")
// powered by our proven parent calculation engines.
// ═══════════════════════════════════════════════════════════════════════

import { CalculatorDef } from "../types";

export const programmaticPresets: CalculatorDef[] = [
  // ─── 1. AUTO & VEHICLE FINANCING ─────────────────────────────────────
  {
    slug: "used-car-loan-calculator",
    slugs: {
      en: "used-car-loan-calculator",
      es: "calculadora-de-prestamos-de-autos-usados",
      fr: "calculatrice-de-pret-auto-d-occasion",
      de: "gebrauchtwagen-kreditrechner",
    },
    title: "Used Car Loan Calculator",
    category: "Financial",
    description: "Calculate monthly payments, out-the-door sales tax, trade-in equity, balloon final payments, book-value LTV, 20/4/10 affordability, and CPO vs. credit union savings.",
    meta: {
      title: "Used Car Loan Calculator 2026 — APR, LTV & Payoff",
      description: "2026 Used Car Loan Calculator: estimate payments, sales tax, negative equity, balloon Schlussrate, book-value LTV (120% cap), 20/4/10 rule, CPO compare & CSV.",
      keywords: "used car loan calculator 2026, pre owned auto loan calculator, used car payment calculator, used car apr by credit score, used car ltv calculator, cpo financing",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Préstamos de Autos Usados",
        description: "Calcula cuotas de autos usados y seminuevos, impuestos, entrega (trade-in), cuota final globo, LTV bancario (120 %), regla 20/4/10 y comparativa de ofertas.",
        meta: {
          title: "Préstamo Auto Usado 2026 — Cuota, TAE y LTV",
          description: "Calculadora de Préstamo Auto Usado 2026: cuota mensual, TAE efectiva, impuestos y trade-in, ratio LTV, regla 20/4/10, comparativa 36–72 meses y exportación CSV.",
          keywords: "calculadora prestamo auto usado 2026, financiar coche segunda mano, cuota auto seminuevo, regla 20 4 10 coche, ltv auto usado",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Prêt Auto d'Occasion",
        description: "Calculez mensualités de crédit auto d'occasion, carte grise, reprise, échéance ballon, ratio LTV, règle 20/4/10, valeur nette à 24 mois et tableau CSV.",
        meta: {
          title: "Prêt Auto Occasion 2026 — Mensualité, TAEG & Cote",
          description: "Calculatrice de Prêt Auto d'Occasion 2026 : mensualité, TAEG effectif, apport et reprise, cote vs solde à 24 mois, règle 20/4/10, comparateur 2 offres et CSV.",
          keywords: "calculatrice pret auto occasion 2026, simulation credit voiture occasion, mensualite auto occasion, taeg credit auto, regle 20 4 10",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Gebrauchtwagen-Kreditrechner",
        description: "Berechnen Sie Monatsrate, Effektivzins nach PAngV, Inzahlungnahme, Ballon-Schlussrate, Beleihung (LTV), 20/4/10-Regel und Raten- vs. Ballonkredit.",
        meta: {
          title: "Gebrauchtwagen-Kredit 2026 – Rate, Zins & Ballon",
          description: "Gebrauchtwagen-Kreditrechner 2026: Monatsrate, Effektivzins (PAngV), Ballonfinanzierung (Schlussrate), LTV & Restwert-Check, 36–72 Monate Vergleich & CSV.",
          keywords: "gebrauchtwagen kreditrechner 2026, autofinanzierung gebrauchtwagen, ballonfinanzierung vs ratenkredit, kfz kredit effektivzins, monatsrate gebrauchtwagen",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      vehiclePrice: 18500,
      downPayment: 2500,
      loanTerm: 48,
      interestRate: 7.49,
      salesTaxRate: 7,
    },
    fields: [
      { id: "vehiclePrice", label: "Used Vehicle Price", type: "currency", defaultValue: 18500, min: 500 },
      { id: "downPayment", label: "Down Payment", type: "currency", defaultValue: 2500, min: 0 },
      { id: "tradeInValue", label: "Trade-In Value", type: "currency", defaultValue: 0, min: 0 },
      { id: "salesTaxRate", label: "Sales Tax Rate (%)", type: "percent", defaultValue: 7, min: 0, max: 35, step: 0.25 },
      { id: "interestRate", label: "Interest Rate (APR %)", type: "percent", defaultValue: 7.49, min: 0, max: 50, step: 0.1 },
      { id: "loanTerm", label: "Loan Term (Months)", type: "number", defaultValue: 48, min: 12, max: 84 },
      { id: "balloonAmount", label: "Balloon Final Payment", type: "currency", defaultValue: 0, min: 0 },
    ],
    logicModule: "financial",
  },
  {
    slug: "new-car-loan-calculator",
    slugs: {
      en: "new-car-loan-calculator",
      es: "calculadora-de-prestamos-de-autos-nuevos",
      fr: "calculatrice-de-pret-auto-neuve",
      de: "neuwagen-kreditrechner",
    },
    title: "New Car Loan Calculator",
    category: "Financial",
    description: "Calculate out-the-door new car payments from MSRP, dealer discounts, factory rebates, 2026 US OBBBA loan interest deduction, GAP underwater risk, and Buy vs. 36-Month Lease.",
    meta: {
      title: "New Car Loan Calculator 2026: OTD, GAP & Lease",
      description: "Free 2026 new car loan calculator: MSRP to OTD payment, US OBBBA loan interest tax deduction, GAP underwater risk timeline, credit tiers & Buy vs. Lease.",
      keywords: "new car loan calculator 2026, msrp out the door car payment, obbba auto loan interest deduction, gap insurance underwater risk, buy vs lease new car",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Préstamo de Auto Nuevo",
        description: "Calcula cuotas llave en mano desde MSRP, descuentos, bonos de fábrica, deducción fiscal OBBBA 2026, riesgo de brecha GAP y comparativa Comprar vs. Leasing.",
        meta: {
          title: "Préstamo Auto Nuevo 2026: Cuota, GAP y Leasing",
          description: "Calcula pagos de auto nuevo 2026 desde MSRP, impuestos, deducción de intereses OBBBA, curva de depreciación GAP, perfiles crediticios y Comprar vs. Leasing.",
          keywords: "prestamo auto nuevo 2026, cuota coche nuevo msrp, seguro gap depreciacion, comprar vs leasing 36 meses, deduccion intereses auto",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Prêt Auto Neuve",
        description: "Calculez vos mensualités voiture neuve, remises constructeur, déduction OBBBA 2026, décote vs. solde (GAP) et comparatif Achat Crédit vs. LOA 36 mois.",
        meta: {
          title: "Prêt Auto Neuve 2026 : Mensualité, GAP & LOA",
          description: "Simulez votre crédit voiture neuve 2026 : prix catalogue, remises, déduction fiscale OBBBA, risque décote GAP, barèmes crédit et duel Achat vs. LOA 36 mois.",
          keywords: "pret auto neuve 2026, mensualite voiture neuve, garantie gap decote, achat credit vs loa 36 mois, financement auto neuve",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Neuwagen-Kreditrechner",
        description: "Berechnen Sie Neuwagen-Raten aus Listenpreis, Händlerrabatt, Herstellerprämie, 2026 OBBBA-Zinsabzug, Wertverlust-GAP-Risiko und Kauf vs. 36-Monats-Leasing.",
        meta: {
          title: "Neuwagen-Kreditrechner 2026: Rate, GAP & Lease",
          description: "Kostenloser Neuwagen-Kreditrechner 2026: Listenpreis bis OTD-Rate, US-OBBBA Zinsabzug, GAP-Unterdeckung, Bonitätsklassen und Kauf vs. 36-Monats-Leasing.",
          keywords: "neuwagen kreditrechner 2026, neuwagen finanzierung rate, gap deckung wertverlust, kauf vs leasing 36 monate, autokredit neuwagen",
          lastUpdated: "2026-12-25",
        },
      },
    },
    fields: [
      { id: "msrp", label: "Vehicle MSRP", type: "currency", defaultValue: 44000, min: 5000, step: 1000 },
      { id: "dealerDiscount", label: "Dealer Discount", type: "currency", defaultValue: 2000, min: 0, step: 250 },
      { id: "factoryRebate", label: "Factory Rebate", type: "currency", defaultValue: 1500, min: 0, step: 250 },
      { id: "downPayment", label: "Down Payment", type: "currency", defaultValue: 6000, min: 0, step: 500 },
      { id: "tradeInValue", label: "Trade-In Value", type: "currency", defaultValue: 4000, min: 0, step: 500 },
      { id: "aprPct", label: "New Car APR (%)", type: "percent", defaultValue: 5.99, min: 0, max: 30, step: 0.1 },
      { id: "termMonths", label: "Loan Term (Months)", type: "number", defaultValue: 60, min: 12, max: 84, step: 12 },
    ],
    logicModule: "financial",
  },
  {
    slug: "motorcycle-loan-calculator",
    slugs: {
      en: "motorcycle-loan-calculator",
      es: "calculadora-de-prestamos-de-motos",
      fr: "calculatrice-de-pret-moto",
      de: "motorrad-kreditrechner",
    },
    title: "Motorcycle Loan Calculator",
    category: "Financial",
    description: "Estimate monthly motorcycle payments, dealer fee/gear padding, balloon residuals, depreciation equity curve, 0% cash-rebate break-even, and true rider TCO.",
    meta: {
      title: "Motorcycle Loan Calculator 2026: Rates & Rider TCO",
      description: "Free 2026 motorcycle loan calculator: estimate monthly payments, dealer freight/gear padding, balloon loans, equity curve, insurance TCO & 0% rebate.",
      keywords: "motorcycle loan calculator, bike financing calculator, powersports loan rates 2026, motorcycle balloon loan, cruiser financing, rider tco",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Préstamos para Motos",
        description: "Calcula cuotas mensuales, TAE real, cuota balón (VFG), gastos financiados, valor residual y coste mensual total para motos nuevas o de ocasión.",
        meta: {
          title: "Préstamo de Moto 2026: Cuota, TAE y Balón VFG",
          description: "Simula en 2026 la cuota mensual y TAE de tu moto nueva o usada. Compara plazos, cuota balón (VFG), gastos financiados, valor residual y coste real.",
          keywords: "calculadora prestamo moto, financiamiento de motocicletas, cuota balon moto vfg, credito para motos 2026",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Prêt Moto",
        description: "Estimez vos mensualités, TAEG, CRD à 24 mois, crédit ballon, décote argus et budget mensuel motard pour l'achat d'une moto neuve ou d'occasion.",
        meta: {
          title: "Prêt Moto 2026 : Mensualité, TAEG & Crédit Ballon",
          description: "Simulez votre crédit moto 2026 : mensualité, TAEG, CRD à 24 mois, crédit ballon, décote argus, remise comptant vs 0 % et budget motard tout compris.",
          keywords: "calculatrice pret moto, credit moto 2026, simulation pret moto taeg, mensualite credit deux roues",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Motorrad-Kreditrechner",
        description: "Berechnen Sie Monatsrate, Effektivzins, Ballon-Schlussrate, 0 %-Barzahlerrabatt und Restschuld nach 24 Monaten für neue und gebrauchte Motorräder.",
        meta: {
          title: "Motorrad-Kreditrechner 2026: Rate, Zins & Ballon",
          description: "Motorrad-Kreditrechner 2026: Berechnen Sie Monatsrate, Effektivzins, Ballon-Schlussrate, 0 %-Barzahlerrabatt, Restschuld (24 Mon.) & laufende Kosten.",
          keywords: "motorrad kreditrechner 2026, motorrad finanzierung rechner, ballonfinanzierung motorrad, motorrad monatsrate",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      bikePrice: 12000,
      downPayment: 2000,
      aprPct: 8.25,
      termMonths: 36,
      balloonAmount: 0,
    },
    fields: [
      { id: "bikePrice", label: "Motorcycle Price", type: "currency", defaultValue: 12000, min: 0 },
      { id: "downPayment", label: "Cash Down Payment", type: "currency", defaultValue: 2000, min: 0 },
      { id: "tradeInValue", label: "Trade-In Value", type: "currency", defaultValue: 0, min: 0 },
      { id: "freightAndDocFees", label: "Freight & Dealer Doc Fees", type: "currency", defaultValue: 0, min: 0 },
      { id: "aprPct", label: "Interest Rate (APR %)", type: "percent", defaultValue: 8.25, min: 0, max: 45, step: 0.05 },
      { id: "termMonths", label: "Loan Term (Months)", type: "number", defaultValue: 36, min: 6, max: 96, step: 6 },
      { id: "balloonAmount", label: "Balloon / Residual Final Payment", type: "currency", defaultValue: 0, min: 0 }
    ],
    logicModule: "financial",
  },
  {
    slug: "rv-loan-calculator",
    slugs: {
      en: "rv-loan-calculator",
      es: "calculadora-de-prestamos-para-casas-rodantes",
      fr: "calculatrice-de-pret-camping-car",
      de: "wohnmobil-kreditrechner",
    },
    title: "RV Loan Calculator",
    category: "Financial",
    description: "Calculate monthly RV, camper van, travel trailer, and motorhome payments across 5 to 20-year terms with 5-year residual balance, negative-equity check, ownership budget, and IRS deduction estimates.",
    meta: {
      title: "RV Loan Calculator 2026: 5–20 Yr Payment & TCO",
      description: "Free 2026 RV & motorhome loan calculator: 5–20 yr Class A/B/C payments, 5-year residual balance, underwater equity risk, ownership TCO & CSV schedule.",
      keywords: "rv loan calculator 2026, motorhome financing calculator, camper loan payment, travel trailer loan rates, 15 year rv loan, 20 year rv loan",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Préstamos para Casas Rodantes y Autocaravanas",
        description: "Simula cuotas mensuales, deuda al 5.º año, patrimonio negativo y gastos mensuales reales para casas rodantes, campers y autocaravanas (5 a 20 años).",
        meta: {
          title: "Préstamo Autocaravana y RV 2026: Cuota y Valor",
          description: "Calcula cuotas de autocaravana, camper o casa rodante 2026 (5–20 años): saldo al año 5, riesgo de patrimonio negativo, pagos extra, costes reales y CSV.",
          keywords: "prestamo casa rodante 2026, financiamiento autocaravana, credito motorhome, simulador camper",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Prêt Camping-Car",
        description: "Calculez vos mensualités, le capital restant dû (CRD) à 5 ans, la valeur de revente et le budget mensuel global pour un crédit camping-car ou fourgon aménagé.",
        meta: {
          title: "Prêt Camping-Car 2026 : Mensualité & Valeur 5A",
          description: "Simulez votre crédit camping-car ou fourgon 2026 sur 5 à 20 ans : mensualité, capital restant dû à 5 ans, décote, remboursement anticipé, TCO et export CSV.",
          keywords: "pret camping car 2026, credit camping car, simulateur pret van amenage, financement caravane",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Wohnmobil-Kreditrechner",
        description: "Berechnen Sie Monatsrate, 5-Jahres-Restschuld, Gesamtzinsen, Sondertilgung und laufende Nebenkosten für Wohnmobile, Kastenwagen und Caravans.",
        meta: {
          title: "Wohnmobil-Kreditrechner 2026: Rate & Restwert",
          description: "Kostenloser Wohnmobil-Kreditrechner 2026 (5–20 Jahre): Monatsrate, 5-Jahres-Restschuld, Restwert-Check, Sondertilgung, laufende Nebenkosten & CSV-Export.",
          keywords: "wohnmobil kreditrechner 2026, camper finanzierung, wohnwagen kredit, caravan darlehen",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      rvPrice: 75000,
      downPayment: 15000,
      termMonths: 120,
      aprPct: 7.99,
    },
    fields: [
      { id: "rvPrice", label: "RV Purchase Price", type: "currency", defaultValue: 75000, min: 0 },
      { id: "downPayment", label: "Cash Down Payment", type: "currency", defaultValue: 15000, min: 0 },
      { id: "tradeInValue", label: "Trade-In RV Value", type: "currency", defaultValue: 0, min: 0 },
      { id: "salesTaxPct", label: "Sales Tax / VAT (%)", type: "percent", defaultValue: 7, min: 0, max: 35 },
      { id: "aprPct", label: "Interest Rate (APR %)", type: "percent", defaultValue: 7.99, min: 0, max: 35, step: 0.05 },
      { id: "termMonths", label: "Loan Term (Months)", type: "number", defaultValue: 120, min: 12, max: 240, step: 12 },
      { id: "extraMonthlyPayment", label: "Extra Monthly Principal", type: "currency", defaultValue: 0, min: 0 }
    ],
    logicModule: "financial",
  },

  // ─── 2. MORTGAGES & REAL ESTATE ──────────────────────────────────────
  {
    slug: "15-year-mortgage-calculator",
    slugs: {
      en: "15-year-mortgage-calculator",
      es: "calculadora-de-hipoteca-a-15-anos",
      fr: "calculatrice-hypothecaire-15-ans",
      de: "15-jahre-hypothekenrechner",
    },
    title: "15-Year Mortgage Calculator",
    category: "Financial",
    description: "Calculate 15-year fixed mortgage PITI, PMI auto-drop, 3-way 15-yr vs. 30-yr vs. DIY hybrid savings, refinance breakeven, and 28/36/43% DTI qualification.",
    meta: {
      title: "15-Year Mortgage Calculator 2026 — vs 30-Yr Save",
      description: "Free 2026 15-year mortgage calculator: compare 15-yr vs 30-yr vs DIY hybrid savings, PMI auto-drop, extra payments, refinance breakeven & DTI.",
      keywords: "15 year mortgage calculator, 15 yr fixed mortgage, 15 vs 30 year mortgage, 15 year mortgage payment, mortgage interest savings, 15 year amortization",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Hipoteca a 15 Años",
        description: "Calcula cuota mensual, seguro PMI, comparativa 15 vs. 30 años vs. estrategia híbrida, punto de equilibrio de refinanciación y ratio DTI.",
        meta: {
          title: "Hipoteca a 15 Años 2026 — Cuota y Ahorro vs 30",
          description: "Simula tu hipoteca fija a 15 años en 2026: cuota PITI, ahorro frente a 30 años, amortización extra, refinanciación y límite DTI 28/36/43%.",
          keywords: "calculadora hipoteca 15 anos, hipoteca 15 anos, hipoteca 15 vs 30 anos, cuota hipoteca fija 15 anos, amortizacion 15 anos",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice d'Hypothèque sur 15 Ans",
        description: "Calculez vos mensualités sur 15 ans, l'économie d'intérêts face à 30 ans, la prime de flexibilité, le rachat de crédit et votre taux d'endettement.",
        meta: {
          title: "Prêt Immobilier 15 Ans 2026 — Mensualité & Gain",
          description: "Simulez votre crédit immobilier 15 ans 2026 : mensualité, comparatif 15 vs 30 ans, remboursement anticipé, rachat et taux d'endettement.",
          keywords: "pret immobilier 15 ans, calculatrice hypothecaire 15 ans, simulation pret 15 ans, comparatif 15 ans vs 30 ans, amortissement 15 ans",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "15-Jahre-Hypothekenrechner",
        description: "Berechnen Sie 15-Jahre-Volltilger-Raten, Anfangstilgung, 10-Jahres-Restschuld (§ 489 BGB), 15-vs.-30-Jahre-Zinsersparnis und Tragfähigkeitsquote.",
        meta: {
          title: "15-Jahre-Hypothek 2026 – Volltilger & Zinsvorteil",
          description: "15-Jahre-Hypothekenrechner 2026: Volltilger-Rate, Anfangstilgung, § 489 BGB Restschuld nach 10 Jahren, Sondertilgung & 15-vs.-30-Jahre-Vergleich.",
          keywords: "15 jahre hypothekenrechner, volltilgerdarlehen 15 jahre, baufinanzierung 15 jahre, tilgungsrechner 15 jahre, zinsersparnis 15 vs 30 jahre",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      homePrice: 400000,
      downPayment: 80000,
      loanTerm: 15,
      interestRate: 5.75,
      propertyTax: 4800,
      homeInsurance: 1200,
      hoaFees: 0,
    },
    fields: [
      { id: "homePrice", label: "Home Price", type: "currency", defaultValue: 400000, min: 0, step: 5000 },
      { id: "downPayment", label: "Down Payment", type: "currency", defaultValue: 80000, min: 0, step: 1000 },
      { id: "interestRate", label: "15-Year Interest Rate (%)", type: "percent", defaultValue: 5.75, min: 0, max: 25, step: 0.05 },
      { id: "propertyTax", label: "Annual Property Tax", type: "currency", defaultValue: 4800, min: 0, step: 100 },
      { id: "homeInsurance", label: "Annual Home Insurance", type: "currency", defaultValue: 1200, min: 0, step: 100 },
      { id: "hoaFees", label: "Monthly HOA / Condo Fee", type: "currency", defaultValue: 0, min: 0, step: 25 },
      { id: "extraMonthlyPrincipal", label: "Extra Monthly Principal", type: "currency", defaultValue: 0, min: 0, step: 50 },
    ],
    logicModule: "financial",
  },
  {
    slug: "30-year-mortgage-calculator",
    slugs: {
      en: "30-year-mortgage-calculator",
      es: "calculadora-de-hipoteca-a-30-anos",
      fr: "calculatrice-hypothecaire-30-ans",
      de: "30-jahre-hypothekenrechner",
    },
    title: "30-Year Mortgage Calculator",
    category: "Financial",
    description: "Calculate 30-year fixed mortgage PITI & PMI payments, HPA 78% cancellation, 30 vs 20 vs 15-year comparison, Zinsbindung rate stress test, and extra principal savings.",
    meta: {
      title: "30-Year Mortgage Calculator (2026) – PITI & Rates",
      description: "Free 2026 30-Year Mortgage Calculator: full PITI + PMI breakdown, 2026 FHFA conforming check, 30 vs 15-yr comparison, extra payments, points & amortization.",
      keywords: "30 year mortgage calculator, 30 year fixed mortgage payment, piti mortgage calculator, pmi drop off calculator, mortgage amortization schedule, 2026 fhfa loan limit",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Hipoteca a 30 Años",
        description: "Calcule cuota mensual, amortización anticipada, comparativa 30 vs 20 vs 15 años, sensibilidad de tipos y cuadro completo de amortización a 360 meses.",
        meta: {
          title: "Calculadora Hipoteca 30 Años (2026) – Cuota y Plan",
          description: "Calculadora gratuita 2026 de hipoteca a 30 años: cuota mensual, intereses totales, amortización anticipada, comparativa a 15 y 20 años y tabla completa.",
          keywords: "hipoteca 30 anos, calculadora hipoteca 30 anos, simulador hipoteca 30 anos, cuadro amortizacion hipoteca, amortizacion anticipada",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice d'Hypothèque sur 30 Ans",
        description: "Estimez mensualités, assurance, remboursement anticipé, comparaison 30 vs 20 vs 15 ans, sensibilité aux taux et tableau d'amortissement sur 360 mois.",
        meta: {
          title: "Calculatrice Prêt 30 Ans (2026) – Mensualités",
          description: "Calculatrice gratuite 2026 de prêt immobilier 30 ans : mensualités, intérêts totaux, remboursement anticipé, comparatif 15/20/30 ans et tableau d'amortissement.",
          keywords: "pret immobilier 30 ans, credit immobilier 30 ans, mensualite emprunt 30 ans, tableau amortissement 30 ans",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "30-Jahre-Hypothekenrechner",
        description: "Berechnen Sie Monatsrate, Anfangstilgung, Restschuld nach 10/15 Jahren Zinsbindung, Anschlussfinanzierung, Sondertilgung und 30-Jahre-Tilgungsplan.",
        meta: {
          title: "30-Jahre Hypothekenrechner (2026) – Rate & Zins",
          description: "Kostenloser 2026 30-Jahre Hypothekenrechner: Monatsrate, Anfangstilgung, Restschuld nach Zinsbindung, Zinsschock-Test, Sondertilgung & Tilgungsplan.",
          keywords: "30 jahre hypothekenrechner, baufinanzierung 30 jahre, restschuld nach 10 jahren, anschlussfinanzierung rechner, sondertilgung immobilienkredit",
          lastUpdated: "2026-12-25",
        },
      },
    },
    fields: [
      { id: "homePrice", label: "Home Price", type: "currency", defaultValue: 425000, unit: "$", min: 10000 },
      { id: "downPayment", label: "Down Payment", type: "currency", defaultValue: 85000, unit: "$", min: 0 },
      { id: "interestRate", label: "Interest Rate (APR)", type: "percent", defaultValue: 6.5, unit: "%", min: 0, max: 25 },
      { id: "annualPropertyTax", label: "Annual Property Tax", type: "currency", defaultValue: 4800, unit: "$", min: 0 },
      { id: "annualInsurance", label: "Annual Home Insurance", type: "currency", defaultValue: 1200, unit: "$", min: 0 },
      { id: "extraMonthlyPrincipal", label: "Extra Monthly Principal", type: "currency", defaultValue: 0, unit: "$", min: 0 },
    ],
    logicModule: "financial",
  },
  {
    slug: "jumbo-mortgage-calculator",
    parentSlug: "mortgage-calculator",
    slugs: {
      en: "jumbo-mortgage-calculator",
      es: "calculadora-de-hipotecas-jumbo",
      fr: "calculatrice-hypothecaire-jumbo",
      de: "jumbo-hypothekenrechner",
    },
    title: "Jumbo Mortgage Calculator",
    category: "Financial",
    description: "Calculate 2026 jumbo mortgage PITI, FHFA limits, 6–18 month cash reserves, 60%–90% LTV pricing, 80-10-10 piggyback HELOC, IRS tax proration & CSV.",
    meta: {
      title: "Jumbo Mortgage Calculator 2026: Limits & Reserves",
      description: "Calculate 2026 jumbo mortgage PITI, FHFA limits, 6–18 month cash reserves, 60%–90% LTV pricing, 80-10-10 piggyback HELOC, IRS tax proration & CSV.",
      keywords: "jumbo mortgage calculator 2026, jumbo loan limits 2026, fhfa conforming limit 832750, jumbo cash reserves, 80-10-10 piggyback mortgage, 750000 mortgage deduction",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Hipotecas Jumbo",
        description: "Calcula hipotecas jumbo 2026: cuota PITI, reservas líquidas, tramos LTV 60%–90%, ITP progresivo de lujo en Cataluña vs Madrid y tabla de amortización.",
        meta: {
          title: "Calculadora Hipoteca Jumbo 2026: Cuota y Reservas",
          description: "Calcula hipotecas jumbo 2026: cuota PITI, reservas líquidas, tramos LTV 60%–90%, ITP progresivo de lujo en Cataluña vs Madrid y tabla de amortización.",
          keywords: "calculadora hipoteca jumbo 2026, prestamo jumbo lujo, itp progresivo cataluna 12 por ciento, hipoteca mas de un millon, reservas liquidez hipoteca",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Prêt Immobilier Jumbo",
        description: "Simulez un prêt immobilier jumbo 2026 : mensualité totale, norme HCSF 35% et reste à vivre, paliers LTV 60%–90%, frais de notaire DMTO 5% et CSV.",
        meta: {
          title: "Calculatrice Prêt Jumbo 2026 : Taux, HCSF & Apport",
          description: "Simulez un prêt immobilier jumbo 2026 : mensualité totale, norme HCSF 35% et reste à vivre, paliers LTV 60%–90%, frais de notaire DMTO 5% et CSV.",
          keywords: "calculatrice pret jumbo 2026, credit immobilier prestige, norme hcsf 35 pourcent reste a vivre, banque privee taux immobilier, dmto 5 pourcent",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Jumbo-Hypothekenrechner",
        description: "Großvolumige Baufinanzierung 2026 berechnen: Monatsrate, 60%–80% Beleihungsauslauf, BelWertV-Abschlag, Liquiditätsreserven, FHFA-Grenzen & CSV.",
        meta: {
          title: "Jumbo-Hypothekenrechner 2026: Großkredit & LTV",
          description: "Großvolumige Baufinanzierung 2026 berechnen: Monatsrate, 60%–80% Beleihungsauslauf, BelWertV-Abschlag, Liquiditätsreserven, FHFA-Grenzen & CSV.",
          keywords: "jumbo hypothekenrechner 2026, grosskredit baufinanzierung, luxusimmobilie finanzieren, beleihungsauslauf 60 prozent realkredit, belwertv abschlag",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      homePrice: 1250000,
      downPaymentPct: 20,
      interestRatePct: 6.5,
      loanTermYears: 30,
      propertyTaxRatePct: 1.15,
      reserveMonthsTarget: 12,
    },
    fields: [
      { id: "homePrice", label: "Purchase Price", type: "currency", defaultValue: 1250000, min: 100000, step: 25000 },
      { id: "downPaymentPct", label: "Down Payment (%)", type: "percent", defaultValue: 20, min: 5, max: 80, step: 1 },
      { id: "interestRatePct", label: "Interest Rate (%)", type: "percent", defaultValue: 6.5, min: 0, max: 18, step: 0.125 },
      { id: "loanTermYears", label: "Loan Term (Years)", type: "years", defaultValue: 30, min: 10, max: 40, step: 5 },
      { id: "propertyTaxRatePct", label: "Annual Property Tax (%)", type: "percent", defaultValue: 1.15, min: 0, max: 5, step: 0.05 },
      { id: "annualGrossIncome", label: "Annual Household Income", type: "currency", defaultValue: 320000, min: 12000, step: 10000 },
      { id: "reserveMonthsTarget", label: "Liquid Reserve Months", type: "number", defaultValue: 12, min: 0, max: 36, step: 6 },
    ],
    logicModule: "financial",
  },
  {
    slug: "va-loan-calculator",
    slugs: {
      en: "va-loan-calculator",
      es: "calculadora-de-prestamos-va",
      fr: "calculatrice-de-pret-va",
      de: "va-darlehensrechner",
    },
    title: "VA Loan Calculator",
    category: "Financial",
    description: "Calculate 0% down VA home loan payments with 2026 funding fees, VA IRRRL 36-month recoupment compliance, 4% seller concessions & 2-1 buydowns, military BAH purchasing power, and VA vs. FHA comparison.",
    meta: {
      title: "VA Loan Calculator 2026: IRRRL, BAH & 0% Down",
      description: "Free 2026 VA loan calculator: 0% down PITI, VA funding fee & disability exemption, IRRRL 36-month recoupment, 4% seller concessions, BAH power & VA vs. FHA.",
      keywords: "va loan calculator 2026, va irrrl streamline refinance, va 4 percent seller concessions, military bah mortgage calculator, va funding fee 2026, 0 down va loan",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Préstamo VA",
        description: "Calcula pagos de préstamo VA con 0% enganche y sin PMI, tarifas 2026, refinanciamiento IRRRL (regla 36 meses), concesiones del 4%, poder de compra BAH y comparativa FHA.",
        meta: {
          title: "Calculadora Préstamo VA 2026: IRRRL y 0% Pago",
          description: "Simulador VA 2026 con 0% enganche y sin PMI: tarifa VA y exención, refinanciamiento IRRRL 36 meses, concesiones vendedor 4%, presupuesto BAH y VA vs. FHA.",
          keywords: "calculadora prestamo va 2026, refinanciamiento va irrrl, concesiones vendedor 4 por ciento, bah hipoteca militar, prestamo va sin enganche",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Prêt VA",
        description: "Simulez un prêt VA sans apport ni PMI, les frais VA 2026, le refinancement IRRRL (règle 36 mois), les concessions vendeur 4 %, le pouvoir d’achat BAH et VA vs. FHA.",
        meta: {
          title: "Calculatrice Prêt VA 2026 : IRRRL & Sans Apport",
          description: "Simulateur de prêt VA 2026 sans apport ni PMI : frais VA et exonération, refinancement IRRRL 36 mois, concessions vendeur 4 %, budget BAH et VA vs. FHA.",
          keywords: "calculatrice pret va 2026, refinancement va irrrl, concessions vendeur 4 pourcent, allocation bah immobilier, pret militaire sans apport",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "VA-Darlehensrechner",
        description: "Berechnen Sie VA-Darlehen ohne Eigenkapital und PMI inkl. 2026 Funding Fee, IRRRL-36-Monats-Regel, 4 %-Verkäuferzuschüssen, 2-1-Buydown, BAH-Budget & FHA-Vergleich.",
        meta: {
          title: "VA-Darlehensrechner 2026: IRRRL & 0% Anzahlung",
          description: "Kostenloser VA-Darlehensrechner 2026: 0 % Anzahlung ohne PMI, Funding Fee & Befreiung, IRRRL 36-Monats-Test, 4 % Verkäuferzuschuss, BAH-Budget & VA vs. FHA.",
          keywords: "va darlehensrechner 2026, va irrrl umschuldung, va funding fee befreiung, bah immobilienbudget, veteranen darlehen 0 prozent",
          lastUpdated: "2026-12-25",
        },
      },
    },
    fields: [
      { id: "homePrice", label: "Home Price", type: "currency", defaultValue: 425000, min: 50000, step: 5000 },
      { id: "downPaymentPct", label: "Down Payment (%)", type: "percent", defaultValue: 0, min: 0, max: 50, step: 1 },
      { id: "interestRatePct", label: "VA Interest Rate (%)", type: "percent", defaultValue: 5.875, min: 0.5, max: 15, step: 0.125 },
      { id: "loanTermYears", label: "Loan Term (Years)", type: "years", defaultValue: 30, min: 10, max: 30, step: 5 },
      { id: "propertyTaxRatePct", label: "Property Tax Rate (%)", type: "percent", defaultValue: 1.15, min: 0, max: 5, step: 0.05 },
      { id: "monthlyBah", label: "Monthly Military BAH", type: "currency", defaultValue: 3150, min: 500, step: 50 },
      { id: "sellerConcessionPct", label: "Seller Concessions (%)", type: "percent", defaultValue: 4, min: 0, max: 8, step: 0.5 },
    ],
    logicModule: "financial",
  },

  // ─── 3. COMPOUND INTEREST & WEALTH ───────────────────────────────────
  {
    slug: "s-and-p-500-calculator",
    slugs: {
      en: "s-and-p-500-calculator",
      es: "calculadora-de-rendimiento-sp500",
      fr: "calculatrice-de-rendement-sp500",
      de: "sp500-renditerechner",
    },
    title: "S&P 500 Return Calculator",
    category: "Financial",
    description: "Backtest real 1975–2025 S&P 500 total returns with reinvested dividends, simulate monthly ETF DCA growth, compare TER fees, inflation, and capital gains tax.",
    meta: {
      title: "S&P 500 Return Calculator (2026) – Backtest & ETF",
      description: "Free 2026 S&P 500 Return Calculator: backtest 1975–2025 historical DRIP vs price-only returns, simulate monthly ETF DCA wealth, CPI inflation, TER fees & taxes.",
      keywords: "s&p 500 calculator, sp 500 return calculator, s&p 500 historical backtest, voo calculator, sp500 dividend reinvestment, index fund dca calculator",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Rendimiento S&P 500",
        description: "Simule el crecimiento compuesto de ETF del S&P 500 con aportes mensuales, backtest histórico 1975–2025, dividendos reinvertidos, inflación y comisiones TER.",
        meta: {
          title: "Calculadora S&P 500 (2026) – Histórico y ETF DCA",
          description: "Calculadora gratuita 2026 del S&P 500: backtest histórico 1975–2025 con dividendos, simulación ETF DCA mensual, inflación real Fisher, comisiones TER e impuestos.",
          keywords: "calculadora sp500, rendimiento sp500, backtest historico sp500, invertir en sp500 etf, interes compuesto sp500",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Rendement S&P 500",
        description: "Backtestez le S&P 500 (1975–2025) dividendes réinvestis, simulez un DCA ETF mensuel, comparez frais TER, inflation réelle Fisher et fiscalité PEA/PFU.",
        meta: {
          title: "Calculatrice S&P 500 (2026) – Historique & ETF",
          description: "Calculatrice gratuite 2026 S&P 500 : backtest historique 1975–2025 avec dividendes, simulation DCA ETF, inflation réelle, frais TER et fiscalité PEA/PFU.",
          keywords: "calculatrice sp500, rendement sp500, backtest sp500 historique, simulation etf sp500 dca, interets composes sp500",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "S&P 500 Rendite-Rechner",
        description: "Historischer S&P 500 Backtest (1975–2025) mit Dividenden, ETF-Sparplan-Rechner, realer Kaufkraft (Inflation), TER-Vergleich & Abgeltungsteuer-Teilfreistellung.",
        meta: {
          title: "S&P 500 Rendite-Rechner (2026) – ETF & Backtest",
          description: "Kostenloser 2026 S&P 500 Rechner: Historischer Backtest 1975–2025 mit Dividenden, ETF-Sparplan, Inflation, TER-Vergleich und 30 % Teilfreistellung.",
          keywords: "sp 500 renditerechner, etf sparplan rechner sp 500, sp500 backtest historisch, sp500 zinseszins, s&p 500 rendite",
          lastUpdated: "2026-12-25",
        },
      },
    },
    fields: [
      { id: "initialInvestment", label: "Initial Investment", type: "currency", defaultValue: 10000, unit: "$", min: 0 },
      { id: "monthlyContribution", label: "Monthly Contribution (DCA)", type: "currency", defaultValue: 500, unit: "$", min: 0 },
      { id: "years", label: "Investment Horizon", type: "years", defaultValue: 20, unit: "yr", min: 1, max: 50 },
      { id: "annualReturnPct", label: "Expected Annual Return", type: "percent", defaultValue: 10.0, unit: "%", min: -15, max: 35 },
      { id: "inflationPct", label: "Annual Inflation (CPI)", type: "percent", defaultValue: 2.5, unit: "%", min: -5, max: 25 },
      { id: "expenseRatioPct", label: "ETF Expense Ratio (TER)", type: "percent", defaultValue: 0.03, unit: "%", min: 0, max: 5 },
    ],
    logicModule: "financial",
  },
  {
    slug: "dividend-reinvestment-calculator",
    slugs: {
      en: "dividend-reinvestment-calculator",
      es: "calculadora-de-reinversion-de-dividendos",
      fr: "calculatrice-de-reinvestissement-des-dividendes",
      de: "dividenden-reinvestitionsrechner",
    },
    title: "Dividend Reinvestment (DRIP) Calculator",
    category: "Financial",
    description: "Calculate the compounding snowball effect of reinvesting corporate dividends (DRIP) into additional shares with dividend growth (DGR), Yield on Cost, and tax-drag comparison.",
    meta: {
      title: "Dividend Reinvestment (DRIP) Calculator (2026)",
      description: "Free 2026 DRIP calculator: model share snowball, dividend growth (DGR), Yield on Cost, qualified tax drag, and DRIP vs. cash payouts across 1–50 years.",
      keywords: "dividend reinvestment calculator, drip calculator, dividend snowball calculator, yield on cost calculator, qualified dividend tax 2026",
      lastUpdated: "2026-12-20",
    },
    translations: {
      es: {
        title: "Calculadora de Reinversión de Dividendos (DRIP)",
        description: "Simula el efecto bola de nieve de la reinversión automática de dividendos (DRIP), crecimiento anual del dividendo (DGR), Yield on Cost e impacto fiscal.",
        meta: {
          title: "Calculadora de Reinversión de Dividendos (2026)",
          description: "Simula el efecto bola de nieve DRIP con crecimiento del dividendo (DGR), Yield on Cost, retención fiscal (19 % / 15 %) y comparativa con vs. sin reinversión.",
          keywords: "calculadora dividendos, reinversion de dividendos, calculadora drip, yield on cost, ingresos por dividendos",
        },
      },
      fr: {
        title: "Calculatrice de Réinvestissement des Dividendes (DRIP)",
        description: "Mesurez la puissance de la double capitalisation en réinvestissant automatiquement vos dividendes (DRIP) avec Yield on Cost et comparatif PEA vs CTO.",
        meta: {
          title: "Calculatrice Réinvestissement Dividendes (2026)",
          description: "Simulez l'effet boule de neige DRIP : actions cumulées, croissance du dividende, Yield on Cost et impact fiscal PEA (0 %) vs CTO (PFU 30 %).",
          keywords: "calculateur dividendes reinvestis, plan drip, simulation dividendes, yield on cost, pea cto dividendes",
        },
      },
      de: {
        title: "Dividenden-Reinvestitionsrechner (DRIP)",
        description: "Berechnen Sie den Schneeballeffekt automatisch wiederangelegter Dividenden (DRIP) inklusive Anteilszuwachs, Yield on Cost und Abgeltungsteuer-Vergleich.",
        meta: {
          title: "Dividenden-Reinvestitionsrechner (DRIP) 2026",
          description: "DRIP-Rechner 2026: Berechnen Sie Anteilszuwachs, Dividendenwachstum, Yield on Cost und Steuerbremse (26,375 %) im Vergleich mit vs. ohne DRIP.",
          keywords: "dividenden reinvestitionsrechner, drip rechner, dividendenwachstum berechnen, yield on cost rechner",
        },
      },
    },
    defaultValues: {
      startingInvestment: 25000,
      dividendYieldPct: 3.1,
      dividendGrowthPct: 7.5,
      priceAppreciationPct: 5.5,
      years: 15,
    },
    fields: [
      { id: "startingInvestment", label: "Starting Investment", type: "currency", defaultValue: 25000, min: 0 },
      { id: "dividendYieldPct", label: "Starting Dividend Yield (%)", type: "percent", defaultValue: 3.1, min: 0, max: 50, step: 0.1 },
      { id: "dividendGrowthPct", label: "Annual Dividend Growth (DGR %)", type: "percent", defaultValue: 7.5, min: -25, max: 40, step: 0.1 },
      { id: "priceAppreciationPct", label: "Annual Share Price Growth (%)", type: "percent", defaultValue: 5.5, min: -25, max: 40, step: 0.1 },
      { id: "years", label: "Investment Horizon (Years)", type: "years", defaultValue: 15, min: 1, max: 50, step: 1 }
    ],
    logicModule: "financial",
  },
  {
    slug: "high-yield-savings-calculator",
    slugs: {
      en: "high-yield-savings-calculator",
      es: "calculadora-de-cuenta-de-ahorros-de-alto-rendimiento",
      fr: "calculatrice-de-compte-d-epargne-a-haut-rendement",
      de: "tagesgeld-zinsrechner",
    },
    title: "High-Yield Savings Account (HYSA) Calculator",
    category: "Financial",
    description: "Calculate after-tax APY growth, compare HYSA vs. traditional 0.39% bank rates, model teaser-rate cliffs and inflation, and check FDIC/FGD deposit limits.",
    meta: {
      title: "High-Yield Savings (HYSA) Calculator 2026 — APY",
      description: "2026 High-Yield Savings (HYSA) Calculator: convert APY vs. APR, compare 4.5% HYSA vs. 0.39% banks, deduct federal/state taxes & inflation, and export CSV.",
      keywords: "high yield savings calculator, hysa calculator, apy compound interest calculator, emergency fund calculator, after tax savings yield 2026",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Cuenta de Ahorros de Alto Rendimiento (HYSA)",
        description: "Calcula intereses compuestos TAE y TIN, retención IRPF (19 %), inflación, límites de saldo remunerado y compara frente a la banca tradicional.",
        meta: {
          title: "Calculadora Cuenta de Ahorros Alto Rendimiento 2026",
          description: "Simula tu cuenta remunerada HYSA 2026: convierte TIN a TAE, descuenta el 19 % de IRPF e inflación, compara bancos y analiza topes de saldo.",
          keywords: "calculadora cuenta de ahorros alto rendimiento, cuenta remunerada tae 2026, calcular intereses ahorro, simulador hysa irpf",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Compte d'Épargne à Haut Rendement",
        description: "Simulez vos intérêts composés nets après PFU (30 %) ou exonérés (Livret A), testez les taux boostés temporaires et comparez au pouvoir d'achat réel.",
        meta: {
          title: "Calculatrice Compte Épargne Haut Rendement (2026)",
          description: "Simulez votre compte d'épargne haut rendement 2026 : taux effectif vs nominal, fiscalité PFU 30 % vs Livret A, taux boosté, inflation et export CSV.",
          keywords: "calculatrice compte epargne haut rendement, simulation livret booste 2026, calcul interets pfu livret a, epargne de precaution",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Tagesgeldrechner mit hohen Zinsen",
        description: "Berechnen Sie Tagesgeldzinsen mit Effektiv-/Nominalzins, Abgeltungsteuer (26,375 %), Sparer-Pauschbetrag (1.000 € / 2.000 €), Aktionszins und Inflation.",
        meta: {
          title: "Tagesgeldrechner 2026 – Zinsen, Sparplan & Steuer",
          description: "Tagesgeldrechner 2026: Berechnen Sie Zinseszins, monatliche Gutschrift, Sparer-Pauschbetrag, Aktionszins-Effekt, Inflation und Einlagensicherung.",
          keywords: "tagesgeldrechner 2026, tagesgeld zinsrechner, sparer pauschbetrag tagesgeld, aktionszins rechner, tagesgeld sparplan",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      initialDeposit: 15000,
      monthlyContribution: 300,
      apyRate: 4.5,
      years: 5,
      taxRate: 29,
    },
    fields: [
      { id: "initialDeposit", label: "Initial Deposit", type: "currency", defaultValue: 15000, min: 0 },
      { id: "monthlyContribution", label: "Monthly Contribution", type: "currency", defaultValue: 300, min: 0 },
      { id: "apyRate", label: "Advertised APY (%)", type: "percent", defaultValue: 4.5, min: 0, max: 50, step: 0.05 },
      { id: "years", label: "Savings Horizon (Years)", type: "years", defaultValue: 5, min: 1, max: 50, step: 1 },
      { id: "taxRate", label: "Combined Marginal Tax Rate (%)", type: "percent", defaultValue: 29, min: 0, max: 70, step: 0.5 },
      { id: "inflationRatePct", label: "Annual Inflation (%)", type: "percent", defaultValue: 2.5, min: 0, max: 25, step: 0.1 },
      { id: "traditionalBankApyPct", label: "Traditional Bank APY (%)", type: "percent", defaultValue: 0.39, min: 0, max: 15, step: 0.05 },
    ],
    logicModule: "financial",
  },
  {
    slug: "certificate-of-deposit-calculator",
    slugs: {
      en: "certificate-of-deposit-calculator",
      es: "calculadora-de-certificado-de-deposito",
      fr: "calculatrice-de-certificat-de-depot",
      de: "festgeld-rechner",
    },
    title: "Certificate of Deposit (CD) Calculator",
    category: "Financial",
    description: "Calculate exact CD, CAT, and Festgeld maturity payouts, effective APY/TRAAB, after-tax real yield, staggered CD ladders, and early withdrawal penalty break-even.",
    meta: {
      title: "Certificate of Deposit Calculator (2026) – CD APY",
      description: "Free 2026 CD Calculator: compute maturity value, APY vs in-fine yield, after-tax & real CPI returns, 5-rung CD ladders, and early-withdrawal penalty break-even.",
      keywords: "certificate of deposit calculator, cd calculator, cd apy calculator, cd ladder calculator, cd early withdrawal penalty, bank cd rates 2026",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Depósitos a Plazo Fijo (CD)",
        description: "Calcule el vencimiento de depósitos a plazo fijo (CD), TAE efectiva, rendimiento neto tras impuestos e inflación, escalera de depósitos y penalización por cancelación.",
        meta: {
          title: "Calculadora Depósito Plazo Fijo (2026) – CD y TAE",
          description: "Calculadora gratuita 2026 de depósitos a plazo fijo (CD): intereses brutos y netos, TAE real tras IPC, escalera de vencimientos y cancelación anticipada.",
          keywords: "calculadora certificado de deposito, deposito plazo fijo 2026, intereses plazo fijo, rendimiento cd bancario, escalera depositos",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Compte à Terme (CAT / CD)",
        description: "Calculez le capital à l'échéance, le TRAAB (intérêts composés ou in fine), le gain net après PFU 30 %, l'échelle de CAT et la pénalité de sortie anticipée.",
        meta: {
          title: "Calculatrice Compte à Terme (2026) – CAT & TRAAB",
          description: "Calculatrice gratuite 2026 de compte à terme (CAT / CPG) : intérêts composés ou in fine (TRAAB), net après PFU 30 %, pouvoir d'achat réel et sortie anticipée.",
          keywords: "calculatrice compte a terme, simulateur depot a terme cat, traab compte a terme, certificat de placement garanti cpg, pfu 30 cat",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Festgeld-Zinsrechner",
        description: "Berechnen Sie Festgeld-Endbetrag, Effektivzins, Abgeltungsteuer mit Sparer-Pauschbetrag, reale Kaufkraft nach Inflation, Zinstreppe und vorzeitige Kündigung.",
        meta: {
          title: "Festgeld-Rechner (2026) – Zinsen, Steuer & Treppe",
          description: "Kostenloser 2026 Festgeld-Rechner: Zinseszins vs. endfällige Zinsgutschrift, Abgeltungsteuer mit 1.000 € Freibetrag, Kaufkraft nach Inflation & Zinstreppe.",
          keywords: "festgeld rechner 2026, festgeld zinsen berechnen, festgeld zinstreppe, sparer pauschbetrag festgeld, zinsertrag festgeldanlage",
          lastUpdated: "2026-12-25",
        },
      },
    },
    fields: [
      { id: "deposit", label: "Initial Deposit", type: "currency", defaultValue: 10000, unit: "$", min: 100 },
      { id: "termMonths", label: "CD Term (Months)", type: "number", defaultValue: 36, unit: "mo", min: 1, max: 120 },
      { id: "nominalRatePct", label: "Annual Interest Rate", type: "percent", defaultValue: 4.8, unit: "%", min: 0, max: 30 },
      { id: "compounding", label: "Compounding", type: "select", defaultValue: "monthly", options: [{ label: "Daily", value: "daily" }, { label: "Monthly", value: "monthly" }, { label: "Quarterly", value: "quarterly" }, { label: "Annual", value: "annual" }, { label: "Simple (In Fine)", value: "simple_in_fine" }] },
      { id: "taxRatePct", label: "Tax Rate", type: "percent", defaultValue: 22, unit: "%", min: 0, max: 60 },
      { id: "inflationPct", label: "Annual Inflation", type: "percent", defaultValue: 2.5, unit: "%", min: -5, max: 25 },
    ],
    logicModule: "financial",
  },

  // ─── 4. SALARY & WAGES ───────────────────────────────────────────────
  {
    slug: "hourly-to-salary-calculator",
    slugs: {
      en: "hourly-to-salary-calculator",
      es: "calculadora-de-salario-por-hora-a-anual",
      fr: "calculatrice-de-salaire-horaire-en-annuel",
      de: "stundenlohn-in-jahresgehalt-rechner",
    },
    title: "Hourly to Salary Calculator",
    category: "Financial",
    description: "Convert hourly wage to annual, monthly, and biweekly gross & net salary with 2026 IRS taxes, overtime multipliers, unpaid PTO, competing offers, and 1099 freelance rates.",
    meta: {
      title: "Hourly to Salary Calculator: 2026 Annual & Net Pay",
      description: "Free 2026 hourly to salary calculator: convert hourly pay to annual, monthly, and biweekly gross & net pay with overtime, unpaid PTO, and 1099 rates.",
      keywords: "hourly to salary calculator, hourly wage to annual salary 2026, 2080 hours converter, net salary from hourly, 1099 freelance rate calculator",
      lastUpdated: "2026-12-20",
    },
    translations: {
      es: {
        title: "Calculadora de Pago por Hora a Salario Anual",
        description: "Convierte tu tarifa por hora en salario anual y mensual bruto y neto (12 o 14 pagas), con horas extra, vacaciones no pagadas y tarifa freelance.",
        meta: {
          title: "Calculadora de Pago por Hora a Salario Anual (2026)",
          description: "Convierte tu tarifa por hora en salario anual y mensual (12 o 14 pagas) en 2026. Incluye horas extra, vacaciones no pagadas, neto y tarifa freelance.",
          keywords: "calculadora hora a salario anual 2026, convertir tarifa por hora a sueldo, 2080 horas, tarifa freelance",
        },
      },
      fr: {
        title: "Calculateur de Salaire Horaire en Salaire Annuel",
        description: "Convertissez votre taux horaire en salaire annuel et mensuel brut/net (35h, 39h, 40h, 42h), heures supplémentaires, primes IFM/ICP et tarif freelance.",
        meta: {
          title: "Calculateur Taux Horaire en Salaire Annuel (2026)",
          description: "Convertissez votre taux horaire en salaire annuel et mensuel brut/net en 2026 : 35h (151,67 h), 39h heures supp., IFM intérim et équivalent freelance.",
          keywords: "taux horaire en salaire annuel 2026, convertir salaire horaire 35h 151.67, calcul salaire brut net",
        },
      },
      de: {
        title: "Stundenlohn in Jahresgehalt Rechner",
        description: "Rechnen Sie Ihren Bruttostundenlohn in Monats- und Jahresgehalt (Brutto & Netto) um – inkl. Faktor 4,33, Mindestlohn 13,90 €, Minijob 603 € & Freelancer.",
        meta: {
          title: "Stundenlohn in Jahresgehalt Rechner: Netto & 2026",
          description: "Stundenlohn in Jahres- & Monatsgehalt umrechnen (2026): Faktor 4,33, 35–40h Tarif, Mindestlohn 13,90 €, Minijob 603 €, Netto & Freelancer-Stundensatz.",
          keywords: "stundenlohn in jahresgehalt 2026, mindestlohn 13.90 jahresgehalt, minijob 603 stunden, faktor 4.33",
        },
      },
    },
    defaultValues: {
      hourlyWage: 30,
      hoursPerWeek: 40,
      unpaidWeeks: 0,
      overtimeHoursPerWeek: 0,
      preTax401kPct: 6,
    },
    fields: [
      { id: "hourlyWage", label: "Hourly Wage (Gross)", type: "currency", defaultValue: 30, min: 0 },
      { id: "hoursPerWeek", label: "Regular Hours / Week", type: "number", defaultValue: 40, min: 1, max: 100, step: 0.5 },
      { id: "unpaidWeeks", label: "Unpaid Weeks Off / Year", type: "number", defaultValue: 0, min: 0, max: 51, step: 1 },
      { id: "overtimeHoursPerWeek", label: "Overtime Hours / Week", type: "number", defaultValue: 0, min: 0, max: 60, step: 0.5 },
      { id: "preTax401kPct", label: "Pre-Tax 401(k) (%)", type: "percent", defaultValue: 6, min: 0, max: 100, step: 0.5 }
    ],
    logicModule: "financial",
  },
  {
    slug: "salary-to-hourly-calculator",
    slugs: {
      en: "salary-to-hourly-calculator",
      es: "calculadora-de-salario-anual-a-por-hora",
      fr: "calculatrice-de-salaire-annuel-en-horaire",
      de: "jahresgehalt-in-stundenlohn-rechner",
    },
    title: "Salary to Hourly Calculator",
    category: "Financial",
    description: "Convert an annual salary into nominal, PTO-adjusted, unpaid-overtime-diluted, commute-adjusted, and after-tax net hourly wages with total compensation analysis.",
    meta: {
      title: "Salary to Hourly Calculator 2026: True Wage & PTO",
      description: "Convert annual salary to true hourly wage in 2026: factor paid PTO, holidays, unpaid exempt overtime, commute dilution, total comp, and after-tax net pay.",
      keywords: "salary to hourly calculator 2026, convert annual salary to hourly rate, true hourly wage PTO, unpaid overtime salary dilution, net hourly rate",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Salario Anual a Hora",
        description: "Convierte tu salario anual en tarifa horaria nominal, ajustada por vacaciones pagadas, horas extra no remuneradas, traslado diario y pago neto.",
        meta: {
          title: "Salario Anual a Hora 2026: Tarifa Real y Extras",
          description: "Convierte tu salario anual en tarifa por hora real en 2026: incluye vacaciones pagadas, festivos, horas extra no pagadas, traslados, bonos y sueldo neto.",
          keywords: "salario anual a hora 2026, convertir sueldo anual a tarifa horaria, tarifa real vacaciones, horas extra sin pago",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculateur Salaire Annuel en Horaire",
        description: "Convertissez votre salaire annuel brut en taux horaire nominal, réel avec congés payés et RTT, dilué par les heures supplémentaires et net après trajet.",
        meta: {
          title: "Salaire Annuel en Horaire 2026 : 35h, RTT & Net",
          description: "Convertissez un salaire annuel brut en taux horaire réel en 2026 : 35h, congés payés, RTT, heures supplémentaires non payées, trajet quotidien et net.",
          keywords: "salaire annuel en horaire 2026, convertir salaire brut en taux horaire, 35h RTT taux horaire, taux horaire net",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Jahresgehalt in Stundenlohn Rechner",
        description: "Rechnen Sie Ihr Jahresbruttogehalt in den nominalen, urlaubsbereinigten, überstundendiluierten und effektiven Netto-Stundenlohn inklusive Pendelzeit um.",
        meta: {
          title: "Jahresgehalt in Stundenlohn 2026: 38,5h & Urlaub",
          description: "Rechnen Sie 2026 Ihr Jahresbrutto in den echten Stundenlohn um: 35h, 38,5h oder 40h, 30 Urlaubstage, unbezahlte Überstunden, Pendelzeit und Netto-Lohn.",
          keywords: "jahresgehalt in stundenlohn 2026, stundenlohn aus bruttogehalt berechnen, 38.5 stunden stundenlohn, urlaubstage stundensatz",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      annualSalary: 65000,
      contractHoursPerWeek: 40,
      actualHoursPerWeek: 40,
      paidVacationDays: 15,
      paidHolidays: 10,
      dailyCommuteMinutes: 40,
      effectiveTaxRatePct: 24,
    },
    fields: [
      { id: "annualSalary", label: "Annual Gross Salary", type: "currency", defaultValue: 65000, min: 0 },
      { id: "contractHoursPerWeek", label: "Contract Hours / Week", type: "number", defaultValue: 40, min: 1, max: 100, step: 0.5 },
      { id: "actualHoursPerWeek", label: "Actual Hours Worked / Week", type: "number", defaultValue: 40, min: 1, max: 120, step: 0.5 },
      { id: "paidVacationDays", label: "Paid Vacation / PTO (Days)", type: "number", defaultValue: 15, min: 0, max: 90, step: 1 },
      { id: "paidHolidays", label: "Paid Holidays (Days)", type: "number", defaultValue: 10, min: 0, max: 30, step: 1 },
      { id: "dailyCommuteMinutes", label: "Daily Commute (Minutes)", type: "number", defaultValue: 40, min: 0, max: 360, step: 5 },
      { id: "effectiveTaxRatePct", label: "Effective Tax & Social (%)", type: "percent", defaultValue: 24, min: 0, max: 75, step: 1 },
    ],
    logicModule: "financial",
  },
  {
    slug: "biweekly-salary-calculator",
    slugs: {
      en: "biweekly-salary-calculator",
      es: "calculadora-de-salario-quincenal",
      fr: "calculatrice-de-salaire-bihebdomadaire",
      de: "zweiwochentliches-gehalt-rechner",
    },
    title: "Biweekly Paycheck Calculator",
    category: "Financial",
    description: "Calculate gross and net biweekly paychecks (26 or 27 pay periods per year) with 2026 IRS tax brackets, FICA, 401(k) caps, FLSA weekly overtime, and 3-paycheck months.",
    meta: {
      title: "Biweekly Paycheck Calculator: 2026 Net & 26-Pay",
      description: "Free 2026 biweekly paycheck calculator: estimate net take-home pay with IRS 2026 tax brackets, FICA, 401(k) caps, FLSA overtime, and 3-paycheck months.",
      keywords: "biweekly paycheck calculator, biweekly salary calculator, 26 pay periods calculator, 2026 net paycheck, three paycheck months, biweekly vs semimonthly",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Sueldo Quincenal (26 Pagos)",
        description: "Calcula tu sueldo quincenal bruto y neto en nóminas de 26 o 27 períodos al año con impuestos 2026, horas extra FLSA, 401(k) y meses de 3 cheques.",
        meta: {
          title: "Calculadora de Sueldo Quincenal: 26 Pagos (2026)",
          description: "Calcula tu cheque quincenal bruto y neto en 2026 (26 o 27 pagos al año vs. 24 quincenas), horas extra FLSA, impuestos, 401(k) y meses de 3 cheques.",
          keywords: "calculadora sueldo quincenal, pago cada dos semanas, 26 pagos al año, cheque quincenal neto 2026",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Salaire Bihebdomadaire (26 Paies)",
        description: "Calculez votre paie bihebdomadaire brute et nette (26 ou 27 périodes par an), comparez au bimensuel (24 paies) et repérez vos 2 mois à 3 paies.",
        meta: {
          title: "Calculateur Salaire Bihebdomadaire: 26 Paies (2026)",
          description: "Calculez votre paie bihebdomadaire brute et nette en 2026 (26 ou 27 paies/an vs 24 bimensuelles), heures supp. et calendrier des 2 mois à 3 paies.",
          keywords: "salaire bihebdomadaire, paie aux deux semaines, 26 paies par an, mois a 3 paies 2026",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Zweiwöchentlicher Gehaltsrechner",
        description: "Berechnen Sie Ihr Brutto- und Nettogehalt bei 14-tägiger Auszahlung (26 oder 27 Perioden) inkl. Steuern, Überstunden und 3-Gehalts-Monaten.",
        meta: {
          title: "Zweiwöchentlicher Gehaltsrechner (2026): 26× Netto",
          description: "Berechnen Sie 2026 Ihr zweiwöchentliches Brutto & Netto (26 vs. 27 Auszahlungen), Überstunden, Steuern, 401(k)-Limit und die beiden 3-Gehalts-Monate.",
          keywords: "zweiwoechentlicher gehaltsrechner, auszahlung alle zwei wochen, 26 gehaltsperioden rechner 2026, 3 gehalts monate",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      amount: 72000,
      inputPeriod: "annually",
      payPeriodsPerYear: 26,
      hoursPerWeek: 40,
      preTax401kPct: 6,
    },
    fields: [
      { id: "amount", label: "Gross Pay Amount", type: "currency", defaultValue: 72000, min: 0 },
      { id: "payPeriodsPerYear", label: "Pay Periods per Year", type: "number", defaultValue: 26, min: 26, max: 27, step: 1 },
      { id: "hoursPerWeek", label: "Hours per Week", type: "number", defaultValue: 40, min: 1, max: 100, step: 0.5 },
      { id: "preTax401kPct", label: "Pre-Tax 401(k) (%)", type: "percent", defaultValue: 6, min: 0, max: 100, step: 0.5 },
      { id: "stateTaxRatePct", label: "State / Local Tax (%)", type: "percent", defaultValue: 0, min: 0, max: 25, step: 0.25 },
      { id: "preTaxHealthPerCheck", label: "Health / HSA per Check", type: "currency", defaultValue: 0, min: 0 },
      { id: "postTaxPerCheck", label: "Post-Tax Deduction per Check", type: "currency", defaultValue: 0, min: 0 }
    ],
    logicModule: "financial",
  },

  // ─── 5. BODY METRICS & HEALTH ────────────────────────────────────────
  {
    slug: "bmi-calculator-for-men",
    parentSlug: "bmi-calculator",
    slugs: {
      en: "bmi-calculator-for-men",
      es: "calculadora-de-imc-para-hombres",
      fr: "calculatrice-imc-pour-hommes",
      de: "bmi-rechner-fur-manner",
    },
    title: "BMI Calculator for Men",
    category: "Health & Fitness",
    description: "Calculate Body Mass Index (BMI) specifically calibrated for adult men with age-adjusted health classifications and optimal weight targets.",
    meta: {
      title: "BMI Calculator for Men – Body Mass Index & Healthy Weight",
      description: "Calculate Body Mass Index for adult men. See if your weight is in the healthy range, underweight, overweight, or obese.",
      keywords: "bmi calculator for men, male bmi calculator, healthy bmi for men, male weight chart",
      lastUpdated: "2026-09-08",
    },
    translations: {
      es: {
        title: "Calculadora de IMC para Hombres",
        description: "Calcula el índice de masa corporal específico para hombres considerando contextura muscular, estatura y peso.",
        meta: {
          title: "Calculadora de IMC para Hombres – Tablas y Rangos de Salud",
          description: "Calcula tu Índice de Masa Corporal (IMC) masculino y conoce tu peso ideal y clasificación según la OMS.",
          keywords: "imc hombres, calculadora imc para hombres, indice masa corporal masculino",
        },
      },
      fr: {
        title: "Calculateur d'IMC pour Hommes",
        description: "Calculez l'indice de masse corporelle pour hommes avec courbes d'évaluation et fourchettes de poids recommandées.",
        meta: {
          title: "Calculateur d'IMC pour Hommes – Poids Idéal Masculin",
          description: "Évaluez votre corpulence masculine grâce au calcul d'IMC adapté aux hommes avec recommandations de santé.",
          keywords: "imc homme, calculateur imc masculin, indice de masse corporelle homme",
        },
      },
      de: {
        title: "BMI-Rechner für Männer",
        description: "Berechnen Sie den Body-Mass-Index speziell für Männer mit Berücksichtigung von Muskelmasse und Körperbau.",
        meta: {
          title: "BMI-Rechner für Männer – Idealgewicht & Bewertungskategorien",
          description: "Ermitteln Sie Ihren BMI als Mann mit Alterseinstufung, Idealgewichtsbereich und WHO-Richtwerten.",
          keywords: "bmi rechner maenner, body mass index mann, idealgewicht maenner berechnen",
        },
      },
    },
    defaultValues: {
      gender: "male",
      heightCm: 178,
      weightKg: 79,
      age: 30,
    },
    fields: [],
    logicModule: "health",
  },
  {
    slug: "bmi-calculator-for-women",
    parentSlug: "bmi-calculator",
    slugs: {
      en: "bmi-calculator-for-women",
      es: "calculadora-de-imc-para-mujeres",
      fr: "calculatrice-imc-pour-femmes",
      de: "bmi-rechner-fur-frauen",
    },
    title: "BMI Calculator for Women",
    category: "Health & Fitness",
    description: "Calculate Body Mass Index (BMI) tailored for adult women with body composition benchmarks and healthy weight ranges.",
    meta: {
      title: "BMI Calculator for Women – Female Body Mass Index & Health Chart",
      description: "Free online BMI calculator for adult women. Discover your BMI classification, healthy weight targets, and body mass benchmarks.",
      keywords: "bmi calculator for women, female bmi calculator, healthy weight for women, female bmi chart",
      lastUpdated: "2026-09-08",
    },
    translations: {
      es: {
        title: "Calculadora de IMC para Mujeres",
        description: "Calcula el índice de masa corporal para mujeres con rangos de peso saludable y composición corporal.",
        meta: {
          title: "Calculadora de IMC para Mujeres – Rangos de Peso Saludable",
          description: "Calcula tu IMC femenino de forma precisa y conoce tu rango de peso saludable de acuerdo con los estándares de salud.",
          keywords: "imc mujeres, calculadora imc para mujeres, peso ideal mujer",
        },
      },
      fr: {
        title: "Calculateur d'IMC pour Femmes",
        description: "Calculez votre indice de masse corporelle féminin avec seuils de santé et poids de forme recommandé.",
        meta: {
          title: "Calculateur d'IMC pour Femmes – Poids Santé Féminin",
          description: "Calculez l'IMC féminin et accédez aux recommandations de poids santé personnalisées pour femmes.",
          keywords: "imc femme, calculateur imc pour femmes, indice masse corporelle femme",
        },
      },
      de: {
        title: "BMI-Rechner für Frauen",
        description: "Berechnen Sie den Body-Mass-Index speziell für Frauen mit altersgerechten Tabellen und Wohlfühlgewicht.",
        meta: {
          title: "BMI-Rechner für Frauen – Idealgewicht & Altersangepasste Tabellen",
          description: "Ermitteln Sie Ihren Body-Mass-Index als Frau mit individueller Gewichtsanalyse und gesunden Richtwerten.",
          keywords: "bmi rechner frauen, body mass index frau, idealgewicht frauen berechnen",
        },
      },
    },
    defaultValues: {
      gender: "female",
      heightCm: 163,
      weightKg: 63,
      age: 30,
    },
    fields: [],
    logicModule: "health",
  },

  // ─── 6. MATH & PERCENTAGES ───────────────────────────────────────────
  {
    slug: "percentage-increase-calculator",
    parentSlug: "percentage-calculator",
    slugs: {
      en: "percentage-increase-calculator",
      es: "calculadora-de-aumento-porcentual",
      fr: "calculatrice-d-augmentation-en-pourcentage",
      de: "prozentuale-steigerung-rechner",
    },
    title: "Percentage Increase Calculator",
    category: "Math",
    description: "Calculate the exact percentage increase from an initial starting value to a higher final value with step-by-step math formulas.",
    meta: {
      title: "Percentage Increase Calculator – Calculate Growth & Percent Change",
      description: "Easily compute the percentage increase between two numbers. Formula: ((New Value - Old Value) / Old Value) x 100%.",
      keywords: "percentage increase calculator, percent growth calculator, calculate percentage rise, percent difference increase",
      lastUpdated: "2026-09-08",
    },
    translations: {
      es: {
        title: "Calculadora de Incremento Porcentual",
        description: "Calcula el porcentaje de aumento entre dos números paso a paso con explicación detallada.",
        meta: {
          title: "Calculadora de Incremento Porcentual – Calcular Subida de Porcentaje",
          description: "Calcula rápidamente el porcentaje de aumento o crecimiento entre un valor inicial y uno final.",
          keywords: "calculadora incremento porcentual, calcular porcentaje de aumento, variacion porcentual positiva",
        },
      },
      fr: {
        title: "Calculatrice d'Augmentation en Pourcentage",
        description: "Calculez le taux de hausse ou d'augmentation en pourcentage entre deux valeurs avec détail du calcul.",
        meta: {
          title: "Calculatrice d'Augmentation en Pourcentage – Taux d'Évolution Positif",
          description: "Déterminez instantanément le pourcentage d'augmentation entre une valeur initiale et finale.",
          keywords: "calculer pourcentage augmentation, taux d evolution, calcul hausse pourcentage",
        },
      },
      de: {
        title: "Prozentualer Anstiegsrechner",
        description: "Berechnen Sie den prozentualen Anstieg zwischen zwei Werten mit schrittweiser Lösungsformel.",
        meta: {
          title: "Prozentualer Anstiegsrechner – Prozentuale Zunahme Berechnen",
          description: "Ermitteln Sie blitzschnell den prozentualen Zuwachs von einem Ausgangswert zu einem Endwert.",
          keywords: "prozentualer anstieg berechnen, prozentuale zunahme rechner, steigerung in prozent",
        },
      },
    },
    defaultValues: {
      c3X: "100",
      c3Y: "140",
    },
    fields: [],
    logicModule: "math",
  },
  {
    slug: "percentage-decrease-calculator",
    parentSlug: "percentage-calculator",
    slugs: {
      en: "percentage-decrease-calculator",
      es: "calculadora-de-disminucion-porcentual",
      fr: "calculatrice-de-diminution-en-pourcentage",
      de: "prozentuale-abnahme-rechner",
    },
    title: "Percentage Decrease Calculator",
    category: "Math",
    description: "Calculate percentage drop, discount reduction, or percent loss between two numeric values with formula explanations.",
    meta: {
      title: "Percentage Decrease Calculator – Percent Drop & Markdown",
      description: "Calculate percentage decrease between two numbers. Ideal for sales discounts, weight loss percentages, and price drops.",
      keywords: "percentage decrease calculator, percent drop calculator, calculate percent reduction, discount calculator",
      lastUpdated: "2026-09-08",
    },
    translations: {
      es: {
        title: "Calculadora de Reducción Porcentual",
        description: "Calcula el porcentaje de caída o disminución entre un valor inicial y un valor final.",
        meta: {
          title: "Calculadora de Reducción Porcentual – Calcular Descuento y Caída",
          description: "Calcula la disminución porcentual o el porcentaje de rebaja entre dos cantidades de manera inmediata.",
          keywords: "calculadora reduccion porcentual, calcular disminucion porcentaje, porcentaje de bajada",
        },
      },
      fr: {
        title: "Calculatrice de Diminution en Pourcentage",
        description: "Calculez le pourcentage de baisse, de réduction ou de rabais entre deux valeurs.",
        meta: {
          title: "Calculatrice de Diminution en Pourcentage – Taux de Baisse",
          description: "Calculez la baisse en pourcentage entre deux chiffres rapidement avec explication de la formule.",
          keywords: "calculer pourcentage diminution, calcul baisse pourcentage, pourcentage de rabais",
        },
      },
      de: {
        title: "Prozentualer Verringerungsrechner",
        description: "Berechnen Sie den prozentualen Rückgang oder Rabatt zwischen zwei Werten mit Formelerklärung.",
        meta: {
          title: "Prozentualer Verringerungsrechner – Prozentuale Abnahme Berechnen",
          description: "Ermitteln Sie die prozentuale Senkung oder Minderung von einem Ausgangswert zu einem Endwert.",
          keywords: "prozentuale abnahme berechnen, rueckgang in prozent rechner, verminderung prozent",
        },
      },
    },
    defaultValues: {
      c3X: "200",
      c3Y: "150",
    },
    fields: [],
    logicModule: "math",
  },
  {
    slug: "percentage-difference-calculator",
    parentSlug: "percentage-calculator",
    slugs: {
      en: "percentage-difference-calculator",
      es: "calculadora-de-diferencia-porcentual",
      fr: "calculatrice-de-difference-en-pourcentage",
      de: "prozentuale-differenz-rechner",
    },
    title: "Percentage Difference Calculator",
    category: "Math",
    description: "Calculate the relative percentage difference between two independent numbers when neither is the primary baseline.",
    meta: {
      title: "Percentage Difference Calculator – Compare Two Values",
      description: "Calculate the absolute percentage difference between two positive numbers divided by their average value.",
      keywords: "percentage difference calculator, relative difference calculator, percent difference formula, compare two numbers",
      lastUpdated: "2026-09-08",
    },
    translations: {
      es: {
        title: "Calculadora de Diferencia Porcentual",
        description: "Calcula la diferencia relativa en porcentaje entre dos valores cuando no existe un orden cronológico.",
        meta: {
          title: "Calculadora de Diferencia Porcentual – Comparar Dos Valores",
          description: "Calcula la diferencia porcentual absoluta entre dos números dividida por su promedio.",
          keywords: "calculadora diferencia porcentual, comparar dos numeros en porcentaje, formula diferencia porcentual",
        },
      },
      fr: {
        title: "Calculatrice de Différence de Pourcentage",
        description: "Calculez la différence relative en pourcentage entre deux nombres indépendamment de leur ordre.",
        meta: {
          title: "Calculatrice de Différence de Pourcentage – Comparaison Relative",
          description: "Calculez la différence en pourcentage entre deux valeurs par rapport à leur moyenne.",
          keywords: "calculer difference pourcentage, comparaison pourcentage deux nombres",
        },
      },
      de: {
        title: "Prozentualer Differenzrechner",
        description: "Berechnen Sie den relativen prozentualen Unterschied zwischen zwei Zahlen bezogen auf deren Mittelwert.",
        meta: {
          title: "Prozentualer Differenzrechner – Relative Differenz Berechnen",
          description: "Berechnen Sie die relative prozentuale Abweichung zwischen zwei Werten mit transparenter Formel.",
          keywords: "prozentuale differenz berechnen, abweichung in prozent rechner, prozentualer unterschied",
        },
      },
    },
    defaultValues: {
      c2X: "25",
      c2Y: "100",
    },
    fields: [],
    logicModule: "math",
  },

  // ─── 7. RETIREMENT & DEBT ────────────────────────────────────────────
  {
    slug: "early-retirement-fire-calculator",
    parentSlug: "retirement-calculator",
    slugs: {
      en: "early-retirement-fire-calculator",
      es: "calculadora-fire-retiro-anticipado",
      fr: "calculatrice-fire-retraite-anticipee",
      de: "fire-rechner-fruhe-rente",
    },
    title: "FIRE Calculator (Financial Independence, Retire Early)",
    category: "Financial",
    description: "Calculate your 2026 FIRE number, Coast & Barista FIRE targets, savings-rate curve, regional tax rules, and 45-year sequence-of-returns survival.",
    meta: {
      title: "FIRE Calculator 2026: Coast, Lean & Years to FI",
      description: "Calculate your 2026 FIRE number, Coast & Barista targets, savings-rate curve, 0% LTCG bracket, and 45-year sequence-of-returns survival.",
      keywords: "fire calculator 2026, early retirement calculator, coast fire calculator, barista fire calculator, fire number 4 percent rule, years to financial independence",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora FIRE (Independencia Financiera y Retiro Anticipado)",
        description: "Calcula tu número FIRE 2026, metas Lean, Fat, Coast y Barista, tasa de ahorro, tramos IRPF del ahorro 19%–30% y supervivencia a 45 años.",
        meta: {
          title: "Calculadora FIRE 2026: Número FI, Coast y Años",
          description: "Calcula tu número FIRE 2026, metas Lean, Fat, Coast y Barista, tasa de ahorro, tramos IRPF del ahorro 19%–30% y supervivencia a 45 años.",
          keywords: "calculadora fire 2026, independencia financiera retiro anticipado, coast fire, barista fire, regla del 4 por ciento, base del ahorro irpf",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice FIRE (Indépendance Financière et Retraite Anticipée)",
        description: "Calculez votre capital FIRE 2026, variantes Coast et Barista, taux d'épargne, Taxe PUMA (PASS 48 060 €) et survie sur 45 ans face aux krachs.",
        meta: {
          title: "Calculatrice FIRE 2026 : Capital, Coast & PUMA",
          description: "Calculez votre capital FIRE 2026, variantes Coast et Barista, taux d'épargne, Taxe PUMA (PASS 48 060 €) et survie sur 45 ans face aux krachs.",
          keywords: "calculatrice fire 2026, independance financiere retraite anticipee, coast fire, barista fire, taxe puma 2026, regle des 4 pourcent",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "FIRE-Rechner (Finanzielle Freiheit & Frührente)",
        description: "Berechnen Sie Ihre FIRE-Zielsumme 2026, Coast- & Barista-FIRE, Sparquoten-Hebel, freiwillige GKV, 603-€-Midijob-Grenze und 45-Jahre-Entnahme.",
        meta: {
          title: "FIRE-Rechner 2026: Finanzielle Freiheit & Coast",
          description: "Berechnen Sie Ihre FIRE-Zielsumme 2026, Coast- & Barista-FIRE, Sparquoten-Hebel, freiwillige GKV, 603-€-Midijob-Grenze und 45-Jahre-Entnahme.",
          keywords: "fire rechner 2026, finanzielle freiheit rechner, coast fire rechner, barista fire, fruehrente gkv midijob 603 euro, 4 prozent regel",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      currentAge: 32,
      annualNetIncome: 110000,
      annualExpenses: 55000,
      currentPortfolio: 150000,
      expectedNominalReturnPct: 8,
      inflationRatePct: 2.5,
      swrPct: 4,
    },
    fields: [
      { id: "annualNetIncome", label: "Annual Net Income", type: "currency", defaultValue: 110000, min: 0, step: 1000 },
      { id: "annualExpenses", label: "Annual Living Expenses", type: "currency", defaultValue: 55000, min: 1000, step: 1000 },
      { id: "currentPortfolio", label: "Current Invested Portfolio", type: "currency", defaultValue: 150000, min: 0, step: 5000 },
      { id: "currentAge", label: "Current Age", type: "years", defaultValue: 32, min: 18, max: 75 },
      { id: "swrPct", label: "Safe Withdrawal Rate (SWR)", type: "percent", defaultValue: 4.0, min: 2.5, max: 5.5, step: 0.1 },
      { id: "expectedNominalReturnPct", label: "Expected Annual Return", type: "percent", defaultValue: 8.0, min: 0, max: 20, step: 0.5 },
      { id: "inflationRatePct", label: "Annual Inflation Rate", type: "percent", defaultValue: 2.5, min: 0, max: 12, step: 0.1 },
    ],
    logicModule: "financial",
  },
  {
    slug: "401k-growth-calculator",
    slugs: {
      en: "401k-growth-calculator",
      es: "calculadora-de-crecimiento-401k",
      fr: "calculatrice-de-croissance-401k",
      de: "401k-wachstumsrechner",
    },
    title: "401(k) Growth Calculator",
    category: "Financial",
    description: "Project career-long 401(k) growth with 2026 IRS Notice 2025-67 limits (24,500 base, 8,000 catch-up, 11,250 ages 60–63 super catch-up), employer match vesting, true-up detection, millionaire milestones, and 3-regime market stress testing.",
    meta: {
      title: "401(k) Growth Calculator 2026: Milestones & Match",
      description: "Free 2026 401(k) growth calculator with IRS Notice 2025-67 limits (24,500 base, 11,250 ages 60-63 super catch-up), employer match, vesting, milestones & CSV.",
      keywords: "401k growth calculator 2026, 2026 401k contribution limit 24500, super catch up 60 63 11250, 401k millionaire milestones, 401k employer match vesting true up, 401k compounding calculator",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Crecimiento y Aportes 401(k)",
        description: "Proyecta el crecimiento de tu 401(k) con los topes IRS 2026, igualación del empleador, vesting, hitos millonarios, escalera de aportes y prueba de estrés de mercado.",
        meta: {
          title: "Crecimiento 401(k) 2026: Hitos, Match y Topes IRS",
          description: "Calculadora de crecimiento 401(k) 2026 con límites IRS (24,500 USD base y 11,250 USD super catch-up 60-63), match patronal, hitos de ahorro y tabla CSV.",
          keywords: "calculadora crecimiento 401k 2026, limites irs 401k 24500, super catch up 60 63 11250, igualacion empleador 401k, hitos retiro 401k",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Croissance 401(k) et Épargne Retraite",
        description: "Simulez la trajectoire de votre 401(k) ou PER collectif avec les plafonds IRS 2026, abondement employeur, vesting, jalons millionnaires et test de stress boursier.",
        meta: {
          title: "Croissance 401(k) 2026 : Plafonds IRS & Abondement",
          description: "Calculatrice de croissance 401(k) et PER 2026 : plafonds IRS (24 500 USD et 11 250 USD super rattrapage 60-63 ans), abondement employeur, jalons et CSV.",
          keywords: "calculatrice croissance 401k 2026, plafonds irs 401k 24500, super rattrapage 60 63, abondement employeur per, simulation epargne retraite",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "401(k)- & Altersvorsorge-Wachstumsrechner",
        description: "Prognostizieren Sie Ihr 401(k)- oder bAV-Endkapital mit 2026er IRS-Grenzen, Arbeitgeber-Match, Vesting, Vermögens-Meilensteinen, Sparquoten-Hebel und Marktstresstest.",
        meta: {
          title: "401(k) Wachstumsrechner 2026: Match & Meilensteine",
          description: "401(k)- & bAV-Wachstumsrechner 2026 mit IRS-Grenzen (24.500 USD Basis, 11.250 USD Super-Catch-up 60-63), Arbeitgeber-Match, Meilensteinen, Stresstest & CSV.",
          keywords: "401k wachstumsrechner 2026, irs 401k grenze 24500, super catch up 60 63, arbeitgeber match bav rechner, altersvorsorge meilensteine",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      currentAge: 28,
      retirementAge: 65,
      currentBalance: 25000,
      currentSalary: 85000,
      expectedSalaryIncrease: 2.5,
      contributionPercent: 9,
      employerMatchPercent: 50,
      employerMatchLimit: 6,
      expectedReturn: 8,
    },
    fields: [
      { id: "currentAge", label: "Current Age", type: "number", defaultValue: 28, min: 18, max: 74, step: 1 },
      { id: "retirementAge", label: "Retirement Age", type: "number", defaultValue: 65, min: 30, max: 80, step: 1 },
      { id: "currentBalance", label: "Current 401(k) Balance", type: "currency", defaultValue: 25000, min: 0, step: 1000 },
      { id: "annualSalary", label: "Annual Gross Salary", type: "currency", defaultValue: 85000, min: 0, step: 1000 },
      { id: "employeeContribPct", label: "Employee Deferral (%)", type: "percent", defaultValue: 9, min: 0, max: 100, step: 0.5 },
      { id: "employerMatchPct", label: "Employer Match (%)", type: "percent", defaultValue: 50, min: 0, max: 200, step: 5 },
      { id: "annualReturnPct", label: "Expected Annual Return (%)", type: "percent", defaultValue: 8.0, min: 0, max: 20, step: 0.25 },
    ],
    logicModule: "financial",
  },
  {
    slug: "credit-card-minimum-payment-calculator",
    slugs: {
      en: "credit-card-minimum-payment-calculator",
      es: "calculadora-de-pago-minimo-de-tarjeta-de-credito",
      fr: "calculatrice-de-paiement-minimum-carte-de-credit",
      de: "kreditkarten-mindestzahlungsrechner",
    },
    title: "Credit Card Minimum Payment Calculator",
    category: "Financial",
    description: "Calculate how long declining credit card minimum payments take, view the federal CARD Act 3-year payoff box, and compare fixed payments or 0% balance transfers.",
    meta: {
      title: "Credit Card Minimum Payment Calculator 2026",
      description: "Free 2026 credit card minimum payment calculator: model 1%+interest & 2%–5% traps, CARD Act 3-year payoff box, 0% balance transfers, fixed payoff & CSV.",
      keywords: "credit card minimum payment calculator 2026, credit card payoff calculator, minimum payment trap, card act 3 year payoff, 0 apr balance transfer",
      lastUpdated: "2026-12-25",
    },
    translations: {
      es: {
        title: "Calculadora de Pago Mínimo de Tarjeta de Crédito",
        description: "Calcula cuántos años e intereses pagarás con el pago mínimo decreciente frente a cuota fija, meta a 3 años o transferencia 0 %.",
        meta: {
          title: "Pago Mínimo Tarjeta Crédito 2026: Interés Real",
          description: "Calculadora 2026 de pago mínimo de tarjeta de crédito: simula la trampa revolving, meta de pago a 3 años, cuota fija, transferencia 0% y tabla anual CSV.",
          keywords: "calculadora pago minimo tarjeta de credito 2026, liquidar deuda tarjeta, intereses pago minimo, tarjeta revolving",
          lastUpdated: "2026-12-25",
        },
      },
      fr: {
        title: "Calculatrice de Paiement Minimum par Carte de Crédit",
        description: "Simulez la durée et les intérêts du paiement minimum décroissant, l'objectif 3 ans, une mensualité fixe ou un transfert à 0 %.",
        meta: {
          title: "Paiement Minimum Carte Crédit 2026 : Coût Réel",
          description: "Simulez le paiement minimum de carte de crédit 2026 : durée réelle, intérêts cumulés, objectif 3 ans, mensualité fixe, transfert à 0 % et export CSV.",
          keywords: "paiement minimum carte credit 2026, simuler remboursement carte bancaire, cout des interets carte credit",
          lastUpdated: "2026-12-25",
        },
      },
      de: {
        title: "Kreditkarten-Mindestzahlungsrechner",
        description: "Berechnen Sie Laufzeit und Zinsfalle bei Teilzahlung und vergleichen Sie Festrate, 3-Jahres-Ziel sowie Ratenkredit-Umschuldung.",
        meta: {
          title: "Kreditkarten-Mindestzahlung 2026: Zinsfalle",
          description: "Kostenloser Kreditkarten-Mindestzahlungsrechner 2026: Teilzahlungs-Zinsfalle, Festrate, 3-Jahres-Ziel, Umschuldungsvergleich, Tilgungsplan & CSV-Export.",
          keywords: "kreditkarten mindestzahlung rechner 2026, kreditkarte zinsfalle, teilzahlung rechner kreditkarte",
          lastUpdated: "2026-12-25",
        },
      },
    },
    defaultValues: {
      balance: 7500,
      aprPct: 24.99,
      minPct: 1,
      minFloor: 35,
      fixedMonthlyPayment: 240,
    },
    fields: [
      { id: "balance", label: "Current Card Balance", type: "currency", defaultValue: 7500, min: 0, max: 1000000 },
      { id: "aprPct", label: "Interest Rate (APR %)", type: "percent", defaultValue: 24.99, min: 0, max: 60 },
      { id: "minFormula", label: "Minimum Payment Formula", type: "select", defaultValue: "pctPlusInterest" },
      { id: "minPct", label: "Minimum Payment (%)", type: "percent", defaultValue: 1, min: 0.5, max: 25 },
      { id: "minFloor", label: "Minimum Floor Amount", type: "currency", defaultValue: 35, min: 0, max: 1000 },
      { id: "fixedMonthlyPayment", label: "Your Fixed Monthly Payment", type: "currency", defaultValue: 240, min: 0, max: 100000 },
      { id: "promoTransferMonths", label: "0% Balance Transfer Promo (Months)", type: "number", defaultValue: 18, min: 6, max: 36 }
    ],
    logicModule: "financial",
  },
];
