---
metaTitle: "Finanzrechner 2026 – TVM (FV, PV, PMT, I/Y, N)"
metaDescription: "Finanzrechner 2026 (TVM): Endwert (FV), Barwert (PV), Rate (PMT), Zinssatz (I/Y) & Laufzeit (N) mit P/Y, C/Y, Effektivzins, Inflation und CSV-Export."
faqs:
  - question: "Welche fünf TVM-Variablen löst ein professioneller Finanzrechner?"
    answer: "Jede Zeitwert-des-Geldes-Aufgabe (TVM) verknüpft fünf Kernvariablen: N (Anzahl der Zahlungsperioden), I/Y (jährlicher Nominalzinssatz), PV (Barwert bzw. Anfangskapital), PMT (konstante periodische Rate) und FV (Endwert bzw. Restschuld). Aus beliebigen vier Vorgaben sowie Zahlungsfrequenz (P/Y), Verzinsungsfrequenz (C/Y) und Zahlungsweise (nachschüssig END oder vorschüssig BGN) berechnet unser Solver die exakte fünfte Größe auf TI-BA-II-Plus- und Excel-Niveau."
  - question: "Warum müssen Auszahlungen negativ und Einzahlungen positiv eingegeben werden?"
    answer: "Professionelle Finanzrechner (HP 12C, TI BA II Plus, Excel) folgen der Cashflow-Vorzeichenkonvention, damit die Barwert- bzw. Endwertgleichung exakt Null ergibt. Geldabflüsse aus Ihrem Vermögen — wie ein Anfangsinvestment (-25.000 EUR) oder eine monatliche Sparrate (-1.000 EUR) — erhalten ein Minus, während Zuflüsse — wie der spätere Endwert (+638.826,69 EUR) oder ein ausgezahlter Kredit (+400.000 EUR) — positiv eingegeben werden."
  - question: "Auf welchen Endwert wachsen 25.000 EUR plus 1.000 EUR monatlich in 20 Jahren bei 7,2 Prozent?"
    answer: "Mit N = 240 Monaten, I/Y = 7,2 Prozent (7,442 Prozent Effektivzins p. a.), PV = -25.000 EUR und PMT = -1.000 EUR (nachschüssig END) ergibt sich ein exakter Endwert von 638.826,69 EUR. Davon stammen 265.000 EUR aus eigenen Einzahlungen und 373.826,69 EUR aus Zinseszins — real nach 2,5 Prozent Inflation entspricht das 389.857,37 EUR Kaufkraft."
  - question: "Worin besteht der Unterschied zwischen nachschüssiger (END) und vorschüssiger (BGN) Zahlungsweise?"
    answer: "Nachschüssige Zahlungen (END) erfolgen am Periodenende und sind Standard bei Annuitätendarlehen, Autokrediten und Anleihen. Vorschüssige Zahlungen (BGN) erfolgen zu Periodenbeginn, typisch bei Mieten, Leasing oder ETF-Sparplänen am Monatsersten. Der Wechsel unseres 20-Jahres-Sparplans von END auf BGN schenkt jeder Rate einen zusätzlichen Zinsmonat und erhöht den Endwert um 3.202,57 EUR auf 642.029,26 EUR."
  - question: "Wie berechnet der Finanzrechner den erforderlichen Zinssatz (I/Y) bei gleichzeitigem PV und PMT?"
    answer: "Sobald Anfangskapital (PV) und laufende Raten (PMT) kombiniert werden, existiert keine geschlossene algebraische Formel für I/Y. Unsere Engine löst die exakte Wurzel numerisch über abgesichertes Newton-Raphson-Verfahren samt Bisektion: Um 50.000 EUR plus 500 EUR monatlich in 15 Jahren (N = 180) auf 500.000 EUR zu steigern, ist exakt ein Nominalzins von 11,2353 Prozent (11,832 Prozent effektiv) nötig."
  - question: "Wie funktioniert die Trennung zwischen Zahlungsfrequenz (P/Y) und Verzinsungsfrequenz (C/Y)?"
    answer: "Während Standardkredite P/Y = 12 und C/Y = 12 gleichsetzen, verzinsen kanadische Hypotheken halbjährlich (C/Y = 2) bei monatlicher Rate (P/Y = 12), und quantitative Finanzmodelle nutzen stetige Verzinsung. Unsere Engine rechnet jede Kombination exakt in den periodischen Effektivzins um: 10.000 EUR zu 6,0 Prozent stetig verzinst wachsen in 10 Jahren auf 18.221,19 EUR (6,184 Prozent Effektivzins)."
  - question: "Wie lange dauert es mit 50.000 EUR Startkapital und 1.500 EUR Sparrate bei 8 Prozent bis zur Million?"
    answer: "Löst man nach N mit PV = -50.000 EUR, PMT = -1.500 EUR, FV = +1.000.000 EUR und I/Y = 8,0 Prozent (monatliche Verzinsung, 8,300 Prozent effektiv), erreicht das Depot exakt nach 224,83 Monaten beziehungsweise 18,74 Jahren eine Million. Eigene Einzahlungen machen 387.252,33 EUR aus, Zinseszinsen liefern 612.747,67 EUR."
  - question: "Eignet sich ein TVM-Finanzrechner für Immobilienkredite, Autokredite und Barwertanalysen?"
    answer: "Ja. Mit PV = +400.000 EUR, N = 360 Monaten, I/Y = 6,5 Prozent und FV = 0 liegt die monatliche Kreditrate bei exakt -2.528,27 EUR (510.177,95 EUR Gesamtzinsen). Bei 35.000 EUR Autokredit über 60 Monate zu 5,9 Prozent beträgt die Rate -675,02 EUR (5.501,31 EUR Zinsen). Und für 500 EUR monatliche Rente plus 100.000 EUR Endzahlung nach 10 Jahren bei 8 Prozent liegt der Barwert exakt bei -86.263,09 EUR."
---

# Finanzrechner (2026): Professioneller TVM-Solver für Endwert (FV), Barwert (PV), Rate (PMT), Zinssatz (I/Y) & Laufzeit (N)

Das Prinzip des **Zeitwerts des Geldes (Time Value of Money, TVM)** bildet das mathematische Rückgrat jeder Finanzentscheidung — von Immobilienfinanzierungen und Ratenkrediten über ETF-Sparpläne bis hin zu Anleihebewertungen und Rentenbarwerten. Ein heute verfügbarer Euro ist mehr wert als ein erst in zwanzig Jahren fälliger Euro, weil er sofort Zinseszinsen erwirtschaften und inflationsbedingten Kaufkraftverlust ausgleichen kann.

Dieser Finanzrechner 2026 bietet vollständige **TI-BA-II-Plus-**, **HP-12C-** und **Excel-Parität (`ZW`, `BW`, `RMZ`, `ZZR`, `ZINS`)** in einer reinen TypeScript-Engine mit doppelter Genauigkeit. Sie können Zahlungsfrequenz (**P/Y**) und Zinsperiode (**C/Y**, bis hin zur stetigen Verzinsung) getrennt einstellen, zwischen nachschüssiger (**END**) und vorschüssiger (**BGN**) Zahlungsweise wechseln, die inflationsbereinigte reale Kaufkraft ablesen und vollständige Jahres- oder Periodenpläne als CSV exportieren. Verbinden Sie den TVM-Solver mit dem [Zinseszinsrechner](/de/rechner/zinseszinsrechner) und dem [Tilgungsrechner](/de/rechner/tilgungsrechner) für eine lückenlose Cashflow-Prüfung.

## Zentrale TVM-Finanzgleichung

Alle fünf Größen der Finanzmathematik folgen einer einzigen geschlossenen Bilanzgleichung, wobei **r** den effektiven Periodenzinssatz je Zahlungsintervall bezeichnet und **k = 0** für nachschüssige Zahlungen (**END**) beziehungsweise **k = 1** für vorschüssige Zahlungen (**BGN**) gilt:

$$PV(1+r)^N + PMT \cdot \frac{(1+r)^N - 1}{r}(1 + r \cdot k) + FV = 0$$

Für **FV**, **PV**, **PMT** und **N** löst die Engine analytisch exakt inklusive Sonderfallschutz bei Nullzins (`r = 0`). Beim Auflösen nach dem Nominalzinssatz **I/Y** mit gleichzeitigem Anfangskapital und laufender Rate kombiniert der Algorithmus abgesicherte Newton-Raphson-Schritte mit Intervallbisektion bis zur vollen Maschinenpräzision. Für spezialisierte Einzelanalysen stehen außerdem der [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), der [Barwertrechner](/de/rechner/barwertrechner) und der [Zinssatzrechner](/de/rechner/zinssatzrechner) bereit.

## Verifizierte 2026-Rechenbeispiele über Alle Fünf TVM-Modi

Die folgende Tabelle dokumentiert direkt geprüfte Ergebnisse unserer 2026-TVM-Engine für alle sechs Standardprofile sowie die stetige Verzinsung:

| Geprüftes 2026-Szenario | Zielgröße | Eingaben (`N`, `I/Y`, `PV`, `PMT`, `FV`, Modus) | Exaktes Ergebnis | Effektivzins (EAR) | Gesamtzinsen / Ertrag | Realwert / Vergleich |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| **Altersvorsorge (END)** | `FV` | `N=240`, `7,2%`, `PV=-25.000`, `PMT=-1.000` | **+638.826,69** | 7,442% | +373.826,69 | Real (2,5% Inf.): **389.857,37** |
| **Altersvorsorge (BGN)** | `FV` | `N=240`, `7,2%`, `PV=-25.000`, `PMT=-1.000` (`BGN`) | **+642.029,26** | 7,442% | +377.029,26 | +3.202,57 Vorschüssig-Vorteil |
| **30-Jahres-Baufinanzierung** | `PMT` | `N=360`, `6,5%`, `PV=+400.000`, `FV=0` | **-2.528,27/Mon.** | 6,697% | 510.177,95 | Bei 300.000: -1.896,20/Mon. |
| **5-Jahres-Autofinanzierung** | `PMT` | `N=60`, `5,9%`, `PV=+35.000`, `FV=0` | **-675,02/Mon.** | 6,062% | 5.501,31 | Rückzahlung: 40.501,31 |
| **Erforderliche Rendite** | `I/Y` | `N=180`, `PV=-50.000`, `PMT=-500`, `FV=+500.000` | **11,2353% nom.** | 11,832% | +360.000,00 | Verdopplung 10 J.: **6,9515%** |
| **Weg zur Million** | `N` | `I/Y=8,0%`, `PV=-50.000`, `PMT=-1.500`, `FV=+1.000.000` | **224,83 M. (18,74 J.)** | 8,300% | +612.747,67 | 10k+500/M→100k: **9,50 J.** |
| **Barwert / Kapitalwert** | `PV` | `N=120`, `I/Y=8,0%`, `PMT=+500`, `FV=+100.000` | **-86.263,09** | 8,300% | +73.736,91 | Exakter Barwert-Bedarf |
| **Stetige Verzinsung** | `FV` | `N=10`, `I/Y=6,0%`, `PV=-10.000`, `P/Y=1`, `C/Y=stetig` | **+18.221,19** | 6,184% | +8.221,19 | Exaktes `e^(0,6)`-Wachstum |

Zwei zentrale Praxiserkenntnisse stechen sofort ins Auge:
1. **Der Vorschüssigkeits-Bonus (`BGN` vs. `END`):** Wer seine Sparrate von 1.000 EUR über 20 Jahre jeweils am Monatsersten statt am Monatsende anlegt, gewinnt bei 7,2% Nominalzins ohne einen einzigen Euro Mehreinsatz genau **+3.202,57 EUR** (**642.029,26 EUR** statt **638.826,69 EUR**).
2. **Kaufkraft-Realitätscheck:** Bei 2,5% jährlicher Inflation entspricht der nominale Endwert von **638.826,69 EUR** nach 20 Jahren nur noch **389.857,37 EUR** heutiger Kaufkraft — detailliert prüfbar im [Inflationsrechner](/de/rechner/inflationsrechner) und im [Einfachen Zinsrechner](/de/rechner/einfacher-zinsrechner).

## Cashflow-Vorzeichenlogik & Typische TVM-Fehlerquellen

Die häufigste Ursache für Fehlermeldungen (`SIGN_CONFLICT`) auf Finanzrechnern ist die Eingabe aller Zahlen mit positivem Vorzeichen. Bleiben Sie konsequent bei Ihrer eigenen Kontoperspektive:

- **Vermögensaufbau:** Anfangseinlage (`PV`) und laufende Sparraten (`PMT`) fließen ab (**negativ**); das spätere Endvermögen (`FV`) fließt zu (**positiv**).
- **Kreditaufnahme:** Der ausgezahlte Kreditbetrag (`PV`) ist ein Zufluss (**positiv**); Monatsraten (`PMT`) und eine eventuelle Schlussrate (`FV`) sind Abflüsse (**negativ**).
- **Nominalzins vs. Effektivzins (EAR):** Ein 6,5%-Darlehen mit monatlicher Verrechnung entspricht effektiv **6,697% p. a.**, und 6,0% stetig verzinst entsprechen **6,184% p. a.**

Zur genauen Kontrolle von Effektivzinsen, geometrischen Wachstumsraten und internem Zinsfuß ergänzen der [Effektivzins-Rechner](/de/rechner/effektivzins-rechner), der [Zinsrechner](/de/rechner/zinsrechner), der [CAGR-Rechner](/de/rechner/cagr-rechner), der [ROI-Rechner](/de/rechner/roi-rechner), der [IRR-Rechner](/de/rechner/irr-rechner) und der [72er-Regel-Rechner](/de/rechner/72er-regel-rechner) Ihre TVM-Berechnungen.

## Von der TVM-Basis zu Krediten, Anleihen & Ruhestandsplanung

Aufbauend auf den gelösten TVM-Parametern vertiefen spezialisierte Werkzeuge Ihre Finanzplanung:

1. **Kredit- und Baufinanzierung:** Überführen Sie berechnete Raten (`PMT`) in detaillierte Sondertilgungs- und Restschuldpläne mit dem [Zahlungsrechner](/de/rechner/zahlungsrechner), dem [Kreditrechner](/de/rechner/kreditrechner) und dem [Hypothekenrechner](/de/rechner/hypothekenrechner).
2. **Anleihen & Rentenzahlungen:** Bewerten Sie Kuponanleihen inklusive Duration im [Anleihenrechner](/de/rechner/anleihenrechner) oder simulieren Sie Kapitalverrentungen mit dem [Annuitätenrechner](/de/rechner/annuitaetenrechner) und dem [Rentenauszahlungsrechner](/de/rechner/rentenauszahlungsrechner).
3. **Langfristiger Vermögensaufbau:** Verbinden Sie regelmäßige Einzahlungen und Ruhestandsentnahmen im [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), im [Spar-Rechner](/de/rechner/spar-rechner) und im [Rentenrechner](/de/rechner/rentenrechner).

## Häufig Gestellte Fragen

### Welche fünf TVM-Variablen löst ein professioneller Finanzrechner?

Jede Zeitwert-des-Geldes-Aufgabe (TVM) verknüpft fünf Kernvariablen: N (Anzahl der Zahlungsperioden), I/Y (jährlicher Nominalzinssatz), PV (Barwert bzw. Anfangskapital), PMT (konstante periodische Rate) und FV (Endwert bzw. Restschuld). Aus beliebigen vier Vorgaben sowie Zahlungsfrequenz (P/Y), Verzinsungsfrequenz (C/Y) und Zahlungsweise (nachschüssig END oder vorschüssig BGN) berechnet unser Solver die exakte fünfte Größe auf TI-BA-II-Plus- und Excel-Niveau.

### Warum müssen Auszahlungen negativ und Einzahlungen positiv eingegeben werden?

Professionelle Finanzrechner (HP 12C, TI BA II Plus, Excel) folgen der Cashflow-Vorzeichenkonvention, damit die Barwert- bzw. Endwertgleichung exakt Null ergibt. Geldabflüsse aus Ihrem Vermögen — wie ein Anfangsinvestment (-25.000 EUR) oder eine monatliche Sparrate (-1.000 EUR) — erhalten ein Minus, während Zuflüsse — wie der spätere Endwert (+638.826,69 EUR) oder ein ausgezahlter Kredit (+400.000 EUR) — positiv eingegeben werden.

### Auf welchen Endwert wachsen 25.000 EUR plus 1.000 EUR monatlich in 20 Jahren bei 7,2 Prozent?

Mit N = 240 Monaten, I/Y = 7,2 Prozent (7,442 Prozent Effektivzins p. a.), PV = -25.000 EUR und PMT = -1.000 EUR (nachschüssig END) ergibt sich ein exakter Endwert von 638.826,69 EUR. Davon stammen 265.000 EUR aus eigenen Einzahlungen und 373.826,69 EUR aus Zinseszins — real nach 2,5 Prozent Inflation entspricht das 389.857,37 EUR Kaufkraft.

### Worin besteht der Unterschied zwischen nachschüssiger (END) und vorschüssiger (BGN) Zahlungsweise?

Nachschüssige Zahlungen (END) erfolgen am Periodenende und sind Standard bei Annuitätendarlehen, Autokrediten und Anleihen. Vorschüssige Zahlungen (BGN) erfolgen zu Periodenbeginn, typisch bei Mieten, Leasing oder ETF-Sparplänen am Monatsersten. Der Wechsel unseres 20-Jahres-Sparplans von END auf BGN schenkt jeder Rate einen zusätzlichen Zinsmonat und erhöht den Endwert um 3.202,57 EUR auf 642.029,26 EUR.

### Wie berechnet der Finanzrechner den erforderlichen Zinssatz (I/Y) bei gleichzeitigem PV und PMT?

Sobald Anfangskapital (PV) und laufende Raten (PMT) kombiniert werden, existiert keine geschlossene algebraische Formel für I/Y. Unsere Engine löst die exakte Wurzel numerisch über abgesichertes Newton-Raphson-Verfahren samt Bisektion: Um 50.000 EUR plus 500 EUR monatlich in 15 Jahren (N = 180) auf 500.000 EUR zu steigern, ist exakt ein Nominalzins von 11,2353 Prozent (11,832 Prozent effektiv) nötig.

### Wie funktioniert die Trennung zwischen Zahlungsfrequenz (P/Y) und Verzinsungsfrequenz (C/Y)?

Während Standardkredite P/Y = 12 und C/Y = 12 gleichsetzen, verzinsen kanadische Hypotheken halbjährlich (C/Y = 2) bei monatlicher Rate (P/Y = 12), und quantitative Finanzmodelle nutzen stetige Verzinsung. Unsere Engine rechnet jede Kombination exakt in den periodischen Effektivzins um: 10.000 EUR zu 6,0 Prozent stetig verzinst wachsen in 10 Jahren auf 18.221,19 EUR (6,184 Prozent Effektivzins).

### Wie lange dauert es mit 50.000 EUR Startkapital und 1.500 EUR Sparrate bei 8 Prozent bis zur Million?

Löst man nach N mit PV = -50.000 EUR, PMT = -1.500 EUR, FV = +1.000.000 EUR und I/Y = 8,0 Prozent (monatliche Verzinsung, 8,300 Prozent effektiv), erreicht das Depot exakt nach 224,83 Monaten beziehungsweise 18,74 Jahren eine Million. Eigene Einzahlungen machen 387.252,33 EUR aus, Zinseszinsen liefern 612.747,67 EUR.

### Eignet sich ein TVM-Finanzrechner für Immobilienkredite, Autokredite und Barwertanalysen?

Ja. Mit PV = +400.000 EUR, N = 360 Monaten, I/Y = 6,5 Prozent und FV = 0 liegt die monatliche Kreditrate bei exakt -2.528,27 EUR (510.177,95 EUR Gesamtzinsen). Bei 35.000 EUR Autokredit über 60 Monate zu 5,9 Prozent beträgt die Rate -675,02 EUR (5.501,31 EUR Zinsen). Und für 500 EUR monatliche Rente plus 100.000 EUR Endzahlung nach 10 Jahren bei 8 Prozent liegt der Barwert exakt bei -86.263,09 EUR.
