---
title: "HELOC-Rechner & Kapitalbeschaffung auf Immobilien — 2026"
metaTitle: "HELOC-Rechner 2026: Kapitalbeschaffung & Zins-Check"
description: "Berechnen Sie 2026 HELOC & Kapitalbeschaffung: 80%-Beleihungsgrenze, Ratensprung nach Ziehungsphase, Mischzins vs. Umschuldung, Zins-Stresstest & CSV-Export."
metaDescription: "Berechnen Sie 2026 HELOC & Kapitalbeschaffung: 80%-Beleihungsgrenze, Ratensprung nach Ziehungsphase, Mischzins vs. Umschuldung, Zins-Stresstest & CSV-Export."
metaKeywords: "heloc rechner 2026, kapitalbeschaffung immobilie, nachrangdarlehen rechner, beleihungsgrenze 80 prozent, mischzins umschuldung"
lastUpdated: "2026-12-25"
faqs:
  - question: "Wie viel Kapital kann ich bei 80% Beleihungsgrenze 2026 über meine Immobilie freisetzen?"
    answer: "Die maximal beleihbare Kreditlinie beträgt (Immobilienwert x 80%) minus bestehende Restschuld. Bei 500.000 € Hauswert und 240.000 € erstem Darlehen stehen bis zu 160.000 € zur Verfügung. Ein Abruf von 75.000 € entspricht 63,0% Gesamtbeleihung und lässt 85.000 € Spielraum."
  - question: "Wie groß ist der Ratensprung zwischen Ziehungs- und Tilgungsphase?"
    answer: "Während 5 Jahren Ziehungsphase (nur Zinsen) auf 75.000 € zu 4,95% zahlen Sie 309 €/Monat, ohne die Schuld zu verringern. Mit Beginn der 15-jährigen Tilgungsphase springt die Rate um +91,1% (+282 €/Monat) auf 591 €/Monat."
  - question: "Lohnt es sich, einen alten 2,10%-Erstvertrag zu behalten statt komplett umzuschulden?"
    answer: "Ja, deutlich: Wer 240.000 € zu 2,10% aufgibt und gesamte 315.000 € zu 3,65% umschuldet (inkl. 1,5% Nebenkosten), zahlt 119.915 € an Zinsen und Gebühren. Erstvertrag behalten + 4,95% HELOC ergibt 2,78% Mischzins und spart 21.528 €; ein festes Nachrangdarlehen zu 4,45% (2,66% Mischzins) spart sogar 43.567 €."
  - question: "Wie wirken sich +2% oder +4% höhere variable Zinsen im Stresstest aus?"
    answer: "Bei +2,0% Zinsanstieg (6,95%) steigt die Ziehungsrate von 309 € auf 434 €/Monat und die Tilgungsrate auf 672 €/Monat (72.027 € Gesamtzins). Ein +4,0%-Schock (8,95%) treibt die Tilgungsrate auf 758 €/Monat und 95.087 € Zinskosten."
  - question: "Wie stark senkt freiwillige Tilgung in der Ziehungsphase die Gesamtzinsen?"
    answer: "Jede monatliche Sondertilgung in Phase 1 senkt die Restschuld vor Beginn der Pflicht-Tilgung drastisch, dämpft den Ratensprung und spart zehntausende Euro an Zinsen."
  - question: "Was ist das deutsche Pendant zum amerikanischen HELOC in 2026?"
    answer: "In Deutschland nutzen Eigentümer für freie Liquidität oder Sanierung eine Kapitalbeschaffung per Grundschuld (Nachrangdarlehen / Re-Valutierung bis 60%-80% Beleihung) oder einen Modernisierungskredit ohne Grundbucheintrag."
  - question: "Wie berechnet sich der gewichtete Mischzins beider Darlehen?"
    answer: "Mischzins = (240.000 € x 2,10% + 75.000 € x 4,95%) / 315.000 € = 2,78%. Solange der Mischzins unter dem aktuellen Umschuldungszins (3,65%) liegt, ist der Erhalt des Altkredits rechnerisch überlegen."
  - question: "Kann ich den kompletten Ziehungs- und Tilgungsplan als CSV exportieren?"
    answer: "Ja. Über CSV Export erhalten Sie alle Jahre mit Phase, Monatsrate, Jahreszins, Tilgung und Restschuld sauber im RFC-4180-Format."
---

## So funktioniert der HELOC-Rechner 2026

Eine **Home Equity Line of Credit (HELOC)** — im deutschsprachigen Raum vergleichbar mit einer **Kapitalbeschaffung über bestehende Grundschuld** oder einem flexiblen **Nachrangdarlehen** — ermöglicht es Immobilienbesitzern, gebundenes Eigenkapital in zwei Phasen zu nutzen: **Ziehungsphase (nur Zinsen)** und **Tilgungsphase (Annuität)**.

Dieser **HELOC-Rechner 2026** berechnet Ihre **maximale Kreditlinie (`80%` Beleihung DE/ES, `75%` FR, `85%` US)**, zeigt den exakten **Ratensprung**, testet **freiwillige Tilgung in Phase 1**, vergleicht den **Mischzins gegen Voll-Umschuldung**, simuliert **Zinsschocks (`−1%` bis `+4%`)** und liefert einen **CSV-Tilgungsplan**.

### Exakte Formel für Beleihungsrahmen, Mischzins und Tilgungsrate

Für Immobilienwert `V`, Erstkredit `M_1`, maximale Beleihung `L_{\max}`, Restschuld am Ende der Ziehungsphase `B_d`, Monatszins `r` und Tilgungsmonate `N_r`:

$$E_{\max} = \max(0,\, V L_{\max} - M_1), \qquad \text{Zins}_{\text{misch}} = \frac{M_1 r_1 + D r_2}{M_1 + D}, \qquad \text{Rate}_{\text{tilg}} = B_d \frac{r(1+r)^{N_r}}{(1+r)^{N_r} - 1}$$

Vergleichen Sie Ihre Bestandsfinanzierung direkt mit unserem [Hypothekenrechner](/de/rechner/hypothekenrechner), dem [Hypothek-Umschulden-Rechner](/de/rechner/hypothek-umschulden-rechner) und dem [Haus-Budgetrechner](/de/rechner/haus-erschwinglichkeits-rechner).

---

## Rechenbeispiel Deutschland 2026 (`500.000 €` Haus, `240.000 €` Altkredit, `75.000 €` zu `4,95%`)

Im **Deutschland-Profil 2026** (`500.000 €` Immobilienwert, `240.000 €` Erstkredit zu `2,10%` über `18` Jahre Restlaufzeit, `80%` Beleihungsgrenze, `75.000 €` Kapitalabruf zu `4,95%` bei `5` Jahren Ziehungs- und `15` Jahren Tilgungsphase):

| Strategie (`315.000 €` Gesamt) | Mischzins | Gesamtrate / Mon. | Nebenkosten | Zinsen + Kosten | Vorteil vs. Umsch. |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **1. Kredit (`2,10%`) + HELOC (`4,95%`)** | **`2,78%`** | `1.645 € → 1.926 €` | `0 €` | `98.387 €` | **`+21.528 €`** |
| **1. Kredit (`2,10%`) + Fix-Nachrang (`4,45%`)** | **`2,66%`** | **`1.907 €`** (fix) | `0 €` | **`76.348 €`** | **`+43.567 €`** |
| **Voll-Umschuldung (`3,65%`, `18` J.)** | `3,65%` | `1.992 €` | `4.725 €` | `119.915 €` | Referenz |

### Ratensprung & Zins-Stresstest (`3,95%` bis `8,95%`)

| HELOC-Zins | Zinsschritt | Ziehungsrate (`5` J.) | Tilgungsrate (`15` J.) | HELOC-Gesamtzins |
| :---: | :---: | :---: | :---: | :---: |
| **`3,95%`** | `−1,0%` | `247 €/M.` | `553 €/M.` | `39.332 €` |
| **`4,95%` (Basis)** | `0,0%` | **`309 €/M.`** | **`591 €/M.`** (`+91,1%`) | **`49.968 €`** |
| **`6,95%`** | `+2,0%` | `434 €/M.` | `672 €/M.` | `72.027 €` |
| **`8,95%`** | `+4,0%` | **`559 €/M.`** | **`758 €/M.`** | **`95.087 €`** |

Prüfen Sie Haushaltsquote, Tilgungsverlauf und alternative Kredite mit unserem [Schulden-Einkommens-Verhältnis-Rechner](/de/rechner/schulden-einkommens-verhaeltnis-rechner), [Hypotheken-Tilgungsrechner](/de/rechner/hypotheken-tilgungsrechner), [Hypothekentilgung-Rechner](/de/rechner/hypothekentilgung-rechner), [Tilgungsrechner](/de/rechner/tilgungsrechner), [Jumbo-Hypothekenrechner](/de/rechner/jumbo-hypothekenrechner), [FHA-Kredit-Rechner](/de/rechner/fha-kredit-rechner), [VA-Hypothekenrechner](/de/rechner/va-hypothekenrechner), [Anzahlung-Rechner](/de/rechner/anzahlung-rechner), [Mieten-vs.-Kaufen-Rechner](/de/rechner/mieten-vs-kaufen-rechner), [Kreditrechner](/de/rechner/kreditrechner), [Effektivzins-Rechner](/de/rechner/effektivzins-rechner) und [Zinssatzrechner](/de/rechner/zinssatzrechner).

Berechnen Sie zudem die Rendite Ihrer Sanierung oder Anlage mit unserem [ROI-Rechner](/de/rechner/roi-rechner), [CAGR-Rechner](/de/rechner/cagr-rechner), [Mietobjekt-Rechner](/de/rechner/mietobjekt-rechner), [Immobilienrechner](/de/rechner/immobilienrechner), [Budgetrechner](/de/rechner/budgetrechner), [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner) und [Spar-Rechner](/de/rechner/spar-rechner).

---

## Häufig gestellte Fragen (FAQ)

### Wie viel Kapital kann ich bei 80% Beleihungsgrenze 2026 über meine Immobilie freisetzen?

Die maximal beleihbare Kreditlinie beträgt `(Immobilienwert × 80%)` minus bestehende Restschuld. Bei `500.000 €` Hauswert und `240.000 €` erstem Darlehen stehen bis zu **`160.000 €`** zur Verfügung. Ein Abruf von `75.000 €` entspricht `63,0%` Gesamtbeleihung und lässt `85.000 €` Spielraum.

### Wie groß ist der Ratensprung zwischen Ziehungs- und Tilgungsphase?

Während `5` Jahren Ziehungsphase (nur Zinsen) auf `75.000 €` zu `4,95%` zahlen Sie `309 €/Monat`, ohne die Schuld zu verringern. Mit Beginn der `15`-jährigen Tilgungsphase springt die Rate um **`+91,1%` (`+282 €/Monat`)** auf **`591 €/Monat`**.

### Lohnt es sich, einen alten 2,10%-Erstvertrag zu behalten statt komplett umzuschulden?

Ja, deutlich: Wer `240.000 €` zu `2,10%` aufgibt und gesamte `315.000 €` zu `3,65%` umschuldet (inkl. `1,5%` Nebenkosten), zahlt `119.915 €` an Zinsen und Gebühren. Erstvertrag behalten + `4,95%` HELOC ergibt **`2,78%` Mischzins** und spart **`21.528 €`**; ein festes Nachrangdarlehen zu `4,45%` (`2,66%` Mischzins) spart sogar **`43.567 €`**.

### Wie wirken sich +2% oder +4% höhere variable Zinsen im Stresstest aus?

Bei `+2,0%` Zinsanstieg (`6,95%`) steigt die Ziehungsrate von `309 €` auf `434 €/Monat` und die Tilgungsrate auf `672 €/Monat` (`72.027 €` Gesamtzins). Ein `+4,0%`-Schock (`8,95%`) treibt die Tilgungsrate auf **`758 €/Monat`** und `95.087 €` Zinskosten.

### Wie stark senkt freiwillige Tilgung in der Ziehungsphase die Gesamtzinsen?

Jede monatliche Sondertilgung in Phase 1 senkt die Restschuld vor Beginn der Pflicht-Tilgung drastisch, dämpft den Ratensprung und spart zehntausende Euro an Zinsen.

### Was ist das deutsche Pendant zum amerikanischen HELOC in 2026?

In Deutschland nutzen Eigentümer für freie Liquidität oder Sanierung eine Kapitalbeschaffung per Grundschuld (Nachrangdarlehen / Re-Valutierung bis `60%–80%` Beleihung) oder einen Modernisierungskredit ohne Grundbucheintrag.

### Wie berechnet sich der gewichtete Mischzins beider Darlehen?

Mischzins = `(240.000 € × 2,10% + 75.000 € × 4,95%) / 315.000 € = 2,78%`. Solange der Mischzins unter dem aktuellen Umschuldungszins (`3,65%`) liegt, ist der Erhalt des Altkredits rechnerisch überlegen.

### Kann ich den kompletten Ziehungs- und Tilgungsplan als CSV exportieren?

Ja. Über CSV Export erhalten Sie alle Jahre mit Phase, Monatsrate, Jahreszins, Tilgung und Restschuld sauber im RFC-4180-Format.
