---
slug: interest-calculator
title: "Zinsrechner (2026): Einfache Zinsen, Zinseszins, Sparplan & 30/360"
metaTitle: "Zinsrechner 2026 – Zinseszins, Sparplan & Steuer"
metaDescription: "Zinsrechner 2026: Berechnen Sie einfache Zinsen, Zinseszins, Sparplanraten, 30/360-Zinstage, Steuerabzug, Inflation und vergleichen Sie alle 7 Zinsmodi."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "Was unterscheidet einfache Zinsen, Zinseszins und stetige Verzinsung?"
    answer: "Einfache Zinsen fallen ausschließlich auf das Startkapital an; beim Zinseszins werden gutgeschriebene Zinsen ab jeder Folgeperiode (jährlich bis täglich) mitverzinst; die stetige Verzinsung entspricht dem mathematischen Grenzwert P × e^(rt). Bei 10.000 USD zu 5,00 % über 10 Jahre ergeben einfache Zinsen 5.000,00 USD (15.000,00 gesamt), monatlicher Zinseszins 6.470,10 USD (16.470,10) und stetige Verzinsung 6.487,21 USD (16.487,21)."
  - question: "Wie groß ist der Unterschied zwischen jährlicher, monatlicher und täglicher Zinsgutschrift?"
    answer: "Der größte Sprung entsteht vom einfachen Zins zum jährlichen Zinseszins (+1.288,95 USD auf 10.000 USD bei 5 % in 10 Jahren). Monatliche statt jährliche Gutschrift bringt weitere 181,15 USD (16.470,10 vs. 16.288,95 USD), während tägliche Gutschrift (16.486,65 USD) nur noch 16,55 USD zusätzlich erzeugt."
  - question: "Wie stark schmälern Abgeltungsteuer (26,375 %) und Inflation einen 10-Jahres-Sparplan?"
    answer: "Bei 25.000 EUR Startkapital plus 200 EUR monatlicher Sparrate (49.000 EUR Einzahlungen) zu 4,00 % jährlich über 10 Jahre erreicht das Bruttoendkapital 66.345,29 EUR. Durch 26,375 % Abgeltungsteuer (4.381,37 EUR Steuern) sinkt das Netto auf 61.230,47 EUR (2,95 % Netto-Effektivzins) und bei 2,0 % Inflation die reale Kaufkraft auf 50.230,31 EUR (+3.475,19 EUR Realgewinn)."
  - question: "Wie funktioniert die deutsche kaufmännische Zinsmethode 30/360 im Vergleich zu Act/365?"
    answer: "Bei der deutschen 30/360-Methode zählt jeder Monat genau 30 Zinstage und das Zinsjahr 360 Tage (180 Tage = exakt 0,5 Jahre). Auf 50.000 EUR zu 4,50 % einfachen Zinsen für 180 Tage ergeben sich nach 30/360 exakt 1.125,00 EUR Zinsen (Endbetrag 51.125,00 EUR)."
  - question: "Wie rechnet man einen Nominalzins in den Effektivzins (EAR / APY) um?"
    answer: "Über EAR = (1 + r/n)^n - 1 (bzw. e^r - 1 bei stetiger Verzinsung). Ein Nominalzins von 5,00 % entspricht effektiv 5,000 % bei jährlicher, 5,0625 % bei halbjährlicher, 5,0945 % bei quartalsweiser, 5,1162 % bei monatlicher, 5,1267 % bei täglicher und 5,1271 % bei stetiger Verzinsung."
  - question: "Wie genau sind 72er-Regel und 69,3-Regel im Vergleich zur exakten Verdopplungszeit?"
    answer: "Bei 5,00 % monatlich verzinst (5,1162 % effektiv) verdoppelt sich das Kapital logarithmisch exakt in 13,89 Jahren. Die 69,3-Regel (13,86 Jahre) trifft bei häufiger Verzinsung nahezu punktgenau, während die 72er-Regel (14,40 Jahre) eine bequeme Faustformel liefert."
  - question: "Macht vorschüssiges gegenüber nachschüssigem Sparen einen Unterschied?"
    answer: "Ja – wer Sparraten jeweils am Periodenanfang (vorschüssig) einzahlt, gewinnt für jede einzelne Rate eine vollständige zusätzliche Zinsperiode gegenüber der Zahlung am Monats- oder Jahresende."
  - question: "Wann nutze ich diesen Universal-Zinsrechner statt eines speziellen Tagesgeld- oder Kreditrechners?"
    answer: "Dieser Zinsrechner vergleicht alle 7 Verzinsungsmodi parallel, unterstützt die 30/360-Zinstagemethode sowie Steuer- und Inflationsabzug in einem Blick. Für Aktionszinsen, Sparer-Pauschbetrag oder Tilgungspläne wechseln Sie direkt zu unseren spezialisierten Tagesgeld-, Festgeld- oder Kreditrechnern."
---

Ob kurzfristige Geldanlage über 180 Tage nach deutscher **30/360-Zinsmethode**, langfristiger **Monatssparplan mit Abgeltungsteuer** oder der direkte Vergleich zwischen einfachem Zins, monatlichem Zinseszins und stetiger Verzinsung: Erst die vollständige Betrachtung aus **Effektivzins (EAR)**, **jährlichem Steuerabzug** und **realer Kaufkraft nach Inflation** zeigt Ihren echten Vermögenszuwachs.

Unser **Zinsrechner 2026** berechnet alle **7 Verzinsungsmodi parallel** (Einfach, Jährlich, Halbjährlich, Quartalsweise, Monatlich, Täglich und Stetig), unterstützt Zeiträume in **Jahren, Monaten oder Tagen** (Act/365 und 30/360), berücksichtigt vorschüssige oder nachschüssige Sparraten, Abgeltungsteuer und Inflation, zeigt die exakte **Verdopplungszeit** und exportiert vollständige CSV-Zinspläne.

## Allgemeine Zinseszins- und Sparplanformel

Für das Startkapital `P`, den nominalen Jahreszins `r`, `n` Zinsperioden pro Jahr, die Laufzeit `t` in Jahren und eine regelmäßige Rate `PMT` am Periodenende lautet das Brutto-Endkapital `A`:

$$A = P\left(1 + \frac{r}{n}\right)^{nt} + PMT \cdot \frac{\left(1 + \frac{r}{n}\right)^{nt} - 1}{r/n}$$

Bei einfachen Zinsen wächst das Kapital linear (`P × (1 + r × t)`), bei stetiger Verzinsung gilt `P × e^(rt)`. Für vertiefte Spezialberechnungen nutzen Sie ergänzend den [Zinseszinsrechner](/de/rechner/zinseszinsrechner), den [Einfachen Zinsrechner](/de/rechner/einfacher-zinsrechner), den [Zinssatzrechner](/de/rechner/zinssatzrechner) und den [Effektivzins-Rechner](/de/rechner/effektivzins-rechner).

## Geprüfter 7-Modi-Zinsvergleich (10.000 USD zu 5,00 %, 10 Jahre)

Die Matrix dokumentiert die exakten Werte unserer Engine (0 % Steuer, 2,5 % jährliche Inflation):

| Zinsmodus | Perioden / Jahr | Effektivzins (EAR) | Bruttozinsen | Brutto-Endkapital | Zinseszins-Bonus | Reales Endkapital (2,5 %) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Einfache Zinsen** | Keine | 5,0000 % | 5.000,00 USD | 15.000,00 USD | 0,00 USD | 11.717,98 USD |
| **Jährlich (1×)** | 1 | 5,0000 % | 6.288,95 USD | 16.288,95 USD | +1.288,95 USD | 12.724,90 USD |
| **Halbjährlich (2×)** | 2 | 5,0625 % | 6.386,16 USD | 16.386,16 USD | +1.386,16 USD | 12.800,85 USD |
| **Quartalsweise (4×)** | 4 | 5,0945 % | 6.436,19 USD | 16.436,19 USD | +1.436,19 USD | 12.839,93 USD |
| **Monatlich (12×)** | 12 | 5,1162 % | 6.470,10 USD | 16.470,10 USD | +1.470,10 USD | 12.866,41 USD |
| **Täglich (365×)** | 365 | 5,1267 % | 6.486,65 USD | 16.486,65 USD | +1.486,65 USD | 12.879,34 USD |
| **Stetig (`e^(rt)`)** | Unendlich | 5,1271 % | 6.487,21 USD | 16.487,21 USD | +1.487,21 USD | 12.879,78 USD |

Bei 5,00 % monatlicher Verzinsung entfallen **39,3 %** des Endkapitals auf Zinsen (+1.470,10 USD Zinseszinsvorteil, exakte Verdopplung in **13,89 Jahren** – vergleiche [72er-Regel-Rechner](/de/rechner/72er-regel-rechner)). Gleichzeitig zehrt eine Inflation von 2,5 % genau **3.603,68 USD** Kaufkraft auf.

## Sparplan, Abgeltungsteuer & Kaufkraft nach Inflation

- **Deutscher 10-Jahres-Sparplan (`25.000 EUR` + `200 EUR/Monat`, `4,00 %` jährlich, `26,375 %` Abgeltungsteuer, `2,0 %` Inflation):** Aus **49.000 EUR** Einzahlungen werden **66.345,29 EUR** brutto; nach **4.381,37 EUR** Steuern bleiben **61.230,47 EUR** netto (**2,95 %** Netto-EAR) und **50.230,31 EUR** reale Kaufkraft (**0,93 %** Realrendite, **+3.475,19 EUR** realer Vermögensgewinn).
- **US-15-Jahres-Sparplan (`10.000 USD` + `250 USD/Monat`, `6,00 %` monatlich, `24 %` Steuer, `2,5 %` Inflation):** **55.000 USD** Einzahlungen wachsen auf **97.245,61 USD** brutto, **84.458,02 USD** nach **9.302,53 USD** Steuern und **58.315,35 USD** real.
- **Kurzfrist-Anlage nach 30/360 (`50.000 EUR`, `4,50 %` einfach, `180 Tage`):** Exakt **1.125,00 EUR** Zinsertrag (**51.125,00 EUR** Endbetrag).

## Zinsberechnung für Sparen, Geldanlage & Finanzierung

Übertragen Sie diese Zinsmechanik direkt auf konkrete Anlage- und Kreditprodukte im [Spar-Rechner](/de/rechner/spar-rechner), [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner), [Festgeldrechner](/de/rechner/festgeldrechner) und [Anleihenrechner](/de/rechner/anleihenrechner). Für Depot- und Kapitalwertanalysen stehen der [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [Barwertrechner](/de/rechner/barwertrechner), [CAGR-Rechner](/de/rechner/cagr-rechner), [ROI-Rechner](/de/rechner/roi-rechner) und [IRR-Rechner](/de/rechner/irr-rechner) bereit. Prüfen Sie zudem Kaufkraft, Steuern, Vorsorge und Kredite im [Inflationsrechner](/de/rechner/inflationsrechner), [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner), [Rentenrechner](/de/rechner/rentenrechner), [Annuitätenrechner](/de/rechner/annuitaetenrechner), [Kreditrechner](/de/rechner/kreditrechner), [Tilgungsrechner](/de/rechner/tilgungsrechner) und [Finanzrechner](/de/rechner/finanzrechner).

## Häufig Gestellte Fragen

### Was unterscheidet einfache Zinsen, Zinseszins und stetige Verzinsung?

Einfache Zinsen fallen ausschließlich auf das Startkapital an; beim Zinseszins werden gutgeschriebene Zinsen ab jeder Folgeperiode (jährlich bis täglich) mitverzinst; die stetige Verzinsung entspricht dem mathematischen Grenzwert P × e^(rt). Bei 10.000 USD zu 5,00 % über 10 Jahre ergeben einfache Zinsen 5.000,00 USD (15.000,00 gesamt), monatlicher Zinseszins 6.470,10 USD (16.470,10) und stetige Verzinsung 6.487,21 USD (16.487,21).

### Wie groß ist der Unterschied zwischen jährlicher, monatlicher und täglicher Zinsgutschrift?

Der größte Sprung entsteht vom einfachen Zins zum jährlichen Zinseszins (+1.288,95 USD auf 10.000 USD bei 5 % in 10 Jahren). Monatliche statt jährliche Gutschrift bringt weitere 181,15 USD (16.470,10 vs. 16.288,95 USD), während tägliche Gutschrift (16.486,65 USD) nur noch 16,55 USD zusätzlich erzeugt.

### Wie stark schmälern Abgeltungsteuer (26,375 %) und Inflation einen 10-Jahres-Sparplan?

Bei 25.000 EUR Startkapital plus 200 EUR monatlicher Sparrate (49.000 EUR Einzahlungen) zu 4,00 % jährlich über 10 Jahre erreicht das Bruttoendkapital 66.345,29 EUR. Durch 26,375 % Abgeltungsteuer (4.381,37 EUR Steuern) sinkt das Netto auf 61.230,47 EUR (2,95 % Netto-Effektivzins) und bei 2,0 % Inflation die reale Kaufkraft auf 50.230,31 EUR (+3.475,19 EUR Realgewinn).

### Wie funktioniert die deutsche kaufmännische Zinsmethode 30/360 im Vergleich zu Act/365?

Bei der deutschen 30/360-Methode zählt jeder Monat genau 30 Zinstage und das Zinsjahr 360 Tage (180 Tage = exakt 0,5 Jahre). Auf 50.000 EUR zu 4,50 % einfachen Zinsen für 180 Tage ergeben sich nach 30/360 exakt 1.125,00 EUR Zinsen (Endbetrag 51.125,00 EUR).

### Wie rechnet man einen Nominalzins in den Effektivzins (EAR / APY) um?

Über EAR = (1 + r/n)^n - 1 (bzw. e^r - 1 bei stetiger Verzinsung). Ein Nominalzins von 5,00 % entspricht effektiv 5,000 % bei jährlicher, 5,0625 % bei halbjährlicher, 5,0945 % bei quartalsweiser, 5,1162 % bei monatlicher, 5,1267 % bei täglicher und 5,1271 % bei stetiger Verzinsung.

### Wie genau sind 72er-Regel und 69,3-Regel im Vergleich zur exakten Verdopplungszeit?

Bei 5,00 % monatlich verzinst (5,1162 % effektiv) verdoppelt sich das Kapital logarithmisch exakt in 13,89 Jahren. Die 69,3-Regel (13,86 Jahre) trifft bei häufiger Verzinsung nahezu punktgenau, während die 72er-Regel (14,40 Jahre) eine bequeme Faustformel liefert.

### Macht vorschüssiges gegenüber nachschüssigem Sparen einen Unterschied?

Ja – wer Sparraten jeweils am Periodenanfang (vorschüssig) einzahlt, gewinnt für jede einzelne Rate eine vollständige zusätzliche Zinsperiode gegenüber der Zahlung am Monats- oder Jahresende.

### Wann nutze ich diesen Universal-Zinsrechner statt eines speziellen Tagesgeld- oder Kreditrechners?

Dieser Zinsrechner vergleicht alle 7 Verzinsungsmodi parallel, unterstützt die 30/360-Zinstagemethode sowie Steuer- und Inflationsabzug in einem Blick. Für Aktionszinsen, Sparer-Pauschbetrag oder Tilgungspläne wechseln Sie direkt zu unseren spezialisierten Tagesgeld-, Festgeld- oder Kreditrechnern.
