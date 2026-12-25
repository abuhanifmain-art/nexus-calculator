---
metaTitle: "Durchschnittliche Rendite Rechner (2026) – CAGR"
metaDescription: "Berechnen Sie geometrisches Mittel (CAGR), arithmetisches Mittel, Volatilitäts-Drag, reale Fisher-Rendite und Sparplan-IZF (IRR) mit 2026 Formeln."
metaKeywords: "durchschnittliche rendite rechner, geometrische rendite, arithmetisches mittel, cagr rechner, volatilitaets drag, reale rendite fisher, izf irr"
---

# Durchschnittliche Rendite Rechner: CAGR, Volatilitäts-Drag & Reale Rendite (2026)

Wer die „durchschnittliche Rendite“ eines ETF-Depots, Aktienportfolios oder Fonds bewertet, tappt schnell in die Falle des einfachen Durchschnitts. Das **arithmetische Mittel** überschätzt das tatsächliche Endvermögen systematisch, weil prozentuale Gewinne und Verluste multiplikativ über den Zinseszins wirken und nicht linear addiert werden dürfen.

Unser interaktiver Rechner oben vereint drei professionelle Auswertungen: **Periodenrenditen & Volatilitäts-Drag** (inklusive Standardabweichung `σ`, maximalem Drawdown, TER-Gebühren, Kapitalertragsteuer und exakter Fisher-Inflation), **Start & Ende (CAGR und 72er-Regel)** sowie **Sparplan / Cashflows (geldgewichteter IZF / IRR)**. Für ergänzende Kapital- und Zinseszinsanalysen nutzen Sie unseren [CAGR-Rechner](/de/rechner/cagr-rechner), den [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner) und den [Zinseszinsrechner](/de/rechner/zinseszinsrechner).

## Geometrisches Mittel (CAGR) und Volatilitäts-Drag-Formel

Für eine Reihe periodischer Renditen `r₁, r₂, ..., rₙ` über `n` Perioden (`k = 1` jährlich, `4` quartalsweise, `12` monatlich) verkettet das **annualisierte geometrische Mittel (CAGR / TWR)** alle Wachstumsfaktoren `(1 + rᵢ)`:

$$
R_{\text{geo,p.a.}} = \left(\prod_{i=1}^{n} (1 + r_i)\right)^{\frac{k}{n}} - 1 \quad \approx \quad R_{\text{arith,p.a.}} - \frac{\sigma_{\text{p.a.}}^{2}}{2}
$$

Die Differenz zwischen arithmetischer und geometrischer Rendite (`R_arith − R_geo`) heißt **Volatilitäts-Drag** (*Variance Drain*) und entspricht näherungsweise der halben annualisierten Varianz (`σ² / 2`). Höhere Schwankungen schmälern das reale Endvermögen selbst bei identischem einfachem Durchschnitt. Prüfen Sie diesen Effekt an langfristigen Marktzyklen mit unserem [S&P 500 Renditerechner](/de/rechner/sp500-renditerechner) und dem [ROI-Rechner](/de/rechner/roi-rechner).

## Verifizierte 2026 Benchmarks: Echter Zinseszins vs. Arithmetische Illusion

Die folgende Tabelle zeigt exakte, mit unserer Rechen-Engine geprüfte Ergebnisse für vier praxisnahe Renditereihen:

| Szenario & Jahresrenditen | Startkapital | Arithm. Mittel | Geometr. CAGR | Vol.-Drag (`σ`) | Tatsächliches Endkapital | Arithm. Illusion | Reale CAGR (Fisher) | Max. Drawdown (Aufholbedarf) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Aktien-Zyklus 5 J.** (`+28,7 %, -18,1 %, +26,3 %, +25,0 %, +14,2 %`; `2,5 %` Inf, `0,03 %` TER) | `10.000 €` | `15,22 %` | **`13,70 %`** | `1,52 %` (`17,39 %`) | **`19.003,86 €`** | `20.306,70 €` (`+1.302,84 €`) | `10,93 %` | `-18,10 %` (`+22,10 %`) |
| **±50 % Volatilitätsfalle** (`+50 %, -50 %`; `0 %` Inf/TER/Steuer) | `10.000 €` | `0,00 %` | **`-13,40 %`** | `13,40 %` (`50,00 %`) | **`7.500,00 €`** | `10.000,00 €` (`+2.500,00 €`) | `-13,40 %` | `-50,00 %` (`+100,00 %`) |
| **Crash & Erholung** (`-35 %, +22 %, +18 %, +16 %, +12 %`; `2,5 %` Inf, `0,15 %` TER) | `25.000 €` | `6,60 %` | **`3,98 %`** | `2,62 %` (`21,05 %`) | **`30.392,84 €`** | `34.413,28 €` (`+4.020,44 €`) | `1,45 %` | `-35,00 %` (`+53,85 %`) |
| **60/40 Portfolio** (`+11,4 %, -14,2 %, +17,6 %, +14,8 %, +8,5 %, +9,2 %`; `2,5 %` Inf, `0,10 %` TER) | `50.000 €` | `7,88 %` | **`7,33 %`** | `0,55 %` (`10,36 %`) | **`76.444,12 €`** | `78.830,84 €` (`+2.386,72 €`) | `4,71 %` | `-14,20 %` (`+16,55 %`) |

Im **5-Jahres-Aktienzyklus** führt eine Volatilität von `17,39 %` zu einem theoretischen Variance Drain von `σ² / 2 = 1,51 %` — nahezu identisch mit dem exakten Volatilitäts-Drag von `1,52 %`. Wer dennoch mit dem arithmetischen Mittel (`15,22 %`) rechnet, überschätzt das Endvermögen um **`1.302,84 €`**. Nach `0,03 %` ETF-TER (`13,67 %` Netto-CAGR, `18.975,38 €`) und `15 %` Kapitalsteuer (bzw. `26,375 %` Abgeltungsteuer inkl. Soli bzw. ca. `18,46 %` effektiv bei `30 %` Aktienfonds-Teilfreistellung, im Rechner frei anpassbar) verbleiben **`17.629,07 €`** (`12,01 %` Nachsteuer-CAGR). Prüfen Sie laufende Fondskosten mit unserem [Investmentfonds-Rechner](/de/rechner/investmentfonds-rechner) und den Vermögensüberblick im [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner).

## Drawdown-Asymmetrie: Warum Verluste Schwerer Wiegen als Gewinne

Da ein Verlust die Kapitalbasis schmälert, steigt der nötige prozentuale Aufholgewinn überproportional an (`Aufholbedarf = d / (1 − d)`):

| Maximaler Drawdown (`d`) | Restkapital (je `10.000 €`) | Nötiger Gewinn bis Break-even | Jahre zur Erholung bei `8 %` CAGR |
| :---: | :---: | :---: | :---: |
| `-10 %` | `9.000 €` | **`+11,11 %`** | `1,37` Jahre |
| `-20 %` | `8.000 €` | **`+25,00 %`** | `2,90` Jahre |
| `-35 %` | `6.500 €` | **`+53,85 %`** | `5,60` Jahre |
| `-50 %` | `5.000 €` | **`+100,00 %`** | `9,01` Jahre |
| `-75 %` | `2.500 €` | **`+300,00 %`** | `18,01` Jahre |

Eine Beimischung von Anleihen oder Liquiditätsreserven begrenzt tiefe Drawdowns. Vergleichen Sie defensive Bausteine mit unserem [Anleihenrechner](/de/rechner/anleihenrechner), dem [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner) und dem [Spar-Rechner](/de/rechner/spar-rechner).

## Start & Ende (CAGR) vs. Sparplan-Rendite (IZF / IRR)

1. **Modus Start & Ende (Einmalanlage):** Wachsen `10.000 €` in `7` Jahren auf `22.500 €` (`+125,00 %` Gesamtrendite), ergibt die Division `125 % / 7` eine irreführende **einfache Jahresrendite von `17,86 %`**. Die echte **CAGR beträgt `12,28 %`** (`2,25×` Faktor) mit einer exakten Verdopplungszeit von **`5,98` Jahren** (`5,86` Jahre laut 72er-Regel). Bei `2,5 %` Inflation liefert die **exakte Fisher-Gleichung** eine **reale CAGR von `9,54 %`** (`18.928,47 €` heutige Kaufkraft), während `0,20 %` jährliche Gebühren das Endkapital um `313,12 €` senken (`12,06 %` Netto-CAGR). Ergänzen Sie diese Analyse mit dem [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), dem [Barwertrechner](/de/rechner/barwertrechner) und dem [Inflationsrechner](/de/rechner/inflationsrechner).
2. **Modus Sparplan / Cashflows (Geldgewichteter IZF):** Wer mit `10.000 €` startet, `10` Jahre lang monatlich `500 €` einzahlt (`70.000 €` Gesamteinzahlung) und `115.000 €` erreicht (`45.000 €` Gewinn, `64,29 %` einfacher ROI), erzielt laut unserem numerischen Löser einen **exakten effektiven Jahres-IZF von `8,49 %`** (`8,18 %` nominal p. a., **`5,85 %` realer IZF** nach `2,5 %` Inflation und `89.837,82 €` reale Kaufkraft). Für unregelmäßige Zahlungen oder Dividenden-Wiederanlage nutzen Sie unseren [IRR-Rechner](/de/rechner/irr-rechner), den [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner) und den [Finanzrechner](/de/rechner/finanzrechner).

## Langfristige Altersvorsorge & Vermögensplanung

Bereits ein Prozentpunkt höhere Netto-CAGR durch niedrige ETF-Kosten, geringeren Volatilitäts-Drag und steuereffiziente Anlage entscheidet über zehntausende Euro im Ruhestand. Planen Sie langfristige Szenarien mit unserem [Rentenrechner](/de/rechner/rentenrechner), dem [401(k)-Rechner](/de/rechner/401k-rechner), dem [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner), dem [Annuitätenrechner](/de/rechner/annuitaetenrechner), dem [RMD-Rechner](/de/rechner/rmd-rechner) und dem [Zinssatzrechner](/de/rechner/zinssatzrechner).

## Häufig Gestellte Fragen (FAQ)

### 1. Was ist der Unterschied zwischen arithmetischem und geometrischem Mittel (CAGR)?
Das **arithmetische Mittel** addiert alle Periodenrenditen und teilt durch ihre Anzahl, ignoriert jedoch den Zinseszins. Das **geometrische Mittel (CAGR)** multipliziert alle `(1 + r)`-Faktoren und liefert den exakten konstanten Jahreszins, der das Startkapital ins tatsächliche Endkapital überführt. Sobald Renditen schwanken, liegt die CAGR immer unter dem arithmetischen Mittel.

### 2. Warum ergeben `+50 %` und anschließend `-50 %` eine CAGR von `-13,40 %` statt `0 %`?
Aus `10.000 €` werden nach `+50 %` genau `15.000 €`; ein anschließendes Minus von `-50 %` halbiert das Depot auf **`7.500 €`** (`-25,00 %` Gesamtrendite). Obwohl das arithmetische Mittel `0,00 %` beträgt, liegt die echte geometrische Jahresrendite bei `(0,75)^(1/2) − 1 = -13,40 %` — eine Schein-Lücke von `2.500 €`.

### 3. Wie wirkt sich der Volatilitäts-Drag (`σ² / 2`) auf mein Depot aus?
Je stärker die Jahresrenditen schwanken, desto größer wird der Verlust zwischen arithmetischem und geometrischem Mittel gemäß `σ² / 2`. Im 5-Jahres-Aktienzyklus (`σ = 17,39 %`) liegt die Näherung `(0,1739)² / 2 = 1,51 %` fast exakt beim realen Volatilitäts-Drag von `1,52 %`.

### 4. Wann nutze ich TWR (Geometrisches Mittel) und wann IZF (MWRR)?
Die **zeitgewichtete Rendite TWR (Modus 1)** vergleicht Fonds oder Indizes objektiv ohne Einfluss eigener Einzahlungszeitpunkte. Der **geldgewichtete IZF / IRR (Modus 3)** misst Ihre persönliche Sparplan-Rendite: `10.000 € + 500 €/Monat` über `10` Jahre auf `115.000 €` entsprechen exakt **`8,49 %` effektivem Jahres-IZF**.

### 5. Wie berechnet man die reale Rendite nach Inflation?
Das bloße Abziehen der Inflation (`r_nom − π`) überschätzt die Kaufkraft leicht. Unser Rechner nutzt die **exakte Fisher-Gleichung** `r_real = (1 + r_nom) / (1 + π) − 1`. Bei `12,28 %` nominaler CAGR und `2,50 %` Inflation beträgt die reale CAGR exakt **`9,54 %`** (nicht `9,78 %`).

### 6. Wie werden Quartals- oder Monatsrenditen annualisiert?
Wählen Sie im Modus 1 als Intervall **Quartalsweise (`4/J`)** oder **Monatlich (`12/J`)**. Vier Quartalsrenditen von `+5 %, -2 %, +6 %, +4 %` ergeben ein geometrisches Quartalsmittel von `3,20 %` und eine **exakte annualisierte CAGR von `13,44 %`** (`11.343,70 €` aus `10.000 €`).

### 7. Was passiert bei einem Totalverlust von `-100 %` in einer Periode?
Eine Rendite von `-100 %` erzeugt den Wachstumsfaktor `(1 − 1) = 0` und reduziert das Endkapital unabhängig von früheren Gewinnen auf `0,00 €` (`-100,00 %` CAGR). Der Rechner fängt diesen Totalverlust sauber ohne `NaN`-Fehler ab.

### 8. Wie genau ist die 72er-Regel im Vergleich zur exakten Verdopplungszeit?
Die 72er-Regel (`72 / CAGR %`) liefert zwischen `6 %` und `10 %` sehr gute Näherungen. Bei `12,28 %` CAGR schätzt sie `5,86` Jahre gegenüber der exakten logarithmischen Formel `ln(2) / ln(1,1228)` mit **`5,98` Jahren**. Modus 2 zeigt beide Werte direkt nebeneinander an.
