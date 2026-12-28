---
title: "401(k)- & Altersvorsorge-Wachstumsrechner"
slug: "401k-growth-calculator"
category: "Financial"
locale: "de"
metaTitle: "401(k) Wachstumsrechner 2026: Match & Meilensteine"
metaDescription: "401(k)- & bAV-Wachstumsrechner 2026 mit IRS-Grenzen (24.500 USD Basis, 11.250 USD Super-Catch-up 60-63), Arbeitgeber-Match, Meilensteinen, Stresstest & CSV."
lastUpdated: "2026-12-25"
faqs:
  - question: "Wie hoch sind die offiziellen IRS-401(k)-Höchstgrenzen 2026 laut Notice 2025-67?"
    answer: "Für das Steuerjahr 2026 beträgt das Arbeitnehmerlimit 24.500 USD unter 50 Jahren. Von 50 bis 59 sowie ab 64 Jahren kommen 8.000 USD Catch-up hinzu (32.500 USD gesamt); für die Jahrgänge 60 bis 63 gilt der SECURE-2.0-Super-Catch-up von 11.250 USD (35.750 USD gesamt). Das Gesamtlimit nach Section 415(c) inkl. Arbeitgeber-Match liegt bei 72.000 USD vor Catch-up."
  - question: "Wie viel Zusatzvermögen erzeugt der Arbeitgeberzuschuss über das Berufsleben?"
    answer: "Im Deutschland-bAV-Preset (Alter 30 bis 67, 65.000 EUR Gehalt, 6 % Eigenbeitrag + 25 % Arbeitgeberzuschuss, 6,75 % Nettorendite) wachsen 52.683 EUR Zuschuss auf 193.719 EUR Mehrvermögen (1.136.747 EUR statt 943.028 EUR). Im US-Karriere-Preset (28 bis 65, 85.000 USD) erzeugt der 50-%-Match 701.861 USD Mehrkapital (3.229.811 USD gesamt)."
  - question: "In welchem Alter erreicht ein Sparplan den Meilenstein von 1 Million?"
    answer: "Im Deutschland-bAV-Preset (6 % Eigenbeitrag + 1,5 % Zuschuss bei 6,75 % netto) fällt die 100k-Marke mit 40, 500k mit 57 und 1 Million EUR mit Alter 66 — ein Sparplus von +2 % zieht den Meilenstein auf Alter 63 vor. Im US-401(k)-Preset (9 % + 3 % Match) wird 1 Million USD bereits mit Alter 52 erreicht."
  - question: "Was regelt die 2026er Roth-Catch-up-Pflicht ab 150.000 USD Vorjahreseinkommen?"
    answer: "Ab 2026 müssen US-401(k)-Teilnehmer ab 50 Jahren, deren Vorjahres-FICA-Gehalt beim Arbeitgeber über 150.000 USD lag, sämtliche Catch-up-Beiträge (8.000 USD bzw. 11.250 USD) zwingend als versteuerte Roth-401(k)-Beiträge leisten."
  - question: "Warum kann vorzeitiges Ausschöpfen des Jahreslimits ohne True-Up Arbeitgeber-Match kosten?"
    answer: "Berechnet der Arbeitgeber den Match strikt pro Gehaltsabrechnung ohne Jahresend-Ausgleich (True-Up), führt das Erreichen der 32.500-USD-Grenze bei Abrechnung 22 von 26 (Alter-52-Preset, 165.000 USD zu 24 %) zum Verlust von 4 Match-Raten — genau 1.269 USD pro Jahr."
  - question: "Wie teuer ist es, den Start der Altersvorsorge um 5 oder 10 Jahre aufzuschieben?"
    answer: "Im Deutschland-bAV-Preset kostet ein 5-jähriger Aufschub 357.424 EUR und ein 10-jähriger Aufschub 611.424 EUR Endkapital. Im US-Karriere-Preset gehen durch 5 Jahre Warten 1.123.422 USD und durch 10 Jahre sogar 1.878.763 USD verloren."
  - question: "Welche Rolle spielt die Unverfallbarkeit (Vesting) beim Arbeitgeberwechsel?"
    answer: "Eigene Einzahlungen sind sofort zu 100 % unverfallbar. Arbeitgeberzuschüsse im US-401(k) unterliegen oft einem 3-Jahres-Cliff (0 % vor Jahr 3) oder einer 2-bis-6-Jahres-Staffel (20 % pro Jahr ab Jahr 2): Ein Jobwechsel nach Jahr 2 gefährdet bis zu 100 % (Cliff) bzw. 80 % (4.131 USD im US-Preset) des Arbeitgeber-Match."
  - question: "Was unterscheidet Nominalkapital von realer Kaufkraft im Ruhestand?"
    answer: "Das Nominalkapital (1.136.747 EUR in Deutschland; 3.229.811 USD in den USA) ist der künftige Kontostand, während die reale Kaufkraft nach 2,0 % bis 2,5 % Inflation (546.333 EUR bzw. 1.821 EUR/Monat bei 4 % in DE; 1.295.371 USD bzw. 4.318 USD/Monat in den USA) Ihren echten Lebensstandard heute abbildet."
---

Ob US-amerikanischer **401(k)-Plan** für Beschäftigte internationaler Konzerne oder **betriebliche Altersvorsorge (bAV)** mit Arbeitgeberzuschuss im DACH-Raum: Betriebliche Sparpläne verbinden **automatische Gehaltsumwandlung**, **Arbeitgeber-Match** und **jährliche Lohnsteigerungen** zu einem gewaltigen Zinseszins-Hebel. Während unser [401(k)-Rechner](/de/rechner/401k-rechner) gezielt Traditionell vs. Roth und Gebührendrag analysiert, fokussiert dieser **401(k)-Wachstumsrechner 2026** auf Ihren gesamten Karrierepfad nach **IRS Notice 2025-67**, inklusive Vermögens-Meilensteinen, Vesting- & True-Up-Risiko, Sparquoten-Leiter und 3-Regime-Marktstresstest. Ergänzen Sie Ihre Planung mit dem [Rentenrechner](/de/rechner/rentenrechner) und unserem [Zinseszinsrechner](/de/rechner/zinseszinsrechner).

## Jährliche Wachstumsformel (Nach Fondskosten `TER`)

In jedem Berufsjahr `k` verzinst sich das Vorjahresguthaben `B_{k-1}` zur Nettorendite `r_net` (`Bruttorendite - TER`), während laufende Eigenbeiträge `E_k` und Arbeitgeberzuschüsse `M_k` im Mittel für ein halbes Jahr investiert sind:

$$B_k = B_{k-1}(1 + r_{\text{net}}) + (E_k + M_k)\left(1 + \frac{r_{\text{net}}}{2}\right)$$

Über 37 Berufsjahre entscheiden schon `0,20 %` Kostenunterschied über zehntausende Euro oder Dollar, und `2,0 %–2,5 %` Inflation halbieren die nominale Kaufkraft. Prüfen Sie Kaufkrafteffekte im [Inflationsrechner](/de/rechner/inflationsrechner) oder vergleichen Sie private ETF-Sparpläne im [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner) und [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner).

## Offizielle 2026er IRS-401(k)-Grenzen (IRS Notice 2025-67)

| Altersklasse (Stand 31.12.2026) | Basis-Eigenbeitrag | Catch-Up-Zuschlag | Max. Arbeitnehmer | Gesamtlimit Sec. 415(c) |
| :--- | :--- | :--- | :--- | :--- |
| **Unter 50 Jahre** | `$24,500` | `$0` | `$24,500` | `$72,000` |
| **50–59 Jahre & 64+** | `$24,500` | `$8,000` | `$32,500` | `$80,000` |
| **60–63 Jahre (SECURE 2.0 Super)** | `$24,500` | `$11,250` | **`$35,750`** | **`$83,250`** |

**2026er Roth-Catch-up-Pflicht:** Überstieg das Vorjahres-FICA-Gehalt beim Arbeitgeber **`$150,000`**, müssen Catch-up-Beiträge ab 50 Jahren im Jahr 2026 zwingend als **Roth 401(k)** erfolgen. Steuerliche Effekte vergleichen Sie im [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner) und [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner).

## Vergleich: Deutschland bAV (`EUR`) vs. US-401(k) (`USD`)

| Kennzahl 2026 | Deutschland bAV (`30 → 67 J.`) | US-Karriere 401(k) (`28 → 65 J.`) | US Catch-Up (`52 → 65 J.`) |
| :--- | :--- | :--- | :--- |
| **Startkapital / Bruttogehalt** | `15.000 €` / `65.000 €` (`6 %`) | `$25,000` / `$85,000` (`9 %`) | `$350,000` / `$165,000` (`24 %`) |
| **Arbeitgeber-Match** | `25 %` bis `6 %` (`975 €/J.` J1) | `50 %` bis `6 %` (`$2,550/J.` J1) | `100 %` bis `5 %` (`$8,250/J.` J1) |
| **Einzahlungen Eigen / Arbeitgeber** | `210.734 €` / `52.683 €` | `$456,965` / `$152,322` | `$508,508` / `$121,113` (`$137,567` Catch-Up) |
| **Nominales Endkapital** | **`1.136.747 €`** (`3.789 €/Mon.` @ `4 %`) | **`$3,229,811`** (`$10,766/Mon.`) | **`$1,896,814`** (`$6,323/Mon.`) |
| **Reale Kaufkraft (Heute)** | **`546.333 €`** (`1.821 €/Mon.` real) | **`$1,295,371`** (`$4,318/Mon.`) | **`$1,375,988`** (`$4,587/Mon.`) |
| **Vermögensplus durch Match** | **`+193.719 €`** (`943.028 €` ohne) | **`+$701,861`** (`$2,527,950` ohne) | **`+$196,087`** (`$1,700,727` ohne) |
| **Meilenstein 1 Million** | **Alter `66`** (`100k` @ `40`, `500k` @ `57`) | **Alter `52`** (`100k` @ `33`, `$3M` @ `65`) | **Alter `60`** (`4` Super-Catch-Up-Jahre) |

Im **Deutschland-bAV-Preset** bringt bereits `+1 %` mehr Sparquote (`+54 €/Monat` in Jahr 1) zusätzliche **`+129.146 €`** (`1.265.893 €`, Millionär mit Alter `64`), und `+3 %` (`9 %` gesamt) heben das Endkapital auf **`1.524.185 €`** (Millionär mit Alter `62`). Im 3-Regime-Marktstresstest reicht das bAV-Ergebnis von **`641.714 €`** (`4,5 %` konservativ) über **`1.136.747 €`** (`7,0 %` Basis) bis **`1.856.714 €`** (`9,0 %` Aktien-Aufschwung).

## Ganzheitliche Ruhestands- & Vermögensplanung

Planen Sie den vorgezogenen Ruhestand mit unserem [FIRE-Rechner Frühe Rente](/de/rechner/fire-rechner-fruhe-rente), kalkulieren Sie gesetzliche Ansprüche im [Sozialversicherungsrechner](/de/rechner/sozialversicherungsrechner) und US-Mindestentnahmen ab 73 Jahren im [RMD-Rechner](/de/rechner/rmd-rechner). Für lebenslange Rentenzahlungen nutzen Sie den [Annuitätenrechner](/de/rechner/annuitaetenrechner) und den [Rentenauszahlungsrechner](/de/rechner/rentenauszahlungsrechner).

Zur Rendite- und Cashflow-Prüfung dienen der [CAGR-Rechner](/de/rechner/cagr-rechner), der [ROI-Rechner](/de/rechner/roi-rechner), der [Barwertrechner](/de/rechner/barwertrechner), der [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner) und der [Zinsrechner](/de/rechner/zinsrechner). Stimmen Sie Ihre monatliche Sparquote schließlich mit dem [Gehaltsrechner](/de/rechner/gehaltsrechner), dem [Spar-Rechner](/de/rechner/spar-rechner), dem [Budgetrechner](/de/rechner/budgetrechner) und dem [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner) ab.

## Häufig gestellte Fragen

### Wie hoch sind die offiziellen IRS-401(k)-Höchstgrenzen 2026 laut Notice 2025-67?

2026 liegt das Basislimit bei **`$24,500`** (unter 50), **`$32,500`** für 50–59 & 64+ (`+$8,000`) sowie **`$35,750`** für 60–63 Jahre (`+$11,250` Super-Catch-up). Das Gesamtlimit nach Section 415(c) beträgt **`$72,000`** (`$80,000` ab 50; `$83,250` für 60–63).

### Wie viel Zusatzvermögen erzeugt der Arbeitgeberzuschuss über das Berufsleben?

Im Deutschland-bAV-Preset wachsen `52.683 €` Arbeitgeberzuschuss auf **`+193.719 €`** Mehrkapital (`1.136.747 €` gesamt). Im US-Karriere-Preset generiert der 50-%-Match **`+$701,861`** (`$3,229,811` statt `$2,527,950`).

### In welchem Alter erreicht ein Sparplan den Meilenstein von 1 Million?

Das Deutschland-bAV-Preset erreicht `100k €` mit `40`, `500k €` mit `57` und **`1 Mio. €` mit Alter `66`** (`63` bei `+2 %` Sparquote). Das US-Karriere-Preset erreicht **`$1M` mit Alter `52`** und `$3M` mit `65`.

### Was regelt die 2026er Roth-Catch-up-Pflicht ab 150.000 USD Vorjahreseinkommen?

Ab 2026 müssen US-Beschäftigte ab 50 Jahren mit über **`$150,000`** Vorjahres-FICA-Gehalt sämtliche Catch-up-Einzahlungen (`$8,000` bzw. `$11,250`) nach Steuern in ein **Roth 401(k)** einzahlen.

### Warum kann vorzeitiges Ausschöpfen des Jahreslimits ohne True-Up Arbeitgeber-Match kosten?

Ohne Jahresend-True-Up verfallen alle Match-Raten für Gehaltsabrechnungen nach Erreichen des Limits. Im Alter-52-Preset (`$165,000`, `24 %`) wird `$32,500` bei Abrechnung `22/26` erreicht — das kostet **`$1,269/Jahr`** Match.

### Wie teuer ist es, den Start der Altersvorsorge um 5 oder 10 Jahre aufzuschieben?

Im Deutschland-bAV-Preset kostet ein 5-jähriger Aufschub **`357.424 €`** (`611.424 €` bei 10 Jahren); im US-Karriere-Preset gehen **`$1,123,422`** (`$1,878,763` bei 10 Jahren) verloren.

### Welche Rolle spielt die Unverfallbarkeit (Vesting) beim Arbeitgeberwechsel?

Eigene Beiträge bleiben sofort zu `100 %` erhalten. Arbeitgeber-Matches unterliegen im US-401(k) oft einem 3-Jahres-Cliff (`0 %` unter 3 J.) oder einer 2–6-Jahres-Staffel (`20 %/J.`): Ein Wechsel nach Jahr 2 gefährdet bis zu **`$4,131`** im US-Preset (`1.970 €` im 3-Jahres-Cliff-bAV-Preset).

### Was unterscheidet Nominalkapital von realer Kaufkraft im Ruhestand?

Nominalwerte (`1.136.747 €` bzw. `$3,229,811`) zeigen künftige Kontostände, während inflationsbereinigte Realwerte (`546.333 €` = `1.821 €/Monat` bei `4 %`; `$1,295,371` = `$4,318/Monat`) die heutige Kaufkraft angeben.
