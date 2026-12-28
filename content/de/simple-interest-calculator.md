---
title: "Einfacher Zinsrechner"
slug: "simple-interest-calculator"
category: "Financial"
locale: "de"
metaTitle: "Einfacher Zinsrechner 2026: Formel, 30/360 & T-Bill"
metaDescription: "Einfacher Zinsrechner 2026 (I = P·r·t): Kapital, Zinssatz oder Laufzeit berechnen inkl. 30/360- vs. act/365-Methode, Abgeltungsteuer, Zinseszins-Vergleich."
lastUpdated: "2026-12-25"
faqs:
  - question: "Wie lautet die genaue Formel für einfache Zinsen und Endkapital?"
    answer: "Einfache Zinsen werden ohne Zinseszins allein auf das Anfangskapital berechnet: I = P × r × t sowie Endkapital A = P(1 + rt). Bei 20.000 EUR zu 4,25 % über 270 Tage (30/360) ergeben sich genau 637,50 EUR Bruttozinsen (20.637,50 EUR Endbetrag)."
  - question: "Wie stelle ich die Zinsformel nach Kapital, Zinssatz oder Laufzeit um?"
    answer: "Durch Umstellen von A = P(1 + rt) gelten: Anfangskapital P = A / (1 + rt), Jahreszins r = (A - P) / (P × t) und Laufzeit t = (A - P) / (P × r). Unser Rechner löst alle vier Größen per Klick direkt auf."
  - question: "Was unterscheidet die deutsche kaufmännische Zinsmethode (30/360) von act/365?"
    answer: "Die kaufmännische 30/360-Methode rechnet mit 360 Zinstagen pro Jahr, während act/365 das exakte 365-Tage-Kalenderjahr verwendet. Dadurch liefert die 360-Tage-Basis stets +1,389 % höhere Zinsen: bei 20.000 EUR über 270 Tage zu 4,25 % genau 637,50 EUR statt 628,77 EUR (+8,73 EUR)."
  - question: "Wie groß ist der Unterschied zwischen einfachen Zinsen und Zinseszins über 5 Jahre?"
    answer: "Bei 10.000 USD zu 6,0 % über 5 Jahre wachsen einfache Zinsen linear auf 13.000,00 USD (äquivalente CAGR 5,387 %), während monatlicher Zinseszins 13.488,50 USD (+488,50 USD) und täglicher Zinseszins 13.498,26 USD (+498,26 USD) erreicht."
  - question: "Wie wirkt sich die deutsche Abgeltungsteuer (26,375 %) auf Zinserträge aus?"
    answer: "Oberhalb des Sparer-Pauschbetrags mindern 25 % Abgeltungsteuer plus 5,5 % Solidaritätszuschlag (gesamt 26,375 % ohne Kirchensteuer) die Bruttozinsen von 637,50 EUR um 168,14 EUR auf 469,36 EUR netto — der effektive Nachsteuerzins sinkt von 4,25 % auf 3,129 %."
  - question: "Wo werden einfache Zinsen im Finanzalltag eingesetzt?"
    answer: "Bei unterjährigem Festgeld und Tagesgeld vor Zinsgutschrift, Kontokorrent- und Überbrückungskrediten, kaufmännischen Wechseln, US-Treasury-Bills (360-Tage-Basis) sowie Kuponanleihen mit regelmäßiger Ausschüttung."
  - question: "Sind einfache Zinsen besser für Kreditnehmer oder Anleger?"
    answer: "Für Kreditnehmer sind einfache Zinsen klar vorteilhaft, weil kein Zinseszins anfällt; langfristige Anleger profitieren dagegen massiv vom Zinseszins. Bei kurzen Laufzeiten unter 9 Monaten beträgt der Abstand jedoch nur wenige Euro."
  - question: "Warum sinkt die äquivalente Jahresrendite (CAGR) bei einfachen Zinsen über längere Laufzeiten?"
    answer: "Weil die jährliche Zinszahlung in Euro konstant bleibt, sinkt ihr prozentualer Anteil am wachsenden Gesamtguthaben. Nach 5 Jahren zu 6,0 % einfachem Zins entspricht das Endkapital einer jährlichen CAGR von nur 5,387 %."
---

Bei **einfachen Zinsen** verzinst sich ausschließlich das ursprüngliche Anfangskapital — ohne Zinseszinseffekt. In der Bankpraxis entscheiden jedoch drei Details über den exakten Euro-Betrag: die **Zinsberechnungsmethode (`act/365` vs. deutsche kaufmännische `30/360`-Methode)**, die **algebraische Auflösung nach Kapital, Zins oder Laufzeit** sowie die **Abgeltungsteuer (`26,375 %`)**. Für langfristigen Vermögensaufbau mit Wiederanlage wechseln Sie zu unserem [Zinseszinsrechner](/de/rechner/zinseszinsrechner) oder dem [Zinsrechner](/de/rechner/zinsrechner).

## Einfache Zinsformel & 4-Variablen-Auflösung

Für Anfangskapital `P`, Jahreszinssatz `r` und Laufzeit `t` in Jahren (`Tage / 365`, `Tage / 360` oder `Monate / 12`) gelten für Zinsen `I` und Endkapital `A`:

$$I = P \cdot r \cdot t, \quad A = P(1 + r t)$$

Über die vier Lösungsmodi berechnet der Rechner ebenso rückwärts `P = A / (1 + rt)`, `r = (A - P) / (P × t)` und `t = (A - P) / (P × r)`. Für effektive Jahreszinsen inkl. Nebenkosten nutzen Sie den [Zinssatzrechner](/de/rechner/zinssatzrechner) und den [Effektivzins-Rechner](/de/rechner/effektivzins-rechner).

## Rechenbeispiele 2026: Deutsche `30/360`-Methode, `act/365` & T-Bills

| Kennzahl | DE 270T `30/360` (`20.000 €`) | EU 3 Jahre (`15.000 €`, `4,5 %`) | US 5-J. Darlehen (`$10,000`) | US 180T T-Bill (`$25,000`, `360`) |
| :--- | :--- | :--- | :--- | :--- |
| **Zinsmethode / Laufzeit (`t`)** | `30/360` (`0,750` J.) | `act/365` (`3,000` J.) | `act/365` (`5,000` J.) | `Bank 360` (`0,500` J.) |
| **Bruttozinsen (`I`)** | **`637,50 €`** (`2,36 €/Tag`) | **`2.025,00 €`** (`56,25 €/M.`) | **`$3,000.00`** (`$50.00/M.`) | **`$593.75`** (`$3.30/Tag`) |
| **Brutto-Endkapital (`A`)** | **`20.637,50 €`** | **`17.025,00 €`** | **`$13,000.00`** | **`$25,593.75`** |
| **Steuerabzug** | `26,375 %` (`-168,14 €`) | `30 %` (`-607,50 €`) | `22 %` (`-$660.00`) | `24 %` (`-$142.50`) |
| **Netto-Endkapital (Nettozins)** | **`20.469,36 €`** (`3,13 %`) | **`16.417,50 €`** (`3,15 %`) | **`$12,340.00`** (`4,68 %`) | **`$25,451.25`** (`3,61 %`) |
| **Monatlicher Zinseszins** | `20.646,61 €` (`+9,11 €`) | `17.163,72 €` (`+138,72 €`) | `$13,488.50` (**`+$488.50`**) | `$25,599.66` (`+$5.91`) |
| **Plus `360` vs. `365` (`+1,389 %`)** | **`+8,73 €`** (`637,50 €` vs `628,77 €`) | `+28,13 €` | `+$41.67` | **`+$8.13`** (`$593.75` vs `$585.62`) |

Prüfen Sie Verdopplungszeiten im [72er-Regel-Rechner](/de/rechner/72er-regel-rechner) und Kaufkraftverluste im [Inflationsrechner](/de/rechner/inflationsrechner).

## Kredite, Festgeld & Rentabilität im Überblick

Für Tilgungskredite mit laufender Zinsberechnung stehen der [Kreditrechner](/de/rechner/kreditrechner), der [Autokreditrechner](/de/rechner/autokreditrechner), der [Privatkredit-Rechner](/de/rechner/privatkredit-rechner), der [Studienkredit-Rechner](/de/rechner/studienkredit-rechner), der [Firmenkredit-Rechner](/de/rechner/firmenkredit-rechner), der [Tilgungsrechner](/de/rechner/tilgungsrechner), der [Zahlungsrechner](/de/rechner/zahlungsrechner) und der [Schulden-Tilgungs-Rechner](/de/rechner/schulden-tilgungs-rechner) bereit.

Auf der Anlageseite vergleichen Sie Erträge im [Spar-Rechner](/de/rechner/spar-rechner), [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner), [Festgeldrechner](/de/rechner/festgeldrechner), [Anleihenrechner](/de/rechner/anleihenrechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [Barwertrechner](/de/rechner/barwertrechner), [CAGR-Rechner](/de/rechner/cagr-rechner) und [ROI-Rechner](/de/rechner/roi-rechner).

## Häufig gestellte Fragen

### Wie lautet die genaue Formel für einfache Zinsen und Endkapital?

Es gelten `I = P × r × t` und `A = P(1 + rt)`. Bei `20.000 €` zu `4,25 %` über `270` Tage (`30/360`) entstehen **`637,50 €`** Bruttozinsen (`20.637,50 €` Endkapital).

### Wie stelle ich die Zinsformel nach Kapital, Zinssatz oder Laufzeit um?

`P = A / (1 + rt)`, `r = (A - P) / (P × t)` und `t = (A - P) / (P × r)` — alle vier Modi lassen sich im Rechner direkt auswählen.

### Was unterscheidet die deutsche kaufmännische Zinsmethode (30/360) von act/365?

Die `360`-Tage-Basis liefert exakt **`+1,389 %`** höhere Zinsen als `act/365`: auf `20.000 €` über `270` Tage zu `4,25 %` ergibt `30/360` **`637,50 €`** statt `628,77 €` (`+8,73 €`).

### Wie groß ist der Unterschied zwischen einfachen Zinsen und Zinseszins über 5 Jahre?

Bei `$10,000` zu `6,0 %` über `5` Jahre erreicht monatlicher Zinseszins **`$13,488.50`** (`+$488.50` Vorsprung gegenüber `$13,000.00` einfach) und täglicher Zinseszins **`$13,498.26`**.

### Wie wirkt sich die deutsche Abgeltungsteuer (26,375 %) auf Zinserträge aus?

Bei `26,375 %` Steuerabzug sinken `637,50 €` Bruttozinsen um `168,14 €` auf **`469,36 €`** netto — der effektive Nachsteuerzins fällt von `4,25 %` auf **`3,129 %`**.

### Wo werden einfache Zinsen im Finanzalltag eingesetzt?

Unterjähriges Festgeld, Kontokorrent- und Überbrückungskredite, Wechsel, US-Treasury-Bills (`360`-Basis) und ausschüttende Kuponanleihen.

### Sind einfache Zinsen besser für Kreditnehmer oder Anleger?

Kreditnehmer sparen durch fehlenden Zinseszins, während langfristige Anleger Zinseszins bevorzugen; unter 9 Monaten ist der Unterschied gering (`9,11 €` bei `20.000 €` über `270` Tage).

### Warum sinkt die äquivalente Jahresrendite (CAGR) bei einfachen Zinsen über längere Laufzeiten?

Konstante Jahreszinsen wachsen relativ zum Gesamtguthaben immer langsamer, sodass die äquivalente CAGR über `5` Jahre bei `6,0 %` auf **`5,387 %`** sinkt.
