---
title: "CAGR-Rechner (Durchschnittliche jährliche Wachstumsrate) — 2026"
metaTitle: "CAGR-Rechner 2026: Rendite, Real-CAGR & Volatilität"
description: "Berechnen Sie 2026 Nominal-, Real- und Nachsteuer-CAGR (inkl. 18,46 % ETF-Steuer), Verdopplungszeit, Volatilitäts-Drag, Rückwärts-Prognose, 5 Benchmarks & CSV."
metaDescription: "Berechnen Sie 2026 Nominal-, Real- und Nachsteuer-CAGR (inkl. 18,46 % ETF-Steuer), Verdopplungszeit, Volatilitäts-Drag, Rückwärts-Prognose, 5 Benchmarks & CSV."
metaKeywords: "cagr rechner 2026, jaehrliche wachstumsrate berechnen, realer cagr inflation, volatilitaets drag geometrisches mittel, verdopplungszeit"
lastUpdated: "2026-12-25"
faqs:
  - question: "Wie lautet die exakte CAGR-Formel und wie berechnet man den realen CAGR (Fisher)?"
    answer: "Der nominale CAGR lautet (Endwert / Anfangswert)^(1 / n) minus 1, wobei n die Anlagedauer in Jahren ist. Für die reale Kaufkraftrendite teilt die exakte Fisher-Gleichung (1 + Nominal-CAGR) durch (1 + Inflationsrate) und zieht 1 ab. Ein nominaler CAGR von 8,50% bei 2,0% Inflation ergibt exakt 6,37% realen CAGR."
  - question: "Warum liegt der echte CAGR immer unter dem arithmetischen Mittel (Volatilitäts-Drag)?"
    answer: "Zinseszins wirkt multiplikativ statt additiv: Nach einem Verlust von 20% braucht ein Depot +25% Gewinn, um wieder bei null zu stehen. In unserer 5-Jahres-Reihe (+25%, -20%, +25%, +28%, +25%) beträgt das arithmetische Mittel 16,60%, der echte geometrische CAGR aber nur 14,87% — ein Volatilitäts-Drag von -1,73% bei 20,5% Standardabweichung."
  - question: "Wie wirkt sich die 18,46 % Aktien-ETF-Steuer (Teilfreistellung) in Deutschland 2026 auf den CAGR aus?"
    answer: "Auf Aktien-ETFs (mind. 51% Aktienquote) greift in Deutschland eine 30% Teilfreistellung nach InvStG, sodass effektiv 70% x 26,375% = 18,4625% Abgeltungsteuer plus Soli anfallen (ohne Kirchensteuer). Steigen 100.000 € in 10 Jahren auf 226.098 € (8,50% nominal), fließen 23.278 € Steuer ab — bleiben 202.820 € netto, also 7,33% Nachsteuer-CAGR und 5,22% realer Nachsteuer-CAGR."
  - question: "Wie genau ist die 72er-Regel im Vergleich zur exakten Verdopplungszeit?"
    answer: "Die exakte Verdopplungszeit berechnet sich über ln(2) / ln(1 + CAGR). Bei 8,50% CAGR verdoppelt sich das Kapital exakt nach 8,50 Jahren, während die 72er-Regel 8,47 Jahre schätzt (nur 0,03 Jahre Abweichung). Über 20% CAGR unterschätzt die 72er-Regel die Dauer deutlich — unser Rechner zeigt beide Werte."
  - question: "Wie berechne ich den CAGR zwischen zwei exakten Kalenderdaten?"
    answer: "Schalten Sie den Zeitraum auf exakte Daten um: Der Rechner teilt die tatsächlichen Kalendertage durch 365,25. Vom 15.01.2021 bis 15.07.2026 sind es 2.007 Tage bzw. 5,495 Jahre — ideal für Depotauszüge, Anleihen oder SaaS-Quartalsberichte."
  - question: "Was leisten die drei Rückwärts-CAGR-Rechner?"
    answer: "Durch Umstellen der Formel ermitteln Sie Endvermögen bei Zielrendite, benötigtes Startkapital heute (221.143 € bei 8,50% für 500.000 € in 10 Jahren) oder exakte Jahre bis zum Zielvermögen (19,73 Jahre von 100.000 € auf 500.000 € bei 8,50%)."
  - question: "Worin unterscheiden sich CAGR, ROI und interner Zinsfuß (IRR)?"
    answer: "Der ROI zeigt die Gesamtrendite ohne Zeitbezug (+126,1% über 10 Jahre). Der CAGR annualisiert eine einmalige Anlage von Start- bis Endwert. Der interne Zinsfuß (IRR) wird benötigt, sobald regelmäßige Sparraten, Dividendenentnahmen oder unregelmäßige Cashflows dazwischenliegen."
  - question: "Welchen CAGR zeigt der Rechner bei einem Totalverlust (-100%)?"
    answer: "Fällt der Endwert bei positivem Startkapital auf 0 €, beträgt der mathematisch exakte CAGR -100,00% — ohne verfälschende Mindestwerte."
---

## So funktioniert der CAGR-Rechner 2026

Die **Compound Annual Growth Rate (CAGR)** — auf Deutsch **durchschnittliche jährliche Wachstumsrate** — gibt die geglättete Jahresrendite p. a. an, mit der ein Startkapital, ein ETF-Depot oder ein Unternehmensumsatz über einen mehrjährigen Zeitraum gewachsen ist. Anders als die reine Gesamtrendite macht der CAGR unterschiedliche Anlagezeiträume unmittelbar vergleichbar.

Dieser **CAGR-Rechner 2026** kombiniert vier Profi-Module: **Nominal-, Real- (Fisher-Gleichung) und Nachsteuer-CAGR** (inkl. deutscher `18,46%` Aktien-ETF-Steuer mit `30%` Teilfreistellung), **exakte Datumsberechnung** (`Tage / 365,25`), **Rückwärts-Zielrechner**, **Volatilitäts-Drag-Analyse** (arithmetisches vs. geometrisches Mittel), **5 Anlageklassen-Benchmarks** und **CSV-Export**.

### Exakte Formeln für Nominal-, Real- (Fisher) und Nachsteuer-CAGR

Für Anfangswert `V_0`, Endwert `V_n`, Laufzeit `n` in Jahren, jährliche Inflation `i` und Kapitalertragsteuersatz `tau` auf Gewinne:

$$\text{CAGR}_{\text{nom}} = \left(\frac{V_n}{V_0}\right)^{\!\frac{1}{n}} - 1, \qquad \text{CAGR}_{\text{real}} = \frac{1 + \text{CAGR}_{\text{nom}}}{1 + i} - 1, \qquad \text{CAGR}_{\text{net}} = \left(\frac{V_n - \tau\max(0,\,V_n - V_0)}{V_0}\right)^{\!\frac{1}{n}} - 1$$

Nutzen Sie ergänzend unseren [ROI-Rechner](/de/rechner/roi-rechner), unseren [Zinseszinsrechner](/de/rechner/zinseszinsrechner) sowie bei unterjährigen Ein- und Auszahlungen den [IRR-Rechner (Interner Zinsfuß)](/de/rechner/irr-rechner).

---

## Rechenbeispiel Deutschland 2026 (`100.000 €` auf `226.098 €` in 10 Jahren)

In unserem **Deutschland-Profil 2026** wächst ein globaler Aktien-ETF über `10` Jahre von `100.000 €` auf `226.098 €` bei `2,0%` EZB-Zielinflation und `18,46%` effektiver Abgeltungsteuer inkl. Soli nach `30%` Aktien-ETF-Teilfreistellung (ohne Kirchensteuer und Sparer-Pauschbetrag):

| Rendite-Kennzahl | Jahresrate p. a. | Endvermögen | Bedeutung für Anleger |
| :--- | :---: | :---: | :--- |
| **Nominaler CAGR** | **`8,50%`** | **`226.098 €`** | Faktor `2,26×` (`+126,1%` Gesamtwachstum) |
| **Nachsteuer-CAGR (`18,46%` ETF)** | **`7,33%`** | **`202.820 €`** | `23.278 €` Steuerabzug (`−1,17%` Steuer-Drag) |
| **Realer CAGR (Fisher, `2,0%` CPI)** | **`6,37%`** | **`185.479 €`** | Heutige Kaufkraft ohne Geldentwertung |
| **Realer Nachsteuer-CAGR** | **`5,22%`** | **`166.384 €`** | Reales verfügbares Netto-Wachstum |
| **Exakte Verdopplungszeit** | **`8,50 Jahre`** | `2,00×` | 72er-Regel: `8,47 Jahre` |

Wer bei `8,50%` CAGR ein Zielvermögen von **`500.000 €`** anstrebt, benötigt laut **Rückwärts-Rechner** entweder **`19,73 Jahre`** ab `100.000 €` Startkapital oder **`221.143 €`** Einmalanlage heute für `10` Jahre Laufzeit. Planen Sie monatliche ETF-Sparpläne und Ruhestandsziele mit unserem [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), dem [FIRE-Rechner für frühe Rente](/de/rechner/fire-rechner-fruhe-rente) und dem [Rentenrechner](/de/rechner/rentenrechner).

---

## Arithmetisches Mittel vs. Geometrischer CAGR (Volatilitäts-Drag)

Wer einen Fonds nach dem **arithmetischen Durchschnitt** seiner Jahresrenditen bewertet, überschätzt systematisch das Endvermögen. Weil Kursrückgänge asymmetrisch wirken (`−20%` erfordern `+25%` zum Ausgleich), schmälert hohe Schwankung den echten Zinseszins näherungsweise um `CAGR ≈ Mittel − (σ² / 2)`.

Unsere **5-Jahres-Renditefolge** (`+25%`, `−20%`, `+25%`, `+28%`, `+25%`) auf `100.000 €` verdeutlicht den Effekt:

| Sequenz-Kennzahl | Ergebnis | Auswirkung im Depot |
| :--- | :---: | :--- |
| **Arithmetisches Mittel** | `16,60%` | Einfacher Durchschnitt — zu optimistisch |
| **Echter Geometrischer CAGR** | **`14,87%`** | Exakte Rate für `100.000 € → 200.000 €` (`2,00×`) |
| **Volatilitäts-Drag (Variance Drain)** | **`−1,73%`** | Jährlicher Renditeverlust durch `20,5%` Volatilität |
| **Maximaler Drawdown** | **`−20,0%`** | Rückgang im 2. Jahr von `125.000 €` auf `100.000 €` |

Prüfen Sie Entnahmephasen und Altersvorsorge-Bausteine zusätzlich mit unserem [Annuitätenrechner](/de/rechner/annuitaetenrechner), dem [401(k)-Rechner](/de/rechner/401k-rechner) und dem [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner).

---

## 5-Anlageklassen-Benchmark-Matrix (`100.000 €` über 10 Jahre)

Vergleichen Sie Ihren CAGR direkt gegen fünf zentrale Anlageklassen über `10` Jahre bei `2,0%` jährlicher Inflation:

| Anlageklasse / Benchmark | Nominal-CAGR | Endwert Nominal (10 J.) | Endwert Real (Heute) | Faktor |
| :--- | :---: | :---: | :---: | :---: |
| **Tagesgeld / Geldmarkt** | `3,5%` | `141.060 €` | `115.718 €` | `1,41×` |
| **Anleihen Gesamtmarkt** | `4,5%` | `155.297 €` | `127.398 €` | `1,55×` |
| **MSCI World ETF** | `8,5%` | `226.098 €` | `185.479 €` | `2,26×` |
| **S&P 500 Historisch** | `10,0%` | `259.374 €` | `212.777 €` | `2,59×` |
| **Top-Quartil SaaS ARR** | `25,0%` | `931.323 €` | `764.009 €` | `9,31×` |

Analysieren Sie Kaufkraftverlust und Zinsalternativen mit unserem [Inflationsrechner](/de/rechner/inflationsrechner), [Festgeldrechner](/de/rechner/festgeldrechner), [Spar-Rechner](/de/rechner/spar-rechner) und [Einfachen Zinsrechner](/de/rechner/einfacher-zinsrechner) sowie Bar- und Endwerte über den [Barwertrechner](/de/rechner/barwertrechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner) und [Zinssatzrechner](/de/rechner/zinssatzrechner).

Für Unternehmen, Gründer und Immobilieninvestoren runden der [Margenrechner](/de/rechner/margenrechner), [Break-Even-Rechner](/de/rechner/break-even-rechner), [Abschreibungsrechner](/de/rechner/abschreibungsrechner), [Mietobjekt-Rechner](/de/rechner/mietobjekt-rechner), [Mieten-vs.-Kaufen-Rechner](/de/rechner/mieten-vs-kaufen-rechner) und [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner) Ihre Wachstumsanalyse ab.

---

## Häufig gestellte Fragen (FAQ)

### Wie lautet die exakte CAGR-Formel und wie berechnet man den realen CAGR (Fisher)?

Der nominale CAGR lautet `(Endwert / Anfangswert)^(1 / n) − 1`, wobei `n` die Anlagedauer in Jahren ist. Für die reale Kaufkraftrendite teilt die exakte Fisher-Gleichung `(1 + Nominal-CAGR)` durch `(1 + Inflationsrate)` und zieht `1` ab. Ein nominaler CAGR von `8,50%` bei `2,0%` Inflation ergibt exakt **`6,37%` realen CAGR**.

### Warum liegt der echte CAGR immer unter dem arithmetischen Mittel (Volatilitäts-Drag)?

Zinseszins wirkt multiplikativ statt additiv: Nach einem Verlust von `20%` braucht ein Depot `+25%` Gewinn, um wieder bei null zu stehen. In unserer 5-Jahres-Reihe (`+25%, −20%, +25%, +28%, +25%`) beträgt das arithmetische Mittel `16,60%`, der echte geometrische CAGR aber nur **`14,87%`** — ein **Volatilitäts-Drag von `−1,73%`** bei `20,5%` Standardabweichung.

### Wie wirkt sich die 18,46 % Aktien-ETF-Steuer (Teilfreistellung) in Deutschland 2026 auf den CAGR aus?

Auf Aktien-ETFs (mind. `51%` Aktienquote) greift in Deutschland eine `30%` Teilfreistellung nach InvStG, sodass effektiv `70% × 26,375% = 18,4625%` Abgeltungsteuer plus Soli anfallen (ohne Kirchensteuer). Steigen `100.000 €` in `10` Jahren auf `226.098 €` (`8,50%` nominal), fließen `23.278 €` Steuer ab — bleiben `202.820 €` netto, also **`7,33%` Nachsteuer-CAGR** und **`5,22%` realer Nachsteuer-CAGR**.

### Wie genau ist die 72er-Regel im Vergleich zur exakten Verdopplungszeit?

Die exakte Verdopplungszeit berechnet sich über `ln(2) / ln(1 + CAGR)`. Bei `8,50%` CAGR verdoppelt sich das Kapital exakt nach **`8,50 Jahren`**, während die 72er-Regel `8,47 Jahre` schätzt (nur `0,03` Jahre Abweichung). Über `20%` CAGR unterschätzt die 72er-Regel die Dauer deutlich — unser Rechner zeigt beide Werte.

### Wie berechne ich den CAGR zwischen zwei exakten Kalenderdaten?

Schalten Sie den Zeitraum auf exakte Daten um: Der Rechner teilt die tatsächlichen Kalendertage durch `365,25`. Vom `15.01.2021` bis `15.07.2026` sind es `2.007` Tage bzw. **`5,495 Jahre`** — ideal für Depotauszüge, Anleihen oder SaaS-Quartalsberichte.

### Was leisten die drei Rückwärts-CAGR-Rechner?

Durch Umstellen der Formel ermitteln Sie Endvermögen bei Zielrendite, benötigtes Startkapital heute (**`221.143 €`** bei `8,50%` für `500.000 €` in `10` Jahren) oder exakte Jahre bis zum Zielvermögen (**`19,73 Jahre`** von `100.000 €` auf `500.000 €` bei `8,50%`).

### Worin unterscheiden sich CAGR, ROI und interner Zinsfuß (IRR)?

Der ROI zeigt die Gesamtrendite ohne Zeitbezug (`+126,1%` über `10` Jahre). Der CAGR annualisiert eine einmalige Anlage von Start- bis Endwert. Der interne Zinsfuß (IRR) wird benötigt, sobald regelmäßige Sparraten, Dividendenentnahmen oder unregelmäßige Cashflows dazwischenliegen.

### Welchen CAGR zeigt der Rechner bei einem Totalverlust (-100%)?

Fällt der Endwert bei positivem Startkapital auf `0 €`, beträgt der mathematisch exakte CAGR **`−100,00%`** — ohne verfälschende Mindestwerte.
