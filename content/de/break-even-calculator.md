---
title: "Break-Even-Point-Rechner (Gewinnschwelle)"
metaTitle: "Break-Even-Rechner 2026: Gewinnschwelle & Marge"
description: "Berechnen Sie Gewinnschwelle (Menge & Umsatz netto), Stückdeckungsbeitrag, Sicherheitsmarge, Multi-Produkt-Mix, 19 % USt-Abzug und Cashflow-Break-Even."
metaDescription: "Break-Even-Rechner 2026: Gewinnschwelle in Stück & Umsatz netto, Deckungsbeitrag, Sicherheitsmarge, 19 %-USt-Nettopreis, Multi-SKU-Mix, Sensitivität & CSV."
metaKeywords: "break even rechner 2026, gewinnschwelle berechnen, stueckdeckungsbeitrag, sicherheitsmarge, mehrprodukt break even, cashflow break even"
faqs:
  - question: "Was ist der Stückdeckungsbeitrag und warum bestimmt er die Gewinnschwelle?"
    answer: "Der Stückdeckungsbeitrag entspricht dem Netto-Verkaufspreis abzüglich der gesamten variablen Stückkosten (Wareneinsatz, Versand und prozentuale Zahlungsgebühren). Er zeigt, wie viel Euro jedes verkaufte Stück zur Deckung der Fixkosten beiträgt. Bei 75,00 € netto und 45,00 € variablen Kosten bleiben 30,00 € Deckungsbeitrag (40,0 % Quote), sodass 600 Stück exakt 18.000 € Fixkosten decken."
  - question: "Warum muss vor der Break-Even-Rechnung zwingend die 19 % Umsatzsteuer abgezogen werden?"
    answer: "Die Umsatzsteuer ist für vorsteuerabzugsberechtigte Betriebe ein durchlaufender Posten für das Finanzamt. Wer mit dem Bruttopreis von 89,25 € statt 75,00 € netto rechnet, überschätzt seinen Stückdeckungsbeitrag um 14,25 € und kalkuliert eine gefährlich niedrige Gewinnschwelle."
  - question: "Was passiert bei einem negativen oder null Stückdeckungsbeitrag?"
    answer: "Die Gewinnschwelle ist mathematisch unerreichbar, da jedes zusätzlich verkaufte Stück den operativen Verlust weiter vergrößert. Vor jeder Absatzsteigerung müssen Netto-Verkaufspreis angehoben oder Einkaufs- und Logistikkosten gesenkt werden."
  - question: "Wie berechne ich den Break-Even-Umsatz bei einem Mehrprodukt-Sortiment?"
    answer: "Multiplizieren Sie die Deckungsbeitragsquote jedes Produkts mit seinem Umsatzanteil und addieren Sie die gewichteten Werte zur Gesamt-DB-Quote. Teilen Sie anschließend die Fixkosten durch diese gewichtete Quote: Bei 46,5 % gewichteter DB-Quote sinkt der Gesamt-Break-Even-Umsatz für 18.000 € Fixkosten auf 38.709,68 €."
  - question: "Warum führt ein 10-%-Rabatt im Online-Handel oft in die Mengen-Falle?"
    answer: "Ein Preisnachlass mindert fast ausschließlich den Deckungsbeitrag, während Wareneinsatz und Versand stabil bleiben. Bei 40 % DB-Quote (75 € netto, 42 € direkte variable Kosten, 4 % Gebühr) zwingt ein 10-%-Rabatt zu 31,58 % mehr Stückabsatz, allein um die Gewinnschwelle zu halten."
  - question: "Worin unterscheidet sich der buchhalterische vom Cashflow-Break-Even?"
    answer: "Die buchhalterische Gewinnschwelle (EBIT = 0) enthält nicht zahlungswirksame Abschreibungen in den Fixkosten, lässt jedoch Kredittilgungen und laufende Ersatzinvestitionen außen vor. Der Cashflow-Break-Even zieht Abschreibungen ab und rechnet Tilgung plus CapEx hinzu – in unserem Beispiel 650 statt 600 Stück (+50 Stück)."
  - question: "Welche Aussagekraft hat der Degree of Operating Leverage (DOL)?"
    answer: "Der Operating Leverage teilt den Gesamtdeckungsbeitrag durch das operative Ergebnis (EBIT). Ein DOL von 4,00x bei 800 Stück bedeutet, dass 10 % mehr Absatz das EBIT um 40 % steigern – umgekehrt schrumpft ein Umsatzrückgang von 10 % den Gewinn ebenfalls um 40 %."
  - question: "Welche Sicherheitsmarge sollten Unternehmen 2026 mindestens anstreben?"
    answer: "Die Sicherheitsmarge misst den zulässigen Umsatzrückgang bis zur Verlustzone. Dienstleister und SaaS-Anbieter zielen meist auf 20 % bis 30 %, während E-Commerce, Gastronomie und saisonale Produktion 25 % bis 40 % anpeilen, um Nachfrage- oder Werbekostenschwankungen abzufedern."
---

Der **Break-Even-Point** (im deutschen Rechnungswesen **Gewinnschwelle** oder **Kostendeckungspunkt**) markiert die exakte Absatzmenge oder den Nettoumsatz, ab dem sämtliche fixen und variablen Kosten vollständig gedeckt sind (`EBIT = 0`). Erst ab dem nächsten verkauften Stück entsteht echter Unternehmensgewinn.

Dieser **Break-Even-Rechner 2026** deckt vier zentrale Controlling-Perspektiven ab: **Einzelprodukt-CVP** mit automatischem `19 %`-USt-Abzug, **Multi-SKU-Umsatzmix**, eine **`5 × 5`-Preis-Kosten-Sensitivitätsmatrix** inkl. Rabatt-Fallen-Check sowie den direkten Vergleich zwischen **buchhalterischer Gewinnschwelle und Cashflow-Break-Even**.

## Break-Even-Formeln, Gewichteter Mix & Cashflow-Schwelle

Für monatliche Fixkosten `K_fix`, Netto-Verkaufspreis `P_netto = P_brutto / (1 + USt)`, gesamte variable Stückkosten `k_v` (direkter Wareneinsatz plus `%`-Gebühren) sowie einen Produktmix mit Umsatzanteilen `w_i` gelten:

$$x_{\text{BE}} = \frac{K_{\text{fix}}}{P_{\text{netto}} - k_v}, \qquad U_{\text{BE}}^{\text{Mix}} = \frac{K_{\text{fix}}}{\sum_{i} w_i \cdot \frac{P_i - k_{v,i}}{P_i}}, \qquad x_{\text{Cash}} = \frac{K_{\text{fix}} - \text{AfA} + \text{Tilgung} + \text{CapEx}}{P_{\text{netto}} - k_v}$$

Dabei stehen:
* **P_netto − k_v**: Stückdeckungsbeitrag (`DB`), der strikt größer als `0` sein muss.
* **w_i**: Umsatzanteil des jeweiligen Artikels im Gesamtsortiment (`Summe w_i = 1`).
* **AfA, Tilgung, CapEx**: Liquiditätsüberleitung durch Herausrechnen nicht zahlungswirksamer Abschreibungen und Einbeziehen von Kredittilgung sowie Ersatzinvestitionen.

## Durchgerechnetes Beispiel 2026: Deutscher Online-Shop (`89,25 €` Brutto inkl. `19 %` USt)

Ein D2C-Online-Händler trägt **`18.000 €`** monatliche Fixkosten (Lager, Personal inkl. Arbeitgeber-Sozialabgaben, Software sowie `2.000 €` Abschreibungen). Der Brutto-Shoppreis beträgt **`89,25 €`** inkl. `19 %` USt (`14,25 €` USt -> **`75,00 €` netto**), die direkten variablen Kosten liegen bei **`42,00 €`** und die Zahlungsgebühren bei **`4,0 %`** (`3,00 €` -> **`45,00 €`** variable Stückkosten gesamt).

| Controlling-Kennzahl (2026) | Exakter Wert | Betriebswirtschaftliche Bedeutung |
| :--- | :--- | :--- |
| **Stückdeckungsbeitrag (`DB`)** | **`30,00 €`** (`40,0 %` DB-Quote) | `75,00 € − (42,00 € + 3,00 €)` je Netto-Stück |
| **Buchhalterische Gewinnschwelle** | **`600` Stück** / **`45.000 €` netto** | `18.000 € ÷ 30,00 €` (oder `18.000 € ÷ 0,40`) |
| **Zielgewinn (`9.000 €` EBIT/Monat)** | **`900` Stück** / **`67.500 €` netto** | `(18.000 € + 9.000 €) ÷ 30,00 €` |
| **Ist-Absatz (`800` Stück/Monat)** | **`6.000 €` EBIT** (`25,0 %` Sicherheit) | Umsatz darf um `200` Stück (`15.000 €`) fallen |
| **Operating Leverage (`DOL`)** | **`4,00×`** | `+10 %` Absatz steigern das EBIT um `+40 %` |
| **Rabatt-Falle (`-10 %` Nachlass)** | **`+31,58 %` Mehrabsatz (`790` Stück)** | Ein `10 %`-Rabatt verlangt `190` zusätzliche Stück am Break-Even |
| **Cashflow-Break-Even (`+2.600 €` Tilgung, `+900 €` CapEx)** | **`650` Stück** / **`48.750 €` netto** | Zahlungswirksame Fixpflichten = `19.500 €` (`+50` Stück über Bilanz-BE) |

Kombiniert der Shop sein Kernprodukt (`60 %` Mix) mit einem margenstarken Premium-Set (`135 €` netto, `54 €` variabel, `25 %` Mix) und Zubehör (`15 %` Mix), steigt die **gewichtete DB-Quote auf `46,5 %`** und drückt den benötigten Gesamt-Break-Even-Umsatz auf **`38.709,68 €` netto**.

## Verwandte Unternehmens-, Preis- & Finanzrechner

Verfeinern Sie Ihre Preiskalkulation im [Margenrechner](/de/rechner/margenrechner), prüfen Sie Brutto-Netto-Abzüge mit dem [Mehrwertsteuer-Rechner](/de/rechner/mehrwertsteuer-rechner) und [Umsatzsteuerrechner](/de/rechner/umsatzsteuerrechner), und berechnen Sie Vertriebsvergütungen im [Provisionsrechner](/de/rechner/provisionsrechner).

Für Betriebsfinanzierung und Liquidität vergleichen Sie Angebote im [Firmenkredit-Rechner](/de/rechner/firmenkredit-rechner), [Kreditrechner](/de/rechner/kreditrechner), [Zahlungsrechner](/de/rechner/zahlungsrechner), [Effektivzins-Rechner](/de/rechner/effektivzins-rechner) und [Zinssatzrechner](/de/rechner/zinssatzrechner).

Bewerten Sie Investitionen und Abschreibungen über den [ROI-Rechner](/de/rechner/roi-rechner), [IRR-Rechner](/de/rechner/irr-rechner), [CAGR-Rechner](/de/rechner/cagr-rechner), [Abschreibungsrechner](/de/rechner/abschreibungsrechner), [Finanzrechner](/de/rechner/finanzrechner) und [Budgetrechner](/de/rechner/budgetrechner). Planen Sie Personal, Inflation, Wechselkurse und Unternehmervermögen mit dem [Gehaltsrechner](/de/rechner/gehaltsrechner), [Stundenlohn-in-Jahresgehalt-Rechner](/de/rechner/stundenlohn-in-jahresgehalt-rechner), [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner), [Inflationsrechner](/de/rechner/inflationsrechner), [Währungsrechner](/de/rechner/waehrungsrechner), [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner) und [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner).

## Häufig Gestellte Fragen

### Was ist der Stückdeckungsbeitrag und warum bestimmt er die Gewinnschwelle?
Der Stückdeckungsbeitrag entspricht dem Netto-Verkaufspreis abzüglich der gesamten variablen Stückkosten (Wareneinsatz, Versand und prozentuale Zahlungsgebühren). Er zeigt, wie viel Euro jedes verkaufte Stück zur Deckung der Fixkosten beiträgt. Bei `75,00 €` netto und `45,00 €` variablen Kosten bleiben `30,00 €` Deckungsbeitrag (`40,0 %` Quote), sodass `600` Stück exakt `18.000 €` Fixkosten decken.

### Warum muss vor der Break-Even-Rechnung zwingend die 19 % Umsatzsteuer abgezogen werden?
Die Umsatzsteuer ist für vorsteuerabzugsberechtigte Betriebe ein durchlaufender Posten für das Finanzamt. Wer mit dem Bruttopreis von `89,25 €` statt `75,00 €` netto rechnet, überschätzt seinen Stückdeckungsbeitrag um `14,25 €` und kalkuliert eine gefährlich niedrige Gewinnschwelle.

### Was passiert bei einem negativen oder null Stückdeckungsbeitrag?
Die Gewinnschwelle ist mathematisch unerreichbar, da jedes zusätzlich verkaufte Stück den operativen Verlust weiter vergrößert. Vor jeder Absatzsteigerung müssen Netto-Verkaufspreis angehoben oder Einkaufs- und Logistikkosten gesenkt werden.

### Wie berechne ich den Break-Even-Umsatz bei einem Mehrprodukt-Sortiment?
Multiplizieren Sie die Deckungsbeitragsquote jedes Produkts mit seinem Umsatzanteil und addieren Sie die gewichteten Werte zur Gesamt-DB-Quote. Teilen Sie anschließend die Fixkosten durch diese gewichtete Quote: Bei `46,5 %` gewichteter DB-Quote sinkt der Gesamt-Break-Even-Umsatz für `18.000 €` Fixkosten auf `38.709,68 €`.

### Warum führt ein 10-%-Rabatt im Online-Handel oft in die Mengen-Falle?
Ein Preisnachlass mindert fast ausschließlich den Deckungsbeitrag, während Wareneinsatz und Versand stabil bleiben. Bei `40 %` DB-Quote (`75 €` netto, `42 €` direkte variable Kosten, `4 %` Gebühr) zwingt ein `10 %`-Rabatt zu `31,58 %` mehr Stückabsatz, allein um die Gewinnschwelle zu halten.

### Worin unterscheidet sich der buchhalterische vom Cashflow-Break-Even?
Die buchhalterische Gewinnschwelle (`EBIT = 0`) enthält nicht zahlungswirksame Abschreibungen in den Fixkosten, lässt jedoch Kredittilgungen und laufende Ersatzinvestitionen außen vor. Der Cashflow-Break-Even zieht Abschreibungen ab und rechnet Tilgung plus CapEx hinzu – in unserem Beispiel `650` statt `600` Stück (`+50` Stück).

### Welche Aussagekraft hat der Degree of Operating Leverage (DOL)?
Der Operating Leverage teilt den Gesamtdeckungsbeitrag durch das operative Ergebnis (`EBIT`). Ein `DOL` von `4,00×` bei `800` Stück bedeutet, dass `10 %` mehr Absatz das `EBIT` um `40 %` steigern – umgekehrt schrumpft ein Umsatzrückgang von `10 %` den Gewinn ebenfalls um `40 %`.

### Welche Sicherheitsmarge sollten Unternehmen 2026 mindestens anstreben?
Die Sicherheitsmarge misst den zulässigen Umsatzrückgang bis zur Verlustzone. Dienstleister und SaaS-Anbieter zielen meist auf `20 %` bis `30 %`, während E-Commerce, Gastronomie und saisonale Produktion `25 %` bis `40 %` anpeilen, um Nachfrage- oder Werbekostenschwankungen abzufedern.
