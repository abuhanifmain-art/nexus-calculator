---
title: "Zinsrechner"
metaTitle: "Zinsrechner 2026 – Zinseszins, Sparplan & Steuer"
description: "Berechnen Sie einfache Zinsen, Zinseszins und stetige Verzinsung mit Sparplan, deutscher 30/360-Zinsmethode, Effektivzins, Abgeltungsteuer, Inflation und CSV-Plan."
metaDescription: "Zinsrechner 2026: Berechnen Sie einfache Zinsen, Zinseszins, Sparplanraten, 30/360-Zinstage, Steuerabzug, Inflation und vergleichen Sie alle 7 Zinsmodi."
metaKeywords: "zinsrechner 2026, zinseszinsrechner, zinsen berechnen, endkapital berechnen, sparplan zinseszins, 30/360 zinsmethode, effektivzins berechnen, 72er regel"
faqs:
  - question: "Worin besteht der genaue Unterschied zwischen einfachen Zinsen und Zinseszinsen?"
    answer: "Bei einfachen Zinsen (linearer Verzinsung) fallen Zinsen ausschließlich auf das eingezahlte Kapital an. Beim Zinseszins werden erwirtschaftete Zinsen am Ende jeder Periode dem Guthaben zugeschlagen und in Folgeperioden selbst mitverzinst. Bei 20.000 € zu 4,50 % über 15 Jahre ergeben einfache Zinsen 33.500,00 €, während monatlicher Zinseszins 39.231,10 € erreicht (+5.731,10 € Zinseszinseffekt)."
  - question: "Wie wirkt sich eine monatliche statt einer jährlichen Zinsgutschrift auf den Effektivzins aus?"
    answer: "Je häufiger Zinsen gutgeschrieben werden, desto höher der effektive Jahreszins: Aus 5,00 % Nominalzins p. a. entstehen bei jährlicher Gutschrift genau 5,000 %, bei quartalsweiser Gutschrift 5,095 %, bei monatlicher Gutschrift 5,116 % und bei täglicher Gutschrift 5,127 % Effektivzins."
  - question: "Was bedeutet die deutsche Zinsmethode 30/360 im Vergleich zu Act/365?"
    answer: "Nach der deutschen kaufmännischen Zinsmethode (30/360) zählt jeder Monat pauschal 30 Zinstage und das Zinsjahr 360 Tage. Bei Act/365 wird mit exakten Kalendertagen und 365 Jahrestagen gerechnet. Auf 20.000 € zu 4,50 % über 90 Tage liefert 30/360 exakt 225,00 € Zinsen gegenüber 221,92 € bei Act/365."
  - question: "Wie berechne ich einen Sparplan mit Startkapital und monatlichen Einzahlungen?"
    answer: "Tragen Sie einfach Ihr Startkapital und zusätzlich Ihre monatliche Sparrate (sowie optional eine jährliche Sonderzahlung) ein und wählen Sie zwischen nachschüssiger (Monatsende) oder vorschüssiger (Monatsanfang) Zahlung. Bei 20.000 € Start plus 250 €/Monat zu 4,50 % über 15 Jahre (65.000 € Einzahlungen) wächst das Endkapital exakt auf 103.334,77 €."
  - question: "Wie berechnet man mit der 72er-Regel die Verdopplungszeit eines Kapitals?"
    answer: "Teilen Sie 72 durch den jährlichen Zinssatz in Prozent: Bei 4,50 % p. a. ergibt 72 / 4,5 = 16,00 Jahre (exakt bei jährlicher Gutschrift: 15,75 Jahre; bei monatlicher Gutschrift: 15,43 Jahre). Für stetige Verzinsung gilt die 69,3er-Regel (15,40 Jahre)."
  - question: "Wie beeinflussen Abgeltungsteuer (26,375 %) und KESt das Endkapital?"
    answer: "Wird die deutsche Abgeltungsteuer inkl. Soli (26,375 % oberhalb des 1.000-€-Sparer-Pauschbetrags) oder die österreichische KESt (25 % bzw. 27,5 %) jährlich abgezogen, sinkt die Basis für den Zinseszins. Im 15-Jahres-Sparplan (20.000 € + 250 €/Monat zu 4,50 %) reduziert ein 26,375-%-Steuersatz das Endkapital von 103.334,77 € brutto auf 91.209,27 € netto."
  - question: "Was sagt der Realzins nach der Fisher-Gleichung über meine Kaufkraft aus?"
    answer: "Der Realzins bereinigt Ihren Nettozins exakt um die Inflation: r_real = ((1 + r_netto) / (1 + Inflation)) - 1. Bei 4,594 % Brutto-Effektivzins und 2,20 % Inflation entspricht ein Endkapital von 103.334,77 € nach 15 Jahren einer realen heutigen Kaufkraft von 74.556,07 €."
  - question: "Wann lohnt sich der Wechsel zum spezialisierten Tagesgeld- oder Festgeldrechner?"
    answer: "Der universelle Zinsrechner vergleicht alle 7 Zinsmodelle inklusive stetiger Verzinsung und 30/360-Zinstagen. Wenn Sie konkret den deutschen Sparer-Pauschbetrag (1.000 €/2.000 €), Aktionszins-Ablauf und Einlagensicherung prüfen möchten, nutzen Sie ergänzend unseren spezialisierten Tagesgeldrechner."
---

Ob Tagesgeld, Festgeld, Anleihen, langfristiger ETF- und Banksparplan oder die genaue Kalkulation von Darlehenszinsen: Die **Zins- und Zinseszinsrechnung** bildet das mathematische Rückgrat jeder Finanzentscheidung. Während über wenige Monate einfache und unterjährige Verzinsung kaum auseinanderliegen, sorgt der **Zinseszinseffekt** über 10 bis 30 Jahre für exponentielles Wachstum.

Dieser **Zinsrechner 2026** berechnet alle **sieben Zinsmodelle** (`Einfache Zinsen`, `Jährlich`, `Halbjährlich`, `Quartalsweise`, `Monatlich`, `Täglich` und `Stetig`) gleichzeitig, unterstützt **Jahre, Monate und Tage (`30/360` deutsch & `Act/365`)**, kombiniert **Startkapital mit monatlichen und jährlichen Sparraten**, berücksichtigt **Steuerabzug und Inflation (Fisher)** und bietet eine komplette **CSV-Exportfunktion**.

## Formeln für einfache Zinsen, Zinseszins, 30/360-Tage & Sparplan

Mit Anfangskapital $K_0$, Nominalzins $r$ (dezimal), Laufzeit $n$ in Jahren und $m \in \{1, 2, 4, 12, 365\}$ Zinsgutschriften pro Jahr:

```text
Einfache Zinsen (Jahre):     K_n   = K₀ · (1 + r · n)
Deutsche Zinsmethode 30/360: Z     = (K₀ · p · Tage) / (100 · 360)
Zinseszins (unterjährig):    K_n   = K₀ · (1 + r / m)^(m · n)      r_eff = (1 + r / m)^m - 1
Stetige Verzinsung:          K_n   = K₀ · e^(r · n)                r_eff = e^r - 1
Sparplan (monatl. Rate R):   K_ges = K₀ · (1 + i_m)^N  +  R · [ ((1 + i_m)^N - 1) / i_m ]
```

Für spezialisierte Bankprodukte kombinieren Sie dieses Werkzeug direkt mit unserem [Tagesgeldrechner](/de/rechner/tagesgeld-zinsrechner), [Festgeldrechner](/de/rechner/festgeldrechner) und [Zinseszinsrechner](/de/rechner/zinseszinsrechner).

## Exakt verifiziertes Praxisbeispiel: 20.000 € über 15 Jahre zu 4,50 % p. a.

Ein Anleger legt **20.000,00 €** Startkapital für **15 Jahre** (`180` Monate) zu **4,50 % Nominalzins p. a.** (`r = 0,045`) bei `2,20 %` Inflation an:

1. **Szenario A – Einfache Zinsen (linear):** `20.000 € × (1 + 0,045 × 15) =` **`33.500,00 €`** (`13.500,00 €` Zinsen).
2. **Szenario B – Jährlicher Zinseszins (`m = 1`):** `20.000 € × (1,045)^15 =` **`38.705,65 €`** (`+5.205,65 €` Zinseszinsvorteil).
3. **Szenario C – Monatlicher Zinseszins (`m = 12`, `i_m = 0,00375`):** `20.000 € × (1,00375)^180 =` **`39.231,10 €`** (`Effektivzins 4,594 %`, weitere `+525,45 €` Vorteil).
4. **Szenario D – Monatlicher Zinseszins plus 250 €/Monat Sparrate (`65.000,00 €` Gesamteinzahlung):**
   - Sparplananteil nach 180 Monaten: `250 € × [((1,00375)^180 - 1) / 0,00375] =` **`64.103,67 €`**.
   - **Brutto-Endkapital gesamt:** `39.231,10 € + 64.103,67 € =` **`103.334,77 €`** (**`38.334,77 €`** Bruttozinsen; reale heutige Kaufkraft bei `2,20 %` Inflation: **`74.556,07 €`**).
   - **Nach `26,375 %` Abgeltungsteuer (jährlicher Abzug ohne Freibetrag):** **`91.209,27 €`** netto (**`26.209,27 €`** Nettozins nach `9.389,06 €` Steuern).

*(Kurzfrist-Check Zinstage: Auf **20.000 €** zu **4,50 %** über **90 Tage** einfache Zinsen zahlt die deutsche `30/360`-Methode exakt **`225,00 €`**, während `Act/365` **`221,92 €`** ergibt.)*

## Referenzmatrix: 10.000,00 € Einmalanlage bei 5,00 % Nominalzins p. a.

| Verzinsungsmodell | Effektivzins (`r_eff`) | Nach 5 Jahren | Nach 10 Jahren | Nach 20 Jahren | Nach 30 Jahren |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Einfache Zinsen (linear)** | 5,000 % | 12.500,00 € | 15.000,00 € | 20.000,00 € | 25.000,00 € |
| **Jährlicher Zinseszins (`m = 1`)** | 5,000 % | 12.762,82 € | 16.288,95 € | 26.532,98 € | 43.219,42 € |
| **Quartalszinseszins (`m = 4`)** | 5,095 % | 12.820,37 € | 16.436,19 € | 27.014,85 € | 44.402,13 € |
| **Monatszinseszins (`m = 12`)** | 5,116 % | 12.833,59 € | 16.470,09 € | 27.126,40 € | 44.677,44 € |
| **Tageszinseszins (`m = 365`)** | 5,127 % | 12.840,03 € | 16.486,65 € | 27.180,96 € | 44.812,29 € |

## Wichtige Praxisfaktoren im DACH-Raum

- **Steuerbremse realistisch kalkulieren:** In Deutschland greifen oberhalb des Sparer-Pauschbetrags (`1.000 €` / `2.000 €`) **26,375 %** Abgeltungsteuer inkl. Soli; in Österreich **25 %** KESt auf Bankzinsen (**27,5 %** auf Wertpapiere). Tragen Sie Ihren effektiven Steuersatz direkt im Rechner ein.
- **Kaufkraft mit der Fisher-Gleichung prüfen:** Vergleichen Sie das reale Endkapital zusätzlich im [Inflationsrechner](/de/rechner/inflationsrechner) und planen Sie Ihre Sparquote mit dem [Budgetrechner](/de/rechner/budgetrechner).
- **Vorschüssig vs. nachschüssig testen:** Ein Dauerauftrag am Monatsanfang (`Vorschüssig`) verschafft jeder Sparrate einen vollen zusätzlichen Zinsmonat — vergleichen Sie beide Schalter direkt im Eingabefeld.

## Verwandte Zins-, Spar- & Kreditrechner

- **Zinsen & Sparen:** [Tagesgeldrechner](/de/rechner/tagesgeld-zinsrechner) · [Zinseszinsrechner](/de/rechner/zinseszinsrechner) · [Einfacher Zinsrechner](/de/rechner/einfacher-zinsrechner) · [Zinssatzrechner](/de/rechner/zinssatzrechner) · [Sparrechner](/de/rechner/spar-rechner) · [Festgeldrechner](/de/rechner/festgeldrechner) · [Anleihenrechner](/de/rechner/anleihenrechner)
- **Geldanlage & Zeitwert:** [Investmentrechner](/de/rechner/investmentanlage-rechner) · [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner) · [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner) · [Barwertrechner](/de/rechner/barwertrechner) · [Inflationsrechner](/de/rechner/inflationsrechner) · [Rentenrechner](/de/rechner/rentenrechner)
- **Kredite, Effektivzins & Budget:** [Effektivzins-Rechner](/de/rechner/effektivzins-rechner) · [Kreditrechner](/de/rechner/kreditrechner) · [Tilgungsrechner](/de/rechner/tilgungsrechner) · [Autokreditrechner](/de/rechner/autokreditrechner) · [Hypothekenrechner](/de/rechner/hypothekenrechner) · [Kreditkarten-Mindestzahlungsrechner](/de/rechner/kreditkarten-mindestzahlungsrechner) · [Budgetrechner](/de/rechner/budgetrechner)
