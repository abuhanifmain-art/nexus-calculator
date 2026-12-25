---
title: "Studienkredit Rechner"
description: "Berechne 2026 deinen Studienkredit (KfW, BAföG & Bank): Karenzzeit-Zinsen, Zinskapitalisierung, Sondertilgung, Lawinen- vs. Schneeballmethode & Umschuldung."
metaTitle: "Studienkredit Rechner 2026 — KfW, BAföG & Rate"
metaDescription: "Berechne 2026 deinen Studienkredit (KfW, BAföG & Bank): Karenzzeit-Zinsen, Sondertilgung, Umschuldung und Rate im Vergleich mit Tilgungsplan & CSV-Export."
metaKeywords: "studienkredit rechner 2026, KfW studienkredit zinsen karenzzeit, BAföG rückzahlung 10010 euro, sondertilgung studienkredit, studienkredit umschulden, tilgungsplan studium"
faqs:
  - question: "Wie hoch ist die gesetzliche Rückzahlungsgrenze beim BAföG im Vergleich zum KfW-Studienkredit?"
    answer: "Das staatliche BAföG ist zu 50% ein Zuschuss und zu 50% ein zinsfreies Darlehen (0% Zinsen), dessen Rückzahlung gesetzlich bei maximal 10.010 € gedeckelt ist (mit Nachlass bei vorzeitiger Einmalzahlung). Ein KfW-Studienkredit oder Bankdarlehen wird dagegen voll verzinst und hat keinen gesetzlichen Rückzahlungsdeckel."
  - question: "Was kosten gestundete Zinsen in der 18-monatigen KfW-Karenzzeit wirklich?"
    answer: "Bei 18.000 € Studienkredit zu 6,50% p.a. und 18 Monaten Karenzzeit mit Zinsstundung kapitalisieren sich 1.838,19 € Zinsen auf die Restschuld (Startsaldo 19.838,19 €), was die Monatsrate auf 10 Jahre auf 225,26 € hebt. Wer die Zinsen während der Karenzzeit laufend zahlt, spart über die Laufzeit 749,67 € Zinseszinsen."
  - question: "Wie viel spart eine jährliche Sondertilgung von 1.000 € beim Studienkredit?"
    answer: "Auf unserem 18.000-€-KfW-Beispiel (6,50%, 18 Monate Karenzzeit, 19.838,19 € Startschuld) verkürzt eine jährliche Sondertilgung von 1.000 € die Tilgungsdauer von 120 auf 84 Monate — exakt 3 Jahre schneller schuldenfrei — und senkt die Gesamtzinsen von 9.031,03 € auf 6.697,01 €, eine Ersparnis von 2.334,02 €."
  - question: "Lawinenmethode oder Schneeballmethode bei mehreren Studienkrediten?"
    answer: "Die Lawinenmethode (höchster Zinssatz zuerst) spart mathematisch immer am meisten Zinsen. Bei einem 3-Kredite-Portfolio über 38.000 USD (6,52%, 8,07% und 9,07%) mit 150 USD monatlicher Sondertilgung beendet die Lawinenmethode die Schulden nach 80 Monaten, spart 6.664,95 USD gegenüber Mindestraten und schlägt die Schneeballmethode um 953,51 USD und 2 Monate."
  - question: "Wann lohnt sich das Umschulden eines variabel verzinsten KfW-Studienkredits?"
    answer: "Sobald du nach dem Berufseinstieg ein festes Gehalt beziehst, kann ein Festzins-Ratenkredit (z. B. 4,80% statt 6,50%) viel Geld sparen: Auf 19.838,19 € Restschuld über 10 Jahre sinkt die Rate von 225,26 € auf 208,48 €/Monat und du sparst 2.013,34 € Gesamtzinsen — bei KfW-Studienkrediten ohne Vorfälligkeitsentschädigung."
  - question: "Sind Sondertilgungen beim KfW-Studienkredit kostenlos möglich?"
    answer: "Ja. Beim KfW-Studienkredit kannst du jederzeit kostenlose Sondertilgungen leisten oder den Kredit komplett ablösen, ohne Vorfälligkeitsentschädigung zu zahlen. Auch beim BAföG lohnt sich oft eine vorzeitige Rückzahlung wegen des gesetzlichen Nachlasses."
  - question: "Kann ich Zinsen für meinen Studienkredit in Deutschland von der Steuer absetzen?"
    answer: "In Deutschland sind Studienkreditzinsen bei einem Zweitstudium (z. B. Masterstudium oder Studium nach abgeschlossener Berufsausbildung) in der Regel als Werbungskosten absetzbar; im Erststudium gelten sie meist als Sonderausgaben (bis 6.000 €/Jahr). Die eigentliche Tilgung ist nicht absetzbar."
  - question: "Wie hoch sollte die monatliche Rate im Verhältnis zum Einstiegsgehalt sein?"
    answer: "Als Richtwert gilt eine monatliche Kreditrate von höchstens 8% bis 10% des monatlichen Bruttoeinstiegsgehalts. Bei 48.000 € Jahresbrutto liegt eine Rate von 225,26 € bei sehr entspannten 5,6% und lässt genügend Spielraum für Rücklagen und Sondertilgungen."
---

Ob **KfW-Studienkredit**, **BAföG-Kombination**, **Bildungskredit** oder privates Studiendarlehen: Wer 2026 sein Studium finanziert, muss neben dem Zinssatz vor allem die **Karenzzeit (Zinsstundung und Kapitalisierung)** sowie das enorme Sparpotenzial von **Sondertilgungen** exakt durchrechnen.

Unser **Studienkredit Rechner 2026** vereint drei präzise Berechnungsmodi—**Rate, Karenzzeit & Sondertilgung**, **Multi-Kredit (Lawine vs. Schneeball)** sowie **Umschuldung & Gehaltsbelastung**—mit interaktiven SVG-Tilgungsgrafiken und direktem CSV-Export.

---

## Zinskapitalisierung in der Karenzzeit & Annuitätenformel

Werden während der Auszahlungs- und Karenzphase (`g` Monate) die anfallenden Monatszinsen (`r = \text{Sollzins} / 12`) nicht laufend bezahlt, sondern gestundet, wachsen sie dem Darlehensbetrag `P` als kapitalisierte Zinsen zu. Aus dieser erhöhten Startschuld `B_0` ergibt sich die konstante Monatsrate `M` über `n` Tilgungsmonate:

$$
B_0 = P(1 + r)^g, \qquad M = B_0 \cdot \frac{r(1 + r)^n}{(1 + r)^n - 1}
$$

* **BAföG vs. KfW-Studienkredit:** Staatliches **BAföG** bleibt mit `0%` Zinsen und dem gesetzlichen Rückzahlungsdeckel von **10.010 €** (hälftiger Zuschuss) unschlagbar günstig. Beim **KfW-Studienkredit** hingegen zählt jeder Monat Zinsstundung und jeder Euro Sondertilgung.
* **Laufende Zinszahlung vs. Stundung:** Wer bereits in der Karenzzeit nur die monatlichen Zinsen begleicht, hält `B_0 = P` und vermeidet teure Zinseszinsen. Prüfe vollständige Tilgungsverläufe auch mit unserem [Tilgungsrechner](/de/rechner/tilgungsrechner), [Kreditrechner](/de/rechner/kreditrechner) und [Zahlungsrechner](/de/rechner/zahlungsrechner).

---

## Praxisbeispiel 2026: 18.000 € KfW-Studienkredit (6,50%, 18 Monate Karenzzeit)

Ein Absolvent startet nach dem Master mit **18.000 €** Darlehenssumme zu **6,50% p.a.**, **18 Monaten Karenzzeit** und **10 Jahren (120 Monaten)** Rückzahlungsdauer:

| Tilgungsszenario | Startschuld nach Karenz | Monatsrate | Tilgungsdauer | Gesamtzinsen | Ersparnis vs. Standard |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Standard (18 Mon. Zinsen gestundet)** | 19.838,19 € | 225,26 € | 120 Monate | 9.031,03 € | Basis |
| **Zinsen in Karenzzeit laufend bezahlt** | 18.000,00 € | 204,39 € | 120 Monate | 8.281,36 € | **749,67 € gespart** |
| **Standard + 1.000 €/Jahr Sondertilgung** | 19.838,19 € | 225,26 € + 1.000 €/J | **84 Monate** | **6.697,01 €** | **2.334,02 € & 36 Mon.** |
| **Umschuldung auf 4,80% (10 Jahre)** | 19.838,19 € | 208,48 € | 120 Monate | **7.017,69 €** | **2.013,34 € gespart** |

Allein eine jährliche **Sondertilgung von 1.000 €** (etwa aus Steuererstattung oder Weihnachtsgeld) macht dich **3 volle Jahre früher schuldenfrei** und spart **2.334,02 €** Zinsen—und ist beim KfW-Studienkredit jederzeit ohne Vorfälligkeitsentschädigung zulässig. Plane deine gesamte Studienfinanzierung vorab mit dem [Studienkostenrechner](/de/rechner/studienkostenrechner) und vergleiche den effektiven Jahreszins nach § 16 PAngV im [Effektivzins-Rechner](/de/rechner/effektivzins-rechner).

---

## Mehrere Studienkredite: Lawinenmethode vs. Schneeballmethode

Wer mehrere Finanzierungsbausteine kombiniert (z. B. KfW-Studienkredit, privater Bildungsfonds oder Auslandsstudium mit US-Federal-Direct-Sätzen 2026–2027 von `6,52%` bis `9,07%`), profitiert massiv von der richtigen Tilgungsreihenfolge. Im Modus 2 auf einem 3-Kredite-Portfolio über **38.000 USD** (`8.000` zu `6,52%`, `14.000` zu `8,07%`, `16.000` zu `9,07%`, Ø `8,16%`) mit **150 USD/Monat** Extra-Tilgung:
* **Nur Mindestraten:** `120` Monate Laufzeit, `17.746,26 USD` Zinsen.
* **Schneeballmethode** (kleinster Saldo zuerst): `82` Monate, `12.034,82 USD` Zinsen (`5.711,44 USD` gespart).
* **Lawinenmethode** (höchster Zinssatz zuerst): **`80` Monate**, **`11.081,31 USD`** Zinsen (**`6.664,95 USD`** gespart — **`953,51 USD`** und **`2` Monate** besser als Schneeball).

Für eine ganzheitliche Entschuldung kombiniere diesen Plan mit dem [Schulden-Tilgungs-Rechner](/de/rechner/schulden-tilgungs-rechner), dem [Schuldenkonsolidierungsrechner](/de/rechner/schuldenkonsolidierungsrechner), dem [Kreditkarten-Abbezahlen-Rechner](/de/rechner/kreditkarten-abbezahlen) und dem [Kreditkarten-Mindestzahlungsrechner](/de/rechner/kreditkarten-mindestzahlungsrechner).

---

## Umschuldung, Gehaltsbelastung & Vermögensaufbau

Bei einem Einstiegsgehalt von **48.000 € brutto/Jahr** macht die Monatsrate von `225,26 €` lediglich **`5,6%`** des Bruttomonatseinkommens aus (komfortable Belastung `<= 8%`). Eine Umschuldung des variablen Studienkredits auf einen festen Bankkredit zu `4,80%` senkt die Rate auf `208,48 €` und spart **2.013,34 €** Zinskosten. Nutze für die Detailplanung nach dem Abschluss auch diese Rechner:
* **Kredite & Zinsen:** [Privatkredit-Rechner](/de/rechner/privatkredit-rechner), [Zinssatzrechner](/de/rechner/zinssatzrechner) und [Zinsrechner](/de/rechner/zinsrechner).
* **Gehalt, Steuern & Budget:** [Gehaltsrechner](/de/rechner/gehaltsrechner), [Stundenlohn in Jahresgehalt](/de/rechner/stundenlohn-in-jahresgehalt-rechner), [Zweiwöchentliches Gehalt](/de/rechner/zweiwochentliches-gehalt-rechner), [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner) und [Budgetrechner](/de/rechner/budgetrechner).
* **Sparen & Vermögen:** [Spar-Rechner](/de/rechner/spar-rechner), [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner), [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner) und [Inflationsrechner](/de/rechner/inflationsrechner).

---

## Häufig Gestellte Fragen

### Wie hoch ist die gesetzliche Rückzahlungsgrenze beim BAföG im Vergleich zum KfW-Studienkredit?
Das **BAföG** besteht zur Hälfte aus einem geschenkten Zuschuss und zur Hälfte aus einem **zinsfreien Darlehen (`0%`)**, das gesetzlich auf **maximal 10.010 €** Rückzahlung begrenzt ist. Ein KfW-Studienkredit wird dagegen voll verzinst und vollständig zurückgezahlt.

### Was kosten gestundete Zinsen in der 18-monatigen KfW-Karenzzeit wirklich?
Auf `18.000 €` zu `6,50%` kapitalisieren sich in `18` Monaten **1.838,19 €** Zinsen (`19.838,19 €` Startschuld, Monatsrate **225,26 €**). Wer die Karenzzinsen direkt bezahlt, spart **749,67 €** an Zinseszinsen.

### Wie viel spart eine jährliche Sondertilgung von 1.000 € beim Studienkredit?
Eine jährliche Sondertilgung von `1.000 €` verkürzt die Rückzahlung von `120` auf **84 Monate** (`3` Jahre schneller) und reduziert die Gesamtzinsen von `9.031,03 €` auf **6.697,01 €** — eine Ersparnis von **2.334,02 €**.

### Lawinenmethode oder Schneeballmethode bei mehreren Studienkrediten?
Die **Lawinenmethode** (teuerster Zins zuerst) ist rechnerisch immer überlegen. Auf unserem Referenzportfolio (`38.000 USD`, `+150 USD/Monat`) spart sie **6.664,95 USD** gegenüber Mindestraten und schlägt die Schneeballmethode um **953,51 USD** und `2` Monate.

### Wann lohnt sich das Umschulden eines variabel verzinsten KfW-Studienkredits?
Mit festem Arbeitsvertrag nach dem Studium lohnt sich eine Umschuldung auf einen günstigeren Festzins sofort: `4,80%` statt `6,50%` auf `19.838,19 €` (10 Jahre) senkt die Rate auf **208,48 €** und spart **2.013,34 €** Zinsen.

### Sind Sondertilgungen beim KfW-Studienkredit kostenlos möglich?
Ja, der KfW-Studienkredit erlaubt jederzeit kostenlose Teil- und Vollrückzahlungen ohne Vorfälligkeitsentschädigung.

### Kann ich Zinsen für meinen Studienkredit in Deutschland von der Steuer absetzen?
Zinsen eines Zweitstudiums (z. B. Master oder Studium nach Berufsausbildung) sind in Deutschland in der Regel als **Werbungskosten** absetzbar; im Erststudium gelten sie meist als Sonderausgaben (bis `6.000 €/Jahr`). Die reine Tilgung ist nicht absetzbar.

### Wie hoch sollte die monatliche Rate im Verhältnis zum Einstiegsgehalt sein?
Ideal sind höchstens **8% bis 10%** des Bruttomonatsgehalts. Bei `48.000 €` Jahresbrutto entspricht unsere Beispielrate von `225,26 €` entspannten **5,6%**.
