---
title: "Rentenauszahlungsrechner (Entnahmeplan)"
metaTitle: "Rentenauszahlung 2026 – Entnahmeplan & Laufzeit"
description: "Rentenauszahlungsrechner 2026: monatlicher Entnahmeplan, ewige Rente (Kapitalerhalt), Restkapital, Kaufkraft nach Inflation, Steueranteil, Kapitalbedarf & CSV."
metaDescription: "Rentenauszahlungsrechner 2026: monatlicher Entnahmeplan, ewige Rente (Kapitalerhalt), Restkapital, Kaufkraft nach Inflation, Steueranteil, Kapitalbedarf & CSV."
faqs:
  - question: "Wann reicht mein Startkapital unendlich lange (ewige Rente / Kapitalerhalt)?"
    answer: "Sobald Ihre periodische Entnahme kleiner oder gleich dem laufenden Zinsertrag je Periode ist (R <= K_0 × r), greifen Sie den Kapitalstock nicht an. Bei 250.000 € zu 4,5 % p. a. (0,375 % pro Monat) liegt diese Kapitalerhaltsgrenze exakt bei 937,50 € monatlich."
  - question: "Wie wirkt sich ein geplantes Restkapital (Vererbung) auf meine Monatsrente aus?"
    answer: "Wenn Sie bei 250.000 € Startkapital (4,5 %, 20 Jahre) exakt 100.000 € Restkapital für Erben erhalten möchten, sinkt die monatliche Entnahme von 1.581,62 € (Vollverzehr) auf 1.323,97 € – deutlich mehr als bei vollständigem Kapitalerhalt (937,50 €)."
  - question: "Wie stark verändert das Auszahlungsintervall die Gesamtauszahlung?"
    answer: "Bei vierteljährlicher oder jährlicher nachschüssiger Entnahme bleibt das Kapital länger voll investiert: Auf 250.000 € zu 4,5 % über 20 Jahre steigt die Gesamtauszahlung von 379.589,63 € (monatlich) auf 380.464,58 € (vierteljährlich) und 384.380,72 € (jährlich)."
  - question: "Was unterscheidet nachschüssige von vorschüssiger Rentenzahlung?"
    answer: "Bei nachschüssiger Zahlung erfolgt die Entnahme am Monatsende, sodass der volle Betrag im ersten Monat Zinsen trägt. Bei vorschüssiger Zahlung am Monatsersten fällt die einzelne Rate um den Faktor 1 / (1 + r) leicht geringer aus."
  - question: "Wie berücksichtige ich die Inflation im Entnahmeplan?"
    answer: "Bei 2,0 % Inflation verliert eine starre Monatsrate über 20 Jahre fast ein Drittel ihrer Kaufkraft. Unser Rechner weist direkt die reale Kaufkraft im letzten Jahr sowie die niedrigere Startrate für einen inflationsindexierten (dynamischen) Entnahmeplan aus."
  - question: "Wie werden private Rentenauszahlungen in Deutschland, Österreich und der Schweiz besteuert?"
    answer: "In Deutschland gilt für lebenslange private Leibrenten die günstige Ertragsanteilsbesteuerung nach § 22 EStG (17 % ab 67 Jahren), für ETF-Entnahmepläne die Abgeltungsteuer (26,375 % inkl. SolZ auf Gewinne, abzüglich 30 % Teilfreistellung bei Aktienfonds). In Österreich greift die KESt (27,5 %), in der Schweiz die Einkommens- bzw. Kapitalauszahlungssteuer."
  - question: "Was ist das Rendite-Reihenfolgerisiko (Sequence-of-Returns-Risk)?"
    answer: "Fallen die Börsen in den ersten 3 bis 5 Jahren nach Rentenbeginn stark ab, müssen für feste Entnahmen überproportional viele Anteile zu Tiefstkursen verkauft werden. Ein Liquiditätspuffer für 2 bis 3 Jahresausgaben im Tages- oder Festgeld entschärft dieses Risiko."
  - question: "Wie viel Startkapital brauche ich für 2.000 € monatliche Zusatzrente?"
    answer: "Im Modus 3 (Benötigtes Kapital) zeigt sich: Bei 4,5 % Rendite über 20 Jahre benötigen Sie 316.131 € bei vollständigem Kapitalverzehr oder 533.333 € für eine ewige Rente aus laufenden Erträgen."
---

Mit dem Eintritt in den Ruhestand wechselt die zentrale finanzielle Aufgabe vom Vermögensaufbau zum geordneten **Kapitalverzehr (Entnahmeplan)**. Ob Depotvermögen, Abfindung, Erbschaft oder Pensionskassen-Kapitalbezug: Entscheidend sind die exakte Balance aus Auszahlungshöhe, Kapitalreichweite, Kaufkraft nach Inflation und steuerlicher Netto-Wirkung.

Unser **Rentenauszahlungsrechner 2026** kombiniert drei Module für die Ruhestandsplanung im DACH-Raum: **Modus 1** berechnet die monatliche, vierteljährliche oder jährliche Auszahlung bei **fester Laufzeit** (nach- oder vorschüssig) inklusive **Restkapital-Ziel**, **Inflations-Kaufkraft**, **Steueranteil** und CSV-Export; **Modus 2** ermittelt die **exakte Kapitalreichweite** inklusive automatischer **Kapitalerhalts-Erkennung (ewige Rente)**; **Modus 3** löst rückwärts das **benötigte Startkapital** für Ihre Wunschrente über ein `3 %–7 %`-Renditeraster.

## Exakte Formeln für Entnahmeplan, Laufzeit & Kapitalbedarf

Periodische Auszahlung (`R`) mit optionalem Restkapital (`L`), exakte Kapitalreichweite (`n`) und erforderliches Startkapital (`PV`) folgen drei geschlossenen finanzmathematischen Gleichungen:

$$R = \frac{\left(K_0 - L(1 + r)^{-n}\right) \cdot r}{1 - (1 + r)^{-n}} \qquad\Big|\qquad n = -\frac{\ln\!\left(1 - \frac{K_0 \cdot r}{R}\right)}{\ln(1 + r)} \qquad\Big|\qquad PV = R \cdot \frac{1 - (1 + r)^{-n}}{r} + L(1 + r)^{-n}$$

- **Vorschüssige Entnahme:** Bei Auszahlung zu Periodenbeginn wird `R` durch `(1 + r)` geteilt.
- **Kapitalerhaltsgrenze (ewige Rente):** Gilt `R <= K_0 × r`, reichen die laufenden Zinsen vollständig aus — das Startkapital bleibt dauerhaft unberührt.
- **Inflation & Steuern:** Prüfen Sie Kaufkraftverlust zusätzlich im [Inflationsrechner](/de/rechner/inflationsrechner) sowie Steuerlasten im [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner) und [Erbschaftssteuerrechner](/de/rechner/erbschaftssteuerrechner).

## Durchgerechnete Praxisbeispiele: `250.000 €` zu `4,50 %` p. a.

### Fall 1 (Modus 1): Feste Laufzeit von `20` Jahren (`240` Monate) — mit & ohne Restkapital
1. **Vollständiger Kapitalverzehr (monatlich):** **`1.581,62 €/Monat`** → **`379.589,63 €`** Gesamtauszahlung, davon **`129.589,63 €`** Zinsertrag (`65,9 %` steuerfreier Kapitalrückfluss).
2. **Intervallvergleich:** Vierteljährlich **`4.755,81 €`** (`380.464,58 €` gesamt), jährlich **`19.219,04 €`** (`384.380,72 €` gesamt).
3. **Mit `100.000 €` Ziel-Restkapital (Vererbung):** Monatliche Rate **`1.323,97 €/Monat`**, wobei nach 20 Jahren exakt `100.000 €` erhalten bleiben.
4. **Kapitalerhaltsgrenze (`100 %` Erhalt):** **`937,50 €/Monat`** auf unbegrenzte Zeit.

### Fall 2 (Modus 2): Feste Wunschentnahme von `1.800,00 €/Monat`
Da `1.800,00 €` oberhalb der Kapitalerhaltsgrenze (`937,50 €`) liegt, trägt das Kapital die Wunschrente exakt **`16 Jahre und 5 Monate`** (`196,56` Monate) und schüttet **`353.800,98 €`** aus (**`103.800,98 €`** Zinserträge).

## Vergleichstabelle: Monatliche Auszahlung aus `250.000 €` Startkapital

| Entnahmedauer | Rate bei `2,0 %` | Rate bei `4,0 %` | Rate bei `5,5 %` | Zinsertrag bei `4,0 %` |
| :--- | :---: | :---: | :---: | :---: |
| **15 Jahre (`180` Mon.)** | `1.608,77 €` | `1.849,22 €` | `2.042,71 €` | `82.860 €` |
| **20 Jahre (`240` Mon.)** | `1.264,71 €` | `1.514,95 €` | `1.719,72 €` | `113.588 €` |
| **25 Jahre (`300` Mon.)** | `1.059,64 €` | `1.319,59 €` | `1.535,22 €` | `145.878 €` |
| **30 Jahre (`360` Mon.)** | `924,05 €` | `1.193,54 €` | `1.419,47 €` | `179.674 €` |
| **Ewige Rente (`∞`)** | `416,67 €` | `833,33 €` | `1.145,83 €` | Kapital bleibt erhalten |

## Drei Praxistipps für Ihren Ruhestands-Entnahmeplan

1. **Liquiditätspuffer gegen Börsencrashs einbauen:** Halten Sie 2 bis 3 Jahresausgaben im [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner) oder [Festgeldrechner](/de/rechner/festgeldrechner), um Kurseinbrüche zu Beginn des Ruhestands auszusitzen.
2. **Realrendite nach Steuern & Kosten kalkulieren:** Planen Sie konservativ mit der Nettorendite nach Fondsgebühren (TER) und Steuern.
3. **Gesetzliche Rente und Depot kombinieren:** Stimmen Sie Ihren privaten Entnahmeplan eng mit unserem [Rentenrechner](/de/rechner/rentenrechner) und [Sozialversicherungsrechner](/de/rechner/sozialversicherungsrechner) ab.

## Verwandte Renten-, Entnahme- und Geldanlage-Rechner

Planen Sie Vermögensaufbau und Auszahlphase ganzheitlich mit unseren geprüften Rechnern:

- **Ruhestand & Entnahme:** [Annuitätenrechner](/de/rechner/annuitaetenrechner), [Rentenrechner](/de/rechner/rentenrechner), [401(k)-Rechner](/de/rechner/401k-rechner), [Roth-IRA-Rechner](/de/rechner/roth-ira-rechner), [Sozialversicherungsrechner](/de/rechner/sozialversicherungsrechner), [RMD-Rechner](/de/rechner/rmd-rechner) und [FIRE-Rechner Frühe Rente](/de/rechner/fire-rechner-fruhe-rente).
- **Geldanlage, Anleihen & Sparen:** [Investmentanlage-Rechner](/de/rechner/investmentanlage-rechner), [Zinseszinsrechner](/de/rechner/zinseszinsrechner), [Spar-Rechner](/de/rechner/spar-rechner), [Tagesgeld-Zinsrechner](/de/rechner/tagesgeld-zinsrechner), [Dividenden-Reinvestitionsrechner](/de/rechner/dividenden-reinvestitionsrechner), [Anleihenrechner](/de/rechner/anleihenrechner) und [Festgeldrechner](/de/rechner/festgeldrechner).
- **Finanzmathematik, Inflation & Steuern:** [Barwertrechner](/de/rechner/barwertrechner), [Zukunftswert-Rechner](/de/rechner/zukunftswert-rechner), [Finanzrechner](/de/rechner/finanzrechner), [Inflationsrechner](/de/rechner/inflationsrechner), [Zinsrechner](/de/rechner/zinsrechner), [IRR-Rechner](/de/rechner/irr-rechner), [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner) und [Erbschaftssteuerrechner](/de/rechner/erbschaftssteuerrechner).
