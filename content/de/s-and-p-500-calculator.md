---
metaTitle: "S&P 500 Rendite-Rechner (2026) – ETF & Backtest"
metaDescription: "Geprüfter S&P 500 Backtest 1975–2025 mit Dividenden (DRIP), ETF-Sparplan-Rechner, reale Fisher-Kaufkraft, TER-Vergleich & 30 % Teilfreistellung 2026."
metaKeywords: "sp 500 renditerechner, etf sparplan rechner sp 500, sp500 backtest historisch, sp500 zinseszins, s&p 500 rendite, abgeltungsteuer teilfreistellung"
---

# S&P 500 Rendite-Rechner: Historischer Backtest 1975–2025 & ETF-Sparplan (2026)

Ein kostengünstiger **S&P 500 ETF-Sparplan** (z. B. `CSPX`, `VUAA`, `SXR8` mit Fondsdomizil Irland oder `VOO` in den USA) zählt weltweit zu den renditestärksten Strategien für den langfristigen Vermögensaufbau. Einfache Zinseszinsrechner mit starren `10 %` verschleiern jedoch vier entscheidende Realitäten: **reinvestierte Dividenden (Thesaurierung / DRIP)**, **reale Kaufkraft nach Inflation**, **laufende Fondskosten (`TER`)** und **Steuern (inkl. 30 % Aktienfonds-Teilfreistellung in Deutschland)**.

Unser interaktiver Rechner oben vereint drei professionelle Analysen: einen **ETF-Sparplan-Simulator** (inklusive ±2 %-Bandbreite, Dividendenanteil, TER-Kostenverlust und Steuerabzug), einen **geprüften S&P 500 Backtest 1975–2025** (51 reale Kalenderjahre mit Gesamtrendite, Kursrendite und US-Verbraucherpreisindex) sowie einen **Sparziel-Rechner** samt realer 4 %-Entnahmerente. Für ergänzende Rendite- und Zinseszinsvergleiche nutzen Sie unseren [Durchschnittliche-Rendite-Rechner](/de/rechner/durchschnittliche-rendite-rechner), den [Zinseszinsrechner](/de/rechner/zinseszinsrechner) und den [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner).

## ETF-Sparplan-Formel mit TER-Kosten und Realer Kaufkraft

Bei einer Einmalanlage `P` plus monatlicher Sparrate (`PMT`) über `t` Jahre (`12t` Monate), einer Nettorendite nach TER `r_net = (1 + r)(1 − TER) − 1` und einer jährlichen Inflation `π` ermittelt unsere Engine den effektiven Monatszins `i = (1 + r_net)^(1/12) − 1` und diskontiert das nominale Endkapital auf heutige Kaufkraft:

$$
FV_{\text{real}} = \frac{P(1 + i)^{12t} + PMT \cdot \frac{(1 + i)^{12t} - 1}{i}}{(1 + \pi)^{t}}
$$

Die exakte Realrendite p. a. folgt der **Fisher-Gleichung** (`(1 + r_net)/(1 + π) − 1`). Prüfen Sie Zeitwert- und Wachstumsformeln vertiefend im [CAGR-Rechner](/de/rechner/cagr-rechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [Barwertrechner](/de/rechner/barwertrechner) und [Inflationsrechner](/de/rechner/inflationsrechner).

## Geprüfter S&P 500 Backtest (1975–2025): Dividenden-Turbo vs. Nur Kurs

Was brachte der S&P 500 tatsächlich durch Dotcom-Crash (`2000–2002`), Finanzkrise (`-37,00 %` im Jahr `2008`), Bärenmarkt `2022` (`-18,11 %`) und die Rally `2023–2025` (`+26,29 %`, `+25,02 %`, `+17,88 %`)? Alle Kennzahlen stammen direkt aus unserer 51-Jahres-Engine (`0,03 %` TER):

| Geprüfter Zeitraum | Anlage & Sparplan | Eingezahlt | Endwert (DRIP) | Nur Kursrendite | Dividenden-Bonus | Reale Kaufkraft | CAGR Nom. / Real | Max. Drawdown |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1975–2025 (51 Jahre)** | `10.000 €` Einmalanlage | `10.000 €` | **`3.960.289,99 €`** | `983.214,33 €` | **`+2.977.075,66 €`** (`75,2 %`) | `634.155,86 €` | `12,44 %` / `8,48 %` | `-37,66 %` (`42+ / 9-`) |
| **1995–2025 (31 Jahre)** | `10.000 €` Einmalanlage | `10.000 €` | **`261.886,87 €`** | `147.661,06 €` | **`+114.225,81 €`** (`43,6 %`) | `120.953,68 €` | `11,11 %` / `8,37 %` | `-37,66 %` (`25+ / 6-`) |
| **1995–2025 (31 J. Sparplan)** | `10.000 €` + `500 €/Mon.` | `196.000 €` | **`1.548.082,47 €`** | `1.030.769,48 €` | **`+517.312,99 €`** | `714.989,17 €` | `11,11 %` / `8,37 %` | `-37,66 %` (`25+ / 6-`) |
| **2000–2025 (Dotcom-Hoch)** | `10.000 €` Einmalanlage | `10.000 €` | **`74.699,58 €`** | `46.225,33 €` | **`+28.474,25 €`** | `38.783,28 €` | `8,04 %` / `5,35 %` | `-37,66 %` (`20+ / 6-`) |
| **2006–2025 (Letzte 20 Jahre)** | `10.000 €` Einmalanlage | `10.000 €` | **`80.129,48 €`** | `54.509,84 €` | **`+25.619,64 €`** | `48.653,92 €` | `10,97 %` / `8,23 %` | `-37,02 %` (`17+ / 3-`) |

Zwei Fakten stechen hervor: Erstens **vervierfachten reinvestierte Dividenden** das Endkapital seit `1975` (`75,2 %` des Gesamtvermögens!). Zweitens erzielte selbst ein Einstieg auf dem **schlechtesten Punkt des Jahres 2000 (Dotcom-Hoch)** noch eine Ver-`7,47`-fachung (`74.699,58 €` nominal, `38.783,28 €` real). Vergleichen Sie Dividendeneffekte im [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner), Sparplan-Zahlungsströme im [IRR-Rechner](/de/rechner/irr-rechner) und Gesamtrenditen im [ROI-Rechner](/de/rechner/roi-rechner).

## ETF-Sparplan-Vergleich: DACH UCITS (`0,07 %` TER) vs. Aktivfonds (`0,75 %` TER)

So stark verändern TER-Kosten, Laufzeit und die deutsche Abgeltungsteuer (`26,375 % × 70 % = 18,46 %` effektiv nach `30 %` Teilfreistellung für Aktien-ETFs) das reale Ergebnis:

| Sparplan-Szenario | Eingezahlt | Nominalwert | Reale Kaufkraft | DRIP-Anteil | TER-Verlust | Nach Steuern | Bandbreite ±2 % | 4 %-Realrente/M. |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **DACH UCITS 20 J.** (`10k + 300 €/M.`, `8 %`, `2,2 %` Inf, `0,07 %` TER, `18,46 %` St.) | `82.000 €` | **`215.183,25 €`** | `139.248,51 €` (`5,60 %` real) | `+33.171,88 €` | `-2.126,04 €` | **`190.597,62 €`** | `166.533` / `279.872 €` | `464 €/Mon.` |
| **US VOO 20 J.** (`10k + 500 €/M.`, `10 %`, `2,5 %` Inf, `0,03 %` TER, `15 %` St.) | `130.000 €` | **`424.608,97 €`** | `259.126,52 €` (`7,28 %` real) | `+64.578,83 €` | `-1.795,64 €` | `380.417,62 €` | `329.772` / `549.657 €` | `864 €/Mon.` |
| **Aktivfonds 20 J.** (identisch zu VOO, aber **`0,75 %` TER**) | `130.000 €` | **`383.882,91 €`** | `234.272,59 €` (`6,51 %` real) | `+57.503,91 €` | **`-42.521,70 €`** | `345.800,47 €` | `299.404` / `495.028 €` | `781 €/Mon.` |
| **Langfrist-ETF 30 J.** (`10k + 500 €/M.`, `10 %`, `2,5 %` Inf, `0,03 %` TER, `15 %` St.) | `190.000 €` | **`1.197.786,77 €`** | `571.036,08 €` (`7,28 %` real) | `+277.884,69 €` | `-8.128,91 €` | `1.046.618,76 €` | `799.731` / `1.812.807 €` | `1.903 €/Mon.` |

Nur `0,72 %` höhere jährliche Fondskosten vernichten in 20 Jahren **`40.726 €`** Endvermögen! Prüfen Sie Fondskosten im [Investmentfonds-Rechner](/de/rechner/investmentfonds-rechner) und Ihre Steuerlast im [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner).

## Sparziel `1.000.000 €` Real & Altersvorsorge im DACH-Raum

Im **Modus 3 (Sparziel-Rechner)** erfordert ein nominales Ziel von `1.000.000 €` in 25 Jahren (`10.000 €` Start, `10 %` Rendite, `0,03 %` TER) eine Sparrate von **`727,32 €/Monat`** — bei `2,5 %` Inflation entspricht dies jedoch nur `539.391 €` heutiger Kaufkraft. Wer **`1.000.000 €` echte Kaufkraft** (`1.853.944 €` nominal) anpeilt, benötigt **`1.423,26 €/Monat`** (`436.977 €` Einzahlungen, `76,4 %` Zinseszinsanteil) und erreicht damit **`3.333 €/Monat`** reale 4 %-Rente.

Stimmen Sie Ihr S&P 500 Depot auf Ruhestand, Sicherheitsbausteine und Gesamtvermögen ab: [Rentenrechner](/de/rechner/rentenrechner), [401(k)-Rechner](/de/rechner/401k-rechner), [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner), [RMD-Rechner](/de/rechner/rmd-rechner), [Annuitätenrechner](/de/rechner/annuitaetenrechner), [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner), [Anleihenrechner](/de/rechner/anleihenrechner), [Spar-Rechner](/de/rechner/spar-rechner), [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner) und [Finanzrechner](/de/rechner/finanzrechner).

## Häufig Gestellte Fragen (FAQ)

### 1. Wie hoch war die historische Rendite des S&P 500 bis 2025?
Über unsere 51 geprüften Kalenderjahre (`1975–2025`) erzielte der S&P 500 inklusive wiederangelegter Dividenden eine **nominale CAGR von `12,44 %`** und eine **inflationsbereinigte Realrendite von `8,48 %`** (nach `524,5 %` kumulierter US-Inflation). In den letzten 20 Jahren (`2006–2025`) lag die Nominal-CAGR bei **`10,97 %`** (`8,23 %` real).

### 2. Warum sind thesaurierende irische UCITS-ETFs für DACH-Anleger so beliebt?
Dank des Doppelbesteuerungsabkommens zwischen Irland und den USA zahlen physische irische S&P 500 UCITS-ETFs (`CSPX`, `VUAA`, `SXR8`, ca. `0,07 %` TER) nur **`15 %` US-Quellensteuer** auf Dividenden statt `30 %` bei Fondsdomizil Luxemburg — und thesaurierende Varianten reinvestieren Ausschüttungen automatisch ohne Ordergebühren.

### 3. Wie wirkt die 30 % Teilfreistellung bei deutschen S&P 500 ETFs?
Auf Gewinne aus Aktien-ETFs (Aktienquote `>= 51 %`) bleiben in Deutschland `30 %` steuerfrei. Statt `26,375 %` Abgeltungsteuer inkl. Soli (ohne Kirchensteuer) fallen effektiv nur **`18,46 %`** an. In unserem DACH-Beispiel (`10.000 € + 300 €/Monat` über 20 Jahre bei `8 %`) bleiben so **`190.597,62 €`** nach Steuern (Button `18.46% DE ETF` oben aktivieren).

### 4. Wie groß ist der Anteil reinvestierter Dividenden (DRIP) langfristig?
Von `1975` bis `2025` wuchsen `10.000 €` rein über Kursgewinne auf `983.214,33 €`, mit reinvestierten Dividenden jedoch auf **`3.960.289,99 €`** — ganze **`75,2 %`** des Endvermögens stammten aus dem Zinseszins reinvestierter Dividenden.

### 5. Was passierte bei einem Einstieg genau am Dotcom-Hoch im Jahr 2000?
Im Modus 2 (`2000–2025`) überstand eine Einmalanlage von `10.000 €` drei Verlustjahre in Folge (`2000–2002`) sowie `-37,00 %` im Jahr `2008` und wuchs bis Ende `2025` dennoch auf **`74.699,58 €`** nominal (**`38.783,28 €`** real, `8,04 %` Nominal-CAGR).

### 6. Sollte man im Euro-Raum mit `10 %` oder eher `7 %–8 %` planen?
Die historischen `10 %–12 %` gelten in US-Dollar vor Gebühren, Inflation und Steuern. Für eine realistische Ruhestandsplanung im Euro- oder Frankenraum empfehlen sich `7 %–8 %` nominal (entspricht ca. `5,0 %–5,6 %` real nach `2,2 %` Inflation und `0,07 %` TER) — direkt voreingestellt im Button **DACH ETF-Sparplan**.

### 7. Wie viel Sparrate braucht man für 1 Million Euro im S&P 500?
Mit `10.000 €` Startkapital bei `10 %` (`0,03 %` TER) überschreiten `500 €/Monat` in 30 Jahren die Million (`1.197.786,77 €` nominal). Für **`1.000.000 €` echte heutige Kaufkraft** in 25 Jahren (`1.853.944 €` nominal bei `2,5 %` Inflation) errechnet Modus 3 genau **`1.423,26 €/Monat`**.

### 8. Wie oft schloss der S&P 500 ein Kalenderjahr im Minus ab?
In den `51` Kalenderjahren von `1975` bis `2025` beendete der S&P 500 Total Return **`42` Jahre positiv (`82,4 %`)** und nur **`9` Jahre negativ (`17,6 %`)**. Das stärkste Jahr war `1995` (`+37,58 %`), das schwächste `2008` (`-37,00 %`).
