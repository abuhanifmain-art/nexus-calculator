---
metaTitle: "Mehrwertsteuer-Rechner 2026: 19%, 7% & Netto"
metaDescription: "Mehrwertsteuer-Rechner 2026 (19 %, 7 %, 8,1 % CH & 35 Länder): Netto-Brutto-Umrechnung, gemischte Rechnungen, CSV-Export und Umsatzsteuer-Voranmeldung B2B."
faqs:
  - question: "Wie rechnet man 2026 Netto in Brutto mit 19 Prozent Mehrwertsteuer um?"
    answer: "Multiplizieren Sie den Nettobetrag mit 1,19 (oder 1 + Steuersatz/100). Auf EUR 1.000,00 netto entfallen bei 19 Prozent deutscher Umsatzsteuer genau EUR 190,00 MwSt., was EUR 1.190,00 brutto ergibt."
  - question: "Wie rechnet man Brutto in Netto um, ohne die 19-Prozent-Abzugsfalle zu treffen?"
    answer: "Teilen Sie den Bruttobetrag stets durch 1,19 (bzw. 1,07 bei ermäßigtem Satz) statt 19 Prozent abzuziehen. Bei EUR 1.000,00 brutto ergibt 1.000 / 1,19 genau EUR 840,34 netto und EUR 159,66 MwSt. (15,97 Prozent vom Brutto)—einfaches Abziehen von 19 Prozent erzeugt einen Buchungsfehler von EUR 30,34."
  - question: "Wie berechnet man Netto und Brutto, wenn nur der MwSt.-Betrag bekannt ist?"
    answer: "Teilen Sie den Umsatzsteuerbetrag durch den Dezimalsatz (0,19 oder 0,20), um den Nettowert zu erhalten. Beträgt die 20-Prozent-Steuer genau EUR 200,00, liefert 200 / 0,20 exakt EUR 1.000,00 netto und EUR 1.200,00 brutto."
  - question: "Welche Mehrwertsteuersätze gelten 2026 in Deutschland, Österreich, der Schweiz und der EU?"
    answer: "Deutschland erhebt 19 Prozent Regel- und 7 Prozent ermäßigten Satz; Österreich 20, 13 und 10 Prozent; die Schweiz 8,1, 3,8 und 2,6 Prozent; Frankreich und UK 20 Prozent; Spanien und Niederlande 21 Prozent; Finnland 25,5 Prozent und Ungarn 27 Prozent."
  - question: "Wie wirken sich Skonto oder Handelsrabatte auf die Mehrwertsteuer aus?"
    answer: "Nach dem UStG mindern Rabatte und Skonti die steuerpflichtige Bemessungsgrundlage vor Berechnung der Umsatzsteuer. Bei 10 Prozent Rabatt auf EUR 1.000 netto sinkt die Basis auf EUR 900,00, worauf 19 Prozent MwSt. exakt EUR 171,00 betragen."
  - question: "Wie werden Rechnungen mit gemischten MwSt.-Sätzen (19 %, 7 % und 0 %) korrekt summiert?"
    answer: "Jede Rechnungsposition wird mit ihrem gesetzlichen Satz versteuert und für die Umsatzsteuer-Voranmeldung nach Steuersätzen gruppiert. Bei EUR 500 zu 20 Prozent, EUR 120 zu 5 Prozent und EUR 80 zu 0 Prozent ergeben sich EUR 700,00 netto, EUR 106,00 Steuer und 15,14 Prozent Mischsatz."
  - question: "Wie berechnet man die Umsatzsteuer-Zahllast oder Vorsteuer-Erstattung im B2B?"
    answer: "Ziehen Sie die abziehbare Vorsteuer aus Eingangsrechnungen von Ihrer vereinnahmten Umsatzsteuer ab. Bei EUR 50.000 Nettoumsatz (EUR 9.500 USt. zu 19 Prozent) minus EUR 22.000 Einkäufen (EUR 4.180 Vorsteuer) beträgt die Zahllast ans Finanzamt EUR 5.320,00."
  - question: "Welchen Liquiditätsvorteil bringt das EU-Reverse-Charge-Verfahren im B2B?"
    answer: "Bei grenzüberschreitenden B2B-Leistungen innerhalb der EU stellt der Lieferant eine Netto-Rechnung ohne MwSt. (0 Prozent), und der Empfänger verbucht Umsatzsteuer und Vorsteuer zeitgleich. Bei EUR 10.000 Einkäufen zu 19 Prozent sparen Sie EUR 1.900,00 Vorfinanzierung."
---

# Mehrwertsteuer-Rechner 2026: 19%, 7%, Netto-Brutto, Rechnung & Vorsteuer

Die Mehrwertsteuer (**MwSt. / Umsatzsteuer** im DACH-Raum, **VAT** in UK, **TVA** in Frankreich, **IVA** in Spanien) prägt jede Preisauszeichnung, Ausgangsrechnung und Umsatzsteuer-Voranmeldung. Im Gegensatz zur US-Verkaufssteuer im [Umsatzsteuer- & Sales-Tax-Rechner](/de/rechner/umsatzsteuerrechner) ist die europäische Mehrwertsteuer im Endverbraucherpreis enthalten—wer Bruttobeträge einfach pauschal kürzt, erzeugt sofort falsche Steuerbuchungen.

Kombinieren Sie diesen Rechner mit dem [Margenrechner](/de/rechner/margenrechner), [Prozent-Rabatt-Rechner](/de/rechner/prozentsatz-rabatt-rechner) und [Prozentrechner](/de/rechner/prozentrechner) für fehlerfreie Angebots- und Rechnungskalkulation.

## Formel für Brutto-Netto-Umrechnung und USt.-Zahllast

Zum Aufschlagen der MwSt. multiplizieren Sie Netto mit `(1 + r/100)`. Zum **Herausrechnen der MwSt. aus einem Bruttobetrag** teilen Sie stets durch den Faktor—und im B2B-Geschäft überweisen Sie dem Finanzamt ausschließlich die Differenz aus Ausgangs-Umsatzsteuer und abziehbarer Vorsteuer:

$$\text{Netto} = \frac{\text{Brutto}}{1 + r/100}, \qquad \text{MwSt.}_{\text{enthalten}} = \text{Brutto} \times \frac{r}{100 + r}, \qquad \text{Zahllast} = \text{USt.}_{\text{Ausgang}} - \text{Vorsteuer}$$

## Ländervergleich 2026: Brutto-in-Netto-Falle (Je `1.000` Brutto)

| Land (Regelsteuersatz 2026) | Steuersatz | Faktor | Echtes Netto | Echte MwSt. | Anteil am Brutto | Fehler bei Pauschalabzug |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Schweiz (MwSt.)** | 8,1% | 1,081 | 925,07 | 74,93 | 7,49% | **6,07** |
| **Australien (GST)** | 10,0% | 1,100 | 909,09 | 90,91 | 9,09% | **9,09** |
| **Deutschland (MwSt.)** | 19,0% | 1,190 | 840,34 | 159,66 | 15,97% | **30,34** |
| **Österreich / Frankreich / UK** | 20,0% | 1,200 | 833,33 | 166,67 | 16,67% | **33,33** |
| **Spanien / Niederlande / Belgien** | 21,0% | 1,210 | 826,45 | 173,55 | 17,36% | **36,45** |
| **Finnland (2026)** | 25,5% | 1,255 | 796,81 | 203,19 | 20,32% | **51,81** |

## B2B-Umsatzsteuer-Voranmeldung & Reverse-Charge-Beispiele (2026)

| B2B-Szenario (Umsatz Netto `50.000` · Einkauf `22.000`) | Satz | Ausgangs-USt. | Vorsteuer | Saldo Finanzamt | Liquiditätsplus Reverse-Charge (`10k`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Deutschland USt.-Voranmeldung** | 19% | 9.500,00 | -4.180,00 | **5.320,00 Zahllast** | 1.900,00 |
| **Österreich / Frankreich / UK** | 20% | 10.000,00 | -4.400,00 | **5.600,00 Zahllast** | 2.000,00 |
| **Spanien / Niederlande** | 21% | 10.500,00 | -4.620,00 | **5.880,00 Zahllast** | 2.100,00 |
| **Investitionsquartal (Umsatz `15k`, Einkauf `25k`)** | 20% | 3.000,00 | -5.000,00 | **2.000,00 Erstattung** | 0,00 |

Hinweis für deutsche Selbstständige zur **Kleinunternehmerregelung (`§ 19 UStG`)**: Seit der Steuerreform gelten angehobene Umsatzgrenzen von `EUR 25.000` im Vorjahr und `EUR 100.000` im laufenden Kalenderjahr (Netto-Grenzen). Wer diese Regelung nutzt, weist `0%` Umsatzsteuer auf Ausgangsrechnungen aus, darf im Gegenzug aber keine Vorsteuer aus Eingangsrechnungen beim Finanzamt abziehen—bei hohen Startinvestitionen lohnt sich daher oft der freiwillige Wechsel zur Regelbesteuerung.

## Umsatzsteuer Strategisch mit Liquidität & Kalkulation Verknüpfen

- **Preiskalkulation & Vertrieb:** Prüfen Sie Deckungsbeiträge und Vertriebsprovisionen im [Break-Even-Rechner](/de/rechner/break-even-rechner), [ROI-Rechner](/de/rechner/roi-rechner), [Provisionsrechner](/de/rechner/provisionsrechner) und [Trinkgeldrechner](/de/rechner/trinkgeldrechner).
- **Währungen, Finanzierung & AfA:** Rechnen Sie Fremdwährungsrechnungen im [Währungsrechner](/de/rechner/waehrungsrechner) um, vergleichen Sie Liquidität im [Firmenkredit-Rechner](/de/rechner/firmenkredit-rechner) sowie [Leasingrechner](/de/rechner/leasingrechner) und planen Sie Anlagen im [Abschreibungsrechner](/de/rechner/abschreibungsrechner).
- **Steuerrücklagen & Einkommen:** Parken Sie vereinnahmte Umsatzsteuer getrennt verzinst mit dem [Spar-Rechner](/de/rechner/spar-rechner), [Festgeldrechner](/de/rechner/festgeldrechner), [Zinseszinsrechner](/de/rechner/zinseszinsrechner) und [Budgetrechner](/de/rechner/budgetrechner), und behalten Sie Steuern, Gehalt und Kaufkraft über [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner), [Gehaltsrechner](/de/rechner/gehaltsrechner), [Jahresgehalt in Stundenlohn](/de/rechner/jahresgehalt-in-stundenlohn-rechner), [Brutto-Netto-Rechner](/de/rechner/brutto-netto-rechner), [Inflationsrechner](/de/rechner/inflationsrechner) und [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner) im Blick.

## Häufig Gestellte Fragen

### Wie rechnet man 2026 Netto in Brutto mit 19 Prozent Mehrwertsteuer um?

Multiplizieren Sie den Nettobetrag mit `1,19` (oder `1 + Steuersatz/100`). Auf `EUR 1.000,00` netto entfallen bei `19%` deutscher Umsatzsteuer genau `EUR 190,00` MwSt., was `EUR 1.190,00` brutto ergibt.

### Wie rechnet man Brutto in Netto um, ohne die 19-Prozent-Abzugsfalle zu treffen?

Teilen Sie den Bruttobetrag stets durch `1,19` (bzw. `1,07` bei ermäßigtem Satz) statt `19%` abzuziehen. Bei `EUR 1.000,00` brutto ergibt `1.000 / 1,19` genau `EUR 840,34` netto und `EUR 159,66` MwSt. (`15,97%` vom Brutto)—einfaches Abziehen von `19%` erzeugt einen Buchungsfehler von `EUR 30,34`.

### Wie berechnet man Netto und Brutto, wenn nur der MwSt.-Betrag bekannt ist?

Teilen Sie den Umsatzsteuerbetrag durch den Dezimalsatz (`0,19` oder `0,20`), um den Nettowert zu erhalten. Beträgt die `20%`-Steuer genau `EUR 200,00`, liefert `200 / 0,20` exakt `EUR 1.000,00` netto und `EUR 1.200,00` brutto.

### Welche Mehrwertsteuersätze gelten 2026 in Deutschland, Österreich, der Schweiz und der EU?

Deutschland erhebt `19%` Regel- und `7%` ermäßigten Satz; Österreich `20%`, `13%` und `10%`; die Schweiz `8,1%`, `3,8%` und `2,6%`; Frankreich und UK `20%`; Spanien und Niederlande `21%`; Finnland `25,5%` und Ungarn `27%`.

### Wie wirken sich Skonto oder Handelsrabatte auf die Mehrwertsteuer aus?

Nach dem UStG mindern Rabatte und Skonti die steuerpflichtige Bemessungsgrundlage vor Berechnung der Umsatzsteuer. Bei `10%` Rabatt auf `EUR 1.000` netto sinkt die Basis auf `EUR 900,00`, worauf `19%` MwSt. exakt `EUR 171,00` betragen.

### Wie werden Rechnungen mit gemischten MwSt.-Sätzen (19 %, 7 % und 0 %) korrekt summiert?

Jede Rechnungsposition wird mit ihrem gesetzlichen Satz versteuert und für die Umsatzsteuer-Voranmeldung nach Steuersätzen gruppiert. Bei `EUR 500` zu `20%`, `EUR 120` zu `5%` und `EUR 80` zu `0%` ergeben sich `EUR 700,00` netto, `EUR 106,00` Steuer und `15,14%` Mischsatz.

### Wie berechnet man die Umsatzsteuer-Zahllast oder Vorsteuer-Erstattung im B2B?

Ziehen Sie die abziehbare Vorsteuer aus Eingangsrechnungen von Ihrer vereinnahmten Umsatzsteuer ab. Bei `EUR 50.000` Nettoumsatz (`EUR 9.500` USt. zu `19%`) minus `EUR 22.000` Einkäufen (`EUR 4.180` Vorsteuer) beträgt die Zahllast ans Finanzamt `EUR 5.320,00`.

### Welchen Liquiditätsvorteil bringt das EU-Reverse-Charge-Verfahren im B2B?

Bei grenzüberschreitenden B2B-Leistungen innerhalb der EU stellt der Lieferant eine Netto-Rechnung ohne MwSt. (`0%`), und der Empfänger verbucht Umsatzsteuer und Vorsteuer zeitgleich. Bei `EUR 10.000` Einkäufen zu `19%` sparen Sie `EUR 1.900,00` Vorfinanzierung.
