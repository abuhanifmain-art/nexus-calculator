---
slug: bond-calculator
title: "Anleihenrechner (2026): Clean/Dirty-Kurs, YTM, Duration & YTC"
metaTitle: "Anleihenrechner 2026: Kurs, YTM, Duration & YTC"
metaDescription: "Anleihenrechner 2026: Berechnen Sie fairen Clean/Dirty-Kurs, YTM, Modified Duration, Konvexität, Stückzinsen, Yield to Call (YTC) & Nettorendite."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "Was unterscheidet Clean Price und Dirty Price bei einer Anleihe?"
    answer: "Der Clean Price ist der an der Börse notierte reine Kurs ohne aufgelaufene Zinsen. Der Dirty Price addiert die seit dem letzten Kupontermin angefallenen Stückzinsen und entspricht dem tatsächlichen Kaufbetrag bei Abrechnung. Bei einer halbjährlichen 5-%-Anleihe (1.000 USD Nennwert) mit Clean Price 925,61 USD und 60 abgelaufenen Tagen betragen die Stückzinsen 8,22 USD und der Dirty Price 933,83 USD."
  - question: "Warum sinken Anleihekurse, wenn das Marktzinsniveau steigt?"
    answer: "Da eine laufende Anleihe einen festen Kupon zahlt, muss ihr Börsenkurs bei steigenden Marktzinsen fallen, bis die abgezinsten künftigen Zahlungen wieder die höhere Marktrendite (YTM) erreichen. Bei einer 5-jährigen Euro-Anleihe mit 3,5 % Kupon und 4,5 % YTM (Modified Duration 4,46, Konvexität 25,03) drückt ein Zinsanstieg von +100 Bp den Kurs um 4,34 %, während ein Rückgang um -100 Bp ihn um 4,59 % hebt."
  - question: "Wie unterscheiden sich Kupon, laufende Verzinsung und Yield to Maturity (YTM)?"
    answer: "Der Kupon bezieht sich auf den Nennwert (3,50 %), während die laufende Verzinsung den Jahreskupon durch den Clean Price teilt (35 / 956,10 = 3,66 %) und Kursgewinne bis zur Rückzahlung ignoriert. Erst die Effektivrendite bis Endfälligkeit (YTM von 4,50 %) berücksichtigt neben den Kupons auch den Rückzahlungsgewinn von 43,90 EUR auf 1.000 EUR Nennwert."
  - question: "Wann müssen Anleger auf Yield to Call (YTC) und Yield to Worst (YTW) achten?"
    answer: "Sobald eine kündbare Anleihe (Callable Bond) über Pari notiert, hat der Emittent einen starken Anreiz zur vorzeitigen Kündigung und günstigeren Refinanzierung. Bei einer 10-jährigen 5-%-Anleihe zum Kurs von 1.068 USD mit Kündigungsrecht nach 5 Jahren zu 100 % sinkt die Rendite von 4,16 % YTM auf 3,51 % YTC – dieser niedrigere Wert ist der maßgebliche Yield to Worst (YTW)."
  - question: "Was bedeuten Macaulay Duration, Modified Duration und DV01?"
    answer: "Die Macaulay Duration gibt die barwertgewichtete durchschnittliche Kapitalbindungsdauer in Jahren an (4,66 Jahre bei der 5-jährigen 3,5-%-Euro-Anleihe oder exakt 10,00 Jahre bei einer 10-jährigen Nullkuponanleihe). Die Modified Duration (4,46) schätzt die prozentuale Kursbewegung je +1 % Zinsänderung, und der DV01 (0,43 EUR je 1.000 EUR Nennwert) beziffert die Kursänderung je Basispunkt."
  - question: "Warum ist positive Konvexität bei Anleihen von Vorteil?"
    answer: "Positive Konvexität sorgt für eine asymmetrische Kursreaktion zugunsten des Anlegers: Bei sinkenden Zinsen steigt der Anleihekurs stärker, als er bei einem gleich großen Zinsanstieg fällt. Bei einem 10-jährigen Zero-Bond (Konvexität 100,18) bringt ein Zinsrückgang von -100 Bp ein Plus von 10,29 %, während ein Anstieg um +100 Bp das Minus auf 9,28 % begrenzt."
  - question: "Wie wirkt sich die deutsche Abgeltungsteuer (26,375 %) auf die Anleiherendite aus?"
    answer: "In Deutschland unterliegen sowohl laufende Kuponzahlungen als auch Kursgewinne bis zur Endfälligkeit oberhalb des Sparer-Pauschbetrags der Abgeltungsteuer inklusive Solidaritätszuschlag (26,375 % ohne Kirchensteuer). Bei einer 5-jährigen Euro-Anleihe mit 4,50 % Brutto-YTM reduziert diese Steuerbelastung die Nachsteuerrendite auf 3,33 %."
  - question: "Wodurch unterscheidet sich ein Zero-Bond von einer klassischen Kuponanleihe?"
    answer: "Eine Nullkuponanleihe (Zero-Bond) schüttet während der Laufzeit keine Zinsen aus, sondern wird mit starkem Abschlag emittiert (625,35 USD je 1.000 USD Nennwert bei 10 Jahren und 4,75 % YTM) und am Laufzeitende zu 100 % getilgt. Dadurch entfällt das Wiederanlagerisiko, doch die Modified Duration von 9,77 verursacht deutlich stärkere Kursschwankungen bei Zinsänderungen."
---

Eine fundierte Bewertung von Staatsanleihen, Pfandbriefen, Unternehmensanleihen oder Kommunalpapieren reicht weit über den bloßen Nominalkupon hinaus. Im Zinsumfeld des Jahres 2026 müssen Privatanleger wie Treasury-Verantwortliche exakt zwischen **Clean Price**, **Dirty Price** (inklusive Stückzinsen), **Yield to Maturity (YTM)**, **Effektivzins (EAY)**, **Modified Duration**, **Konvexität**, **Yield to Worst (YTW)** bei kündbaren Emissionen sowie der **Nettorendite nach Abgeltungsteuer** unterscheiden.

Unser Anleihenrechner arbeitet bidirektional in Echtzeit: Geben Sie eine Ziel-Marktrendite ein, um den fairen Barwertkurs zu ermitteln, oder tragen Sie den aktuellen Börsenkurs ein, um die exakte Effektivrendite numerisch zu lösen – wahlweise für jährliche, halbjährliche, vierteljährliche oder monatliche Kuponzahlungen.

## Barwertformel der Anleihebewertung

Der faire Clean Price einer festverzinslichen Standardanleihe entspricht der Summe aller auf heute abgezinsten künftigen Kuponzahlungen zuzüglich des abgezinsten Rückzahlungsbetrags am Laufzeitende:

$$P = \sum_{t=1}^{N} \frac{C}{(1 + y/m)^t} + \frac{F}{(1 + y/m)^N}$$

Dabei steht `P` für den Clean Price, `C = F × (Kupon / m)` für die periodische Zinszahlung, `F` für den Nennwert (Pari), `y` für die nominale Jahresrendite bis Endfälligkeit (YTM), `m` für die Kuponfrequenz pro Jahr (`1` bei deutschen Bundesanleihen und Eurobonds, `2` bei US-Treasuries und vielen US-Unternehmensanleihen) sowie `N = Restlaufzeit × m` für die Gesamtzahl der Zinsperioden.

Mathematisch handelt es sich um eine klassische Diskontierungsrechnung, die unmittelbar an unseren [Barwertrechner](/de/rechner/barwertrechner), den [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner) und den [IRR-Rechner](/de/rechner/irr-rechner) anknüpft, da die YTM exakt dem internen Zinsfuß bei Halten bis Endfälligkeit und Wiederanlage der Kupons zur gleichen Rendite entspricht.

## Geprüfte 2026-Anleihe-Benchmarks im Vergleich

Die folgende Übersicht zeigt exakt berechnete Ergebnisse unserer Bewertungs-Engine für vier typische Marktprofile auf Basis eines Nennwerts von 1.000 Währungseinheiten:

| Anleiheprofil (Nennwert 1.000) | Kupon / Laufzeit | Clean Price | YTM Nominal (EAY) | Mod. Dur. / Konvexität | Zinsstoß +100 / -100 Bp | Netto-YTM / TEY |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **5J Euro-Anleihe (DE, 26,375 %)** | 3,50 % / 5 Jahre | 956,10 EUR | 4,50 % (4,50 %) | 4,46 / 25,03 | -4,34 % / +4,59 % | 3,33 % / 6,11 % |
| **10J US-Corporate (USD, 24 %)** | 5,00 % / 10 Jahre | 925,61 USD | 6,00 % (6,09 %) | 7,67 / 71,79 | -7,32 % / +8,04 % | 4,59 % / 7,89 % |
| **10J Callable Muni (Call 5J, 32 %)** | 5,00 % / 10 Jahre | 1.068,00 USD | 4,16 % (YTC 3,51 %) | 7,90 / 75,17 | -7,54 % / +8,29 % | 2,62 % / 6,12 % |
| **10J Zero-Bond Strip (USD, 24 %)** | 0,00 % / 10 Jahre | 625,35 USD | 4,75 % (4,81 %) | 9,77 / 100,18 | -9,28 % / +10,29 % | 3,79 % / 6,25 % |

Bei der 5-jährigen Euro-Anleihe mit 3,50 % Jahreskupon und 4,50 % Marktrendite setzt sich der faire Clean Price von **956,10 EUR** aus **153,65 EUR** Barwert der fünf Kuponzahlungen (je 35 EUR) und **802,45 EUR** Barwert der Kapitalrückzahlung zusammen. Bis zur Endfälligkeit kassieren Anleger 175,00 EUR Zinsen plus **43,90 EUR** Kursgewinn bis Pari – insgesamt **218,90 EUR** Bruttoertrag vor Steuern.

## Clean Price, Dirty Price und Stückzinsen

Anleihemärkte stellen Kurse stets als **Clean Price** (ohne Stückzinsen), damit Kurscharts echte Zinsbewegungen abbilden und nicht am Kupontermin künstlich absacken. Wer eine Anleihe zwischen zwei Zinsterminen kauft, erstattet dem Verkäufer jedoch die bis zum Valutatag aufgelaufenen Stückzinsen:

- **Stückzinsformel:** `Stückzinsen = Periodenkupon × (Verstrichene Tage / Tage der Zinsperiode)`.
- **Rechenbeispiel (60 Tage abgelaufen):** Bei der 10-jährigen 5-%-US-Anleihe (25 USD Halbjahreskupon auf 182,5 Tage) und einem Clean Price von 925,61 USD fallen nach 60 Tagen **8,22 USD** Stückzinsen an. Der abzurechnende **Dirty Price** beträgt somit **933,83 USD**.
- **Tiefkurs-Anleihe (45 Tage abgelaufen):** Eine 5-jährige 5-%-Anleihe zum Clean Price von 800,00 USD (YTM 10,21 %, EAY 10,47 %) enthält **6,16 USD** Stückzinsen und kostet **806,16 USD** dirty. Bei der nächsten regulären Kuponzahlung erhält der Käufer den vollen Kupon gutgeschrieben und gleicht die verauslagten Stückzinsen vollständig aus.

Den Unterschied zwischen linearer Stückzinsberechnung und mehrjährigem Zinseszinseffekt prüfen Sie komfortabel mit unserem [Einfachen Zinsrechner](/de/rechner/einfacher-zinsrechner) und dem [Zinseszinsrechner](/de/rechner/zinseszinsrechner).

## Duration, Konvexität und DV01-Risikosteuerung

Um Kursrisiken im Depot bei Leitzinsänderungen von EZB oder Fed präzise zu steuern, kombiniert die professionelle Rentenanalyse drei Kennzahlen:

- **Macaulay Duration:** Gewichtete durchschnittliche Bindungsdauer in Jahren – **4,66 Jahre** bei der 5-jährigen 3,5-%-Euro-Anleihe, **7,90 Jahre** bei der 10-jährigen 5-%-US-Anleihe und exakt **10,00 Jahre** beim 10-jährigen Zero-Bond.
- **Modified Duration und DV01:** Die Modified Duration (`Macaulay / (1 + y/m)`) beziffert die lineare Kurselastizität je Prozentpunkt Zinsänderung. Der **DV01** übersetzt dieses Risiko in Währungseinheiten je Basispunkt (+0,01 %): **0,43 EUR** je 1.000 EUR Nennwert bei der 5-jährigen Euro-Anleihe (43 EUR bei 100.000 EUR Nominale) gegenüber **0,71 USD** beim 10-jährigen Corporate Bond.
- **Schutzwirkung positiver Konvexität:** Da die Preis-Rendite-Kurve gekrümmt verläuft, fallen Kursverluste bei Zinsanstiegen milder aus als Kursgewinne bei Zinssenkungen. Beim 10-jährigen Zero-Bond (Konvexität 100,18) stehen **+10,29 %** Kursgewinn bei -100 Bp lediglich **-9,28 %** Verlust bei +100 Bp gegenüber.

## Kündbare Anleihen (YTC/YTW) und Abgeltungsteuer

Zwei Fallstricke kosten Rentenanleger im Alltag regelmäßig wertvolle Renditepunkte:

- **Kündigungsrisiko (Callable Bonds):** Notiert eine 5-%-Anleihe deutlich über Pari bei **1.068 USD** und darf der Emittent nach 5 Jahren zu 100 % kündigen, bricht die tatsächliche Rendite bei vorzeitiger Tilgung von 4,16 % YTM auf **3,51 % YTC** ein. Institutionelle Investoren bewerten kündbare Papiere daher zwingend anhand des **Yield to Worst (YTW)**.
- **Steuerlast und Alternativen im Zinsvergleich:** In Deutschland mindert die Abgeltungsteuer zuzüglich Solidaritätszuschlag (26,375 %) die Bruttorendite der 5-jährigen Euro-Anleihe von 4,50 % auf **3,33 % netto**; in der Schweiz können Privatanleger dagegen steuerfreie Kursgewinne bei Diskontanleihen gezielt prüfen. Vergleichen Sie Ihre Nettorendite mit Bankeinlagen und Steuereffekten über unseren [Festgeldrechner](/de/rechner/festgeldrechner), den [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner), den [Spar-Rechner](/de/rechner/spar-rechner) und den [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner).

## Anleihen strategisch im Depot 2026 einsetzen

Eine gestaffelte Anleiheleiter (z. B. Fälligkeiten über 2, 4, 6, 8 und 10 Jahre) glättet sowohl Kursrisiken als auch das Wiederanlagerisiko auslaufender Tranchen:

- **Realrendite und Vermögensaufbau:** Prüfen Sie Kaufkraftverlust, jährliche Wachstumsraten und Verdopplungszeiträume mit dem [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), dem [CAGR-Rechner](/de/rechner/cagr-rechner), dem [ROI-Rechner](/de/rechner/roi-rechner), dem [72er-Regel-Rechner](/de/rechner/72er-regel-rechner) und dem [Inflationsrechner](/de/rechner/inflationsrechner).
- **Zinsvergleiche und Finanzmathematik:** Ermitteln Sie implizite Effektivsätze und Cashflow-Szenarien über unseren [Zinssatzrechner](/de/rechner/zinssatzrechner) und den [Finanzrechner](/de/rechner/finanzrechner).
- **Altersvorsorge und Entnahmepläne:** Verbinden Sie festverzinsliche Bausteine mit langfristigen Auszahlungs- und Vorsorgestrategien im [Rentenrechner](/de/rechner/rentenrechner), [Annuitätenrechner](/de/rechner/annuitaetenrechner), [Rentenauszahlungsrechner](/de/rechner/rentenauszahlungsrechner), [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner), [401(k)-Wachstumsrechner](/de/rechner/401k-wachstumsrechner) und [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner).

## Häufig Gestellte Fragen

### Was unterscheidet Clean Price und Dirty Price bei einer Anleihe?

Der Clean Price ist der an der Börse notierte reine Kurs ohne aufgelaufene Zinsen. Der Dirty Price addiert die seit dem letzten Kupontermin angefallenen Stückzinsen und entspricht dem tatsächlichen Kaufbetrag bei Abrechnung. Bei einer halbjährlichen 5-%-Anleihe (1.000 USD Nennwert) mit Clean Price 925,61 USD und 60 abgelaufenen Tagen betragen die Stückzinsen 8,22 USD und der Dirty Price 933,83 USD.

### Warum sinken Anleihekurse, wenn das Marktzinsniveau steigt?

Da eine laufende Anleihe einen festen Kupon zahlt, muss ihr Börsenkurs bei steigenden Marktzinsen fallen, bis die abgezinsten künftigen Zahlungen wieder die höhere Marktrendite (YTM) erreichen. Bei einer 5-jährigen Euro-Anleihe mit 3,5 % Kupon und 4,5 % YTM (Modified Duration 4,46, Konvexität 25,03) drückt ein Zinsanstieg von +100 Bp den Kurs um 4,34 %, während ein Rückgang um -100 Bp ihn um 4,59 % hebt.

### Wie unterscheiden sich Kupon, laufende Verzinsung und Yield to Maturity (YTM)?

Der Kupon bezieht sich auf den Nennwert (3,50 %), während die laufende Verzinsung den Jahreskupon durch den Clean Price teilt (35 / 956,10 = 3,66 %) und Kursgewinne bis zur Rückzahlung ignoriert. Erst die Effektivrendite bis Endfälligkeit (YTM von 4,50 %) berücksichtigt neben den Kupons auch den Rückzahlungsgewinn von 43,90 EUR auf 1.000 EUR Nennwert.

### Wann müssen Anleger auf Yield to Call (YTC) und Yield to Worst (YTW) achten?

Sobald eine kündbare Anleihe (Callable Bond) über Pari notiert, hat der Emittent einen starken Anreiz zur vorzeitigen Kündigung und günstigeren Refinanzierung. Bei einer 10-jährigen 5-%-Anleihe zum Kurs von 1.068 USD mit Kündigungsrecht nach 5 Jahren zu 100 % sinkt die Rendite von 4,16 % YTM auf 3,51 % YTC – dieser niedrigere Wert ist der maßgebliche Yield to Worst (YTW).

### Was bedeuten Macaulay Duration, Modified Duration und DV01?

Die Macaulay Duration gibt die barwertgewichtete durchschnittliche Kapitalbindungsdauer in Jahren an (4,66 Jahre bei der 5-jährigen 3,5-%-Euro-Anleihe oder exakt 10,00 Jahre bei einer 10-jährigen Nullkuponanleihe). Die Modified Duration (4,46) schätzt die prozentuale Kursbewegung je +1 % Zinsänderung, und der DV01 (0,43 EUR je 1.000 EUR Nennwert) beziffert die Kursänderung je Basispunkt.

### Warum ist positive Konvexität bei Anleihen von Vorteil?

Positive Konvexität sorgt für eine asymmetrische Kursreaktion zugunsten des Anlegers: Bei sinkenden Zinsen steigt der Anleihekurs stärker, als er bei einem gleich großen Zinsanstieg fällt. Bei einem 10-jährigen Zero-Bond (Konvexität 100,18) bringt ein Zinsrückgang von -100 Bp ein Plus von 10,29 %, während ein Anstieg um +100 Bp das Minus auf 9,28 % begrenzt.

### Wie wirkt sich die deutsche Abgeltungsteuer (26,375 %) auf die Anleiherendite aus?

In Deutschland unterliegen sowohl laufende Kuponzahlungen als auch Kursgewinne bis zur Endfälligkeit oberhalb des Sparer-Pauschbetrags der Abgeltungsteuer inklusive Solidaritätszuschlag (26,375 % ohne Kirchensteuer). Bei einer 5-jährigen Euro-Anleihe mit 4,50 % Brutto-YTM reduziert diese Steuerbelastung die Nachsteuerrendite auf 3,33 %.

### Wodurch unterscheidet sich ein Zero-Bond von einer klassischen Kuponanleihe?

Eine Nullkuponanleihe (Zero-Bond) schüttet während der Laufzeit keine Zinsen aus, sondern wird mit starkem Abschlag emittiert (625,35 USD je 1.000 USD Nennwert bei 10 Jahren und 4,75 % YTM) und am Laufzeitende zu 100 % getilgt. Dadurch entfällt das Wiederanlagerisiko, doch die Modified Duration von 9,77 verursacht deutlich stärkere Kursschwankungen bei Zinsänderungen.
