---
metaTitle: "72er-Regel-Rechner 2026: Verdopplungszeit"
metaDescription: "Vergleichen Sie die 72er-Regel mit dem exakten Logarithmus ln(2)/ln(1+r), 69,3er-Regel, 114er-Verdreifachung, Inflations-70er-Regel & Zielrendite-Rechner."
faqs:
  - question: "Wie genau ist die 72er-Regel im Vergleich zur exakten Logarithmusformel?"
    answer: "Ihre höchste Präzision erreicht die 72er-Regel bei exakt 8,0 Prozent Jahresrendite: 9,00 Jahre gegenüber 9,01 Jahren exakt (nur -0,07 Prozent Fehler). Bei extremen Zinssätzen weicht die Faustformel ab: Bei 4,5 Prozent überschätzt sie um +0,25 Jahre (16,00 vs 15,75 Jahre), bei 24,0 Prozent Kreditkartenzins unterschätzt sie um -0,22 Jahre (3,00 vs 3,22 Jahre bzw. -6,90 Prozent)."
  - question: "Wann sollte man die 69,3er-Regel oder die 70er-Regel statt der 72er-Regel nutzen?"
    answer: "Die 69,3er-Regel (69,3 / r + 0,35) passt ideal zu stetiger oder täglicher Verzinsung, da ln(2) = 0,6931 gilt. Die 70er-Regel (70 / Inflationsrate) liefert bei niedrigen Raten von 1 bis 5 Prozent—insbesondere beim Kaufkraftverlust—genauere Werte: Bei 3,0 Prozent Inflation halbiert sich die Kaufkraft laut 70er-Regel in 23,33 Jahren gegenüber 23,45 Jahren exakt."
  - question: "Wie berechnen die 114er-Regel und die 144er-Regel die Verdreifachung und Vervierfachung?"
    answer: "Teilen Sie 114 durch den Jahreszins für die Verdreifachungszeit (3x) und 144 für die Vervierfachungszeit (4x). Bei 10,0 Prozent Rendite nennt die 114er-Regel 11,40 Jahre gegenüber 11,53 Jahren exakt; bei 8,0 Prozent sind es 14,25 statt 14,27 Jahre."
  - question: "Wie stark verlängern Inflation und Abgeltungsteuer die reale Verdopplungszeit?"
    answer: "Nominale Verdopplung blendet Kaufkraftverlust und Steuern aus. Bei 8,0 Prozent Bruttorendite und 15 Prozent jährlicher Steuerlast verbleiben 6,80 Prozent netto; nach 3,0 Prozent Inflation sinkt der reale Nettozins laut Fisher-Gleichung auf 3,69 Prozent, wodurch sich die reale Verdopplung von 9,01 auf 19,13 Jahre mehr als verdoppelt."
  - question: "Wie berechne ich rückwärts die nötige Rendite für eine Verdopplung in 10 Jahren?"
    answer: "Teilen Sie 72 durch die Zieljahre (72 / 10 = 7,20 Prozent) oder nutzen Sie die exakte geometrische Wurzel (2^(1/10) - 1) = 7,18 Prozent. So prüfen Sie sofort, ob Ihr Anlageziel mit ETFs erreichbar ist."
  - question: "Wie wirkt die 72er-Regel bei teuren Dispo- oder Kreditkartenschulden?"
    answer: "Der Zinseszinseffekt wirkt gegen Schuldner genauso stark wie für Anleger. Ein offener Saldo zu 24,0 Prozent Effektivzins verdoppelt sich exakt in 3,22 Jahren (3,00 Jahre nach der 72er-Regel)—Schuldentilgung schlägt daher fast jede sichere Geldanlage."
  - question: "Was bewirkt eine mehrfache Verdopplungsleiter über 30 Jahre Anlagehorizont?"
    answer: "Startkapital von USD 20.000 durchläuft bei 8,0 Prozent p.a. rund 3,33 Verdopplungen in 30 Jahren und wächst nominal auf USD 201.253,14. Selbst nach 2,5 Prozent jährlicher Inflation bleiben real USD 95.945,96 Kaufkraft erhalten."
  - question: "Verkürzt monatliche Verzinsung die Verdopplungszeit im Vergleich zur jährlichen?"
    answer: "Ja, leicht. Bei monatlicher Gutschrift steigt ein Nominalzins von 8,0 Prozent auf einen Effektivzins von 8,30 Prozent, was die Verdopplungszeit von 9,01 auf 8,69 Jahre verkürzt."
---

# 72er-Regel-Rechner 2026: Exakte Verdopplungszeit, 69,3er / 70er / 114er-Regel & Realzins

Die **72er-Regel** zählt zu den bekanntesten Faustformeln der Finanzmathematik, um im Kopf abzuschätzen, wann sich Geldanlagen oder Schulden verdoppeln (`72 / r`). In der **Vermögensplanung 2026** reicht der grobe Überschlag jedoch selten aus: Abweichungen bei niedrigen Tagesgeldzinsen oder `24%` Kreditkarten-Sollzins, unterjährige Verzinsung, die **70er-Regel für Kaufkrafthalbierung**, die **114er-Regel für Verdreifachung** sowie **Steuerlast und Inflation** verändern den wahren Zeithorizont drastisch.

Verbinden Sie diese Schnellanalyse mit unserem [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [CAGR-Rechner](/de/rechner/cagr-rechner), [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner) und [Inflationsrechner](/de/rechner/inflationsrechner) für vollständige Langfrist-Simulationen.

## Exakte Logarithmusformel vs. Finanz-Faustformeln (72, 70, 69,3, 114, 144)

Während die 72er-Regel `t ≈ 72 / (100r)` schätzt, ergeben sich die exakte Laufzeit `t` für jeden Vervielfachungsfaktor `k` (`2x`, `3x`, `4x`) beim Effektivzins `r_{\text{eff}}` und die erforderliche Zielrendite strikt über den natürlichen Logarithmus:

$$t_{\text{exakt}}(k, r_{\text{eff}}) = \frac{\ln(k)}{\ln(1 + r_{\text{eff}})}, \qquad r_{\text{erf}}(k, t) = k^{1/t} - 1$$

Da `ln(2) ≈ 0,693147` beträgt, gilt bei stetiger Verzinsung exakt **`69,3 / r`**. Bei jährlicher Zinsgutschrift liefert die Reihenentwicklung um `8%` den Faktor `69,3 × (1 + r/2) ≈ 72,08`—deshalb trifft die Zahl `72` genau bei `8,0%` nahezu fehlerfrei (`-0,07%`) und lässt sich bequem durch `2, 3, 4, 6, 8, 9, 12 und 24` teilen.

## Verifizierte 2026 Benchmarks: Verdopplung, Verdreifachung & Real Netto

Alle Werte sind direkt gegen unseren 2026-Logarithmusmotor verifiziert (`3,0%` Inflation und `15%` jährliche Steuerlast für den realen Netto-Horizont):

| Jahresrendite (`r`) | 72er-Regel (`72/r`) | Exakter Log (`2x`) | Fehler (`J.` / `%`) | 114er-Regel (`3x`) | Exakter Log (`3x`) | Real Netto `2x` (`3%` Infl., `15%` St.) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **4,5% (Tagesgeld / Festgeld)** | `16,00 J.` | **15,75 J.** | `+0,25 J.` (`+1,60%`) | `25,33 J.` | **24,96 J.** | **86,88 J.** *(kaum realer Zuwachs)* |
| **8,0% (Genauigkeits-Peak)** | `9,00 J.` | **9,01 J.** | `-0,01 J.` (`-0,07%`) | `14,25 J.` | **14,27 J.** | **19,13 J.** *(über doppelt so lang)* |
| **10,0% (Aktienmarkt Ø)** | `7,20 J.` | **7,27 J.** | `-0,07 J.` (`-1,00%`) | `11,40 J.` | **11,53 J.** | **13,32 J.** |
| **24,0% (Kreditkarte / Dispo)** | `3,00 J.` | **3,22 J.** | `-0,22 J.` (`-6,90%`) | `4,75 J.` | **5,11 J.** | **4,44 J.** *(Schuldenfalle)* |

Zwei zentrale Praxiserkenntnisse zeigen sich sofort:
1. **Der Realzins-Effekt:** Ein `4,5%`-Zinskonto verliert durch `15%` Steuer (`3,825%` netto) und `3,0%` Inflation fast seine gesamte Realrendite (`0,80%`), sodass die echte Kaufkraftverdopplung von `15,75` auf **`86,88` Jahre** explodiert. Selbst bei `8,0%` Aktienrendite dauert die reale Netto-Verdopplung **`19,13` Jahre** statt `9,01`.
2. **70er-Regel & Rückwärtsrechnung:** Bei `3,0%` Inflation halbiert sich die Kaufkraft unverzinster Barreserven in **`23,45` exakten Jahren** (`23,33` Jahre per 70er-Regel). Um Kapital gezielt in **`10` Jahren** zu verdoppeln, sind exakt **`7,18%`** p.a. nötig (`7,20%` per 72er-Regel). Über `30` Jahre bei `8,0%` wachsen `USD 20.000` nominal auf **`USD 201.253,14`** (real **`USD 95.945,96`** bei `2,5%` Inflation).

## Verdopplungszeit mit Zins-, Depot- und Ruhestandsrechnern Verknüpfen

- **Zeitwert des Geldes & Zinsmathematik:** Rechnen Sie exakte End- und Barwerte mit [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [Barwertrechner](/de/rechner/barwertrechner), [Einfacher Zinsrechner](/de/rechner/einfacher-zinsrechner) und [Zinssatzrechner](/de/rechner/zinssatzrechner).
- **Sparen, Festgeld & Anleihen:** Prüfen Sie sichere Zinsen gegen Inflation im [Spar-Rechner](/de/rechner/spar-rechner), [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner), [Festgeldrechner](/de/rechner/festgeldrechner) und [Anleihenrechner](/de/rechner/anleihenrechner).
- **Aktien, Dividenden & Renditekennzahlen:** Vergleichen Sie Kapitalmarktrenditen im [S&P-500-Renditerechner](/de/rechner/sp500-renditerechner), [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner), [Durchschnittliche Rendite](/de/rechner/durchschnittliche-rendite-rechner), [ROI-Rechner](/de/rechner/roi-rechner) und [IRR-Rechner](/de/rechner/irr-rechner).
- **Altersvorsorge & Vermögensbilanz:** Minimieren Sie die Steuerbremse für schnelleren Vermögensaufbau mit [401(k)-Wachstumsrechner](/de/rechner/401k-wachstumsrechner), [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner), [FIRE-Rechner Frühe Rente](/de/rechner/fire-rechner-fruhe-rente), [Rentenrechner](/de/rechner/rentenrechner) und [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner).

## Häufig Gestellte Fragen

### Wie genau ist die 72er-Regel im Vergleich zur exakten Logarithmusformel?

Ihre höchste Präzision erreicht die 72er-Regel bei exakt `8,0%` Jahresrendite: `9,00` Jahre gegenüber `9,01` Jahren exakt (nur `-0,07%` Fehler). Bei extremen Zinssätzen weicht die Faustformel ab: Bei `4,5%` überschätzt sie um `+0,25` Jahre (`16,00` vs `15,75` Jahre), bei `24,0%` Kreditkartenzins unterschätzt sie um `-0,22` Jahre (`3,00` vs `3,22` Jahre bzw. `-6,90%`).

### Wann sollte man die 69,3er-Regel oder die 70er-Regel statt der 72er-Regel nutzen?

Die 69,3er-Regel (`69,3 / r + 0,35`) passt ideal zu stetiger oder täglicher Verzinsung, da `ln(2) = 0,6931` gilt. Die 70er-Regel (`70 / Inflationsrate`) liefert bei niedrigen Raten von `1%` bis `5%`—insbesondere beim Kaufkraftverlust—genauere Werte: Bei `3,0%` Inflation halbiert sich die Kaufkraft laut 70er-Regel in `23,33` Jahren gegenüber `23,45` Jahren exakt.

### Wie berechnen die 114er-Regel und die 144er-Regel die Verdreifachung und Vervierfachung?

Teilen Sie `114` durch den Jahreszins für die Verdreifachungszeit (`3x`) und `144` für die Vervierfachungszeit (`4x`). Bei `10,0%` Rendite nennt die 114er-Regel `11,40` Jahre gegenüber `11,53` Jahren exakt; bei `8,0%` sind es `14,25` statt `14,27` Jahre.

### Wie stark verlängern Inflation und Abgeltungsteuer die reale Verdopplungszeit?

Nominale Verdopplung blendet Kaufkraftverlust und Steuern aus. Bei `8,0%` Bruttorendite und `15%` jährlicher Steuerlast verbleiben `6,80%` netto; nach `3,0%` Inflation sinkt der reale Nettozins laut Fisher-Gleichung auf `3,69%`, wodurch sich die reale Verdopplung von `9,01` auf `19,13` Jahre mehr als verdoppelt.

### Wie berechne ich rückwärts die nötige Rendite für eine Verdopplung in 10 Jahren?

Teilen Sie `72` durch die Zieljahre (`72 / 10 = 7,20%`) oder nutzen Sie die exakte geometrische Wurzel `(2^(1/10) - 1) = 7,18%`. So prüfen Sie sofort, ob Ihr Anlageziel mit ETFs erreichbar ist.

### Wie wirkt die 72er-Regel bei teuren Dispo- oder Kreditkartenschulden?

Der Zinseszinseffekt wirkt gegen Schuldner genauso stark wie für Anleger. Ein offener Saldo zu `24,0%` Effektivzins verdoppelt sich exakt in `3,22` Jahren (`3,00` Jahre nach der 72er-Regel)—Schuldentilgung schlägt daher fast jede sichere Geldanlage.

### Was bewirkt eine mehrfache Verdopplungsleiter über 30 Jahre Anlagehorizont?

Startkapital von `USD 20.000` durchläuft bei `8,0%` p.a. rund `3,33` Verdopplungen in `30` Jahren und wächst nominal auf `USD 201.253,14`. Selbst nach `2,5%` jährlicher Inflation bleiben real `USD 95.945,96` Kaufkraft erhalten.

### Verkürzt monatliche Verzinsung die Verdopplungszeit im Vergleich zur jährlichen?

Ja, leicht. Bei monatlicher Gutschrift steigt ein Nominalzins von `8,0%` auf einen Effektivzins von `8,30%`, was die Verdopplungszeit von `9,01` auf `8,69` Jahre verkürzt.
