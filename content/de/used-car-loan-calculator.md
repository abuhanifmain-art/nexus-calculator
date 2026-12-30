---
slug: used-car-loan-calculator
title: "Gebrauchtwagen-Kreditrechner (2026): Rate, PAngV-Effektivzins & Ballon"
metaTitle: "Gebrauchtwagen-Kredit 2026 – Rate, Zins & Ballon"
metaDescription: "Gebrauchtwagen-Kreditrechner 2026: Monatsrate, Effektivzins (PAngV), Ballonfinanzierung (Schlussrate), LTV & Restwert-Check, 36–72 Monate Vergleich & CSV."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "Warum sind Gebrauchtwagenkredite 2026 teurer als Neuwagenfinanzierungen?"
    answer: "Bei Gebrauchtwagen fehlen zinsverbilligte Hersteller-Subventionen, zugleich kalkulieren Banken höhere Verwertungsabschläge ein. In den 2026-Bonitätsklassen zahlen Prime-Kunden im Schnitt 8,81 % auf Gebrauchtwagen gegenüber 6,15 % auf Neuwagen, Super-Prime-Kunden 6,29 % gegenüber 4,41 %."
  - question: "Wie funktioniert eine Ballonfinanzierung mit Schlussrate beim Gebrauchtwagen?"
    answer: "Bei einer Ballonfinanzierung tilgen Sie während der Laufzeit nur den Kreditbetrag abzüglich der Schlussrate, zahlen jedoch monatlich Zinsen auf den gesamten gestundeten Ballon. Bei einem 24.000-EUR-Gebrauchtwagen (20.350 EUR Kredit, 6,49 % Sollzins, 48 Monate, 9.000 EUR Schlussrate) sinkt die Monatsrate auf 317,79 EUR (Effektivzins 6,69 % nach PAngV), doch die Gesamtzinsen erreichen 3.903,79 EUR."
  - question: "Welche Beleihungsgrenze (LTV) akzeptieren Banken bei Gebrauchtwagen?"
    answer: "Direktbanken und Autobanken begrenzen die Finanzierung meist auf 115 % bis 120 % des Händlerverkaufs- oder Schwacke/DAT-Werts. Wer Überführungskosten, Garantiepakete oder Alt-Restschulden über 120 % LTV mitfinanziert, riskiert Ablehnungen oder deutliche Zinsaufschläge."
  - question: "Wie prüft man die Tragbarkeit mit der 20/4/10-Regel?"
    answer: "Die 20/4/10-Regel empfiehlt mindestens 20 % Anzahlung (Bar + Inzahlungnahme), höchstens 4 Jahre (48 Monate) Laufzeit und maximale monatliche Gesamtkosten (Rate, Versicherung, Kraftstoff) von 10 % des Bruttoeinkommens. Im US-Prime-Beispiel (501,48 USD Rate + 240 USD laufende Kosten = 741,48 USD) liegt die Quote bei 6.500 USD Brutto bei 11,41 % und warnt vor Überschreitung."
  - question: "Lohnt sich ein teurerer Händler-CPO-Gebrauchtwagen mit 5,99 % Zins gegenüber einem günstigeren Fahrzeug mit 8,81 %?"
    answer: "Nicht automatisch – entscheidend ist der gesamte Mittelabfluss. Ein 27.000-USD-CPO-Fahrzeug zu 5,99 % über 60 Monate kostet 33.934,71 USD gesamt, während das vergleichbare 25.000-USD-Fahrzeug zu 8,81 % über eine Direktbank nur 33.410,41 USD kostet und damit 524,30 USD spart."
  - question: "Wie viel mehr Zinsen kostet eine Laufzeitverlängerung von 48 auf 72 Monate?"
    answer: "Bei 20.225 USD Kredit zu 8,81 % steigen die Zinsen durch die Streckung von 48 Monaten (501,48 USD/Monat) auf 72 Monate (362,66 USD/Monat) von 3.845,91 USD auf 5.886,68 USD (+2.040,77 USD), und nach 24 Monaten stehen noch 14.626,47 USD offen. Bei schwächerer Bonität (13,93 %, 26.025 USD, 72 Monate) fallen 12.515,83 USD Zinsen an."
  - question: "Wie schützt eine Inzahlungnahme vor hoher Steuer- und Zinsbelastung?"
    answer: "Inzahlungnahmen senken den Nettokreditbetrag sofort und mindern in US-Bundesstaaten mit Trade-In-Steueranrechnung zusätzlich die Verkaufssteuer. Bei 25.000 USD Kaufpreis, 4.000 USD Inzahlungnahme und 7,5 % Steuer sinkt die Steuerlast direkt von 1.875 USD auf 1.575 USD."
  - question: "Welche Alters- und Kilometerobergrenzen gelten bei Gebrauchtwagenkrediten?"
    answer: "Standardbanken finanzieren in der Regel Fahrzeuge, die bei Vertragsbeginn unter 10 Jahre alt sind, weniger als 160.000–200.000 km Laufleistung aufweisen und bei Laufzeitende höchstens 12 Jahre alt werden."
---

Beim Gebrauchtwagenkauf entscheidet nicht allein die monatliche Wunschrate, sondern das Zusammenspiel aus **PAngV-Effektivzins**, **Schlussrate bei Ballonfinanzierungen**, **Restwert vs. Restschuld (Unterdeckungsrisiko)** und dem **LTV-Beleihungsauslauf**. Im Jahr 2026 liegen Gebrauchtwagenzinsen typischerweise **1,8 bis 5,5 Prozentpunkte** über subventionierten Neuwagen-Aktionen, während überlange Laufzeiten von 72 Monaten das Risiko negativen Eigenkapitals massiv erhöhen.

Unser **Gebrauchtwagen-Kreditrechner (2026)** vereint drei professionelle Werkzeuge: einen Komplettrechner inklusive Nebenkosten, Inzahlungnahme, Alt-Restschuld und **Ballon-Schlussrate**; einen **LTV-, Restwert- und 20/4/10-Regel-Check**; sowie einen **Angebotsvergleich** (Händler-CPO vs. Direktbank oder Ratenkredit vs. Ballonkredit) mit vollständigem CSV-Tilgungsplan.

## Monatsratenformel für Raten- und Ballonkredit

Für den Nettodarlehensbetrag `P`, den monatlichen Zinssatz `r = Sollzins / 12`, die Laufzeit `n` in Monaten und eine optionale Schlussrate `B` (`B = 0` beim klassischen Ratenkredit) ergibt sich die monatliche Rate `M` exakt aus:

$$M = (P - B) \cdot \frac{r(1+r)^n}{(1+r)^n - 1} + B \cdot r$$

Ohne Schlussrate (`B = 0`) entspricht dies der regulären Annuitätenformel aus unserem [Autokreditrechner](/de/rechner/autokreditrechner), dem [Kreditrechner](/de/rechner/kreditrechner), dem [Zahlungsrechner](/de/rechner/zahlungsrechner) und dem [Tilgungsrechner](/de/rechner/tilgungsrechner). Mit Ballon (`B > 0`) zeigt der Summand `B × r`, dass auf die gesamte gestundete Schlussrate während aller `n` Monate Zinsen anfallen – deshalb ist eine Ballonfinanzierung im Gesamtzins stets teurer als ein gleich langer Ratenkredit.

## Geprüfte 2026-Benchmarks für Gebrauchtwagenfinanzierungen

Die 2026-Marktdaten verdeutlichen die Zinsunterschiede je Bonität zwischen Gebraucht- und Neuwagen: **Super Prime (781–850)** 6,29 % vs. 4,41 %, **Prime (661–780)** 8,81 % vs. 6,15 %, **Near Prime (601–660)** 13,93 % vs. 9,71 %, **Subprime (501–600)** 19,10 % vs. 13,52 % und **Deep Subprime (300–500)** 21,62 % vs. 16,11 %. Unsere geprüften Szenarien im Vergleich:

| Finanzierungsprofil Gebrauchtwagen | Nettokredit | Sollzins / Effektivzins | Laufzeit / Ballon | Monatsrate | Gesamtzinsen | Restschuld M24 / Gesamtkosten |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DE Ballon 24.000 EUR (48m)** | 20.350 EUR | 6,49 % (6,69 % PAngV) | 48m / 9.000 EUR | 317,79 EUR | 3.903,79 EUR | 28.253,79 EUR Gesamtkosten |
| **US Prime 25k (36m Kurz)** | 20.225 USD | 8,81 % (9,17 % eff.) | 36m / 0 | 641,36 USD | 2.864,05 USD | 7.341,32 USD / 30.089,05 USD |
| **US Prime 25k (48m Ziel)** | 20.225 USD | 8,81 % (9,17 % eff.) | 48m / 0 | 501,48 USD | 3.845,91 USD | 10.997,88 USD / 31.070,91 USD |
| **US Prime 25k (60m Mittel)** | 20.225 USD | 8,81 % (9,17 % eff.) | 60m / 0 | 417,98 USD | 4.853,51 USD | 13.180,61 USD / 32.078,51 USD |
| **US Prime 25k (72m Lang)** | 20.225 USD | 8,81 % (9,17 % eff.) | 72m / 0 | 362,66 USD | 5.886,68 USD | 14.626,47 USD / 33.111,68 USD |
| **Near-Prime 25k (72m Falle)** | 26.025 USD | 13,93 % (14,85 % eff.) | 72m / 0 | 535,29 USD | 12.515,83 USD | 40.040,83 USD Gesamtkosten |

Beim deutschen Ballonbeispiel (24.000 EUR Kaufpreis, 350 EUR Zulassung/Gebühren, 4.000 EUR Anzahlung -> 20.350 EUR Kredit, 6,49 % Sollzins, 9.000 EUR Schlussrate) hält die Rate von **317,79 EUR** das monatliche Budget schlank, doch am Ende von Monat 48 werden **9.000 EUR** auf einen Schlag fällig – insgesamt fließen **24.253,79 EUR** an die Bank (**3.903,79 EUR** Zinsen). Im US-Prime-48-Monats-Szenario bleibt der Beleihungsauslauf bei gesunden **82,55 %** mit **0 Monaten Unterdeckung** und **+7.974,92 USD** positivem Eigenkapital nach 24 Monaten.

## LTV-Limit, 20/4/10-Regel und Wertverlust im Griff

Drei Prüfpunkte bewahren Gebrauchtwagenkäufer vor überteuerten Händlerverträgen:

- **Beleihung und Kaufnebenkosten:** Planen Sie Steuern und Eigenkapital vorab, um unter 100 %–120 % LTV zu bleiben – nutzen Sie dafür unseren [Mehrwertsteuer-Rechner](/de/rechner/mehrwertsteuer-rechner), den [Umsatzsteuerrechner](/de/rechner/umsatzsteuerrechner) und den [Anzahlung-Rechner](/de/rechner/anzahlung-rechner).
- **Haushaltsbudget und 20/4/10-Grenze:** Selbst bei 28 % Anzahlung und 48 Monaten summieren sich 501,48 USD Rate und 240 USD Versicherung/Kraftstoff auf **741,48 USD/Monat** (**11,41 %** von 6.500 USD Brutto) und überschreiten knapp das 10-%-Limit. Prüfen Sie Ihre monatliche Belastbarkeit im [Budgetrechner](/de/rechner/budgetrechner) und im [Schulden-Einkommens-Verhältnis-Rechner](/de/rechner/schulden-einkommens-verhaeltnis-rechner).
- **Wertverlust und Alternativen:** Vergleichen Sie den Restwertverlauf mit unserem [Abschreibungsrechner](/de/rechner/abschreibungsrechner) und prüfen Sie freie Direktbank-Angebote ohne Fahrzeugbrief-Hinterlegung oder Umschuldungen im [Privatkredit-Rechner](/de/rechner/privatkredit-rechner) und im [Schuldenkonsolidierungsrechner](/de/rechner/schuldenkonsolidierungsrechner).

## Händler-CPO-Aktion vs. freier Direktbank-Kredit

Viele Händler werben mit zinsvergünstigten Gebrauchtwagen (z. B. 5,99 % CPO), kalkulieren den Zinszuschuss aber in einen um 2.000 USD höheren Verkaufspreis ein:

- **Angebot A (27.000 USD CPO zu 5,99 %, 60 Monate, 3.000 USD Anzahlung, 7,5 % Steuer, 650 USD Gebühren):** Gesamtpreis **29.675 USD**, Kredit **26.675 USD**, Rate **515,58 USD**, Zinsen **4.259,71 USD**, Gesamtaufwand **33.934,71 USD**.
- **Angebot B (25.000 USD ohne CPO zu 8,81 % Direktbank, 60 Monate):** Gesamtpreis **27.525 USD**, Kredit **24.525 USD**, Rate **506,84 USD**, Zinsen **5.885,41 USD**, Gesamtaufwand **33.410,41 USD**.
- **Ergebnis:** Trotz 2,82 Prozentpunkten höherem Zinssatz spart **Angebot B insgesamt 524,30 USD** (und 8,74 USD pro Monat). Prüfen Sie Barzahlerrabatt gegen Zinsaktion jederzeit mit unserem [Cashback-oder-niedriger-Zinssatz-Rechner](/de/rechner/cashback-oder-niedriger-zinssatz-rechner).

## Vergleich mit Neuwagen, Leasing und Freizeitfahrzeugen

Stellen Sie Ihren Gebrauchtwagenkredit direkt anderen Finanzierungswegen gegenüber – im [Neuwagen-Kreditrechner](/de/rechner/neuwagen-kreditrechner), [Leasingrechner](/de/rechner/leasingrechner), [Motorrad-Kreditrechner](/de/rechner/motorrad-kreditrechner), [Bootskredit-Rechner](/de/rechner/bootskredit-rechner) und [Wohnmobil-Kreditrechner](/de/rechner/wohnmobil-kreditrechner). Für exakte Zinsprüfungen stehen ergänzend der [Effektivzins-Rechner](/de/rechner/effektivzins-rechner), der [Zinssatzrechner](/de/rechner/zinssatzrechner), der [Einfache Zinsrechner](/de/rechner/einfacher-zinsrechner) und der [Finanzrechner](/de/rechner/finanzrechner) bereit.

## Häufig Gestellte Fragen

### Warum sind Gebrauchtwagenkredite 2026 teurer als Neuwagenfinanzierungen?

Bei Gebrauchtwagen fehlen zinsverbilligte Hersteller-Subventionen, zugleich kalkulieren Banken höhere Verwertungsabschläge ein. In den 2026-Bonitätsklassen zahlen Prime-Kunden im Schnitt 8,81 % auf Gebrauchtwagen gegenüber 6,15 % auf Neuwagen, Super-Prime-Kunden 6,29 % gegenüber 4,41 %.

### Wie funktioniert eine Ballonfinanzierung mit Schlussrate beim Gebrauchtwagen?

Bei einer Ballonfinanzierung tilgen Sie während der Laufzeit nur den Kreditbetrag abzüglich der Schlussrate, zahlen jedoch monatlich Zinsen auf den gesamten gestundeten Ballon. Bei einem 24.000-EUR-Gebrauchtwagen (20.350 EUR Kredit, 6,49 % Sollzins, 48 Monate, 9.000 EUR Schlussrate) sinkt die Monatsrate auf 317,79 EUR (Effektivzins 6,69 % nach PAngV), doch die Gesamtzinsen erreichen 3.903,79 EUR.

### Welche Beleihungsgrenze (LTV) akzeptieren Banken bei Gebrauchtwagen?

Direktbanken und Autobanken begrenzen die Finanzierung meist auf 115 % bis 120 % des Händlerverkaufs- oder Schwacke/DAT-Werts. Wer Überführungskosten, Garantiepakete oder Alt-Restschulden über 120 % LTV mitfinanziert, riskiert Ablehnungen oder deutliche Zinsaufschläge.

### Wie prüft man die Tragbarkeit mit der 20/4/10-Regel?

Die 20/4/10-Regel empfiehlt mindestens 20 % Anzahlung (Bar + Inzahlungnahme), höchstens 4 Jahre (48 Monate) Laufzeit und maximale monatliche Gesamtkosten (Rate, Versicherung, Kraftstoff) von 10 % des Bruttoeinkommens. Im US-Prime-Beispiel (501,48 USD Rate + 240 USD laufende Kosten = 741,48 USD) liegt die Quote bei 6.500 USD Brutto bei 11,41 % und warnt vor Überschreitung.

### Lohnt sich ein teurerer Händler-CPO-Gebrauchtwagen mit 5,99 % Zins gegenüber einem günstigeren Fahrzeug mit 8,81 %?

Nicht automatisch – entscheidend ist der gesamte Mittelabfluss. Ein 27.000-USD-CPO-Fahrzeug zu 5,99 % über 60 Monate kostet 33.934,71 USD gesamt, während das vergleichbare 25.000-USD-Fahrzeug zu 8,81 % über eine Direktbank nur 33.410,41 USD kostet und damit 524,30 USD spart.

### Wie viel mehr Zinsen kostet eine Laufzeitverlängerung von 48 auf 72 Monate?

Bei 20.225 USD Kredit zu 8,81 % steigen die Zinsen durch die Streckung von 48 Monaten (501,48 USD/Monat) auf 72 Monate (362,66 USD/Monat) von 3.845,91 USD auf 5.886,68 USD (+2.040,77 USD), und nach 24 Monaten stehen noch 14.626,47 USD offen. Bei schwächerer Bonität (13,93 %, 26.025 USD, 72 Monate) fallen 12.515,83 USD Zinsen an.

### Wie schützt eine Inzahlungnahme vor hoher Steuer- und Zinsbelastung?

Inzahlungnahmen senken den Nettokreditbetrag sofort und mindern in US-Bundesstaaten mit Trade-In-Steueranrechnung zusätzlich die Verkaufssteuer. Bei 25.000 USD Kaufpreis, 4.000 USD Inzahlungnahme und 7,5 % Steuer sinkt die Steuerlast direkt von 1.875 USD auf 1.575 USD.

### Welche Alters- und Kilometerobergrenzen gelten bei Gebrauchtwagenkrediten?

Standardbanken finanzieren in der Regel Fahrzeuge, die bei Vertragsbeginn unter 10 Jahre alt sind, weniger als 160.000–200.000 km Laufleistung aufweisen und bei Laufzeitende höchstens 12 Jahre alt werden.
