---
title: "Abschreibungsrechner (AfA) — 2026"
metaTitle: "Abschreibungsrechner (AfA) 2026: 30% Degressiv"
description: "AfA-Rechner 2026: Lineare & 30% degressive AfA (Investitionsbooster), 75% E-Auto-AfA, 800-€-GWG, optimaler Wechsel auf linear, Steuer-Barwert & CSV."
metaDescription: "AfA-Rechner 2026: Lineare & 30% degressive AfA (Investitionsbooster), 75% E-Auto-AfA, 800-€-GWG, optimaler Wechsel auf linear, Steuer-Barwert & CSV."
metaKeywords: "abschreibungsrechner 2026, afa rechner degressiv 30 prozent, investitionsbooster estg, 75 prozent e auto afa, gwg grenze 800 euro, wechsel lineare afa"
lastUpdated: "2026-12-25"
faqs:
  - question: "Wie lautet die exakte AfA-Formel für lineare, 30% degressive AfA und Steuer-Barwert?"
    answer: "Die lineare AfA teilt die Netto-Anschaffungskosten durch die Nutzungsdauer. Die degressive AfA 2026 (§ 7 Abs. 2 EStG) multipliziert den Restbuchwert mit dem Satz min(30%, 3 mal linear) und wechselt automatisch auf lineare AfA, sobald der Restbuchwert geteilt durch die Restlaufzeit höher ist. Der Steuer-Barwert zinst jede jährliche Steuerersparnis (AfA mal Steuersatz) mit dem Kalkulationszins ab."
  - question: "Wie funktioniert der 2026 Investitionsbooster (30% degressive AfA nach § 7 Abs. 2 EStG)?"
    answer: "Für bewegliche Wirtschaftsgüter, die zwischen dem 1. Juli 2025 und dem 31. Dezember 2027 angeschafft werden, erlaubt das EStG eine degressive AfA von bis zu 30% (maximal das Dreifache der linearen AfA). Bei einer 50.000-€-Maschine (8 Jahre) steigt die Jahr-1-AfA von 6.250 € linear auf 15.000 € degressiv."
  - question: "Wie hoch ist die Sonder-AfA für betriebliche Elektroautos (E-Auto-AfA) im Jahr 2026?"
    answer: "Für rein elektrische betriebliche Fahrzeuge, die zwischen Juli 2025 und Dezember 2027 angeschafft werden, gilt eine Turbo-Abschreibung von 75% bereits im Anschaffungsjahr, gefolgt von 10% (Jahr 2), 5% (Jahr 3), 5% (Jahr 4), 3% (Jahr 5) und 2% (Jahr 6) — bei 50.000 € netto sind das 37.500 € AfA im ersten Jahr."
  - question: "Wo liegt die GWG-Grenze für Sofortabschreibungen im Jahr 2026?"
    answer: "Geringwertige Wirtschaftsgüter (§ 6 Abs. 2 EStG) bis maximal 800 € netto (auch für Kleinunternehmer maßgeblich netto!) dürfen im Anschaffungsjahr zu 100% sofort abgeschrieben werden. Alternativ steht zwischen 250,01 € und 1.000 € netto der 5-jährige Sammelposten (§ 6 Abs. 2a EStG) zur Wahl."
  - question: "Wann lohnt sich der Wechsel von der degressiven zur linearen AfA (§ 7 Abs. 3 EStG)?"
    answer: "Der Wechsel ist steuerlich immer in jenem Jahr optimal, in dem die lineare Rest-AfA (Restbuchwert / Restlaufzeit) den degressiven Betrag erstmals übersteigt. Bei 30% degressiver AfA über 8 Jahre erfolgt der optimale Wechsel exakt in Jahr 6 (2.801,17 € pro Jahr in den Jahren 6 bis 8 bis auf 0,00 €)."
  - question: "Wie wird die monatsgenaue AfA (pro rata temporis) bei unterjährigem Kauf berechnet?"
    answer: "Nach § 7 Abs. 1 S. 4 EStG wird im Anschaffungsjahr jeder angefangene Monat gezählt: Kauf im Juli ergibt 6/12 der Jahres-AfA im ersten Jahr, und die verbleibenden 6/12 folgen im Anschlussjahr N+1 — es geht kein Cent Abschreibung verloren."
  - question: "Kann die 30% degressive AfA mit der 40% Sonder-AfA (§ 7g EStG) kombiniert werden?"
    answer: "Ja. Unternehmen mit Vorjahresgewinn bis 200.000 € können den Investitionsbooster (30% degressiv) mit der erhöhten 40% Sonderabschreibung (§ 7g Abs. 5 EStG) kombinieren — bei 50.000 € Investition ergibt allein die 40% Sonder-AfA 20.000 € zusätzlichen Spielraum."
  - question: "Wie hoch ist der echte Barwertvorteil der 30% degressiven AfA gegenüber linear?"
    answer: "Bei 50.000 € Investition (8 Jahre, 30% Steuersatz, 6% Kalkulationszins) steigt der abgezinste Barwert der Steuerersparnis von 11.643 € (linear) auf 12.609 € (30% degressiv) — ein echter Liquiditäts-Barwertgewinn von +966 € ohne höhere Gesamtkosten."
---

## So funktioniert der Abschreibungsrechner (AfA) 2026 für Deutschland

Im Jahr **2026** stehen deutschen Unternehmen, Selbstständigen und Vermietern dank des **Investitionsboosters** historisch starke Abschreibungshebel zur Verfügung: **bis zu `30%` degressive AfA (`§ 7 Abs. 2 EStG`)**, **`75%` E-Auto-Turbo-AfA** im ersten Jahr, **`800 €` GWG-Sofortabschreibung** und **`40%` § 7g Sonder-AfA**.

Dieser **Abschreibungsrechner (AfA) 2026** rechnet exakt **monatsgenau (`§ 7 Abs. 1 S. 4 EStG`)**, führt automatisch den steuerlich optimalen **Wechsel zur linearen AfA (`§ 7 Abs. 3 EStG`)** durch (ohne Restbuchwert-Lücken!) und ermittelt den echten **Barwert (NPV) Ihres Steuervorteils** inklusive CSV-Export.

### Exakte AfA-Formel, 30%-Investitionsbooster & Steuer-Barwert (NPV)

Für Netto-Anschaffungskosten `K`, Restwert `S`, Nutzungsdauer `L`, Unternehmenssteuersatz `tau` und Kalkulationszins `k` gilt:

$$A_{\text{lin}} = \frac{K - S}{L}, \qquad A_{\text{deg},t} = \max\!\left(\min\!\left(0{,}30,\,\frac{3}{L}\right) BW_{t-1},\;\frac{BW_{t-1}}{L - t + 1}\right), \qquad \text{NPV}_{\text{Steuer}} = \sum_{t=1}^{N} \frac{\tau\,A_t}{(1 + k)^t}$$

Integrieren Sie Abschreibungs-Steuervorteile in Ihre Investitionsrechnung mit dem [IRR-Rechner](/de/rechner/irr-rechner), [Barwertrechner](/de/rechner/barwertrechner) und [Firmenkredit-Rechner](/de/rechner/firmenkredit-rechner).

---

## Rechenbeispiel Deutschland 2026 (`50.000 €` Maschine, 8 Jahre — `30%` Degressive AfA)

Für unser **Deutschland-Standardprofil 2026** — bewegliche Maschine für `50.000 €` netto, `8` Jahre Nutzungsdauer (`12,5%` linear; `3×` linear = `37,5%`, gedeckelt bei **`30%` degressiv**), Kauf im Januar, `30%` Steuersatz und `6,0%` Kalkulationszins — verläuft der vollständige AfA-Plan mit automatischem Wechsel in **Jahr 6**:

| Jahr | Buchwert Anfang | AfA-Methode | AfA-Betrag | Kumulierte AfA | Buchwert Ende | Steuerersparnis (`30%`) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Jahr 1** | `50.000,00 €` | `30%` Degressiv | **`15.000,00 €`** | `15.000,00 €` | `35.000,00 €` | **`4.500,00 €`** |
| **Jahr 2** | `35.000,00 €` | `30%` Degressiv | `10.500,00 €` | `25.500,00 €` | `24.500,00 €` | `3.150,00 €` |
| **Jahr 3** | `24.500,00 €` | `30%` Degressiv | `7.350,00 €` | `32.850,00 €` | `17.150,00 €` | `2.205,00 €` |
| **Jahr 4** | `17.150,00 €` | `30%` Degressiv | `5.145,00 €` | `37.995,00 €` | `12.005,00 €` | `1.543,50 €` |
| **Jahr 5** | `12.005,00 €` | `30%` Degressiv | `3.601,50 €` | `41.596,50 €` | `8.403,50 €` | `1.080,45 €` |
| **Jahr 6** | `8.403,50 €` | **Wechsel Linear** | **`2.801,17 €`** | `44.397,67 €` | `5.602,33 €` | `840,35 €` |
| **Jahr 7** | `5.602,33 €` | Linear | `2.801,17 €` | `47.198,83 €` | `2.801,17 €` | `840,35 €` |
| **Jahr 8** | `2.801,17 €` | Linear | `2.801,17 €` | `50.000,00 €` | **`0,00 €`** | `840,35 €` |

### 4-Methoden- & Barwertvergleich (`50.000 €`, 8 Jahre, `30%` Steuer, `6%` Zins)

| Abschreibungsmethode | Jahr-1-AfA | Erste 3 Jahre | Barwert Steuervorteil | Wechsel Linear |
| :--- | :---: | :---: | :---: | :---: |
| **Lineare AfA (`12,5%`)** | `6.250 €` | `18.750 €` | `11.643 €` | Keiner |
| **200% Degressiv (`25%`)** | `12.500 €` | `28.906 €` | `12.322 €` | Jahr `5` |
| **Digital / SYD** | `11.111 €` | `29.167 €` | `12.432 €` | Keiner |
| **DE 2026 `30%` Investitionsbooster** | **`15.000 €`** | **`32.850 €`** | **`12.609 €`** | **Jahr `6`** |

Berechnen Sie auch die Netto-Kaufpreise im [Mehrwertsteuer-Rechner](/de/rechner/mehrwertsteuer-rechner), vergleichen Sie Kauf vs. Leasing im [Leasingrechner](/de/rechner/leasingrechner) und prüfen Sie Ihre Gewinnschwelle im [Break-Even-Rechner](/de/rechner/break-even-rechner).

---

## Verwandte Unternehmens-, Steuer- & Investitionsrechner

- **Unternehmensfinanzen:** [Firmenkredit-Rechner](/de/rechner/firmenkredit-rechner), [Break-Even-Rechner](/de/rechner/break-even-rechner), [Margenrechner](/de/rechner/margenrechner), [IRR-Rechner](/de/rechner/irr-rechner), [Finanzrechner](/de/rechner/finanzrechner)
- **Steuern:** [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner), [Mehrwertsteuer-Rechner](/de/rechner/mehrwertsteuer-rechner), [Umsatzsteuerrechner](/de/rechner/umsatzsteuerrechner)
- **Barwert & Kapital:** [Barwertrechner](/de/rechner/barwertrechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), [Inflationsrechner](/de/rechner/inflationsrechner), [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner)
- **Fuhrpark, Leasing & Immobilien:** [Leasingrechner](/de/rechner/leasingrechner), [Autokreditrechner](/de/rechner/autokreditrechner), [Gebrauchtwagen-Kreditrechner](/de/rechner/gebrauchtwagen-kreditrechner), [Immobilienrechner](/de/rechner/immobilienrechner), [Mietobjekt-Rechner](/de/rechner/mietobjekt-rechner), [Mietrendite-Rechner](/de/rechner/mietrendite-rechner), [Tilgungsrechner](/de/rechner/tilgungsrechner), [Kreditrechner](/de/rechner/kreditrechner)

---

## Häufig Gestellte Fragen (FAQ)

### Wie lautet die exakte AfA-Formel für lineare, 30% degressive AfA und Steuer-Barwert?
Die lineare AfA teilt die Netto-Anschaffungskosten durch die Nutzungsdauer. Die degressive AfA 2026 (`§ 7 Abs. 2 EStG`) multipliziert den Restbuchwert mit dem Satz `min(30%, 3 × linear)` und wechselt automatisch auf lineare AfA, sobald der Restbuchwert geteilt durch die Restlaufzeit höher ist. Der Steuer-Barwert zinst jede jährliche Steuerersparnis (`AfA × Steuersatz`) mit dem Kalkulationszins ab.

### Wie funktioniert der 2026 Investitionsbooster (30% degressive AfA nach § 7 Abs. 2 EStG)?
Für bewegliche Wirtschaftsgüter, die zwischen dem **1. Juli 2025 und dem 31. Dezember 2027** angeschafft werden, erlaubt das EStG eine degressive AfA von bis zu **`30%`** (maximal das Dreifache der linearen AfA). Bei einer `50.000-€`-Maschine (`8` Jahre) steigt die Jahr-1-AfA von `6.250 €` linear auf **`15.000 €`** degressiv.

### Wie hoch ist die Sonder-AfA für betriebliche Elektroautos (E-Auto-AfA) im Jahr 2026?
Für rein elektrische betriebliche Fahrzeuge, die zwischen Juli 2025 und Dezember 2027 angeschafft werden, gilt eine Turbo-Abschreibung von **`75%`** bereits im Anschaffungsjahr, gefolgt von `10%` (Jahr 2), `5%` (Jahr 3), `5%` (Jahr 4), `3%` (Jahr 5) und `2%` (Jahr 6) — bei `50.000 €` netto sind das **`37.500 €`** AfA im ersten Jahr.

### Wo liegt die GWG-Grenze für Sofortabschreibungen im Jahr 2026?
Geringwertige Wirtschaftsgüter (`§ 6 Abs. 2 EStG`) bis maximal **`800 €` netto** (auch für Kleinunternehmer maßgeblich netto!) dürfen im Anschaffungsjahr zu `100%` sofort abgeschrieben werden. Alternativ steht zwischen `250,01 €` und `1.000 €` netto der 5-jährige Sammelposten (`§ 6 Abs. 2a EStG`) zur Wahl.

### Wann lohnt sich der Wechsel von der degressiven zur linearen AfA (§ 7 Abs. 3 EStG)?
Der Wechsel ist steuerlich immer in jenem Jahr optimal, in dem die lineare Rest-AfA (`Restbuchwert / Restlaufzeit`) den degressiven Betrag erstmals übersteigt. Bei `30%` degressiver AfA über `8` Jahre erfolgt der optimale Wechsel exakt in **Jahr `6`** (`2.801,17 €` pro Jahr in den Jahren 6 bis 8 bis auf `0,00 €`).

### Wie wird die monatsgenaue AfA (pro rata temporis) bei unterjährigem Kauf berechnet?
Nach `§ 7 Abs. 1 S. 4 EStG` wird im Anschaffungsjahr jeder angefangene Monat gezählt: Kauf im Juli ergibt `6/12` der Jahres-AfA im ersten Jahr, und die verbleibenden `6/12` folgen im Anschlussjahr `N+1` — es geht kein Cent Abschreibung verloren.

### Kann die 30% degressive AfA mit der 40% Sonder-AfA (§ 7g EStG) kombiniert werden?
Ja. Unternehmen mit Vorjahresgewinn bis `200.000 €` können den Investitionsbooster (`30%` degressiv) mit der erhöhten **`40%` Sonderabschreibung (`§ 7g Abs. 5 EStG`)** kombinieren — bei `50.000 €` Investition ergibt allein die `40%` Sonder-AfA `20.000 €` zusätzlichen Spielraum.

### Wie hoch ist der echte Barwertvorteil der 30% degressiven AfA gegenüber linear?
Bei `50.000 €` Investition (`8` Jahre, `30%` Steuersatz, `6%` Kalkulationszins) steigt der abgezinste Barwert der Steuerersparnis von `11.643 €` (linear) auf **`12.609 €`** (`30%` degressiv) — ein echter Liquiditäts-Barwertgewinn von **`+966 €`** ohne höhere Gesamtkosten.
