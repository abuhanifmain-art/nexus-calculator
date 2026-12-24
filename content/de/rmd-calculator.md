---
title: "RMD-Rechner (US-Pflichtentnahme)"
metaTitle: "RMD-Rechner 2026: IRS-Tabelle & SECURE 2.0"
description: "Berechnen Sie Ihre 2026 Required Minimum Distribution (RMD) für 401(k) und Traditional IRA nach IRS-Tabelle III & II (SECURE 2.0), inkl. 100-Jahre-Plan, QCD (111.000 USD), April-Falle & DBA-Hinweisen."
metaDescription: "Kostenloser RMD-Rechner 2026 für 401(k) & Traditional IRA: IRS-Tabelle III & II (jüngerer Ehepartner), SECURE 2.0 Alter 73/75, April-Falle, 111.000 USD QCD & CSV."
metaKeywords: "rmd rechner 2026, required minimum distribution tabelle, 401k pflichtentnahme, irs uniform lifetime table, irs tabelle ii ehepartner, secure 2.0 alter 73 75"
faqs:
  - question: "Ab welchem Alter beginnen US-Pflichtentnahmen (RMDs) 2026 nach SECURE 2.0?"
    answer: "Das Startalter richtet sich nach dem Geburtsjahrgang: Jahrgänge bis 1950 befinden sich bereits in der Entnahmephase; für 1951 bis 1959 startet die RMD mit 73 Jahren (Jahrgang 1953 beginnt 2026); für alle ab 1960 geborenen Kontoinhaber erst mit 75 Jahren."
  - question: "Welcher Stichtagsbestand zählt für die RMD-Berechnung 2026?"
    answer: "Maßgeblich ist ausschließlich der Marktwert am 31. Dezember des Vorjahres (31.12.2025 für die RMD 2026). Kursgewinne oder Rückgänge im laufenden Kalenderjahr verändern die gesetzlich geschuldete Mindestentnahme dieses Jahres nicht."
  - question: "Wann darf ich die günstigere IRS-Tabelle II (Joint Life Table) nutzen?"
    answer: "IRS-Tabelle II gilt, wenn Ihr Ehepartner ganzjährig alleiniger Hauptbegünstigter (sole primary beneficiary) und mehr als 10 Jahre jünger ist. Bei 74 Jahren (Partner 60) und 750.000 USD Guthaben steigt der Divisor von 25,5 auf 28,8 – das spart 3.370 USD Pflichtentnahme pro Jahr."
  - question: "Wie hoch ist die IRS-Strafsteuer bei versäumter RMD in 2026?"
    answer: "Der SECURE 2.0 Act senkte die Strafsteuer (Excise Tax) von 50 % auf 25 % der nicht entnommenen Differenz. Bei rascher Nachholung innerhalb von zwei Jahren samt IRS Formular 5329 reduziert sie sich auf 10 %."
  - question: "Wie hoch ist das 2026-Limit für Qualified Charitable Distributions (QCD)?"
    answer: "2026 dürfen Traditional-IRA-Inhaber ab 70½ Jahren bis zu 111.000 USD pro Person (222.000 USD bei Ehepaaren mit getrennten IRAs) direkt an qualifizierte 501(c)(3)-Organisationen spenden. Die QCD erfüllt die RMD steuerfrei."
  - question: "Warum ist der Aufschub der ersten RMD bis zum 1. April meist nachteilig?"
    answer: "Wer die erste RMD bis 1. April des Folgejahres aufschiebt, muss im zweiten Jahr ZWEI RMDs gleichzeitig versteuern. Bei 600.000 USD (Alter 73) summieren sich im zweiten Jahr 47.347 USD auf einen Schlag – bei einem Steuersatzsprung von +6 % kostet das rund 1.762 USD unnötige Zusatzsteuer."
  - question: "Darf ich die RMD meines 401(k) aus einer Traditional IRA bedienen?"
    answer: "Nein. Mehrere Traditional IRAs dürfen zusammengefasst (aggregiert) aus einer einzigen IRA bedient werden, aber jeder 401(k)-Plan muss getrennt berechnet und direkt aus dem jeweiligen 401(k)-Konto ausgezahlt werden."
  - question: "Wie greift das Doppelbesteuerungsabkommen (DBA) für Rückkehrer im DACH-Raum?"
    answer: "Die US-RMD-Pflicht gilt unabhängig vom Wohnsitz. Für Nicht-US-Bürger in Deutschland, Österreich oder der Schweiz regelt regelmäßig Artikel 18 des jeweiligen DBA das Besteuerungsrecht; ein gültiges Formular W-8BEN verhindert oft die pauschale 30-%-US-Quellensteuer, während die Auszahlung im Wohnsitzstaat versteuert wird."
---

## Pflichtentnahmen (RMD) 2026 für 401(k) & Traditional IRA: Kompletter Leitfaden

Wer in den USA gearbeitet hat und heute in den Vereinigten Staaten oder als Rückkehrer im DACH-Raum einen **Traditional 401(k)**, eine **Traditional IRA**, einen **403(b)**-Plan oder eine **SEP IRA** hält, unterliegt ab dem **SECURE 2.0**-Startalter (`73` Jahre für Jahrgänge `1951–1959`; `75` Jahre ab `1960`) der gesetzlichen **Required Minimum Distribution (RMD)**. Ausgenommen sind zu Lebzeiten **Roth IRAs** und seit `2024` auch **Roth 401(k)**-Konten.

Unser **RMD-Rechner 2026** berechnet exakte Entnahmen nach **IRS Publication 590-B Tabelle III (Uniform Lifetime)**, **IRS Tabelle II (jüngerer Ehepartner >10 Jahre)** und dem **kanadischen RRIF/FERR-Tarif**, projiziert Depotverlauf und Steuern bis **Alter `100`**, prüft die **1.-April-Doppel-RMD-Falle** und quantifiziert **`$111,000` QCD-Steuerersparnisse** sowie **Roth-Umwandlungen**.

---

## Offizielle IRS-Divisionsformel

Die jährliche Mindestentnahme (`RMD_t`) teilt den exakten Marktwert zum 31. Dezember des Vorjahres durch den IRS-Verteilungsfaktor (`f_Alter`):

$$\text{RMD}_t = \frac{K_{31.12.,\, t-1}}{f_{\text{Alter}}}$$

- **Tabelle III (Standard):** Gilt für Alleinstehende und Ehepaare mit maximal `10` Jahren Altersabstand (Alter `73`: Faktor `26,5` = `3,77 %`).
- **Tabelle II (Joint Life):** Gilt bei alleinbegünstigtem Ehepartner, der **mehr als 10 Jahre jünger** ist — höherer Divisor, geringere jährliche Steuerlast.

---

## Verifizierte Praxisbeispiele 2026

### Beispiel 1: DACH-Rückkehrer mit 401(k) + Traditional IRA (`$600,000`, Alter `73`, `5,0 %` Rendite, `30 %` Steuer)
Ein 1953 geborener Anleger besitzt zum `31.12.2025` einen 401(k) mit **`$420,000`** und eine Traditional IRA mit **`$180,000`** (`$600,000` gesamt):

- **IRS-Faktor (Tabelle III, Alter `73`):** `26,5` (`3,77 %`).
- **Pflichtentnahmen 2026 (getrennt auszuzahlen!):** `$15,849.06` aus dem 401(k) + `$6,792.45` aus der IRA = **`$22,641.51`** gesamt.
- **Steuer & Netto (`30 %`):** Geschätzte Steuer **`$6,792.45`**, Netto-Auszahlung **`$15,849.06`**, Endbestand Jahr 1 **`$606,226.42`**.
- **Strafsteuer-Risiko bei Versäumnis:** **`$5,660.38`** (`25 %`) bzw. **`$2,264.15`** (`10 %` bei fristgerechter Korrektur).
- **1.-April-Falle:** Ein Aufschub ins Folgejahr `2027` bündelt **`$47,347.39`** in einem Steuerjahr und löst bei `+6 %` Progressionssprung **`+$1,762.04`** unnötige Zusatzsteuer aus.

### Beispiel 2: Jüngerer Ehepartner (Tabelle II) + `$10,000` QCD (`$750,000`, Alter `74` / Partner `60`, `24 %` Steuer)
- **IRS-Faktor (Tabelle II `74 / 60`):** **`28,8`** (`3,47 %`) statt `25,5` in Tabelle III.
- **RMD 2026:** **`$26,041.67`** — genau **`$3,370.10/Jahr`** weniger als nach Tabelle III (`$29,411.76`).
- **QCD-Spende (`$10,000` innerhalb des 2026-Limits von `$111,000`):** Senkt die steuerpflichtige RMD auf **`$16,041.67`** und spart **`$2,400.00`** Einkommensteuer direkt.

---

## Referenztabelle 2026: IRS Tabelle III vs. Kanada RRIF (Basis `$500,000`)

| Alter am 31.12. | IRS-Faktor (Tab. III) | Entnahmequote | US-RMD (`$500k`) | Kanada RRIF-Quote | Kanada RRIF (`CA$500k`) |
| :---: | :---: | :---: | ---: | :---: | ---: |
| **73 Jahre** | `26,5` | `3,77 %` | `$18,867.92` | `5,53 %` | `CA$27,650.00` |
| **74 Jahre** | `25,5` | `3,92 %` | `$19,607.84` | `5,67 %` | `CA$28,350.00` |
| **75 Jahre** | `24,6` | `4,07 %` | `$20,325.20` | `5,82 %` | `CA$29,100.00` |
| **80 Jahre** | `20,2` | `4,95 %` | `$24,752.48` | `6,82 %` | `CA$34,100.00` |
| **85 Jahre** | `16,0` | `6,25 %` | `$31,250.00` | `8,51 %` | `CA$42,550.00` |
| **90 Jahre** | `12,2` | `8,20 %` | `$40,983.61` | `11,92 %` | `CA$59,600.00` |
| **95 Jahre** | `8,9` | `11,24 %` | `$56,179.78` | `20,00 %` | `CA$100,000.00` |

---

## 3 Praxistipps für niedrige RMD-Steuern

1. **Roth-Umwandlung vor Alter 73 prüfen:** Wer vor RMD-Start `5` Jahre lang je `$40,000` (`$200,000`) zu `18 %` statt später `30 %` umwandelt, senkt die Lebenszeit-RMDs eines `$600k`-Depots um **`$275,528.27`** und erzielt **`+$46,658.48`** Netto-Steuervorteil (für DACH-Ansässige vorab DBA-Steuerbehandlung von Roth-Konten klären!).
2. **Still-Working-Ausnahme beim 401(k):** Aktive Arbeitnehmer über `73` (unter `5 %` Beteiligung) dürfen die RMD ihres *aktuellen* Arbeitgeber-401(k) bis zum Ruhestand aufschieben.
3. **Formular W-8BEN rechtzeitig aktualisieren:** Nicht-US-Bürger im DACH-Raum sollten das Formular beim US-Broker aktuell halten, um unnötige `30 %` Quellensteuerabzüge zu vermeiden.

---

## Verwandte Renten-, Steuer- und Finanzrechner

- **Altersvorsorge & Entnahme:** [Rentenrechner](/de/rechner/rentenrechner), [401(k)-Rechner](/de/rechner/401k-rechner), [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner), [Annuitätenrechner](/de/rechner/annuitaetenrechner), [Rentenauszahlungsrechner](/de/rechner/rentenauszahlungsrechner), [Sozialversicherungsrechner](/de/rechner/sozialversicherungsrechner)
- **Steuern & Nachlass:** [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner), [Heiratsstrafe-Rechner](/de/rechner/heiratsstrafe-rechner), [Erbschaftssteuerrechner](/de/rechner/erbschaftssteuerrechner)
- **Geldanlage & Rendite:** [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), [Investmentfonds-Rechner](/de/rechner/investmentfonds-rechner), [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner), [Anleihenrechner](/de/rechner/anleihenrechner), [CAGR-Rechner](/de/rechner/cagr-rechner)
- **Sparen, Inflation & Vermögen:** [Spar-Rechner](/de/rechner/spar-rechner), [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner), [Inflationsrechner](/de/rechner/inflationsrechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [Barwertrechner](/de/rechner/barwertrechner), [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner), [Budgetrechner](/de/rechner/budgetrechner)
