---
title: "Effektivzins-Rechner (PAngV & APR)"
description: "Berechnen Sie den gesetzlichen Effektivzins nach § 16 PAngV sowie den US-APR inklusive Disagio, Abschlussgebühren, laufenden Kosten, vorzeitiger Ablösung und Angebot A vs. B Vergleich."
metaTitle: "Effektivzins-Rechner 2026 — PAngV & APR Vergleich"
metaDescription: "Effektivzins-Rechner 2026: Effektiver Jahreszins (§ 16 PAngV) & US-APR mit Disagio, Gebühren, vorzeitiger Tilgung, Angebot A vs. B Vergleich & CSV."
faqs:
  - question: "Warum ist der effektive Jahreszins nach § 16 PAngV höher als der gebundene Sollzins?"
    answer: "Der gebundene Sollzins bildet nur die reine Nominalverzinsung ab. Der effektive Jahreszins nach § 16 PAngV berücksichtigt zusätzlich die unterjährige monatliche Verrechnung (Zinseszinseffekt) sowie sämtliche preisbestimmenden Nebenkosten wie Disagio, Vermittlungsgebühren oder Pflichtversicherungen."
  - question: "Was unterscheidet den deutschen PAngV-Effektivzins vom US-amerikanischen APR?"
    answer: "Beide bestimmen denselben internen Monatszins (`r_m`), bei dem der Barwert aller Raten dem Netto-Auszahlungsbetrag entspricht. Der US-APR multipliziert linear (`r_m × 12`), während der europäische Effektivzins nach § 16 PAngV (wie auch TAE und TAEG) monatlich aufzinst (`(1 + r_m)^12 - 1`)."
  - question: "Warum kann ein Kredit mit 5,40 % Sollzins günstiger sein als einer mit 5,00 % Sollzins?"
    answer: "Bei 100.000 € über 10 Jahre treiben 2.500 € Disagio oder Abschlusskosten den PAngV-Effektivzins eines 5,00-%-Kredits auf 5,696 % (Gesamtkosten 29.778,62 €). Ein gebührenfreies Angebot mit 5,40 % Sollzins liegt effektiv bei nur 5,536 % (Gesamtkosten 29.638 €) und ist damit insgesamt günstiger."
  - question: "Hat eine 0-%-Finanzierung mit einmaliger Gebühr wirklich 0 % Effektivzins?"
    answer: "Nein. Bei 20.000 € über 36 Monate zu 0,00 % Sollzins (555,56 €/Monat) reduziert eine Vorabgebühr von 1.000 € die Netto-Auszahlung auf 19.000 € — das entspricht einem realen PAngV-Effektivzins von 3,411 % (US-APR 3,359 %)."
  - question: "Warum steigt der reale Effektivzins bei vorzeitiger Ablösung oder Umschuldung?"
    answer: "Einmalige Kosten wie ein Disagio verteilen sich bei vorzeitiger Ablösung auf weniger Jahre. Bei 100.000 € (5,00 %, 10 Jahre, 2.500 € Disagio) beträgt der PAngV-Effektivzins über volle 10 Jahre 5,696 % — bei Ablösung nach 5 Jahren steigt er auf 5,869 %."
  - question: "Sind Bearbeitungsgebühren bei Verbraucherkrediten in Deutschland erlaubt?"
    answer: "Laufzeitunabhängige Bearbeitungsgebühren in AGB hat der BGH für unzulässig erklärt. Zulässige Vorabkosten bleiben jedoch ein individuell vereinbartes Disagio bei Baufinanzierungen, Bauspar-Abschlussgebühren, Schätzkosten oder internationale Kreditabschlussgebühren."
  - question: "Was besagt der Zweidrittelzins nach § 17 PAngV im Kreditvergleich?"
    answer: "Bei bonitätsabhängigen Krediten muss jede Bank im repräsentativen Beispiel jenen effektiven Jahreszins angeben, den mindestens zwei Drittel aller Kunden voraussichtlich tatsächlich erhalten — werbliche Ab-Zinsen gelten meist nur für Spitzenbonitäten."
  - question: "Welche Kosten fehlen oft im ausgewiesenen Effektivzins?"
    answer: "Freiwillige Restschuldversicherungen, Bereitstellungszinsen bei Neubauten, Teilauszahlungszuschläge sowie Notar- und Grundbuchkosten der Immobilie fehlen oft im Standard-Effektivzins. Geben Sie solche Monatsprämien testweise im Feld Monatsgebühr ein, um die echte Belastung zu sehen."
---

Ein Darlehen mit **5,00 % gebundenem Sollzins** wirkt auf den ersten Blick attraktiver als ein Konkurrenzangebot mit **5,40 % Sollzins**. Sobald jedoch ein **Disagio**, Vermittlungskosten oder eine verpflichtende Restschuldversicherung hinzukommen, dreht sich das Ergebnis häufig um. Der gesetzlich vorgeschriebene **effektive Jahreszins nach § 16 PAngV** (in Österreich VKrG, in der Schweiz KKG) verdichtet Sollzins, Zahlungsrhythmus und alle zwingenden Nebenkosten in eine objektiv vergleichbare Jahreskennzahl.

Unser **Effektivzins-Rechner 2026** arbeitet mit einem fehlertoleranten Bisektions-IRR-Verfahren (auch für `0-%`-Finanzierungen garantiert ohne `NaN`-Fehler), zeigt den **PAngV-Effektivzins** und den **US-Nominal-APR** nebeneinander, visualisiert den **Zinsanstieg bei vorzeitiger Ablösung**, vergleicht **Angebot A vs. Angebot B** direkt und rechnet **Sollzins ↔ Effektivzins** um. Kombinieren Sie Ihre Prüfung mit dem [Kreditrechner](/de/rechner/kreditrechner) und unserem [Hypothek Umschulden Rechner](/de/rechner/hypothek-umschulden-rechner).

## Barwertgleichung nach § 16 PAngV und US-APR-Konvention

Ausgehend vom tatsächlich ausgezahlten Nettobetrag `K_netto`, der gesamten Monatsbelastung `R` (Annuität zzgl. verpflichtender Monatsgebühr) und einer etwaigen Restschuld `B_H` bei vorzeitiger Ablösung nach `H` Monaten bestimmt der Rechner den exakten internen Monatszins `r_m`:

$$
K_{\text{netto}} = \sum_{t=1}^{H} \frac{R}{(1 + r_m)^t} + \frac{B_H}{(1 + r_m)^H}, \qquad i_{\text{eff, PAngV}} = (1 + r_m)^{12} - 1, \qquad \text{APR}_{\text{US}} = 12 r_m
$$

- **Netto-Auszahlung (`K_netto`):** Wird ein Disagio oder eine Gebühr bei Auszahlung einbehalten, gilt `K_netto = Nennbetrag - Einmalkosten`. Werden die Gebühren mitfinanziert, erhalten Sie den vollen Nennbetrag, tilgen jedoch `Nennbetrag + Einmalkosten`.
- **Warum der PAngV-Effektivzins selbst ohne Gebühren höher liegt:** Durch die monatliche Ratenzahlung führt der Zinseszins bei `5,40 %` Sollzins und `0 €` Gebühren zu exakt **`5,536 %`** Effektivzins nach § 16 PAngV (während der US-APR bei `5,400 %` bleibt). Vertiefen Sie nominale Zinssätze im [Zinssatzrechner](/de/rechner/zinssatzrechner).

## Rechenbeispiel 2026: `100.000 €` Darlehen (`5,00 %` + Disagio vs. `5,40 %` ohne Gebühr)

Vergleichen Sie zwei 10-jährige Darlehensangebote (`120` Monate) über **`100.000 €`** bei einer geplanten Haltedauer von **5 Jahren**:

1. **Angebot A (`5,00 %` Sollzins, `2.500 €` Disagio/Abschlusskosten):** Die Monatsrate beträgt **`1.060,66 €`**, die Netto-Auszahlung **`97.500 €`**, die Sollzinsen **`27.278,62 €`** und die Gesamtkosten **`29.778,62 €`**. Der gesetzliche **PAngV-Effektivzins steigt auf `5,696 %`** (US-APR **`5,552 %`**, `+55` Basispunkte). Lösen Sie bereits nach **5 Jahren** ab, klettert der reale Effektivzins auf **`5,869 %`**.
2. **Angebot B (`5,40 %` Sollzins, `0 €` Gebühren):** Die Monatsrate liegt bei **`1.080,31 €`**, doch der **PAngV-Effektivzins beträgt nur `5,536 %`** (US-APR `5,400 %`) und die Gesamtkosten sinken auf **`29.638 €`**.
3. **Ergebnis des Direktvergleichs:** Obwohl Angebot B einen um `0,40` Prozentpunkte höheren Sollzins trägt, ist **Angebot B sowohl nach 5 Jahren als auch über die volle 10-Jahres-Laufzeit günstiger**!
4. **0-%-Aktionsfinanzierung mit Gebühr (`20.000 €` / 36 Monate + `1.000 €` Gebühr):** Rate **`555,56 €`**, aber echter **PAngV-Effektivzins von `3,411 %`** (`3,359 %` US-APR).

## Internationaler Effektivzins-Vergleich (PAngV, TAE, TAEG & APR)

| Kreditszenario | Sollzins / Dauer | Einmal / Monatl. Gebühr | Monatsrate | US-APR | PAngV / TAE / TAEG | Realzins Haltedauer |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **DE Darlehen (`100k €`)** | 5,00 % / 10 J. | `2.500 €` / `0 €` | `1.060,66 €` | 5,552 % | **5,696 % (PAngV)** | 5,869 % (5 J. PAngV) |
| **0-%-Aktion (`20k €`)** | 0,00 % / 36 Mon. | `1.000 €` / `0 €` | `555,56 €` | 3,359 % | **3,411 % (PAngV)** | 3,411 % (3 J. PAngV) |
| **ES Hipoteca (`200k €`)** | 3,50 % / 20 J. | `4.000 €` / `35 €` | `1.194,92 €` | 4,070 % | **4,146 % (TAE)** | 4,194 % (7 J. TAE) |
| **FR Crédit (`220k €`)** | 3,60 % / 20 J. | `3.200 €` / `55 €` | `1.342,25 €` | 4,248 % | **4,331 % (TAEG)** | 4,298 % (7 J. TAEG) |
| **US Mortgage (`$300k`)** | 6,25 % / 30 J. | `$6,500` / `$0` | `$1,847.15` | **6,459 %** | 6,653 % | 6,655 % (7 J. APR) |

## Praxistipps & Rechtlicher Hinweis

- **Restschuldversicherung offenlegen:** Deklariert eine Bank die Ratenschutzversicherung als freiwillig, fehlt sie im offiziellen Effektivzins. Tragen Sie die Prämie als Einmal- oder Monatsgebühr ein, um den wahren Effektivzins sichtbar zu machen.
- **Dispo- und Kreditkartenzinsen umrechnen:** Ein nominaler Kartenzins von `24,000 %` entspricht bei monatlicher Verrechnung **`26,824 %`** effektiv (`27,115 %` bei täglicher Zinsberechnung) — testen Sie Umschuldungswege im [Kreditkarten-Abbezahlen-Rechner](/de/rechner/kreditkarten-abbezahlen) oder [Schuldenkonsolidierungsrechner](/de/rechner/schuldenkonsolidierungsrechner).
- **Hinweis:** Die Berechnung erfolgt nach der Barwertmethode gemäß § 16 PAngV sowie CFPB Regulation Z zu Informationszwecken und ersetzt kein verbindliches ESIS-Merkblatt Ihrer Bank.

## Häufig Gestellte Fragen

### Warum ist der effektive Jahreszins nach § 16 PAngV höher als der gebundene Sollzins?
Der gebundene Sollzins bildet nur die reine Nominalverzinsung ab. Der effektive Jahreszins nach § 16 PAngV berücksichtigt zusätzlich die unterjährige monatliche Verrechnung (Zinseszinseffekt) sowie sämtliche preisbestimmenden Nebenkosten wie Disagio, Vermittlungsgebühren oder Pflichtversicherungen.

### Was unterscheidet den deutschen PAngV-Effektivzins vom US-amerikanischen APR?
Beide bestimmen denselben internen Monatszins (`r_m`), bei dem der Barwert aller Raten dem Netto-Auszahlungsbetrag entspricht. Der US-APR multipliziert linear (`r_m × 12`), während der europäische Effektivzins nach § 16 PAngV (wie auch TAE und TAEG) monatlich aufzinst (`(1 + r_m)^12 - 1`).

### Warum kann ein Kredit mit 5,40 % Sollzins günstiger sein als einer mit 5,00 % Sollzins?
Bei 100.000 € über 10 Jahre treiben 2.500 € Disagio oder Abschlusskosten den PAngV-Effektivzins eines 5,00-%-Kredits auf 5,696 % (Gesamtkosten 29.778,62 €). Ein gebührenfreies Angebot mit 5,40 % Sollzins liegt effektiv bei nur 5,536 % (Gesamtkosten 29.638 €) und ist damit insgesamt günstiger.

### Hat eine 0-%-Finanzierung mit einmaliger Gebühr wirklich 0 % Effektivzins?
Nein. Bei 20.000 € über 36 Monate zu 0,00 % Sollzins (555,56 €/Monat) reduziert eine Vorabgebühr von 1.000 € die Netto-Auszahlung auf 19.000 € — das entspricht einem realen PAngV-Effektivzins von 3,411 % (US-APR 3,359 %).

### Warum steigt der reale Effektivzins bei vorzeitiger Ablösung oder Umschuldung?
Einmalige Kosten wie ein Disagio verteilen sich bei vorzeitiger Ablösung auf weniger Jahre. Bei 100.000 € (5,00 %, 10 Jahre, 2.500 € Disagio) beträgt der PAngV-Effektivzins über volle 10 Jahre 5,696 % — bei Ablösung nach 5 Jahren steigt er auf 5,869 %.

### Sind Bearbeitungsgebühren bei Verbraucherkrediten in Deutschland erlaubt?
Laufzeitunabhängige Bearbeitungsgebühren in AGB hat der BGH für unzulässig erklärt. Zulässige Vorabkosten bleiben jedoch ein individuell vereinbartes Disagio bei Baufinanzierungen, Bauspar-Abschlussgebühren, Schätzkosten oder internationale Kreditabschlussgebühren.

### Was besagt der Zweidrittelzins nach § 17 PAngV im Kreditvergleich?
Bei bonitätsabhängigen Krediten muss jede Bank im repräsentativen Beispiel jenen effektiven Jahreszins angeben, den mindestens zwei Drittel aller Kunden voraussichtlich tatsächlich erhalten — werbliche Ab-Zinsen gelten meist nur für Spitzenbonitäten.

### Welche Kosten fehlen oft im ausgewiesenen Effektivzins?
Freiwillige Restschuldversicherungen, Bereitstellungszinsen bei Neubauten, Teilauszahlungszuschläge sowie Notar- und Grundbuchkosten der Immobilie fehlen oft im Standard-Effektivzins. Geben Sie solche Monatsprämien testweise im Feld Monatsgebühr ein, um die echte Belastung zu sehen.

## Weiterführende Kredit-, Zins- & Baufinanzierungsrechner

Prüfen Sie Raten, Tilgungspläne und reale Finanzierungskosten mit unseren spezialisierten Rechnern:

- **Zinsen & Finanzmathematik:** [Zinssatzrechner](/de/rechner/zinssatzrechner), [Zinsrechner](/de/rechner/zinsrechner), [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [Einfacher Zinsrechner](/de/rechner/einfacher-zinsrechner) und [Finanzrechner](/de/rechner/finanzrechner).
- **Privat-, Auto- & Firmenkredite:** [Kreditrechner](/de/rechner/kreditrechner), [Privatkredit-Rechner](/de/rechner/privatkredit-rechner), [Autokreditrechner](/de/rechner/autokreditrechner), [Gebrauchtwagen-Kreditrechner](/de/rechner/gebrauchtwagen-kreditrechner), [Firmenkredit-Rechner](/de/rechner/firmenkredit-rechner), [Studienkredit-Rechner](/de/rechner/studienkredit-rechner), [Zahlungsrechner](/de/rechner/zahlungsrechner), [Leasingrechner](/de/rechner/leasingrechner), [Schuldenkonsolidierungsrechner](/de/rechner/schuldenkonsolidierungsrechner) und [Kreditkarten-Abbezahlen-Rechner](/de/rechner/kreditkarten-abbezahlen).
- **Baufinanzierung & Tilgung:** [Hypothekenrechner](/de/rechner/hypothekenrechner), [30-Jahre-Hypothekenrechner](/de/rechner/30-jahre-hypothekenrechner), [15-Jahre-Hypothekenrechner](/de/rechner/15-jahre-hypothekenrechner), [Hypothek Umschulden Rechner](/de/rechner/hypothek-umschulden-rechner), [Hypothekentilgung-Rechner](/de/rechner/hypothekentilgung-rechner), [Tilgungsrechner](/de/rechner/tilgungsrechner) und [HELOC-Rechner](/de/rechner/heloc-rechner).
