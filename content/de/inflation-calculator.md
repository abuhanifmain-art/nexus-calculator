---
metaTitle: "Euro-Inflationsrechner 2026 – Kaufkraft & VPI"
metaDescription: "Euro-Inflationsrechner 2026: Kaufkraftverlust berechnen, historischer HVPI/VPI (1996–2026), Realzins nach Abgeltungsteuer (Fisher-Gleichung), 72er-Regel & CSV."
faqs:
  - question: "Was sind 100 EUR oder 100 CHF aus dem Jahr 2000 im Jahr 2026 wert?"
    answer: "Laut unserer geprüften Eurozone-HVPI-Zeitreihe (Basis 2015 = 100) stieg der Index von 76,2 im Jahr 2000 auf 131,6 im Jahr 2026: Für die Kaufkraft von 100 EUR aus dem Jahr 2000 werden 2026 genau 172,70 EUR benötigt (+72,70 Prozent kumulierte Inflation, 2,12 Prozent pro Jahr und 42,10 Prozent Kaufkraftverlust). In der Schweiz (BFS LIK von 92,8 auf 109,5) stiegen 100 CHF lediglich auf 118,00 CHF (+18,00 Prozent, 0,64 Prozent/Jahr), während 100 US-Dollar auf 191,52 USD kletterten (+91,52 Prozent)."
  - question: "Wie viel Kaufkraft verlieren 100.000 EUR in 20 Jahren bei 3 Prozent Inflation?"
    answer: "Bei 3,0 Prozent jährlicher Teuerung über 20 Jahre steigt der Preis eines Warenkorbs von 100.000 EUR auf 180.611,12 EUR (+80,61 Prozent). Umgekehrt schrumpfen 100.000 EUR auf einem unverzinsten Girokonto auf nur noch 55.367,58 EUR heutiger Kaufkraft — ein realer Wertverlust von 44.632,42 EUR beziehungsweise 44,63 Prozent."
  - question: "Wie berechnet die Fisher-Gleichung den exakten Realzins nach Abgeltungsteuer?"
    answer: "Die deutsche Abgeltungsteuer inklusive Solidaritätszuschlag (26,375 Prozent) belastet den Nominalzins, nicht den inflationsbereinigten Realertrag. Bei 50.000 EUR Anlage zu 4,0 Prozent Nominalzins (2,945 Prozent Netto-Nominalzins nach Steuer) und 2,5 Prozent Inflation ergibt die exakte Fisher-Gleichung nur 0,43 Prozent Realzins pro Jahr. Erst ab 3,40 Prozent Bruttozins erhalten Sie Ihre Kaufkraft real."
  - question: "Nach wie vielen Jahren halbiert die Inflation die Kaufkraft des Geldes?"
    answer: "Bei 3,0 Prozent jährlicher Inflation halbiert die exakte logarithmische Zinseszinsrechnung Ihre Kaufkraft — und verdoppelt die Preise — nach genau 23,45 Jahren (die 72er-Regel schätzt 24,0 Jahre). Bei 2,5 Prozent Inflation dauert die Halbierung der Kaufkraft exakt 28,07 Jahre (28,8 Jahre nach der 72er-Regel)."
  - question: "Wie stark sind die Preise im Euroraum zwischen 2015 und 2026 gestiegen?"
    answer: "Zwischen 2015 (Index 100,0) und 2026 (Index 131,6) kumulierte der harmonisierte Verbraucherpreisindex (HVPI) der Eurozone auf +31,60 Prozent, was einem geometrischen Durchschnitt von 2,53 Prozent pro Jahr entspricht. Ein Betrag von 50.000 EUR aus dem Jahr 2015 entspricht 2026 einer Kaufkraft von 65.800,00 EUR — ein Kaufkraftverlust von 24,01 Prozent."
  - question: "Warum überschätzt die einfache Differenz aus Zins minus Inflation den Realzins?"
    answer: "Die Faustformel Nominalzins minus Inflation ignoriert sowohl die Abgeltungsteuer als auch den Zinseszinseffekt im Nenner der Fisher-Gleichung. Bei 50.000 EUR zu 4,0 Prozent über 10 Jahre (26,375 Prozent Steuer, 2,5 Prozent Inflation) wachsen die Einlagen nominal nach Steuer auf 66.837,87 EUR, real bleiben jedoch nur 52.213,64 EUR — also gerade einmal 2.213,64 EUR echter Kaufkraftgewinn."
  - question: "Wie hoch muss meine Gehaltserhöhung sein, um die Inflation auszugleichen?"
    answer: "Bei 2,5 Prozent Teuerung benötigt ein Bruttojahresgehalt von 50.000 EUR mindestens eine Steigerung auf 51.250 EUR, um die Brutto-Kaufkraft zu halten (bei 3,0 Prozent auf 100.000 USD wären 103.000 USD nötig). Wegen der kalten Progression im Einkommensteuertarif muss die nominale Gehaltssteigerung für konstantes Nettogehalt meist noch leicht darüber liegen."
  - question: "Welche Geldanlagen schützen Vermögen langfristig gegen Kaufkraftverlust?"
    answer: "Für den Notgroschen eignen sich Tagesgeld oder Festgeld oberhalb der individuellen Break-even-Schwelle nach Abgeltungsteuer (3,40 Prozent brutto bei 2,5 Prozent Inflation, jenseits des Sparer-Pauschbetrags von 1.000 EUR). Bei Anlagehorizonten über 10 Jahre bieten breit gestreute Aktien-ETFs, inflationsindexierte Anleihen und Sachwerte die zuverlässigste reale Rendite."
---

# Euro-Inflationsrechner (2026): Kaufkraftverlust, HVPI/VPI & Realzins nach Abgeltungsteuer

Inflation wirkt wie eine stille, exponentielle Vermögenssteuer, die unverzinste Kontoguthaben, Rentenansprüche und festverzinsliche Kupons Jahr für Jahr entwertet. Selbst im scheinbar moderaten Zielkorridor der Europäischen Zentralbank von 2,0% bis 3,0% pro Jahr steigen die Lebenshaltungskosten innerhalb eines Berufslebens auf fast das Doppelte — und halbieren stillschweigend die reale Kaufkraft ruhender Ersparnisse. Da die deutsche Abgeltungsteuer (26,375% inkl. Soli) stets auf den **Nominalzins** anfällt, schrumpft selbst ein scheinbar attraktiver Zinssatz nach Steuern und Teuerung häufig auf wenige Zehntelprozent Realrendite.

Dieser Euro-Inflationsrechner 2026 vereint drei geprüfte Rechenmodule in einer reinen TypeScript-Engine: Zinseszins-Projektion von zukünftigen Kosten und Kaufkraftverlust, historische Preisindizes für vier Währungsräume (Eurozone HVPI/VPI 1996–2026, USA BLS CPI-U 1970–2026, Großbritannien ONS 1988–2026 und Schweiz BFS LIK 1990–2026) sowie die exakte Fisher-Gleichung nach Steuern. Ob Sie liquide Rücklagen im [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner) prüfen oder langfristige Ziele mit dem [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner) planen: Reales Rechnen schützt vor Geldillusion.

## Exakte Fisher-Gleichung nach Abgeltungsteuer

Statt der ungenauen Differenzformel ermittelt unser Rechner die wahre reale Jahresrendite nach Kapitalertragsteuer und Inflation über die vollständige Fisher-Beziehung:

$$r_{\text{real}} = \frac{1 + r_{\text{nom}}(1 - t)}{1 + \pi} - 1$$

Dabei bezeichnet **r_real** den effektiven Realzins nach Steuern, **r_nom** den nominalen Bruttozinssatz, **t** den persönlichen Steuersatz auf Kapitalerträge (26,375% in Deutschland ohne Kirchensteuer, 30% PFU in Frankreich oder US-Grenzsteuersatz) und **pi** die jährliche Inflationsrate. Setzt man **r_real = 0**, ergibt sich der kritische **Break-even-Bruttozins** zum reinen Kaufkrafterhalt: **r_breakeven = pi / (1 - t)**. Kombinieren Sie diese Formel mit dem [Zinseszinsrechner](/de/rechner/zinseszinsrechner) und dem [Barwertrechner](/de/rechner/barwertrechner), um zukünftige Ausgaben exakt in heutige Kaufkraft umzurechnen.

## Verifizierte 2026-Rechenbeispiele (HVPI, Kaufkraft & Realzins)

Die folgende Übersicht zeigt direkt aus unserer 2026-Engine geprüfte Kennzahlen für Zukunftsprojektionen, historische Indizes und reale Nachsteuerrenditen:

| Geprüftes 2026-Szenario | Startbetrag | Zeitraum | Nominalwert / Kosten | Reale Kaufkraft | Kumulierte Inflation / Realzins | Entscheidungskennzahl |
| :--- | ---: | :--- | ---: | ---: | :--- | :--- |
| **Projektion 3,0% Inflation (20 J.)** | 100.000 EUR | 20 Jahre | 180.611,12 EUR | 55.367,58 EUR | +80,61% (-44,63% Kaufkraft) | Halbierung in **23,45 Jahren** |
| **Projektion 2,5% Inflation (10 J.)** | 100.000 EUR | 10 Jahre | 128.008,45 EUR | 78.119,84 EUR | +28,01% (-21,88% Kaufkraft) | Halbierung in **28,07 Jahren** |
| **Eurozone HVPI (2000 → 2026)** | 100,00 EUR | 26 Jahre | 172,70 EUR | 57,90 EUR | +72,70% (2,12% p. a.) | Index 76,2 → 131,6 |
| **Eurozone HVPI (2015 → 2026)** | 50.000 EUR | 11 Jahre | 65.800,00 EUR | 37.993,92 EUR | +31,60% (2,53% p. a.) | Index 100,0 → 131,6 |
| **Schweiz BFS LIK (2000 → 2026)** | 100,00 CHF | 26 Jahre | 118,00 CHF | 84,75 CHF | +18,00% (0,64% p. a.) | Index 92,8 → 109,5 |
| **USA BLS CPI-U (2000 → 2026)** | 100,00 USD | 26 Jahre | 191,52 USD | 52,21 USD | +91,52% (2,53% p. a.) | Index 172,2 → 329,8 |
| **DE Abgeltungsteuer 26,375% (4% nom, 2,5% Inf.)** | 50.000 EUR | 10 Jahre | 66.837,87 EUR (netto) | 52.213,64 EUR | **+0,43% real** (+1,46% vor St.) | Break-even brutto: **3,40%** |

Das deutsche Nachsteuerbeispiel macht die Steuer-Inflations-Schere unmittelbar greifbar: **50.000 EUR** zu **4,0% Bruttozins** wachsen über 10 Jahre brutto auf **74.012,21 EUR** und nach 26,375% Abgeltungsteuer auf **66.837,87 EUR**. Nach Abzug von 2,5% jährlicher Teuerung entspricht das Endvermögen jedoch nur noch **52.213,64 EUR** heutiger Kaufkraft — ein realer Zuwachs von lediglich **2.213,64 EUR** in einem ganzen Jahrzehnt.

## Internationaler Vergleich: Euro, Franken, US-Dollar & Steuersysteme

Ein Blick über Ländergrenzen zeigt, wie stark Währungsstabilität und Kapitalertragsteuern das reale Ergebnis prägen:

- **Euroraum vs. Schweiz (2000–2026):** Während die Verbraucherpreise in der Eurozone um **72,70%** anzogen (und seit 2015 allein um **31,60%**), stieg der Schweizer Landesindex BFS LIK im selben 26-Jahres-Zeitraum um nur **18,00%** — ein historischer Kaufkraftvorteil des Schweizer Frankens.
- **USA (1970–2026):** Der US-Index CPI-U kletterte über 56 Jahre von 38,8 auf 329,8 (+750,00%, 3,90% p. a.), sodass 100 USD von 1970 heute **850,00 USD** entsprechen. Bei 24% US-Steuer und 3,0% Inflation liefert ein 5,0%-Zins nur **0,78% Realrendite** (Break-even **3,95%**).
- **Frankreich & Spanien:** Bei 30% französischer Flat Tax (PFU) und 2,2% Inflation lässt ein 4,0%-Zins **0,59% real** (Break-even **3,14%**); in Spanien (19% IRPF, 2,5% Inflation) bleiben bei 3,5% nominal nur **0,33% real** (Break-even **3,09%**).

Für schnelle Überschlagsrechnungen zur Preisverdopplung und jährlichen Wachstumsraten nutzen Sie ergänzend den [72er-Regel-Rechner](/de/rechner/72er-regel-rechner), den [Zinsrechner](/de/rechner/zinsrechner), den [CAGR-Rechner](/de/rechner/cagr-rechner) und den [ROI-Rechner](/de/rechner/roi-rechner).

## Strategischer Schutz für Ersparnisse, Gehalt & Altersvorsorge

Wer die Inflation systematisch schlagen will, trennt Liquiditätspuffer sauber von langfristigem Produktivkapital:

1. **Zinskonten & Anleihen prüfen:** Vergleichen Sie Verzinsungen oberhalb Ihres Break-even-Niveaus im [Spar-Rechner](/de/rechner/spar-rechner), im [Festgeldrechner](/de/rechner/festgeldrechner) und im [Anleihenrechner](/de/rechner/anleihenrechner).
2. **Reallohn & Haushaltsbudget absichern:** Prüfen Sie Gehaltsanpassungen gegen die kalte Progression mit dem [Gehaltsrechner](/de/rechner/gehaltsrechner), dem [Brutto-Netto-Rechner](/de/rechner/brutto-netto-rechner) und dem [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner), und steuern Sie laufende Kosten im [Budgetrechner](/de/rechner/budgetrechner).
3. **Langfristiger Vermögensaufbau:** Über Zeiträume von 15 bis 30 Jahren übertreffen breit gestreute Kapitalanlagen im [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), im [401(k)-Wachstumsrechner](/de/rechner/401k-wachstumsrechner) und im [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner) dauerhaft die Teuerung. Prüfen Sie Ihre inflationsbereinigte Versorgungslücke im [Rentenrechner](/de/rechner/rentenrechner) und im [FIRE-Rechner für frühe Rente](/de/rechner/fire-rechner-fruhe-rente) sowie Ihre Gesamtbilanz im [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner) und im [Finanzrechner](/de/rechner/finanzrechner).

## Häufig Gestellte Fragen

### Was sind 100 EUR oder 100 CHF aus dem Jahr 2000 im Jahr 2026 wert?

Laut unserer geprüften Eurozone-HVPI-Zeitreihe (Basis 2015 = 100) stieg der Index von 76,2 im Jahr 2000 auf 131,6 im Jahr 2026: Für die Kaufkraft von 100 EUR aus dem Jahr 2000 werden 2026 genau 172,70 EUR benötigt (+72,70 Prozent kumulierte Inflation, 2,12 Prozent pro Jahr und 42,10 Prozent Kaufkraftverlust). In der Schweiz (BFS LIK von 92,8 auf 109,5) stiegen 100 CHF lediglich auf 118,00 CHF (+18,00 Prozent, 0,64 Prozent/Jahr), während 100 US-Dollar auf 191,52 USD kletterten (+91,52 Prozent).

### Wie viel Kaufkraft verlieren 100.000 EUR in 20 Jahren bei 3 Prozent Inflation?

Bei 3,0 Prozent jährlicher Teuerung über 20 Jahre steigt der Preis eines Warenkorbs von 100.000 EUR auf 180.611,12 EUR (+80,61 Prozent). Umgekehrt schrumpfen 100.000 EUR auf einem unverzinsten Girokonto auf nur noch 55.367,58 EUR heutiger Kaufkraft — ein realer Wertverlust von 44.632,42 EUR beziehungsweise 44,63 Prozent.

### Wie berechnet die Fisher-Gleichung den exakten Realzins nach Abgeltungsteuer?

Die deutsche Abgeltungsteuer inklusive Solidaritätszuschlag (26,375 Prozent) belastet den Nominalzins, nicht den inflationsbereinigten Realertrag. Bei 50.000 EUR Anlage zu 4,0 Prozent Nominalzins (2,945 Prozent Netto-Nominalzins nach Steuer) und 2,5 Prozent Inflation ergibt die exakte Fisher-Gleichung nur 0,43 Prozent Realzins pro Jahr. Erst ab 3,40 Prozent Bruttozins erhalten Sie Ihre Kaufkraft real.

### Nach wie vielen Jahren halbiert die Inflation die Kaufkraft des Geldes?

Bei 3,0 Prozent jährlicher Inflation halbiert die exakte logarithmische Zinseszinsrechnung Ihre Kaufkraft — und verdoppelt die Preise — nach genau 23,45 Jahren (die 72er-Regel schätzt 24,0 Jahre). Bei 2,5 Prozent Inflation dauert die Halbierung der Kaufkraft exakt 28,07 Jahre (28,8 Jahre nach der 72er-Regel).

### Wie stark sind die Preise im Euroraum zwischen 2015 und 2026 gestiegen?

Zwischen 2015 (Index 100,0) und 2026 (Index 131,6) kumulierte der harmonisierte Verbraucherpreisindex (HVPI) der Eurozone auf +31,60 Prozent, was einem geometrischen Durchschnitt von 2,53 Prozent pro Jahr entspricht. Ein Betrag von 50.000 EUR aus dem Jahr 2015 entspricht 2026 einer Kaufkraft von 65.800,00 EUR — ein Kaufkraftverlust von 24,01 Prozent.

### Warum überschätzt die einfache Differenz aus Zins minus Inflation den Realzins?

Die Faustformel Nominalzins minus Inflation ignoriert sowohl die Abgeltungsteuer als auch den Zinseszinseffekt im Nenner der Fisher-Gleichung. Bei 50.000 EUR zu 4,0 Prozent über 10 Jahre (26,375 Prozent Steuer, 2,5 Prozent Inflation) wachsen die Einlagen nominal nach Steuer auf 66.837,87 EUR, real bleiben jedoch nur 52.213,64 EUR — also gerade einmal 2.213,64 EUR echter Kaufkraftgewinn.

### Wie hoch muss meine Gehaltserhöhung sein, um die Inflation auszugleichen?

Bei 2,5 Prozent Teuerung benötigt ein Bruttojahresgehalt von 50.000 EUR mindestens eine Steigerung auf 51.250 EUR, um die Brutto-Kaufkraft zu halten (bei 3,0 Prozent auf 100.000 USD wären 103.000 USD nötig). Wegen der kalten Progression im Einkommensteuertarif muss die nominale Gehaltssteigerung für konstantes Nettogehalt meist noch leicht darüber liegen.

### Welche Geldanlagen schützen Vermögen langfristig gegen Kaufkraftverlust?

Für den Notgroschen eignen sich Tagesgeld oder Festgeld oberhalb der individuellen Break-even-Schwelle nach Abgeltungsteuer (3,40 Prozent brutto bei 2,5 Prozent Inflation, jenseits des Sparer-Pauschbetrags von 1.000 EUR). Bei Anlagehorizonten über 10 Jahre bieten breit gestreute Aktien-ETFs, inflationsindexierte Anleihen und Sachwerte die zuverlässigste reale Rendite.
