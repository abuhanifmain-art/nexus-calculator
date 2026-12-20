---
title: "Hypothekentilgungs-Rechner"
metaTitle: "Hypothekentilgungs-Rechner 2026 – Tilgungsplan"
description: "Berechnen Sie Monatsrate, kompletten Tilgungsplan, anfängliche Tilgung %, jährliche Sondertilgungen, Restschuld nach Zinsbindung und Anschlusszins-Risiko."
metaDescription: "Hypothekentilgungs-Rechner 2026: Tilgungsplan monatlich/jährlich, anfängliche Tilgung %, Sondertilgung, Restschuld nach 10/15 Jahren Zinsbindung & CSV."
metaKeywords: "hypothekentilgungs-rechner 2026, tilgungsplan baufinanzierung, restschuld berechnen, anfängliche tilgung prozent, sondertilgung rechner, annuitätendarlehen, § 489 bgb"
faqs:
  - question: "Warum steigt der Tilgungsanteil bei einer gleichbleibenden Monatsrate jeden Monat an?"
    answer: "Beim Annuitätendarlehen werden Zinsen stets nur auf die aktuelle Restschuld berechnet. Da jeder Monat die Restschuld verkleinert, sinkt der Zinsanteil kontinuierlich und die ersparten Zinsen fließen automatisch eins zu eins in die höhere Tilgung."
  - question: "Welche anfängliche Tilgung ist bei einer Baufinanzierung 2026 empfehlenswert?"
    answer: "Im DACH-Raum empfehlen Finanzierungsberater mindestens 2,00 % bis 3,00 % anfängliche Tilgung p. a. Bei 350.000 € zu 3,60 % Sollzins senkt der Sprung von 2 % auf 3 % Tilgung die Restschuld nach 10 Jahren von 265.891,66 € auf 223.837,49 € und spart über die gesamte Laufzeit rund 54.725 € Zinsen."
  - question: "Was passiert am Ende einer 10-jährigen Sollzinsbindung mit der Restschuld?"
    answer: "Über die am Ende der Zinsbindung verbleibende Restschuld schließen Sie eine Anschlussfinanzierung ab (Prolongation, Umschuldung oder Forward-Darlehen). Prüfen Sie im Rechner direkt unser Zinsbindung & Anschlusszins-Check-Feld, wie stark ein Zinsanstieg auf 5,50 % Ihre Monatsrate anheben würde."
  - question: "Wann gilt das gesetzliche Sonderkündigungsrecht nach § 489 BGB?"
    answer: "In Deutschland dürfen Darlehensnehmer jeden Immobilienkredit mit mehr als 10 Jahren Zinsbindung nach § 489 Abs. 1 Nr. 2 BGB exakt 10 Jahre nach Vollauszahlung mit 6 Monaten Frist ohne Vorfälligkeitsentschädigung ganz oder teilweise kündigen."
  - question: "Wie stark verkürzen jährliche Sondertilgungen (z. B. 5 % p. a.) den Tilgungsplan?"
    answer: "Jede Sondertilgung mindert sofort die Restschuld und spart über alle verbleibenden Jahre Zinseszinsen auf diesen Betrag. Tragen Sie im Feld Sondertilgung / Jahr oder Einmal-Sondertilgung Ihren Betrag ein, um exakte Zinsersparnis und verkürzte Laufzeit abzulesen."
  - question: "Kann ich im Rechner zwischen deutscher Tilgung % und fester Laufzeit (Volltilger) wechseln?"
    answer: "Ja. Über den Umschalter Tilgung % / Laufzeit berechnen Sie sowohl klassische deutsche Annuitätendarlehen über den anfänglichen Tilgungssatz (1 %–15 %) als auch Volltilgerdarlehen über 15, 20, 25 oder 30 Jahre."
  - question: "Wie unterscheidet sich die kanadische oder US-Hypothek vom deutschen Annuitätendarlehen?"
    answer: "Deutschland, Österreich und die USA berechnen Monatszinsen als Sollzins / 12, während Kanada halbjährliche Kapitalisierung vorschreibt. Im Gegensatz zu 30-jährigen US-Festzinsen sind im DACH-Raum 10- bis 15-jährige Zinsbindungen mit Restschuld üblich."
  - question: "Kann ich den monatlichen und jährlichen Tilgungsplan als CSV für Excel herunterladen?"
    answer: "Ja. Im Reiter Tabelle & CSV wechseln Sie zwischen Jahres- und Monatsansicht und exportieren den vollständigen Tilgungsplan inklusive Zinsen, Tilgung, Sondertilgung, Restschuld und LTV als CSV-Datei."
---

Im deutschsprachigen Raum erfolgt die Baufinanzierung überwiegend als **Annuitätendarlehen** mit gebundenem Sollzinssatz über 10, 15 oder 20 Jahre. Obwohl Ihre monatliche Kreditrate während der gesamten Zinsbindung konstant bleibt, verschiebt sich das Verhältnis zwischen **Zinsen und Tilgung** mit jedem Monat spürbar.

Unser **Hypothekentilgungs-Rechner 2026** unterstützt nativ sowohl den **deutschen Modus `Tilgung %`** (anfänglicher Tilgungssatz) als auch **feste Volltilger-Laufzeiten (`15–30` Jahre)**, berechnet **jährliche und einmalige Sondertilgungen**, weist die exakte **Restschuld nach 10 oder 15 Jahren Zinsbindung** samt **Anschlusszins-Stresstest** aus und exportiert Jahres- sowie Monatstilgungspläne als CSV.

## Formeln für Annuitätendarlehen, Restschuld & Gesamtlaufzeit

Mit Darlehensbetrag $K_0$, Sollzins $p$ (`% p. a.`), anfänglicher Tilgung $t_0$ (`% p. a.`) und Monatszins $i = p / 1.200$:

```text
Monatsrate (Tilgung %):   R   = K₀ × (p + t₀) / 1.200
Monatsrate (Volltilger):  R   = K₀ × [ i(1 + i)^n ] / [ (1 + i)^n - 1 ]
Restschuld nach m Mon.:   K_m = K₀ × (1 + i)^m  -  R × [ ((1 + i)^m - 1) / i ]
```

Für ergänzende Berechnungen rund um Immobilienkauf und Umschuldung nutzen Sie unseren [Hypothekenrechner](/de/rechner/hypothekenrechner), [Tilgungsrechner](/de/rechner/tilgungsrechner) und [Hypothek-Umschulden-Rechner](/de/rechner/hypothek-umschulden-rechner).

## Verifiziertes Rechenbeispiel: 350.000 € zu 3,60 % Sollzins & 2,00 % Tilgung

Für ein typisches deutsches Annuitätendarlehen über **350.000,00 €** (`437.500 €` Immobilienwert / `80 %` LTV) mit **3,60 % Sollzins** (`i = 0,003`) und **2,00 % anfänglicher Tilgung** bei **10 Jahren Zinsbindung (`120` Monate)**:

1. **Konstante Monatsrate (`R`):** `350.000 € × (3,60 + 2,00) / 1.200 =` **`1.633,33 €/Monat`**.
2. **Startmonat 1:** `1.050,00 €` Zinsen (`64,3 %`) + `583,33 €` Tilgung (`35,7 %`) → Restschuld `349.416,67 €`.
3. **Bilanz nach 10 Jahren Sollzinsbindung (Monat `120`):**
   - **Verbleibende Restschuld:** **`265.891,66 €`** (getilgt: `84.108,34 €`; gezahlte Zinsen: **`111.891,66 €`**).
   - **Anschlusszins-Stresstest bei `5,50 %`:** Allein die monatliche Zinslast auf die Restschuld steigt auf **`1.218,67 €`**, und die Anschlussrate für die verbleibende Laufzeit auf **`1.901,32 €/Monat`**.

## Vergleichstabelle: Einfluss der anfänglichen Tilgung (`350.000 €`, `3,60 %` Sollzins)

| Anfängliche Tilgung (`t₀`) | Monatsrate (`R`) | Restschuld nach 10 J. | Restschuld nach 15 J. | Laufzeit (Volltilgung) | Gesamtzinsen |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **1,50 % p. a.** | 1.487,50 € | 286.918,75 € | 245.784,55 € | 34 J. 1 Mon. | 257.698,93 € |
| **2,00 % p. a.** | 1.633,33 € | 265.891,66 € | 211.046,07 € | 28 J. 8 Mon. | 211.411,50 € |
| **3,00 % p. a.** | 1.925,00 € | 223.837,49 € | 141.569,10 € | 22 J. 0 Mon. | 156.685,80 € |
| **4,00 % p. a.** | 2.216,67 € | 181.783,32 € | 72.092,13 € | 17 J. 11 Mon. | 124.970,40 € |

Eine Anhebung der Tilgung von `2,00 %` auf `3,00 %` kostet **291,67 €/Monat** mehr, verkürzt die Entschuldung jedoch um **6 Jahre und 8 Monate** und spart **`54.725,70 €`** Zinsen.

## Verwandte Baufinanzierungs- & Immobilienrechner

- **Baufinanzierung & Tilgung:** [Hypothekenrechner](/de/rechner/hypothekenrechner) · [Tilgungsrechner](/de/rechner/tilgungsrechner) · [Hypotheken-Tilgungsrechner](/de/rechner/hypotheken-tilgungsrechner) · [Hypothek-Umschulden-Rechner](/de/rechner/hypothek-umschulden-rechner) · [15-Jahre-Hypothekenrechner](/de/rechner/15-jahre-hypothekenrechner) · [30-Jahre-Hypothekenrechner](/de/rechner/30-jahre-hypothekenrechner)
- **Spezial- & Auslandskredite:** [FHA-Kredit-Rechner](/de/rechner/fha-kredit-rechner) · [VA-Hypothekenrechner](/de/rechner/va-hypothekenrechner) · [Kanadischer Hypothekenrechner](/de/rechner/kanadischer-hypothekenrechner) · [HELOC-Rechner](/de/rechner/heloc-rechner)
- **Kauf, Eigenkapital & Miete:** [Haus-Erschwinglichkeits-Rechner](/de/rechner/haus-erschwinglichkeits-rechner) · [Anzahlung-Rechner](/de/rechner/anzahlung-rechner) · [Mieten-vs.-Kaufen-Rechner](/de/rechner/mieten-vs-kaufen-rechner) · [Mietrechner](/de/rechner/mietrechner)
- **Zinsen, Schulden & Rücklagen:** [Kreditrechner](/de/rechner/kreditrechner) · [Effektivzins-Rechner](/de/rechner/effektivzins-rechner) · [Zinsrechner](/de/rechner/zinsrechner) · [Schulden-Einkommens-Verhältnis](/de/rechner/schulden-einkommens-verhaeltnis-rechner) · [Budgetrechner](/de/rechner/budgetrechner) · [Tagesgeldrechner](/de/rechner/tagesgeld-zinsrechner)
