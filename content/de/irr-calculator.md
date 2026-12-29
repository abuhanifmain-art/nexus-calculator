---
metaTitle: "IRR-Rechner 2026: Interner Zinsfuß, MIRR & NPV"
metaDescription: "Kostenloser 2026 IRR-, MIRR-, XIRR- und Kapitalwert-Rechner (NPV): unregelmäßige Cashflows, Mehrfach-IRR-Prüfung, WACC-Hürde, MOIC und Amortisationszeit."
faqs:
  - question: "Was ist der Interne Zinsfuß (IRR) und wie hängt er mit dem Kapitalwert (NPV) zusammen?"
    answer: "Der Interne Zinsfuß (IRR) ist exakt der Diskontierungssatz, bei dem der Kapitalwert (NPV) einer Investition null ergibt. Ein Projekt schafft Unternehmenswert, sobald der IRR über Ihren Kapitalkosten (WACC) liegt. Bei USD 100.000 CapEx und Rückflüssen von USD 30.000 bis USD 50.000 über fünf Jahre liegt der IRR bei 25,75 Prozent (NPV +USD 56.643,43 bei 8 Prozent WACC)."
  - question: "Warum ist der Modifizierte Interne Zinsfuß (MIRR) realistischer als der klassische IRR?"
    answer: "Der klassische IRR unterstellt implizit die sofortige Wiederanlage aller Zwischenrückflüsse zum hohen Projekt-IRR (etwa 25,75 Prozent). Der MIRR legt positive Cashflows realistisch zum Marktzins wieder an und diskontiert negative Auszahlungen zum Finanzierungssatz—dadurch sinkt die Rendite im CapEx-Beispiel auf realistische 18,14 Prozent MIRR bei 8 Prozent."
  - question: "Wann sollte ich XIRR statt des periodischen IRR verwenden?"
    answer: "Nutzen Sie XIRR immer bei unregelmäßigen Zahlungsterminen wie Kapitalabrufen im Private Equity oder unregelmäßigen Ausschüttungen. Auf taggenauer 365-Tage-Basis erzielen -USD 100.000 (Jan. 2026), -USD 25.000 (Aug. 2026) und drei Rückflüsse (+45k, +55k, +95k) exakt 22,75 Prozent XIRR und +USD 32.831,68 XNPV bei 10 Prozent WACC."
  - question: "Wie entstehen mehrere Interne Zinsfüße laut Vorzeichenregel von Descartes?"
    answer: "Wechseln die Cashflows mehr als einmal das Vorzeichen—etwa durch späte Rückbaukosten oder Sanierungen—kann die Kapitalwertkurve die Nulllinie mehrfach schneiden. Bei (-100.000, +230.000, -132.000) existieren zwei exakte IRR-Lösungen bei 10,00 Prozent und 20,00 Prozent. Entscheiden Sie hier stets nach Kapitalwert (+USD 127,55 bei 12 Prozent) und eindeutigem MIRR (7,95 Prozent)."
  - question: "Wie ergänzen MOIC (Eigenkapital-Multiple) und Profitabilitätsindex den IRR?"
    answer: "Der IRR misst die jährliche Verzinsungsgeschwindigkeit, der MOIC das absolute Vielfache der Rückflüsse (2,00x im CapEx-Fall) und der Profitabilitätsindex (PI = 1,57x) den Barwert-Ertrag je investierter Geldeinheit."
  - question: "Was unterscheidet die statische von der dynamischen Amortisationszeit (Payback)?"
    answer: "Die statische Amortisationszeit zählt ungezinste Rückflüsse bis zur Deckung der Anfangsinvestition (2,88 Jahre bei USD 100.000). Die dynamische (diskontierte) Amortisationszeit zinst jeden Cashflow mit dem WACC ab und zeigt den echten wirtschaftlichen Break-Even (3,32 Jahre bei 8 Prozent)."
  - question: "Können IRR und Kapitalwert (NPV) bei konkurrierenden Projekten widersprechen?"
    answer: "Ja. Ein kleineres Projekt mit schnellen Rückflüssen kann prozentual einen höheren IRR erreichen, während ein größeres Projekt deutlich mehr absoluten Kapitalwert (NPV) generiert. Die Investitionstheorie wählt bei Alternativen stets den höchsten positiven NPV."
  - question: "Worin liegt der Unterschied zwischen IRR und CAGR?"
    answer: "Die CAGR misst die jährliche Wachstumsrate zwischen einem einzigen Anfangs- und Endwert ohne Zwischeneinzahlungen. IRR und XIRR berücksichtigen Betrag und genauen Zeitpunkt sämtlicher Zwischencashflows."
---

# IRR-Rechner 2026: Interner Zinsfuß, MIRR, XIRR, Kapitalwert (NPV) & Payback

Der **Interne Zinsfuß (IRR)**, der **Modifizierte Interne Zinsfuß (MIRR)** und der kalendergenaue **XIRR** gehören zu den wichtigsten Kennzahlen in der dynamischen Investitionsrechnung, bei Gewerbeimmobilien und im Private Equity. Eine isolierte Betrachtung des IRR führt jedoch leicht zu Fehlurteilen—erst das Zusammenspiel mit **Kapitalwert (NPV)** zum WACC, **Wiederanlageannahmen (MIRR)**, **Mehrfach-IRR-Warnung** und **dynamischer Amortisationszeit** liefert belastbare Investitionsentscheidungen.

Verknüpfen Sie diese Analyse mit unserem [Barwertrechner](/de/rechner/barwertrechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [CAGR-Rechner](/de/rechner/cagr-rechner) und [ROI-Rechner](/de/rechner/roi-rechner), um Investitionsalternativen präzise zu prüfen.

## Grundformel für Internen Zinsfuß (IRR), XIRR und Kapitalwert (NPV)

Der Interne Zinsfuß `r` setzt den Kapitalwert exakt gleich null; im **XIRR-Modus** werden taggenaue Exponenten auf `365`-Tage-Basis verwendet (identisch zu Excel `=XINTZINSFUSS()` und `=XKAPITALWERT()`):

$$\text{NPV}(r) = \sum_{i=0}^{n} \frac{\text{CF}_{i}}{(1 + r)^{(d_i - d_0)/365}} = 0$$

Unser hybrider Newton-Raphson- und Bisektionslöser konvergiert stabil über den Bereich `-99,9%` bis `+5.000%` und erkennt automatisch mehrfache Vorzeichenwechsel nach der Vorzeichenregel von Descartes.

## Praxis-Benchmarks 2026: CapEx, Immobilie, Mehrfach-IRR & XIRR

| Investitionsfall (Motor 2026 verifiziert) | Cashflow-Struktur | WACC | IRR / XIRR | MIRR | NPV / XNPV | PI / MOIC | Payback Stat. / Dyn. |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **CapEx-Erweiterung (`USD 100k`)** | `-100k`, `+30k`, `+35k`, `+40k`, `+45k`, `+50k` | 8,0% | **25,75%** | **18,14%** | **+USD 56.643** | `1,57x` / `2,00x` | `2,88` J. / `3,32` J. |
| **Value-Add-Immobilie (`USD 250k`)** | `-250k`, `+18k`, `+20k`, `+22k`, `+24k`, `+320k` | 10,0% | **11,43%** | **10,76%** | **+USD 14.509** | `1,06x` / `1,62x` | `4,52` J. / `4,93` J. |
| **Nicht-konventionelle Reihe (`2` Wechsel)** | `-100k`, `+230k`, `-132k` | 12,0% | **10,0% & 20,0%** | **7,95%** | **+USD 128** | Warnung | Zwei Nullstellen |
| **Private Equity XIRR Unregelmäßig** | `Jan-26 -100k`, `Aug-26 -25k`, `Apr-27 +45k`, `Feb-28 +55k`, `Jan-29 +95k` | 10,0% | **22,75%** | — | **+USD 32.832** | `1,27x` / `1,56x` | Gewinn `+USD 70k` |

Besonders deutlich zeigt sich die **Wiederanlageprämisse**: Im CapEx-Fall überzeichnet der klassische IRR (`25,75%`) die realistisch erreichbare Vermögensrendite um `7,61` Prozentpunkte gegenüber dem MIRR (`18,14%`), weil freie Überschüsse am Kapitalmarkt typischerweise zum WACC (`8%`) und nicht erneut zu `25,75%` angelegt werden können.

## WACC-Sensitivität, Steuerwirkung und Praktische Entscheidungsregeln

In der deutschsprachigen Investitionspraxis nach **IDW S 1** und betriebswirtschaftlicher Unternehmensbewertung sollte die Cashflow-Reihe stets konsistent **vor oder nach Steuern** mit dem passenden gewichteten Kapitalkostensatz (**WACC**) abgezinst werden. Prüfen Sie im interaktiven **NPV-Profil**, wie stark der Kapitalwert auf Zinsanstiege um `100` bis `300` Basispunkte reagiert: Projekte mit späten Schlusszahlungen (etwa Immobilien-Exit im Jahr `5`) zeigen eine deutlich steilere Kapitalwertkurve und höhere Zinsduration als gleichmäßig rückfließende Industrieanlagen. Exportieren Sie den periodengenauen Cashflow- und Barwertplan als CSV-Datei für Gremienvorlagen, Bankgespräche und Wirtschaftsprüfer.

## Investitionsrechnung mit Immobilien, Unternehmensfinanzen & Depot Verknüpfen

- **Immobilien-Underwriting:** Kombinieren Sie Objekt-IRR mit laufender Rendite im [Mietrendite-Rechner](/de/rechner/mietrendite-rechner), [Mietobjekt-Rechner](/de/rechner/mietobjekt-rechner), [Immobilienrechner](/de/rechner/immobilienrechner) und [Mieten vs. Kaufen](/de/rechner/mieten-vs-kaufen-rechner).
- **Unternehmensfinanzierung & Steuerung:** Prüfen Sie Kostenstruktur, AfA und Kapitaldienst über [Break-Even-Rechner](/de/rechner/break-even-rechner), [Margenrechner](/de/rechner/margenrechner), [Abschreibungsrechner](/de/rechner/abschreibungsrechner), [Firmenkredit-Rechner](/de/rechner/firmenkredit-rechner), [Tilgungsrechner](/de/rechner/tilgungsrechner) und [Finanzrechner](/de/rechner/finanzrechner).
- **Kapitalmarkt- & Inflations-Benchmark:** Vergleichen Sie Projektrenditen mit Wertpapieren und Kaufkraft im [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [Anleihenrechner](/de/rechner/anleihenrechner), [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner), [Durchschnittliche Rendite](/de/rechner/durchschnittliche-rendite-rechner), [Inflationsrechner](/de/rechner/inflationsrechner), [401(k)-Wachstumsrechner](/de/rechner/401k-wachstumsrechner) und [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner).

## Häufig Gestellte Fragen

### Was ist der Interne Zinsfuß (IRR) und wie hängt er mit dem Kapitalwert (NPV) zusammen?

Der Interne Zinsfuß (IRR) ist exakt der Diskontierungssatz, bei dem der Kapitalwert (NPV) einer Investition null ergibt. Ein Projekt schafft Unternehmenswert, sobald der IRR über Ihren Kapitalkosten (WACC) liegt. Bei `USD 100.000` CapEx und Rückflüssen von `USD 30.000` bis `USD 50.000` über fünf Jahre liegt der IRR bei `25,75%` (NPV `+USD 56.643,43` bei `8%` WACC).

### Warum ist der Modifizierte Interne Zinsfuß (MIRR) realistischer als der klassische IRR?

Der klassische IRR unterstellt implizit die sofortige Wiederanlage aller Zwischenrückflüsse zum hohen Projekt-IRR (etwa `25,75%`). Der MIRR legt positive Cashflows realistisch zum Marktzins wieder an und diskontiert negative Auszahlungen zum Finanzierungssatz—dadurch sinkt die Rendite im CapEx-Beispiel auf realistische `18,14%` MIRR bei `8%`.

### Wann sollte ich XIRR statt des periodischen IRR verwenden?

Nutzen Sie XIRR immer bei unregelmäßigen Zahlungsterminen wie Kapitalabrufen im Private Equity oder unregelmäßigen Ausschüttungen. Auf taggenauer `365`-Tage-Basis erzielen `-USD 100.000` (Jan. 2026), `-USD 25.000` (Aug. 2026) und drei Rückflüsse (`+45k`, `+55k`, `+95k`) exakt `22,75%` XIRR und `+USD 32.831,68` XNPV bei `10%` WACC.

### Wie entstehen mehrere Interne Zinsfüße laut Vorzeichenregel von Descartes?

Wechseln die Cashflows mehr als einmal das Vorzeichen—etwa durch späte Rückbaukosten oder Sanierungen—kann die Kapitalwertkurve die Nulllinie mehrfach schneiden. Bei `(-100.000, +230.000, -132.000)` existieren zwei exakte IRR-Lösungen bei `10,00%` und `20,00%`. Entscheiden Sie hier stets nach Kapitalwert (`+USD 127,55` bei `12%`) und eindeutigem MIRR (`7,95%`).

### Wie ergänzen MOIC (Eigenkapital-Multiple) und Profitabilitätsindex den IRR?

Der IRR misst die jährliche Verzinsungsgeschwindigkeit, der MOIC das absolute Vielfache der Rückflüsse (`2,00x` im CapEx-Fall) und der Profitabilitätsindex (`PI = 1,57x`) den Barwert-Ertrag je investierter Geldeinheit.

### Was unterscheidet die statische von der dynamischen Amortisationszeit (Payback)?

Die statische Amortisationszeit zählt ungezinste Rückflüsse bis zur Deckung der Anfangsinvestition (`2,88` Jahre bei `USD 100.000`). Die dynamische (diskontierte) Amortisationszeit zinst jeden Cashflow mit dem WACC ab und zeigt den echten wirtschaftlichen Break-Even (`3,32` Jahre bei `8%`).

### Können IRR und Kapitalwert (NPV) bei konkurrierenden Projekten widersprechen?

Ja. Ein kleineres Projekt mit schnellen Rückflüssen kann prozentual einen höheren IRR erreichen, während ein größeres Projekt deutlich mehr absoluten Kapitalwert (NPV) generiert. Die Investitionstheorie wählt bei Alternativen stets den höchsten positiven NPV.

### Worin liegt der Unterschied zwischen IRR und CAGR?

Die CAGR misst die jährliche Wachstumsrate zwischen einem einzigen Anfangs- und Endwert ohne Zwischeneinzahlungen. IRR und XIRR berücksichtigen Betrag und genauen Zeitpunkt sämtlicher Zwischencashflows.
