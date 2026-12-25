---
title: "Zakat-Rechner"
description: "Berechnen Sie Ihre jährliche Zakat (2,5 % Mondjahr / 2,5775 % Sonnenjahr) in 14 Währungen mit Gold- & Silber-Nisab, 24K–14K Feingold, ETF-Quote, Ushur und CSV-Export."
metaTitle: "Zakat-Rechner 2026 — Gold/Silber Nisab & 2,5 %"
metaDescription: "Zakat-Rechner 2026: 2,5 % auf Ersparnisse, 24K–14K Goldschmuck, Silber, Aktien/ETFs (25-%-Quote), Krypto und Geschäftsvermögen abzüglich fälliger Schulden."
faqs:
  - question: "Wie hoch ist der Gold- und Silber-Nisab im Jahr 2026?"
    answer: "Nach klassischem/AAOIFI-Maßstab entspricht der Nisab 85 g Feingold (24K) oder 595 g Feinsilber (999); die hanafitische Tola-Norm nutzt 87,48 g Gold bzw. 612,36 g Silber. Bei 2026er Richtkursen (110 €/g Gold, 1,28 €/g Silber) liegt der klassische Gold-Nisab bei 9.350 € (hanafitisch 9.622,80 €) und der Silber-Nisab bei 761,60 € (hanafitisch 783,82 €)."
  - question: "Soll ich den Gold-Nisab oder den Silber-Nisab wählen?"
    answer: "Da Silber historisch stark hinter Gold zurückblieb, liegt der Silber-Nisab (~762 €) deutlich unter dem Gold-Nisab (~9.350 €). Hanafitische Gelehrte und Hilfswerke empfehlen häufig Silber zugunsten Bedürftiger, während viele europäische Gelehrtenräte den Gold-Nisab als realistischeres Wohlstandskriterium heranziehen."
  - question: "Wie wird die Zakat auf 22K-, 21K-, 18K- oder 14K-Goldschmuck berechnet?"
    answer: "Entscheidend ist allein der reine Feingoldanteil (24K), ohne Legierung oder Edelsteine. Multiplizieren Sie das Bruttogewicht mit dem Feingehalt (`22K = 91,67 %`, `18K = 75 %`, `14K = 58,33 %`): 60 g 18K-Gold entsprechen exakt 45 g Feingold (4.950 € bei 110 €/g)."
  - question: "Warum beträgt der Zakat-Satz im Sonnenjahr 2,5775 % statt 2,5 %?"
    answer: "Der klassische Satz von 1/40 (2,5 %) gilt für das islamische Mondjahr (Hawl, 354,36 Tage). Wer seine Zakat am festen Datum des gregorianischen Sonnenjahrs (365,25 Tage) abrechnet, gleicht die rund 11 zusätzlichen Tage mit exakt 2,5775 % aus."
  - question: "Wie berechne ich die Zakat auf Aktien, ETF-Sparpläne und Kryptowährungen?"
    answer: "Aktive Trading-Positionen und Kryptowährungen unterliegen zu 100 % dem Marktwert. Bei langfristigen Aktien- und ETF-Sparplänen erlaubt der AAOIFI-Standard eine Besteuerung des zugrunde liegenden zakatpflichtigen Umlaufvermögens — in der Praxis verbreitet als 25-%-Pauschale (effektiv 0,625 %)."
  - question: "Darf ich meine gesamte 20-Jahres-Baufinanzierung vom Zakat-Vermögen abziehen?"
    answer: "Nein. Gemäß AAOIFI-Standard Nr. 35 und herrschender Meinung dürfen nur unmittelbar fällige Rechnungen, Steuerschulden und kurzfristig fällige Kreditraten abgezogen werden — nicht die gesamte langfristige Hypothekenrestschuld."
  - question: "Wie hoch ist der Satz bei landwirtschaftlicher Zakat (Ushur)?"
    answer: "Die Ernte-Zakat (Ushur) wird bei der Ernte getrennt von den 2,5 % berechnet: 10 % bei rein natürlicher Bewässerung (Regen/Quellen), 5 % bei künstlicher Bewässerung (Pumpen/Brunnen) und 7,5 % bei gemischter Bewässerung."
  - question: "Wer sind die acht berechtigten Zakat-Empfänger (Asnaf)?"
    answer: "Sure At-Tauba (9:60) nennt acht Gruppen: die Armen (Al-Fuqara), die Bedürftigen (Al-Masakin), Zakat-Verwalter, jene deren Herzen gewonnen werden sollen, Befreiung aus Unfreiheit, Verschuldete (Al-Gharimin), auf dem Weg Gottes sowie in Not geratene Reisende (Ibn as-Sabil)."
---

Als dritte Säule des Islam ist die **Zakat al-Maal** eine verpflichtende jährliche Vermögensabgabe von einem Vierzigstel (**2,5 %** pro Mondjahr) auf überschüssiges Nettovermögen oberhalb des **Nisab**, sofern dieses ein volles Mondjahr (**Hawl**) gehalten wurde. Für eine korrekte Berechnung müssen Karat-Schmuckstücke in reines `24K`-Feingold umgerechnet, langfristige ETF-Depots von aktivem Handel getrennt und nur kurzfristig fällige Verbindlichkeiten abgezogen werden.

Unser **Zakat-Rechner 2026** unterstützt **14 Währungen** mit automatisch skalierten, editierbaren 2026-Richtkursen, schaltet zwischen **Gold- & Silber-Nisab**, **Klassisch (`85 g / 595 g`) vs. Hanafitisch (`87,48 g / 612,36 g`)** sowie **Mondjahr (`2,5 %`) vs. Sonnenjahr (`2,5775 %`)** um und bietet separate Module für **24K–14K-Feingold** sowie **Ernte-Ushur (`10 % / 5 % / 7,5 %`)** samt **8-Asnaf-Verteilungsplan**. Ergänzen Sie Ihre Vermögensübersicht im [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner) und [Spar-Rechner](/de/rechner/spar-rechner).

## Formel für Reinvermögen, Karat-Umrechnung & Mond-/Sonnenjahr

Erreicht oder überschreitet Ihr zakatpflichtiges Nettovermögen `W_netto` über einen vollen *Hawl* die Nisab-Grenze, berechnet sich die Abgabe wie folgt:

$$
W_{\text{netto}} = \left(L + P_{\text{Au}} \sum_{k} g_k \frac{k}{24} + P_{\text{Ag}} g_{\text{Ag}} + I_{\text{aktiv}} + p_{\text{LT}} I_{\text{LT}} + G\right) - S_{\text{kurz}}, \qquad Z = r_{\text{Kal}} \cdot W_{\text{netto}}
$$

- **Karat-Feingold-Faktoren (`k/24`):** `24K` (`999er`) = `100 %`, `22K` (`916er`) = `91,67 %`, `21K` (`875er`) = `87,50 %`, `18K` (`750er`) = `75,00 %`, `14K` (`585er`) = `58,33 %`. Edelsteine und Fassungen bleiben zakatfrei.
- **Steuerfreie Güter des Eigenbedarfs:** Selbst bewohnte Immobilien, Privatfahrzeuge, Hausrat und Arbeitsmittel sind `0 %` befreit; bei Mietobjekten zählen allein angesparte Netto-Mietüberschüsse am Stichtag (berechnen Sie Cashflows im [Mietobjekt-Rechner](/de/rechner/mietobjekt-rechner)).

## Rechenbeispiel 2026: Familie im DACH-Raum (`18K`-Gold & ETF-Depot)

Eine Familie prüft ihre Zakat 2026 bei editierbaren Tagesrichtkursen von **`110,00 €/g`** für `24K`-Feingold und **`1,28 €/g`** für `999`-Silber nach dem klassischen Gold-Nisab (`85 g` = **`9.350,00 €`**):

1. **Bargeld & Bankguthaben:** **`14.200,00 €`** auf Giro- und Tagesgeldkonten (konventionelle Guthabenzinsen getrennt bereinigen).
2. **`18K`-Goldschmuck (`60 g` Brutto):** `60 g × (18 / 24) = 45,00 g` Feingold `24K` × `110,00 €/g` = **`4.950,00 €`**.
3. **Wertpapiere & ETFs:** `4.000 €` aktive Aktien/Krypto (`100 %`) + `24.000 €` langfristiger Welt-ETF-Sparplan mit der `25-%`-Umlaufquote (`6.000 €`) = **`10.000,00 €`** (prüfen Sie Ihr Depot im [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner)).
4. **Bruttovermögen abzüglich fälliger Schulden:** `29.150,00 €` Brutto minus `1.150 €` offene Rechnungen und `1.000 €` fällige Steuern (`2.150 €`) = **`27.000,00 €`** Reinvermögen (klar oberhalb des Gold-Nisab von `9.350,00 €`).
5. **Fällige Jahres-Zakat:** Im **Mondjahr (`2,5 %`)** ergeben sich exakt **`675,00 €`** (`56,25 €/Monat`), im **Sonnenjahr (`2,5775 %`)** **`695,92 €`**.

## 2026-Benchmarks nach Währung & Nisab-Standard

| Beispielprofil (2026-Kurse) | Aktiver Nisab | Feingold-Äquiv. | Nettovermögen | Mondjahr (2,5 %) | Sonnenjahr (2,5775 %) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **DE Familie (`110 €/g` Gold)** | `9.350,00 €` (Gold 85 g) | 45,00 g (`60 g` 18K) | `27.000,00 €` | **`675,00 €`** | `695,92 €` |
| **EU Familie (`110 €/g` Gold)** | `9.350,00 €` (Gold 85 g) | 30,00 g (`40 g` 18K) | `25.500,00 €` | **`637,50 €`** | `657,26 €` |
| **US Familie (`$117`/g Gold)** | `$9,945.00` (Gold 85 g) | 36,67 g (`40 g` 22K) | `$39,290.00` | **`$982.25`** | `$1,012.70` |
| **UK Hanafi (`£1.07`/g Silber)** | `£655.23` (Silber 612,36 g) | 45,83 g (`50 g` 22K) | `£22,123.67` | **`£553.09`** | `£570.24` |

**Ernte-Ushur-Beispiel:** Bei `10.000 €` Brutto-Erntewert fallen bei Regenbewässerung `1.000,00 €` (`10 %`) und bei künstlicher Bewässerung `500,00 €` (`5 %`) an.

## Praxistipps & Hinweis

- **Fremdwährungskonten umrechnen:** Halten Sie Guthaben in EUR, CHF, USD oder GBP, rechnen Sie diese am Stichtag im [Währungsrechner](/de/rechner/waehrungsrechner) zum Tageskurs um.
- **Hinweis:** Die vorbelegten Edelmetallpreise sind editierbare 2026-Richtwerte; ersetzen Sie diese durch den tagesaktuellen Grammpreis Ihres Edelmetallhändlers und wenden Sie sich bei komplexen Firmenbeteiligungen an einen qualifizierten Gelehrten.

## Häufig Gestellte Fragen

### Wie hoch ist der Gold- und Silber-Nisab im Jahr 2026?
Nach klassischem/AAOIFI-Maßstab entspricht der Nisab 85 g Feingold (24K) oder 595 g Feinsilber (999); die hanafitische Tola-Norm nutzt 87,48 g Gold bzw. 612,36 g Silber. Bei 2026er Richtkursen (110 €/g Gold, 1,28 €/g Silber) liegt der klassische Gold-Nisab bei 9.350 € (hanafitisch 9.622,80 €) und der Silber-Nisab bei 761,60 € (hanafitisch 783,82 €).

### Soll ich den Gold-Nisab oder den Silber-Nisab wählen?
Da Silber historisch stark hinter Gold zurückblieb, liegt der Silber-Nisab (~762 €) deutlich unter dem Gold-Nisab (~9.350 €). Hanafitische Gelehrte und Hilfswerke empfehlen häufig Silber zugunsten Bedürftiger, während viele europäische Gelehrtenräte den Gold-Nisab als realistischeres Wohlstandskriterium heranziehen.

### Wie wird die Zakat auf 22K-, 21K-, 18K- oder 14K-Goldschmuck berechnet?
Entscheidend ist allein der reine Feingoldanteil (24K), ohne Legierung oder Edelsteine. Multiplizieren Sie das Bruttogewicht mit dem Feingehalt (`22K = 91,67 %`, `18K = 75 %`, `14K = 58,33 %`): 60 g 18K-Gold entsprechen exakt 45 g Feingold (4.950 € bei 110 €/g).

### Warum beträgt der Zakat-Satz im Sonnenjahr 2,5775 % statt 2,5 %?
Der klassische Satz von 1/40 (2,5 %) gilt für das islamische Mondjahr (Hawl, 354,36 Tage). Wer seine Zakat am festen Datum des gregorianischen Sonnenjahrs (365,25 Tage) abrechnet, gleicht die rund 11 zusätzlichen Tage mit exakt 2,5775 % aus.

### Wie berechne ich die Zakat auf Aktien, ETF-Sparpläne und Kryptowährungen?
Aktive Trading-Positionen und Kryptowährungen unterliegen zu 100 % dem Marktwert. Bei langfristigen Aktien- und ETF-Sparplänen erlaubt der AAOIFI-Standard eine Besteuerung des zugrunde liegenden zakatpflichtigen Umlaufvermögens — in der Praxis verbreitet als 25-%-Pauschale (effektiv 0,625 %).

### Darf ich meine gesamte 20-Jahres-Baufinanzierung vom Zakat-Vermögen abziehen?
Nein. Gemäß AAOIFI-Standard Nr. 35 und herrschender Meinung dürfen nur unmittelbar fällige Rechnungen, Steuerschulden und kurzfristig fällige Kreditraten abgezogen werden — nicht die gesamte langfristige Hypothekenrestschuld.

### Wie hoch ist der Satz bei landwirtschaftlicher Zakat (Ushur)?
Die Ernte-Zakat (Ushur) wird bei der Ernte getrennt von den 2,5 % berechnet: 10 % bei rein natürlicher Bewässerung (Regen/Quellen), 5 % bei künstlicher Bewässerung (Pumpen/Brunnen) und 7,5 % bei gemischter Bewässerung.

### Wer sind die acht berechtigten Zakat-Empfänger (Asnaf)?
Sure At-Tauba (9:60) nennt acht Gruppen: die Armen (Al-Fuqara), die Bedürftigen (Al-Masakin), Zakat-Verwalter, jene deren Herzen gewonnen werden sollen, Befreiung aus Unfreiheit, Verschuldete (Al-Gharimin), auf dem Weg Gottes sowie in Not geratene Reisende (Ibn as-Sabil).

## Weiterführende Vermögens-, Spar-, Anlage- & Steuerrechner

Strukturieren Sie Ersparnisse, Depots, Fremdwährungen und Haushaltsbudget mit unseren spezialisierten Rechnern:

- **Vermögen & Sparen:** [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner), [Spar-Rechner](/de/rechner/spar-rechner), [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner), [Festgeld-Rechner](/de/rechner/festgeld-rechner), [Budgetrechner](/de/rechner/budgetrechner) und [Währungsrechner](/de/rechner/waehrungsrechner).
- **Geldanlage & Altersvorsorge:** [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), [S&P-500-Renditerechner](/de/rechner/sp500-renditerechner), [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner), [Investmentfonds-Rechner](/de/rechner/investmentfonds-rechner), [Anleihenrechner](/de/rechner/anleihenrechner), [Rentenrechner](/de/rechner/rentenrechner), [401(k)-Rechner](/de/rechner/401k-rechner) und [Roth IRA Rechner](/de/rechner/roth-ira-rechner).
- **Immobilien, Einkommen, Steuern & Kredite:** [Immobilienrechner](/de/rechner/immobilienrechner), [Mietobjekt-Rechner](/de/rechner/mietobjekt-rechner), [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner), [Gehaltsrechner](/de/rechner/gehaltsrechner), [Inflationsrechner](/de/rechner/inflationsrechner), [Schuldenkonsolidierungsrechner](/de/rechner/schuldenkonsolidierungsrechner) und [Kreditrechner](/de/rechner/kreditrechner).
