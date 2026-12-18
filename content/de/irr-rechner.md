---
title: "IRR Rechner (Interner Zinsfuß)"
description: "Kostenloser IRR-Rechner 2026: Interner Zinsfuß (IRR), Modifizierter IRR (MIRR), tagesgenauer XIRR, Kapitalwert (NPV), Profitabilitätsindex (PI), MOIC & Amortisation."
metaTitle: "IRR Rechner 2026 — Interner Zinsfuß, MIRR, XIRR & NPV"
metaDescription: "Kostenloser IRR-Rechner: Interner Zinsfuß (IRR), MIRR, tagesgenauer XIRR, Kapitalwert (NPV), MOIC & Amortisationsdauer mit NPV-Profil & Excel-Export."
metaKeywords: "irr rechner, interner zinsfuß rechner, mirr rechner, xirr rechner, kapitalwert npv rechner, internal rate of return, moic amortisationsdauer"
faqs:
  - question: "Was ist ein 'guter' interner Zinsfuß (IRR)?"
    answer: "Ein interner Zinsfuß gilt als attraktiv, wenn er Ihren Kalkulationszins bzw. die gewichteten Kapitalkosten (WACC) risikoadjustiert übersteigt. Als Richtwerte gelten bei Bestandsimmobilien oft 8 %–12 %, bei Corporate-CapEx-Projekten 12 %–18 % und im Venture Capital 25 %+."
  - question: "Worin unterscheiden sich IRR, MIRR und XIRR?"
    answer: "Der klassische IRR setzt regelmäßige Zahlungsintervalle (jährlich, quartalsweise oder monatlich) voraus und unterstellt die Wiederanlage aller Rückflüsse zum IRR selbst. Der MIRR (Modifizierter Interner Zinsfuß) nutzt realistische Finanzierungs- und Wiederanlagezinssätze. XIRR berechnet die exakte Jahresrendite bei unregelmäßigen Kalenderdaten auf 365-Tage-Basis (identisch zu Excel =XINTZINSFUSS())."
  - question: "Warum kann es mehrere interne Zinsfüße geben?"
    answer: "Nach der Vorzeichenregel von Descartes können bei mehr als einem Vorzeichenwechsel im Cashflow (z. B. Anfangsinvestition plus größere Nachinvestition in Jahr 3) mehrere Nullstellen entstehen. Unser Rechner warnt automatisch vor mehrdeutigen IRR-Szenarien und liefert MIRR und Kapitalwert (NPV) als eindeutige Entscheidungsbasis."
  - question: "Was ist der Unterschied zwischen IRR, Kapitalwert (NPV) und ROI?"
    answer: "Der ROI misst den Gesamtertrag ohne Zeitwert des Geldes. Der IRR nennt die annualisierte Effektivrendite bei NPV = 0, während der Kapitalwert (NPV) den heutigen absoluten Vermögenszuwachs in Euro bei Ihrem Diskontsatz angibt."
  - question: "Was bedeuten Profitabilitätsindex (PI) und Kapitalmultiplikator (MOIC)?"
    answer: "Der Profitabilitätsindex (PI = Barwert der Zuflüsse ÷ Barwert der Abflüsse) zeigt den Barwert je investiertem Euro (PI > 1 entspricht NPV > 0). Der MOIC (Gesamtrückflüsse ÷ Gesamteinsatz) misst das absolute Kapitalvielfache (z. B. 1,60×)."
  - question: "Beeinflusst der Kalkulationszins (WACC) den IRR?"
    answer: "Nein. Der IRR hängt ausschließlich von Höhe und Zeitpunkt der Cashflows ab. Der Kalkulationszins bestimmt jedoch den Kapitalwert (NPV), den Profitabilitätsindex, die dynamische Amortisationsdauer und die Zielrendite-Prüfung."
  - question: "Was unterscheidet statische und dynamische Amortisationsdauer?"
    answer: "Die statische Amortisationsdauer (Payback) zeigt, nach wie vielen Jahren die kumulierten nominalen Cashflows die Anfangsinvestition decken. Die dynamische Amortisation diskontiert alle Zahlungen vorab mit Ihrem WACC."
  - question: "Warum meldet der IRR-Rechner manchmal 'Keine reelle Lösung'?"
    answer: "Für einen reellen internen Zinsfuß sind mindestens ein negativer Mittelabfluss (Investition) und mindestens ein positiver Mittelzufluss (Rückfluss) nötig. Ohne Vorzeichenwechsel schneidet die Kapitalwertfunktion niemals null."
---

## Leitfaden zum IRR-, MIRR-, XIRR- & Kapitalwert-Rechner (2026)

Der **Interne Zinsfuß (IRR – Internal Rate of Return)** ist der effektive Jahreszinssatz, bei dem der **Kapitalwert (Net Present Value, NPV)** aller Ein- und Auszahlungen eines Projekts exakt null beträgt. Unser **IRR Rechner** vereint einen stabilen hybriden Nullstellen-Algorithmus (`[-99,9 %, +5.000 %]`) mit **MIRR**, tagesgenauem **XIRR/XNPV**, **Profitabilitätsindex (PI)**, **MOIC**, **statischer & dynamischer Amortisationsdauer**, **Kapitalwert-Profilkurve**, Excel-Einfügen und CSV-Export.

### Die 3 Kernformeln der dynamischen Investitionsrechnung

1. **Interner Zinsfuß (IRR):** Gesucht ist der Zinssatz $r$ mit:
   $$\text{NPV}(r) = \sum_{t=0}^{n} \frac{CF_t}{(1+r)^t} = 0$$
2. **Tagesgenauer XIRR (Excel `=XINTZINSFUSS`):** Mit exakten Tagen $(d_i - d_0)/365$:
   $$\text{XNPV}(r) = \sum_{i=0}^{n} \frac{CF_i}{(1+r)^{(d_i - d_0)/365}} = 0$$
3. **Modifizierter Interner Zinsfuß (MIRR):** Trennt Finanzierungszins $r_f$ und Wiederanlagezins $r_r$:
   $$\text{MIRR} = \left(\frac{\text{EW}(\text{Positive Cashflows},\, r_r)}{-\text{BW}(\text{Negative Cashflows},\, r_f)}\right)^{\frac{1}{n}} - 1$$

### Praxisbeispiel: Immobilieninvestition über 5 Jahre (100.000 €)

Bei einem Kaufpreis von **100.000 €** (`Jahr 0: -100.000 €`), **8.000 €** jährlichem Netto-Mietüberschuss in den Jahren 1–4 sowie dem Verkauf im Jahr 5 für **120.000 €** plus Miete (`Jahr 5: 128.000 €`) und einem Kalkulationszins von **8 %** ergeben sich:
- **Interner Zinsfuß (IRR):** **11,20 %** (`+3,20 Prozentpunkte` über der Zielrendite)
- **MIRR (8 % / 8 %):** **10,79 %**
- **Kapitalwert (NPV bei 8 %):** **13.612 €** · **PI:** **1,14×** · **MOIC:** **1,60×**

### Verwandte Investitions- & Finanzrechner

Für vollständige Objekt- und Projektbewertungen kombinieren Sie dieses Tool mit unserem [Barwertrechner](/de/rechner/barwertrechner), [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [Mietrendite-Rechner](/de/rechner/mietrendite-rechner) und [Tilgungsrechner](/de/rechner/tilgungsrechner).
