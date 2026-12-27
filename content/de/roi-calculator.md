---
title: "ROI-Rechner (Return on Investment) — 2026 Leitfaden"
metaTitle: "ROI-Rechner 2026: Rendite p. a., Steuer & ROAS"
description: "Berechnen Sie 2026 Gesamt- und Jahres-ROI (p. a.) nach Kosten, 26,38% Abgeltungsteuer & Inflation, ROAS vs. Nettogewinn, 3-Projekte-Vergleich, Wasserfall & CSV."
metaDescription: "Berechnen Sie 2026 Gesamt- und Jahres-ROI (p. a.) nach Kosten, 26,38% Abgeltungsteuer & Inflation, ROAS vs. Nettogewinn, 3-Projekte-Vergleich, Wasserfall & CSV."
metaKeywords: "roi rechner 2026, return on investment berechnen, jahresrendite p a, roas vs roi marketing, nachsteuer rendite abgeltungsteuer"
lastUpdated: "2026-12-25"
faqs:
  - question: "Wie lautet die exakte ROI-Formel inkl. Gebühren, Dividenden und Jahresrendite p. a.?"
    answer: "Der Vorsteuer-Netto-ROI teilt (Endwert + Dividenden/Zuflüsse - Anfangsinvestition - Gebühren) durch (Anfangsinvestition + Gebühren). Für unterschiedliche Laufzeiten berechnet der Jahres-ROI (CAGR) (Gesamtrückfluss / Gesamtkapitaleinsatz)^(1 / Jahre) - 1. Im Deutschland-Profil 2026 (50.000 € + 1.500 € Kosten -> 78.500 € + 3.500 € Zuflüsse in 4 Jahren) beträgt der Vorsteuer-ROI +59,22% und der ROI p. a. 12,33%."
  - question: "Warum liefert ein Marketing-ROAS von 4,0x oft nur 48,65% echten Netto-ROI?"
    answer: "Der Werbe-ROAS (Umsatz / Ad Spend) blendet Wareneinsatz (COGS) sowie Agentur- und Toolkosten aus. 25.000 € Werbebudget für 100.000 € Umsatz wirken wie 4,00x ROAS (+300% naiver ROI), aber bei 55% Bruttomarge (55.000 € Rohertrag) abzüglich 25.000 € Ads und 12.000 € Agentur bleiben exakt 18.000 € Nettogewinn — 48,65% echter Marketing-ROI bei einem Vollkosten-Break-Even-ROAS von 2,69x."
  - question: "Wie stark schmälern 26,375% Abgeltungsteuer (inkl. Soli) und Inflation den realen ROI 2026?"
    answer: "Auf 30.500 € Vorsteuergewinn über 4 Jahre entfallen 8.044 € Abgeltungsteuer plus Solidaritätszuschlag (ohne Kirchensteuer), was den ROI von 59,22% auf 43,60% (9,47% p. a.) senkt. Bei 2,0% Inflation schmelzen weitere 5.632 € Kaufkraft ab — es bleiben 68.324 € realer Endwert bzw. 32,67% realer Nachsteuer-ROI (7,32% p. a.). Bei Aktien-ETFs (30% Teilfreistellung = 18,46%) liegt der Netto-ROI deutlich höher."
  - question: "Warum schlägt Option C (+52,0% Gesamt-ROI) die Option B (+65,3% Gesamt-ROI)?"
    answer: "Der Gesamt-ROI ignoriert die Kapitalbindungsdauer. Option B erzielt +65,3% in 5 Jahren (10,58% p. a., 7,65 Jahre Amortisation), während Option C +52,0% in nur 2,5 Jahren schafft — 18,23% Jahresrendite p. a. und 4,81 Jahre Amortisationszeit."
  - question: "Was misst das Alpha gegenüber risikofreiem Tagesgeld?"
    answer: "Jede risikobehaftete Anlage trägt Opportunitätskosten gegenüber sicheren Zinsen (3,0% Basis = 6.464 € risikofreier Gewinn in 4 Jahren). Zieht man dies von 30.500 € Gewinn ab, bleibt ein echtes Überschuss-Alpha von +24.036 € (+9,33% p. a.)."
  - question: "Wie berechne ich den ROI zwischen zwei exakten Kalenderdaten?"
    answer: "Aktivieren Sie exakte Daten: Der Rechner teilt die verstrichenen Kalendertage durch 365,25. Vom 01.03.2022 bis 01.09.2026 sind es exakt 4,504 Jahre — ideal für Aktienverkäufe, Immobilien-Flips oder Unternehmensprojekte."
  - question: "Worin unterscheiden sich ROI, MOIC, CAGR und interner Zinsfuß (IRR)?"
    answer: "Der ROI nennt den prozentualen Nettogewinn (+59,22%), der MOIC den Kapitalfaktor (1,59x), der CAGR die geglättete Jahresrendite (12,33% p. a.) und der IRR berücksichtigt unregelmäßige Zwischenzahlungen."
  - question: "Welchen ROI zeigt der Rechner bei einem Totalverlust (-100%)?"
    answer: "Fallen Endwert und Zuflüsse auf 0 €, weisen sowohl Gesamt-ROI als auch ROI p. a. mathematisch exakt -100,00% aus."
---

## So funktioniert der ROI-Rechner 2026

Der **Return on Investment (ROI)** zeigt, wie viel Nettogewinn eine Geldanlage, Werbekampagne oder Unternehmensinvestition pro eingesetztem Euro erwirtschaftet. Einfache 2-Feld-Rechner liefern jedoch verzerrte Werte, weil sie **Nebenkosten**, **Haltedauer**, **26,375% Abgeltungsteuer inkl. Soli**, **Inflation**, **Wareneinsatz (COGS)** und **Tagesgeld-Opportunitätskosten** ausblenden.

Dieser **ROI-Rechner 2026** vereint vier Analyse-Module: **Kapital- & Projekt-ROI** (Brutto, Nach Gebühren, Nach Steuer & Real + Alpha), **Marketing-ROAS vs. echter Netto-ROI**, **3-Projekte-Vergleich** nach Jahresrendite p. a. und Amortisationsdauer, **Kapital-Wasserfall-Grafik (SVG)** und **CSV-Export**.

### Exakte Formeln für Netto-ROI, Jahres-ROI (CAGR) und Marketing-ROI

Für Anfangsinvestition `I_0`, Nebenkosten `F`, Endwert `V_n`, Dividenden/Zuflüsse `CF`, Laufzeit `n` Jahre, Werbebudget `A`, Umsatz `R`, Bruttomarge `m` und Agenturkosten `O`:

$$\text{ROI}_{\text{net}} = \frac{(V_n + CF) - (I_0 + F)}{I_0 + F}, \qquad \text{ROI}_{\text{ann}} = \left(\frac{V_n + CF}{I_0 + F}\right)^{\!\frac{1}{n}} - 1, \qquad \text{ROI}_{\text{mkt}} = \frac{mR - (A + O)}{A + O}$$

Vertiefen Sie Mehrjahresrenditen und Zahlungsreihen direkt mit unserem [CAGR-Rechner](/de/rechner/cagr-rechner), dem [IRR-Rechner](/de/rechner/irr-rechner) und dem [Zinseszinsrechner](/de/rechner/zinseszinsrechner).

---

## Rechenbeispiel Deutschland 2026 (`50.000 €` + `1.500 €` Kosten → `82.000 €` in 4 Jahren)

Im **Deutschland-Profil 2026** (`50.000 €` Einsatz + `1.500 €` Kauf-/Verwaltungskosten = `51.500 €`, `78.500 €` Endwert + `3.500 €` Dividenden = `82.000 €` Rückfluss nach `4` Jahren, `26,375%` Abgeltungsteuer inkl. Soli, `2,0%` Inflation und `3,0%` risikofreier Vergleichszins):

| Rendite-Stufe | Betrag | Gesamt-ROI | ROI p. a. | Abzug / Vergleichswert |
| :--- | :---: | :---: | :---: | :--- |
| **Gesamtkapitaleinsatz** | `51.500 €` | — | — | `50.000 €` Anlage + `1.500 €` Gebühren |
| **Vorsteuer-Rückfluss** | **`82.000 €`** (`+30.500 €`) | **`+59,22%`** | **`12,33%`** | `1,59×` MOIC · `6,75 J.` Amortisation |
| **Nach Steuer (`26,38%` AbgSt)** | **`73.956 €`** (`+22.456 €`) | **`+43,60%`** | **`9,47%`** | `−8.044 €` Kapitalertragsteuer + Soli |
| **Real nach Steuer (Heute)** | **`68.324 €`** (`+16.824 €`) | **`+32,67%`** | **`7,32%`** | `−5.632 €` Kaufkraftverlust (`2,0%/J.`) |
| **Alpha vs. `3,0%` Tagesgeld** | **`+24.036 €`** | — | **`+9,33%`** | Risikofreier Vergleichsgewinn: `6.464 €` |

---

## Marketing-ROAS vs. echter Netto-ROI (Die `4,0×`-ROAS-Falle)

In unserer Beispielkampagne (`25.000 €` Ad Spend, `100.000 €` Umsatz, `55%` Bruttomarge, `12.000 €` Agentur- & Softwarekosten):

| Kampagnen-Kennzahl | Ergebnis 2026 | Betriebswirtschaftliche Bewertung |
| :--- | :---: | :--- |
| **Plattform-ROAS (`Naiver ROI`)** | **`4,00×`** (`+300%`) | Ignoriert Wareneinsatz und Agentur-Fixkosten |
| **Rohertrag (`55%` Marge)** | **`55.000 €`** | `45.000 €` fließen in Wareneinsatz & Versand |
| **Marketing-Gesamtkosten** | **`37.000 €`** | `25.000 €` Media + `12.000 €` Agentur/Tools |
| **Break-Even- / Vollkosten-ROAS** | **`1,82×`** / **`2,69×`** | Unter `2,69×` ROAS verbrennt die Kampagne Geld |
| **Echter Nettogewinn & ROI** | **`+18.000 €`** (**`+48,65%`**) | Tatsächliche Kapitalrendite auf Gesamtbudget |

Prüfen Sie Produktmargen, Gewinnschwelle und Abschreibungen ergänzend mit unserem [Margenrechner](/de/rechner/margenrechner), dem [Break-Even-Rechner](/de/rechner/break-even-rechner) und dem [Abschreibungsrechner](/de/rechner/abschreibungsrechner).

---

## 3-Projekte-Vergleich (Warum der ROI p. a. entscheidet)

| Projekt-Option | Gesamtkosten | Rückfluss | Laufzeit | Nettogewinn | Gesamt-ROI | ROI p. a. | Amortisation |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Option A (Aktuell)** | `51.500 €` | `82.000 €` | `4,0 J.` | `30.500 €` | `+59,2%` | `12,33%` | `6,75 J.` |
| **Option B (Langfristig)** | `75.000 €` | `124.000 €` | `5,0 J.` | `49.000 €` | **`+65,3%`** | `10,58%` | `7,65 J.` |
| **Option C (Schnell — Sieger)** | `30.000 €` | `45.600 €` | `2,5 J.` | `15.600 €` | `+52,0%` | **`18,23%`** | **`4,81 J.`** |

Vergleichen Sie Barwerte, Inflation und sichere Zinsalternativen über unseren [Barwertrechner](/de/rechner/barwertrechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), [Inflationsrechner](/de/rechner/inflationsrechner), [Zinssatzrechner](/de/rechner/zinssatzrechner), [Spar-Rechner](/de/rechner/spar-rechner) und [Festgeldrechner](/de/rechner/festgeldrechner).

Für Immobilien- und Altersvorsorge-Entscheidungen verbinden Sie den ROI mit unserem [Mietobjekt-Rechner](/de/rechner/mietobjekt-rechner), [Immobilienrechner](/de/rechner/immobilienrechner), [Mieten-vs.-Kaufen-Rechner](/de/rechner/mieten-vs-kaufen-rechner), [Haus-Budgetrechner](/de/rechner/haus-erschwinglichkeits-rechner), [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner), [FIRE-Rechner für frühe Rente](/de/rechner/fire-rechner-fruhe-rente), [Rentenrechner](/de/rechner/rentenrechner), [401(k)-Rechner](/de/rechner/401k-rechner) und [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner).

---

## Häufig gestellte Fragen (FAQ)

### Wie lautet die exakte ROI-Formel inkl. Gebühren, Dividenden und Jahresrendite p. a.?

Der Vorsteuer-Netto-ROI teilt `(Endwert + Dividenden/Zuflüsse − Anfangsinvestition − Gebühren)` durch `(Anfangsinvestition + Gebühren)`. Für unterschiedliche Laufzeiten berechnet der Jahres-ROI (CAGR) `(Gesamtrückfluss / Gesamtkapitaleinsatz)^(1 / Jahre) − 1`. Im Deutschland-Profil 2026 (`50.000 €` + `1.500 €` Kosten → `78.500 €` + `3.500 €` Zuflüsse in `4` Jahren) beträgt der Vorsteuer-ROI **`+59,22%`** und der ROI p. a. **`12,33%`**.

### Warum liefert ein Marketing-ROAS von 4,0x oft nur 48,65% echten Netto-ROI?

Der Werbe-ROAS (`Umsatz / Ad Spend`) blendet Wareneinsatz (COGS) sowie Agentur- und Toolkosten aus. `25.000 €` Werbebudget für `100.000 €` Umsatz wirken wie `4,00×` ROAS (`+300%` naiver ROI), aber bei `55%` Bruttomarge (`55.000 €` Rohertrag) abzüglich `25.000 €` Ads und `12.000 €` Agentur bleiben exakt **`18.000 €`** Nettogewinn — **`48,65%`** echter Marketing-ROI bei einem Vollkosten-Break-Even-ROAS von **`2,69×`**.

### Wie stark schmälern 26,375% Abgeltungsteuer (inkl. Soli) und Inflation den realen ROI 2026?

Auf `30.500 €` Vorsteuergewinn über `4` Jahre entfallen `8.044 €` Abgeltungsteuer plus Solidaritätszuschlag (ohne Kirchensteuer), was den ROI von `59,22%` auf **`43,60%`** (`9,47% p. a.`) senkt. Bei `2,0%` Inflation schmelzen weitere `5.632 €` Kaufkraft ab — es bleiben `68.324 €` realer Endwert bzw. **`32,67%` realer Nachsteuer-ROI** (`7,32% p. a.`). Bei Aktien-ETFs (`30%` Teilfreistellung = `18,46%`) liegt der Netto-ROI deutlich höher.

### Warum schlägt Option C (+52,0% Gesamt-ROI) die Option B (+65,3% Gesamt-ROI)?

Der Gesamt-ROI ignoriert die Kapitalbindungsdauer. Option B erzielt `+65,3%` in `5` Jahren (`10,58% p. a.`, `7,65` Jahre Amortisation), während Option C `+52,0%` in nur `2,5` Jahren schafft — **`18,23%` Jahresrendite p. a.** und **`4,81` Jahre** Amortisationszeit.

### Was misst das Alpha gegenüber risikofreiem Tagesgeld?

Jede risikobehaftete Anlage trägt Opportunitätskosten gegenüber sicheren Zinsen (`3,0%` Basis = `6.464 €` risikofreier Gewinn in `4` Jahren). Zieht man dies von `30.500 €` Gewinn ab, bleibt ein echtes Überschuss-Alpha von **`+24.036 €`** (`+9,33% p. a.`).

### Wie berechne ich den ROI zwischen zwei exakten Kalenderdaten?

Aktivieren Sie exakte Daten: Der Rechner teilt die verstrichenen Kalendertage durch `365,25`. Vom `01.03.2022` bis `01.09.2026` sind es exakt **`4,504 Jahre`** — ideal für Aktienverkäufe, Immobilien-Flips oder Unternehmensprojekte.

### Worin unterscheiden sich ROI, MOIC, CAGR und interner Zinsfuß (IRR)?

Der ROI nennt den prozentualen Nettogewinn (`+59,22%`), der MOIC den Kapitalfaktor (`1,59×`), der CAGR die geglättete Jahresrendite (`12,33% p. a.`) und der IRR berücksichtigt unregelmäßige Zwischenzahlungen.

### Welchen ROI zeigt der Rechner bei einem Totalverlust (-100%)?

Fallen Endwert und Zuflüsse auf `0 €`, weisen sowohl Gesamt-ROI als auch ROI p. a. mathematisch exakt **`−100,00%`** aus.
