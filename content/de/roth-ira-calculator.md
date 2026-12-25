---
title: "Roth IRA Rechner"
description: "Berechnen Sie steuerfreies Rentenwachstum nach offiziellen IRS-Limits 2026, vergleichen Sie Roth IRA mit deutschem ETF-Depot (Abgeltungsteuer) & Traditional IRA und prüfen Sie MAGI-Grenzen."
metaTitle: "Roth IRA Rechner 2026 — Steuerfrei & Depot-Check"
metaDescription: "Roth IRA Rechner 2026: IRS-Limits 7.500 USD & 8.600 USD (ab 50 J.), inflationsbereinigte Rente, Vergleich zu ETF-Depot (Abgeltungsteuer) & Traditional IRA + CSV."
faqs:
  - question: "Wie hoch sind die offiziellen IRS-Einzahlungsgrenzen für den Roth IRA 2026?"
    answer: "Laut IRS Notice 2025-67 steigt das reguläre Einzahlungslimit für das Steuerjahr 2026 auf `7.500 $` USD unter 50 Jahren. Ab dem 50. Lebensjahr erhöht der inflationsangepasste Catch-Up-Beitrag von `1.100 $` das Jahresmaximum auf `8.600 $` USD."
  - question: "Welche MAGI-Einkommensgrenzen gelten beim Roth IRA im Jahr 2026?"
    answer: "Für 2026 greift die Abschmelzung (Phase-Out) bei Single / Head of Household zwischen `153.000 $` und `168.000 $`, bei Married Filing Jointly zwischen `242.000 $` und `252.000 $` und bleibt bei Married Filing Separately unverändert bei `0 $` bis `10.000 $`."
  - question: "Wie groß ist der Steuervorteil gegenüber einem deutschen Aktien-ETF-Depot?"
    answer: "Bei 15.000 € Startkapital, 7.500 €/Jahr (+1.100 € ab 50 J.) über 30 Jahre zu 7,5 % wächst das steuerfreie Roth-Modell auf 1.013.828 € (527.761 € real). Ein deutsches Aktien-ETF-Depot (effektiv 18,46 % Abgeltungsteuer nach 30 % Teilfreistellung + 0,35 % Vorabpauschale-Drag) landet bei 815.614 € — ein Steuervorteil von 198.215 €."
  - question: "Wann schlägt das Roth-Prinzip die nachgelagerte Besteuerung (Traditional IRA / Rürup)?"
    answer: "Sobald Ihr Grenzsteuersatz im Ruhestand über dem exakten Break-Even-Rentensteuersatz liegt. In unserem DACH-Beispiel (35 % heute, 28 % im Alter) liegt der Break-Even bei 28,2 % — wird die Steuererstattung nicht konsequent angelegt, gewinnt das Roth-Modell sogar um +283.872 €."
  - question: "Wie behandelt Deutschland einen US-Roth-IRA bei Rückkehr aus den USA?"
    answer: "Nach dem Doppelbesteuerungsabkommen (DBA USA–Deutschland, Art. 18) und deutscher Finanzrechtsprechung bleiben US-Roth-Auszahlungen in Deutschland nicht automatisch steuerfrei; Ertragsanteile können als sonstige Einkünfte oder Kapitalerträge erfasst werden. Vor einem Wegzug ist eine Fachberatung zwingend empfehlenswert."
  - question: "Welche Altersvorsorge im DACH-Raum kommt dem Roth-IRA-Prinzip am nächsten?"
    answer: "In der Schweiz sind private Kursgewinne auf Aktien und ETFs regulär steuerfrei (nur Dividenden werden besteuert). In Deutschland ähnelt eine kostengünstige Netto-Fondsrentenversicherung (keine Abgeltungsteuer in der Ansparphase, Halbeinkünfteverfahren ab Alter 62 und 12 Jahren Laufzeit) dem Roth-Prinzip am ehesten."
  - question: "Wie funktioniert der Backdoor Roth IRA und was löst die Pro-Rata-Regel aus?"
    answer: "Besserverdiener oberhalb der 2026er MAGI-Grenze zahlen nicht absetzbar in einen Traditional IRA ein und konvertieren sofort in den Roth IRA (IRS Form 8606). Bei `0 $` Vorsteuer-IRA-Guthaben ist dies nahezu steuerfrei; bei `50.000 $` Altbestand werden 92,1 % einer `4.300 $`-Konvertierung nach Pro-Rata steuerpflichtig."
  - question: "Wann sind Auszahlungen aus dem Roth IRA zu 100 % steuerfrei und RMD-frei?"
    answer: "Eingezahlte Eigenbeiträge können jederzeit straffrei entnommen werden. Für komplett steuerfreie Ertragsentnahmen müssen das Alter von 59,5 Jahren und die 5-Jahres-Haltefrist erfüllt sein; gesetzliche Mindestentnahmen (RMDs) entfallen zu Lebzeiten vollständig."
---

Der **Roth IRA (*Individual Retirement Account*)** ist das weltweit bekannteste Modell für **vorgelagerte Besteuerung**: Beiträge stammen aus bereits versteuertem Nettoeinkommen, während sämtliche Dividenden, Umschichtungen und Kursgewinne über Jahrzehnte vollständig steuerfrei wachsen. Mit **IRS Notice 2025-67** steigen die US-Höchstgrenzen für **2026** auf **`7.500 $`** (**`8.600 $`** ab 50 Jahren) — entscheidend sowohl für US-Expats und Rückkehrer als auch für DACH-Anleger, die den Netto-Vorteil gegenüber einem deutschen **Aktien-ETF-Depot (Abgeltungsteuer mit 30 % Teilfreistellung)** simulieren.

Unser **Roth IRA Rechner 2026** vereint drei professionelle Rechenmodule: monatlichen Zinseszins mit automatischem Catch-Up ab 50 Jahren, den 3-Konten-Vergleich bei identischem Netto-Budget (**Roth IRA vs. Traditional IRA mit Steuer-Zusatzdepot vs. ETF-Depot**) sowie die exakte **IRS-2026-MAGI- und Backdoor-Pro-Rata-Prüfung**. Ergänzen Sie Ihre Ruhestandsplanung direkt mit unserem [Rentenrechner](/de/rechner/rentenrechner) und dem [401(k)-Rechner](/de/rechner/401k-rechner).

## Methodik: Steuerfreier Zinseszins & Break-Even-Rentensteuersatz

Um das vorgelagerte Roth-Prinzip fair mit einer nachgelagert besteuerten Vorsorge (Traditional IRA, Rürup-/Basisrente oder Säule 3a mit Steuersatz `t_Rente` im Alter) zu vergleichen, rechnet unser Motor bei identischem Netto-Aufwand ein **reinvestiertes Steuer-Zusatzdepot (`S_Steuer,netto`)** mit:

$$
EW_{\text{Roth}} = K_0 \left(1 + \frac{r}{12}\right)^{12n} + \sum_{k=1}^{12n} c_k \left(1 + \frac{r}{12}\right)^{12n - k}, \qquad t_{\text{BE}} = 1 - \frac{EW_{\text{Roth}} - S_{\text{Steuer,netto}}}{EW_{\text{Trad,brutto}}}
$$

- **Automatisches Catch-Up ab 50 (`c_k`):** Nach **IRS Notice 2025-67 (2026)** erhöht sich der maximale Jahresbeitrag ab dem 50. Lebensjahr um **`+1.100 $`** (von **`7.500 $`** auf **`8.600 $`**).
- **Deutsches Aktien-ETF-Depot als Benchmark:** Ein reguläres Wertpapierdepot in Deutschland trägt `26,375 %` Abgeltungsteuer inkl. Soli, gemindert durch **30 % Aktienfonds-Teilfreistellung** auf effektiv **`18,46 %`** Endsteuer zzgl. jährlichem Vorabpauschale- bzw. Dividenden-Drag (`~0,35 %`). Prüfen Sie reine Zinseszinskurven im [Zinseszinsrechner](/de/rechner/zinseszinsrechner).
- **Break-Even-Rentensteuersatz (`t_BE`):** Übersteigt Ihr tatsächlicher Steuersatz im Ruhestand den Wert `t_BE`, schlägt das Roth-Prinzip die nachgelagerte Besteuerung selbst bei 100-%-Wiederanlage der jährlichen Steuerersparnis.

## Rechenbeispiel 2026: DACH-ETF-Benchmark (`30 Jahre`) & US-Standard

Eine **35-jährige Anlegerin** startet mit **`15.000 €`** und spart **`7.500 €`/Jahr** (plus automatischem **`+1.100 €`** Catch-Up ab Alter 50 bis 64) bei **`7,5 %`** Jahresrendite (`2,2 %` Inflation) bis zum **65. Lebensjahr** (`30` Jahre), bei `35 %` heutigem und `28 %` künftigem Grenzsteuersatz:

1. **Gesamteinzahlungen & Catch-Up-Effekt:** Über 30 Jahre fließen **`256.500 €`** eigenes Kapital (`15.000 €` Start + `225.000 €` Basis + **`16.500 €`** aus 15 Catch-Up-Jahren).
2. **Steuerfreies Roth-Endkapital:** Zum Rentenbeginn stehen **`1.013.828 €`** nominal (**`527.761 €`** in heutiger Kaufkraft) bereit — davon sind **`757.328 €`** (**`74,7 %`**) komplett steuerfreie Erträge (vergleichen Sie Aktienrenditen im [S&P-500-Renditerechner](/de/rechner/sp500-renditerechner)).
3. **4-%-Entnahmerente ohne Steuerabzug:** Das Kapital trägt eine monatliche Rente von **`3.379 €`** nominal (**`1.759 €`** real) ohne gesetzliche Mindestentnahmen (prüfen Sie US-Entnahmepflichten im [RMD-Rechner](/de/rechner/rmd-rechner)).
4. **Steuervorteil gegenüber deutschem ETF-Depot:** Identische Einzahlungen im besteuerten Aktien-ETF-Depot (`18,46 %` effektive Steuer + `0,35 %` Vorabpauschale-Drag) erreichen netto **`815.614 €`** — das Roth-Modell spart exakt **`198.215 €`** Steuern.
5. **Vorgelagert vs. Nachgelagert (`35 %` → `28 %`):** Ohne Wiederanlage der Steuererstattung erzielt die nachgelagerte Schicht nur **`729.956 €`** netto (`+283.872 €` Vorsprung für Roth); mit diszipliniertem Steuer-Zusatzdepot (`285.465 €`) liegen beide bei `1.015.421 €` nahezu gleichauf (`t_BE = 28,2 %`).

## 2026-Benchmarks & Offizielle IRS-MAGI-Grenzen

| Profil (2026) | Dauer / Rendite | Jahresbeitrag | Roth-Endwert (Nom. / Real) | Depot Netto | Steuervorteil | Break-Even-Steuer |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **DE ETF-Benchmark (`15k €`)** | 30 J. / 7,5 % | `7.500 €` → `8.600 €` | `1.013.828 €` / `527.761 €` | `815.614 €` | **`198.215 €`** | 28,2 % |
| **US 30 Jahre (`10k $`)** | 35 J. / 8,0 % | `7.500 $` → `8.600 $` | `1.628.322 $` / `686.128 $` | `1.295.177 $` | **`333.145 $`** | 17,5 % |
| **US 50+ Catch-Up (`120k $`)** | 17 J. / 7,5 % | `8.600 $` | `721.810 $` / `474.370 $` | `619.803 $` | **`102.007 $`** | 20,6 % |
| **EU 30-%-Depot (`12k €`)** | 33 J. / 7,5 % | `7.500 €` → `8.600 €` | `1.250.893 €` / `610.015 €` | `871.738 €` | **`379.154 €`** | 20,9 % |

**Offizielle IRS-2026-MAGI-Korridore:** Single / HoH **`153.000 $ – 168.000 $`** (bei `160.000 $` mit 35 J. → `4.000 $` direkt + `3.500 $` Backdoor); Married Filing Jointly **`242.000 $ – 252.000 $`** (bei `245.000 $` mit 50 J. → `6.020 $` direkt + `2.580 $` Backdoor); Married Filing Separately **`0 $ – 10.000 $`**.

## Pro-Rata-Falle, DBA-Hinweis & Rechtlicher Disclaimer

- **Pro-Rata-Regel beim Backdoor Roth beachten:** Bestehen zum 31. Dezember noch **`50.000 $`** in einem Traditional-, SEP- oder SIMPLE-IRA, werden bei einer **`4.300 $`**-Konvertierung **`92,1 %`** (`3.959 $`) sofort steuerpflichtig (`950 $` Steuer bei `24 %`). Ein vorheriger Rollover in einen 401(k) vermeidet diese Steuerfalle.
- **Steuerlast im Familienverbund prüfen:** Berechnen Sie Ihre aktuelle Einkommensteuerbelastung im [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner) und [Heiratsstrafe-Rechner](/de/rechner/heiratsstrafe-rechner).
- **Hinweis:** Alle Berechnungen basieren auf IRS Notice 2025-67 und konstanten Renditeannahmen; sie ersetzen keine individuelle Steuerberatung zu US- oder DACH-Doppelbesteuerungsabkommen.

## Häufig Gestellte Fragen

### Wie hoch sind die offiziellen IRS-Einzahlungsgrenzen für den Roth IRA 2026?
Laut IRS Notice 2025-67 steigt das reguläre Einzahlungslimit für das Steuerjahr 2026 auf `7.500 $` USD unter 50 Jahren. Ab dem 50. Lebensjahr erhöht der inflationsangepasste Catch-Up-Beitrag von `1.100 $` das Jahresmaximum auf `8.600 $` USD.

### Welche MAGI-Einkommensgrenzen gelten beim Roth IRA im Jahr 2026?
Für 2026 greift die Abschmelzung (Phase-Out) bei Single / Head of Household zwischen `153.000 $` und `168.000 $`, bei Married Filing Jointly zwischen `242.000 $` und `252.000 $` und bleibt bei Married Filing Separately unverändert bei `0 $` bis `10.000 $`.

### Wie groß ist der Steuervorteil gegenüber einem deutschen Aktien-ETF-Depot?
Bei 15.000 € Startkapital, 7.500 €/Jahr (+1.100 € ab 50 J.) über 30 Jahre zu 7,5 % wächst das steuerfreie Roth-Modell auf 1.013.828 € (527.761 € real). Ein deutsches Aktien-ETF-Depot (effektiv 18,46 % Abgeltungsteuer nach 30 % Teilfreistellung + 0,35 % Vorabpauschale-Drag) landet bei 815.614 € — ein Steuervorteil von 198.215 €.

### Wann schlägt das Roth-Prinzip die nachgelagerte Besteuerung (Traditional IRA / Rürup)?
Sobald Ihr Grenzsteuersatz im Ruhestand über dem exakten Break-Even-Rentensteuersatz liegt. In unserem DACH-Beispiel (35 % heute, 28 % im Alter) liegt der Break-Even bei 28,2 % — wird die Steuererstattung nicht konsequent angelegt, gewinnt das Roth-Modell sogar um +283.872 €.

### Wie behandelt Deutschland einen US-Roth-IRA bei Rückkehr aus den USA?
Nach dem Doppelbesteuerungsabkommen (DBA USA–Deutschland, Art. 18) und deutscher Finanzrechtsprechung bleiben US-Roth-Auszahlungen in Deutschland nicht automatisch steuerfrei; Ertragsanteile können als sonstige Einkünfte oder Kapitalerträge erfasst werden. Vor einem Wegzug ist eine Fachberatung zwingend empfehlenswert.

### Welche Altersvorsorge im DACH-Raum kommt dem Roth-IRA-Prinzip am nächsten?
In der Schweiz sind private Kursgewinne auf Aktien und ETFs regulär steuerfrei (nur Dividenden werden besteuert). In Deutschland ähnelt eine kostengünstige Netto-Fondsrentenversicherung (keine Abgeltungsteuer in der Ansparphase, Halbeinkünfteverfahren ab Alter 62 und 12 Jahren Laufzeit) dem Roth-Prinzip am ehesten.

### Wie funktioniert der Backdoor Roth IRA und was löst die Pro-Rata-Regel aus?
Besserverdiener oberhalb der 2026er MAGI-Grenze zahlen nicht absetzbar in einen Traditional IRA ein und konvertieren sofort in den Roth IRA (IRS Form 8606). Bei `0 $` Vorsteuer-IRA-Guthaben ist dies nahezu steuerfrei; bei `50.000 $` Altbestand werden 92,1 % einer `4.300 $`-Konvertierung nach Pro-Rata steuerpflichtig.

### Wann sind Auszahlungen aus dem Roth IRA zu 100 % steuerfrei und RMD-frei?
Eingezahlte Eigenbeiträge können jederzeit straffrei entnommen werden. Für komplett steuerfreie Ertragsentnahmen müssen das Alter von 59,5 Jahren und die 5-Jahres-Haltefrist erfüllt sein; gesetzliche Mindestentnahmen (RMDs) entfallen zu Lebzeiten vollständig.

## Weiterführende Altersvorsorge-, Geldanlage- & Steuerrechner

Planen Sie Vermögensaufbau, Rente und Steueroptimierung ganzheitlich mit unseren spezialisierten Rechnern:

- **Altersvorsorge & Rentenplanung:** [Rentenrechner](/de/rechner/rentenrechner), [401(k)-Rechner](/de/rechner/401k-rechner), [RMD-Rechner](/de/rechner/rmd-rechner), [Sozialversicherungsrechner](/de/rechner/sozialversicherungsrechner), [Annuitätenrechner](/de/rechner/annuitaetenrechner) und [Rentenauszahlungsrechner](/de/rechner/rentenauszahlungsrechner).
- **Geldanlage & Zinseszins:** [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), [S&P-500-Renditerechner](/de/rechner/sp500-renditerechner), [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner), [Durchschnittliche-Rendite-Rechner](/de/rechner/durchschnittliche-rendite-rechner), [Investmentfonds-Rechner](/de/rechner/investmentfonds-rechner) und [Anleihenrechner](/de/rechner/anleihenrechner).
- **Sparen, Inflation, Steuern & Vermögen:** [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner), [Festgeld-Rechner](/de/rechner/festgeld-rechner), [Spar-Rechner](/de/rechner/spar-rechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [Inflationsrechner](/de/rechner/inflationsrechner), [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner), [Heiratsstrafe-Rechner](/de/rechner/heiratsstrafe-rechner), [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner) und [Budgetrechner](/de/rechner/budgetrechner).
