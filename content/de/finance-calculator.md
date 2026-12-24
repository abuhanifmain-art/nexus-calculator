---
title: "Finanzrechner"
metaTitle: "Finanzrechner 2026 – TVM (FV, PV, PMT, I/Y, N)"
description: "Berechnen Sie alle 5 TVM-Größen: Endwert (FV), Barwert (PV), Rate (PMT), Zinssatz (I/Y) und Laufzeit (N) mit vorschüssig/nachschüssig, Inflation und CSV-Plan."
metaDescription: "Finanzrechner 2026 (TVM): Endwert (FV), Barwert (PV), Rate (PMT), Zinssatz (I/Y) & Laufzeit (N) mit P/Y, C/Y, Effektivzins, Inflation und CSV-Export."
metaKeywords: "finanzrechner 2026, tvm rechner, zeitwert des geldes, endwert berechnen, barwert formel, ratenrechner, zinssatz berechnen"
faqs:
  - question: "Welche fünf finanzmathematischen Größen löst dieser TVM-Finanzrechner?"
    answer: "Sie können jede der fünf Kernvariablen des Zeitwerts des Geldes (TVM) berechnen: Endwert (FV), periodische Rate (PMT), jährlicher Nominalzins (I/Y), Laufzeit in Perioden (N) und Barwert (PV). Geben Sie vier bekannte Werte ein und wählen Sie den Tab der gesuchten fünften Größe."
  - question: "Warum werden Einlagen und Kreditraten mit negativem Vorzeichen (−) eingegeben?"
    answer: "Nach der internationalen Cashflow-Konvention (TI BA II Plus, HP 12C, Excel) sind Zahlungsabflüsse aus Ihrer Sicht negativ (−), während Zuflüsse (Kreditauszahlung oder Auszahlung eines Endkapitals) positiv (+) eingegeben werden."
  - question: "Welchen Unterschied macht nachschüssige (END) gegenüber vorschüssiger (BGN) Zahlung?"
    answer: "Nachschüssige Zahlungen (END) erfolgen am Periodenende (Standard für Kredite und Baufinanzierungen). Vorschüssige Zahlungen (BGN) erfolgen am Periodenbeginn (Miete, Leasing, Sparpläne zum 1.) und bringen eine volle Zinsperiode extra: Bei 10.000 € Start + 200 €/Monat zu 6 % über 15 Jahre steigt der Endwert von 82.704,68 € auf 82.995,50 € (+290,82 €)."
  - question: "Wie berücksichtigt der Rechner abweichende Zahlungs- (P/Y) und Zinsperioden (C/Y)?"
    answer: "Weichen Zahlungsfrequenz (P/Y) und Verzinsungsintervall (C/Y) voneinander ab, rechnet die Engine automatisch den exakten Periodenzins r = (1 + I/Y / C/Y)^(C/Y / P/Y) − 1 sowie den effektiven Jahreszins (EAR) aus."
  - question: "Wie ermittelt der Finanzrechner den Zinssatz (I/Y) bei laufenden Raten?"
    answer: "Bei PMT = 0 liefert die Wurzelformel eine geschlossene Lösung. Bei laufenden Raten entsteht ein Polynom N-ten Grades, das unsere Engine per analytischem Newton-Raphson-Verfahren kombiniert mit eingegrenzter Bisektion auf über 12 Nachkommastellen löst."
  - question: "Zeigt der Finanzrechner auch die reale Kaufkraft nach Inflation an?"
    answer: "Ja. Tragen Sie eine jährliche Inflationsrate ein, um das nominale Endkapital auf heutige Euro abzuzinsen. Bei 82.704,68 € nach 15 Jahren und 2,0 % Inflation beträgt die reale Kaufkraft 61.450,79 €."
  - question: "Kann ich damit auch Baufinanzierungen und Autokredite kalkulieren?"
    answer: "Ja. Geben Sie den Kreditbetrag als positiven Barwert (PV), FV = 0, die Laufzeit in Monaten (N) und den Sollzins (I/Y) ein und wählen Sie den Tab PMT. Für 35.000 € über 60 Monate zu 5,9 % ergibt sich exakt −675,02 €/Monat (5.501,31 € Gesamtzinsen)."
  - question: "Welche Steuerregeln gelten im DACH-Raum für langfristige Kapitalerträge?"
    answer: "In Deutschland gilt oberhalb des Sparer-Pauschbetrags (1.000 € / 2.000 € gemeinsam) die Abgeltungssteuer von 26,375 % inkl. SolZ; in Österreich 25 % bzw. 27,5 % KESt; in der Schweiz werden Zinsen als Einkommen besteuert, während private Kursgewinne in der Regel steuerfrei bleiben."
---

Ein Euro heute ist mehr wert als ein Euro in zehn Jahren — genau dieses Prinzip des **Zeitwerts des Geldes (TVM)** verbindet jede Kredit-, Sparplan-, Anleihen- und Vorsorgerechnung über fünf Größen: **`FV`**, **`PV`**, **`PMT`**, **`I/Y`** und **`N`**. Unser **Finanzrechner (TVM-Studio)** arbeitet mit **TI BA II Plus / HP 12C / Excel-Präzision** über alle fünf Modi, **nachschüssige (`END`)** und **vorschüssige (`BGN`)** Zahlungen, unabhängige **`P/Y` & `C/Y`**-Frequenzen (inklusive stetiger Verzinsung), **Inflationsbereinigung** sowie Jahres- und Periodenpläne als **CSV** (`€`, `CHF`, `$`).

## Einheitliche TVM-Gleichung für alle fünf Berechnungsmodi

Alle fünf Tabs lösen dieselbe exakte finanzmathematische Gleichgewichtsformel mit effektivem Periodenzins $r$ und Zahlungsfaktor $t \in \{0\ (\text{END}), 1\ (\text{BGN})\}$:

$$PV(1 + r)^N + \text{PMT}(1 + r \cdot t)\frac{(1 + r)^N - 1}{r} + FV = 0, \qquad r = \left(1 + \frac{I/Y}{C/Y}\right)^{C/Y / P/Y} - 1$$

Bei stetiger Verzinsung gilt $r = e^{(I/Y)/(P/Y)} - 1$; bei Nullzins ($r = 0$) vereinfacht sich die Formel exakt zu $PV + \text{PMT} \cdot N + FV = 0$.

## Geprüfte Praxisbeispiele über alle 5 TVM-Modi

| Szenario (Modus) | Eingaben (`P/Y = 12`) | Berechnetes Ergebnis | Gesamtzinsen | Effektivzins |
| :--- | :--- | ---: | ---: | :---: |
| **Sparplan 15 J. (`FV`, `END`)** | `N=180`, `6,0%`, `PV=-10.000 €`, `PMT=-200 €`, `2%` Infl. | **+82.704,68 €** *(Real: 61.450,79 €)* | 36.704,68 € | 6,168 % |
| **Sparplan 15 J. (`FV`, `BGN`)** | `N=180`, `6,0%`, `PV=-10.000 €`, `PMT=-200 €`, Monatsanfang | **+82.995,50 €** *(+290,82 €)* | 36.995,50 € | 6,168 % |
| **Altersvorsorge (`FV`)** | `N=240`, `7,2%`, `PV=-25.000 €`, `PMT=-1.000 €`, `2,5%` Infl. | **+638.826,69 €** *(Real: 389.857,37 €)* | 373.826,69 € | 7,442 % |
| **30-J.-Hypothek (`PMT`)** | `N=360`, `6,5%`, `PV=+400.000 €`, `FV=0 €` | **−2.528,27 € / Mon.** | 510.177,95 € | 6,697 % |
| **Autokredit (`PMT`)** | `N=60`, `5,9%`, `PV=+35.000 €`, `FV=0 €` | **−675,02 € / Mon.** | 5.501,31 € | 6,062 % |
| **Zielrendite (`I/Y`)** | `N=180`, `PV=-50.000 €`, `PMT=-500 €`, `FV=+500.000 €` | **11,2353 % p. a.** | 360.000,00 € | 11,832 % |
| **Zeit bis 1 Mio. (`N`)** | `8,0%`, `PV=-50.000 €`, `PMT=-1.500 €`, `FV=+1 Mio. €` | **224,83 Mon. (18,74 J.)** | 612.747,67 € | 8,300 % |
| **Barwert-Abzinsung (`PV`)** | `N=120`, `8,0%`, `PMT=+500 €`, `FV=+100.000 €` | **−86.263,09 €** | 73.736,91 € | 8,300 % |

## Praxistipps für die Finanzplanung im DACH-Raum

- **Vorzeichen konsequent setzen:** Für die Suche nach `I/Y` oder `N` müssen Abflüsse (`−`) und Zuflüsse (`+`) entgegengesetzte Vorzeichen tragen; ein Klick auf **+/−** korrigiert Vorzeichen sofort.
- **Immer nach Effektivzins (`EAR`) vergleichen:** `7,20 %` Nominalzins entsprechen jährlich `7,200 %`, quartalsweise `7,397 %`, monatlich `7,442 %` und stetig `7,466 %` Effektivzins.
- **Steuern & Kosten direkt berücksichtigen:** Für Sparpläne inkl. `26,375 %` Abgeltungssteuer und `1.000 €` Freibetrag nutzen Sie unseren [Sparrechner](/de/rechner/spar-rechner), für unregelmäßige Cashflows den [IRR-Rechner](/de/rechner/irr-rechner).

## Verwandte Finanz-, TVM- und Kreditrechner

Vertiefen Sie Ihre Planung mit unseren spezialisierten Finanzwerkzeugen:

- **TVM & Zinseszins:** [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner) · [Barwertrechner](/de/rechner/barwertrechner) · [Zinseszinsrechner](/de/rechner/zinseszinsrechner) · [Zinsrechner](/de/rechner/zinsrechner) · [Zinssatzrechner](/de/rechner/zinssatzrechner) · [Annuitätenrechner](/de/rechner/annuitaetenrechner)
- **Kredite & Tilgung:** [Zahlungsrechner](/de/rechner/zahlungsrechner) · [Tilgungsrechner](/de/rechner/tilgungsrechner) · [Kreditrechner](/de/rechner/kreditrechner) · [Hypothekenrechner](/de/rechner/hypothekenrechner) · [Autokreditrechner](/de/rechner/autokreditrechner) · [Privatkredit-Rechner](/de/rechner/privatkredit-rechner)
- **Geldanlage & Vorsorge:** [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner) · [IRR-Rechner](/de/rechner/irr-rechner) · [Anleihenrechner](/de/rechner/anleihenrechner) · [Rentenrechner](/de/rechner/rentenrechner) · [Sparrechner](/de/rechner/spar-rechner) · [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner)
- **Inflation, Währung & Budget:** [Inflationsrechner](/de/rechner/inflationsrechner) · [Währungsrechner](/de/rechner/waehrungsrechner) · [Budgetrechner](/de/rechner/budgetrechner) · [Kreditkarten-Abzahlungsrechner](/de/rechner/kreditkarten-abbezahlen)
