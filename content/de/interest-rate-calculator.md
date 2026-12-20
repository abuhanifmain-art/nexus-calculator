---
title: "Zinssatzrechner"
metaTitle: "Zinssatzrechner 2026 – Kredit- & Sparzins"
description: "Berechnen Sie Sollzins und effektiven Jahreszins aus Darlehen und Monatsrate, lösen Sie die Zielrendite für Einmalanlagen und Sparpläne oder rechnen Sie Nominal- in Effektivzins um."
metaDescription: "Zinssatzrechner 2026: Sollzins & Effektivzins aus Monatsrate berechnen, Zielrendite für Sparpläne lösen, Nominalzins in Effektivzins umrechnen & CSV-Export."
metaKeywords: "zinssatzrechner 2026, kreditzins berechnen, effektiver jahreszins rechner, zielrendite sparplan, nominalzins effektivzins umrechnen, 72er regel"
faqs:
  - question: "Wie berechne ich den genauen Kreditzins aus Darlehensbetrag, Monatsrate und Laufzeit?"
    answer: "Da sich die Annuitätenformel nicht algebraisch nach dem Zinssatz umstellen lässt, ermittelt unser Kreditzins-Modus den exakten Monatszins numerisch per Newton-Raphson-Iteration. Daraus erhalten Sie unmittelbar den gebundenen Sollzins p. a. (12 × r_m), den effektiven Jahreszins nach PAngV sowie die gesamten Zinskosten."
  - question: "Was ist der Unterschied zwischen gebundenem Sollzins und effektivem Jahreszins nach PAngV?"
    answer: "Der gebundene Sollzins bezeichnet den reinen Nominalzins pro Jahr ohne unterjährige Verrechnung und ohne Nebenkosten. Der effektive Jahreszins (Effektivzins) berücksichtigt sowohl die monatliche Zinsverrechnung als auch einmalige Kreditgebühren oder ein Disagio, indem er den Zinssatz auf den tatsächlich ausgezahlten Nettobetrag bezieht."
  - question: "Welcher Zinssatz steckt hinter einem Autokredit über 30.000 € bei 585 € Monatsrate über 60 Monate?"
    answer: "Bei 60 Raten zu 585,00 € zahlen Sie insgesamt 35.100,00 € zurück – also genau 5.100,00 € Zinsen. Mathematisch entspricht dieses Händlerangebot einem gebundenen Sollzins von 6,36 % p. a. und einem effektiven Jahreszins von 6,55 % p. a."
  - question: "Funktioniert der Zinssatzrechner sowohl für Einmalanlagen als auch für monatliche Sparpläne?"
    answer: "Ja. Im Modus Spar- & Zielrendite berechnet die Wurzelformel i = (K_n / K_0)^(1/n) − 1 Einmalanlagen exakt; sobald Sie eine monatliche Sparrate ergänzen, löst unser Motor den internen Zinsfuß numerisch. Beispiel: 10.000 € Startkapital plus 250 €/Monat erreichen 100.000 € in 15 Jahren bei exakt 6,46 % Effektivzins p. a. (6,27 % monatlicher Nominalzins)."
  - question: "Wie wirken sich Abgeltungsteuer (26,375 %), KESt und Inflation auf die nötige Bruttorendite aus?"
    answer: "Die berechnete Zielrendite entspricht dem Nettozins nach Steuern. Bei 26,375 % deutscher Abgeltungsteuer (oberhalb des Sparer-Pauschbetrags von 1.000 €/2.000 €) erfordert ein Nettoziel von 6,59 % p. a. bei jährlicher Besteuerung bereits 8,96 % Bruttorendite. Für reale Kaufkraft bei 2,5 % Inflation rechnet die Fisher-Gleichung den nötigen Nominalzins automatisch hoch."
  - question: "Warum senkt eine längere Kreditlaufzeit zwar die Monatsrate, erhöht aber die Gesamtkosten massiv?"
    answer: "Bei 300.000 € Baufinanzierung zu 6,00 % Sollzins senkt der Wechsel von 15 auf 30 Jahre die Monatsrate von 2.531,57 € auf 1.798,65 €, lässt die gesamten Zinskosten jedoch von 155.682,69 € auf 347.514,57 € explodieren (+191.831,88 € Mehrkosten). Unsere Laufzeit-Vergleichstabelle zeigt diesen Effekt sofort auf einen Blick."
  - question: "Warum ist der Effektivzins bei monatlicher oder täglicher Zinsgutschrift höher als der Nominalzins?"
    answer: "Durch die unterjährige Zinsgutschrift erzeugen bereits gutgeschriebene Zinsen im selben Kalenderjahr Zinseszinsen. Ein Nominalzins von 20,00 % bei täglicher Verrechnung (m = 365) entspricht deshalb einem effektiven Jahreszins von exakt 22,13 % (+213 Basispunkte)."
  - question: "Welche Zielrendite gilt für langfristige Geldanlagen im DACH-Raum als realistisch?"
    answer: "Als historische Orientierung: bis 3,5 % p. a. entsprechen Tagesgeld, Festgeld und erstklassigen Euro-Staatsanleihen; 3,5 % bis 6,5 % passen zu ausgewogenen Mischportfolios; 6,5 % bis 10,0 % erfordern breit gestreute globale Aktien-ETFs über 10+ Jahre. Werte über 10 % p. a. sprechen dafür, den Anlagehorizont zu verlängern oder die Sparrate zu erhöhen."
---

Ob Sie die **wahren Zinskosten hinter einer Händler-Monatsrate** aufdecken, die **exakte Zielrendite für eine Einmalanlage oder einen ETF-Sparplan** berechnen oder **Nominal- und Effektivzins** präzise ineinander umrechnen möchten – dieser **Zinssatzrechner 2026** vereint alle drei finanzmathematischen Verfahren in einem Werkzeug:

1. **Kreditzins-Rückrechnung (Sollzins & Effektivzins):** Ermittelt aus Darlehensbetrag, Monatsrate, Laufzeit und eventuellen Einmalgebühren den exakten **Sollzins p. a.**, den **effektiven Jahreszins nach PAngV**, einen **Laufzeitvergleich (36–84 Monate bzw. 10–30 Jahre)** sowie den jährlichen Tilgungsplan als CSV.
2. **Spar- & Zielrendite (Einmalanlage & Sparplan):** Löst den erforderlichen **Effektivzins p. a.** und den äquivalenten **Nominalzins** über 6 Zinsperioden – inklusive **monatlicher Sparraten**, **Fisher-Inflationsanpassung** und **Bruttozins vor Abgeltungsteuer / KESt**.
3. **Zins-Umrechner & Gebühren-Prüfer:** Rechnet Nominal- und Effektivzinssätze bidirektional um (`Jährlich` bis `Stetig`) und deckt den wahren Jahreszins von Kurzzeitkrediten mit Pauschalgebühren auf.

---

## 1. Kreditzins & Effektiven Jahreszins aus der Monatsrate rückrechnen

Bei einem klassischen Annuitätendarlehen verknüpft die Ratenformel den Darlehensbetrag $P$, die konstante Monatsrate $M$, den monatlichen Zinssatz $r_m$ und die Laufzeit in Monaten $n$:

$$M = P \cdot \frac{r_m (1 + r_m)^n}{(1 + r_m)^n - 1}$$

Unser Rechner bestimmt $r_m$ numerisch per abgesichertem Newton-Raphson-Verfahren (`< 10⁻¹²` Genauigkeit) und berechnet daraus:

* **Gebundener Sollzins p. a. (DE / EU / US):** $i_{\text{nom}} = 12 \cdot r_m$
* **Effektiver Jahreszins ohne Gebühren:** $i_{\text{eff}} = (1 + r_m)^{12} - 1$
* **Effektivzins inkl. Einmalgebühren / Disagio (PAngV):** Verwendet den tatsächlich ausgezahlten Nettobetrag $P_{\text{netto}} = P - \text{Gebühren}$.

### Praxisbeispiel Autokredit: 30.000 € zu 585 €/Monat über 60 Monate

Ein Autohaus wirbt mit „nur **585 € monatlich**“ für einen Kredit über **30.000 €** bei **60 Monaten** Laufzeit:

* **Gesamtrückzahlung:** `585 × 60 = 35.100,00 €` (genau **`5.100,00 €`** Zinskosten, entsprechend `17,0 %` des Darlehens).
* **Ermittelter Sollzins p. a.:** **`6,36 %`** (`0,530 %` Monatszins).
* **Effektiver Jahreszins:** **`6,55 % p. a.`**
* **Händlerfalle 72 Monate (`25.000 €`, `450 €/Monat`):** Kostet exakt **`7.400,00 €`** Zinsen – ein Sollzins von **`8,95 %`** (`9,32 %` effektiv); bei `1.200 €` Abschlussgebühr klettert der echte Effektivzins sogar auf **`11,30 %`** (`10,75 %` nominal gebührenbereinigt).

Prüfen Sie vollständige Tilgungsverläufe und Umschuldungsoptionen zusätzlich mit unserem [Effektivzins-Rechner](/de/rechner/effektivzins-rechner), dem [Autokreditrechner](/de/rechner/autokreditrechner) und dem [Tilgungsrechner](/de/rechner/tilgungsrechner).

---

## 2. Erforderliche Zielrendite für Einmalanlagen & Sparpläne berechnen

Für die Rückwärtsplanung eines konkreten Sparziels ($K_n$) aus Startkapital ($K_0$), optionaler monatlicher Sparrate ($PMT$) und Laufzeit ($n$ Jahre) gelten:

* **Einmalanlage ($PMT = 0$):**
  $$i_{\text{eff}} = \left(\frac{K_n}{K_0}\right)^{\frac{1}{n}} - 1, \qquad i_{\text{nom}, m} = m \cdot \left[(1 + i_{\text{eff}})^{\frac{1}{m}} - 1\right]$$
* **Sparplan mit Monatsraten ($PMT > 0$):** Numerische Lösung von $r_m$ in:
  $$K_n = K_0 (1 + r_m)^{12n} + PMT \cdot \frac{(1 + r_m)^{12n} - 1}{r_m}$$
* **Inflations- und Steuerkeil (Deutschland / Österreich):**
  $$i_{\text{nom, Fisher}} = (1 + i_{\text{eff}})(1 + \pi) - 1, \qquad i_{\text{brutto}} = \frac{i_{\text{eff}}}{1 - \tau}$$

### Rechenbeispiele: Einmalanlage vs. ETF-Sparplan

1. **Einmalanlage (15.000,00 € → 25.000,00 € in 8 Jahren):**
   * Wachstumsfaktor `1,666667` → **`6,59 %` Effektivzins p. a.** (`10.000,00 €` Zinsertrag).
   * **Ohne Zinseszinseffekt (einfache Verzinsung):** Erforderte **`8,33 %` p. a.** – der Zinseszins spart **`1,74` Prozentpunkte** pro Jahr.
   * **Mit `26,375 %` Abgeltungsteuer (DE, oberhalb Sparer-Pauschbetrag):** Nötiger Bruttozins vor Steuern beträgt **`8,96 % p. a.`**
   * **Kaufkraft bei `2,5 %` Inflation:** `25.000 €` in 8 Jahren entsprechen heute nur `20.518,66 €`; inflationsbereinigt steigt die nominale Zielrendite auf **`9,26 %`**.
2. **Sparplan (10.000 € Start + 250 €/Monat → 100.000 € in 15 Jahren):**
   * Eigene Einzahlungen: **`55.000 €`**; benötigter Zinsertrag: **`45.000 €`**.
   * **Erforderlicher Effektivzins:** **`6,46 % p. a.`** (`6,27 %` monatlicher Nominalzins).

### Referenztabelle: Zielzinssatz nach Wachstumsfaktor und Laufzeit

| Laufzeit | Faktor ×1,5 | Faktor ×2,0 | Faktor ×3,0 | Faktor ×4,0 | Faktor ×5,0 |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **5 Jahre** | 8,45 % | 14,87 % | 24,57 % | 31,95 % | 37,97 % |
| **10 Jahre** | 4,14 % | 7,18 % | 11,61 % | 14,87 % | 17,46 % |
| **15 Jahre** | 2,74 % | 4,73 % | 7,60 % | 9,68 % | 11,33 % |
| **20 Jahre** | 2,05 % | 3,53 % | 5,65 % | 7,18 % | 8,38 % |
| **30 Jahre** | 1,36 % | 2,34 % | 3,73 % | 4,73 % | 5,51 % |

Vertiefen Sie Ihre Vermögensplanung mit dem [Zinseszinsrechner](/de/rechner/zinseszinsrechner), dem [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner) und dem [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner).

---

## 3. Nominalzins ↔ Effektivzins & Kurzfrist-Gebühren entlarven

* **Kreditkarte / Dispo mit `20,00 %` Nominalzins bei täglicher Berechnung (`m = 365`):** Ergibt einen realen Effektivzins von **`22,13 %`** (`+213` Basispunkte).
* **Kurzzeitkredit mit Pauschalgebühr (`500 €` Kredit, `75 €` Gebühr für `14` Tage):** `15,00 %` Gebühr für 2 Wochen über `365 / 14 = 26,07` Perioden pro Jahr bedeuten **`391,07 %` annualisierten Nominalzins** und **`3.723,66 %` Effektivzins** bei fortlaufender Verlängerung.

Bei hohen laufenden Kartenschulden lohnt der Vergleich im [Kreditkarten-Mindestzahlungsrechner](/de/rechner/kreditkarten-mindestzahlungsrechner) oder eine Umschuldungsprüfung über den [Schuldenkonsolidierungsrechner](/de/rechner/schuldenkonsolidierungsrechner).

---

## Verwandte Finanzrechner

- **Zinsen & Sparen:** [Zinsrechner](/de/rechner/zinsrechner) · [Zinseszinsrechner](/de/rechner/zinseszinsrechner) · [Einfacher Zinsrechner](/de/rechner/einfacher-zinsrechner) · [Tagesgeldrechner](/de/rechner/tagesgeld-zinsrechner) · [Sparrechner](/de/rechner/spar-rechner) · [Festgeldrechner](/de/rechner/festgeldrechner) · [Anleihenrechner](/de/rechner/anleihenrechner)
- **Kredite & Schulden:** [Effektivzins-Rechner](/de/rechner/effektivzins-rechner) · [Kreditrechner](/de/rechner/kreditrechner) · [Tilgungsrechner](/de/rechner/tilgungsrechner) · [Autokreditrechner](/de/rechner/autokreditrechner) · [Privatkredit-Rechner](/de/rechner/privatkredit-rechner) · [Schuldenkonsolidierungsrechner](/de/rechner/schuldenkonsolidierungsrechner) · [Kreditkarten-Mindestzahlungsrechner](/de/rechner/kreditkarten-mindestzahlungsrechner)
- **Immobilien & Anlage:** [Hypothekenrechner](/de/rechner/hypothekenrechner) · [Hypothekentilgungs-Rechner](/de/rechner/hypothekentilgung-rechner) · [Hypotheken-Tilgungsrechner](/de/rechner/hypotheken-tilgungsrechner) · [Kanadischer Hypothekenrechner](/de/rechner/kanadischer-hypothekenrechner) · [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner) · [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner) · [IRR-Rechner](/de/rechner/irr-rechner) · [Inflationsrechner](/de/rechner/inflationsrechner)
