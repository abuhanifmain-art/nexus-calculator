---
title: "Tilgungsrechner"
metaTitle: "Tilgungsrechner — Tilgungsplan & Sondertilgung 2026"
description: "Berechnen Sie Ihren vollständigen Jahres- und Monatstilgungsplan inklusive monatlicher, jährlicher und einmaliger Sondertilgung, Restschuld-Kurve und CSV-Export."
metaDescription: "Erstellen Sie Ihren exakten Tilgungsplan mit monatlicher/jährlicher Sondertilgung, Annuitäten- oder Abzahlungsdarlehen, Restschuld-Kurve und CSV-Export."
metaKeywords: "tilgungsrechner, tilgungsplan berechnen, sondertilgung rechner, annuitätendarlehen vs abzahlungsdarlehen, restschuld berechnen, tilgungsplan csv"
faqs:
  - question: "Was ist der Unterschied zwischen Annuitätendarlehen und Abzahlungsdarlehen?"
    answer: "Beim Annuitätendarlehen bleibt die monatliche Gesamtrate konstant, während der Zinsanteil sinkt und der Tilgungsanteil steigt. Beim Abzahlungsdarlehen (feste Tilgung) tilgen Sie jeden Monat denselben Kapitalbetrag zuzüglich sinkender Zinsen – die Rate fällt fortlaufend und die Gesamtzinsen sind deutlich geringer."
  - question: "Wie stark verkürzen monatliche oder jährliche Sondertilgungen die Laufzeit?"
    answer: "Jeder Euro Sondertilgung fließt zu 100 % in die Restschuld und reduziert die Zinsbasis aller kommenden Jahre. Geben Sie im Bereich 'Optional: Sondertilgungen' monatliche, jährliche oder einmalige Beträge ein, um die exakte Zins- und Zeitersparnis sofort zu sehen."
  - question: "Warum sinkt der Zinsanteil in einem Annuitätendarlehen von Monat zu Monat?"
    answer: "Die Bank berechnet den monatlichen Zins stets auf die aktuelle Restschuld. Da jede Rate die Restschuld verkleinert, sinkt der Zinsanteil jeden Monat und genau dieser Betrag erhöht automatisch den Tilgungsanteil."
  - question: "Wann tritt der Kipppunkt (Tilgung größer als Zinsanteil) ein?"
    answer: "Der Kipppunkt ist der Monat, ab dem erstmals mehr als 50 % Ihrer Monatsrate direkt Ihre Schulden tilgen statt Zinsen zu decken. Unser Rechner weist den exakten Kipppunkt und den 50-%-Tilgungsmeilenstein automatisch aus."
  - question: "Kann ich einen Tilgungsplan auch für eine 0-%-Finanzierung erstellen?"
    answer: "Ja. Bei 0 % Sollzins wird der Darlehensbetrag exakt durch die Gesamtmonate geteilt (K / n) und ein vollständiger Jahres- und Monatsplan mit 0,00 € Zinsen generiert."
  - question: "Welche gesetzlichen Kündigungsrechte gelten bei Baufinanzierungen im DACH-Raum?"
    answer: "In Deutschland gewährt § 489 Abs. 1 Nr. 2 BGB zehn Jahre nach Vollauszahlung ein kostenfreies Sonderkündigungsrecht mit sechs Monaten Frist. In Österreich gilt nach § 20 HIKrG ein gebührenfreier Freibetrag von 10.000 € pro Jahr."
  - question: "Wird der Tilgungsplan mit Sollzins oder Effektivzins berechnet?"
    answer: "Ein Tilgungsplan rechnet mit dem gebundenen Sollzins, der den realen monatlichen Zinsabfluss bestimmt. Unser Rechner zeigt zusätzlich den rechnerischen Effektivzins (PAngV) in der Übersicht an."
  - question: "Kann ich den Tilgungsplan für Excel als CSV herunterladen?"
    answer: "Ja. Über 'CSV exportieren' laden Sie den kompletten monatlichen Tilgungsplan mit Datum, Anfangsschuld, Rate, Tilgung, Zinsen, Sondertilgung und Restschuld direkt für Excel oder LibreOffice herunter."
---

Ein präziser **Tilgungsplan** zeigt auf den Cent genau, wie sich jede Rate Ihres Immobilien-, Auto- oder Ratenkredits in Zinsen und echte Schuldentilgung aufteilt. Unser **Tilgungsrechner** berechnet **Jahres- und Monatspläne**, simuliert **monatliche, jährliche und einmalige Sondertilgungen**, unterstützt **Annuitäten- und Abzahlungsdarlehen** sowie **0-%-Finanzierungen** und bietet einen **1-Klick-CSV-Export**.

## Annuitätenformel & Monatliche Restschuld

$$R = K_0 \times \frac{i(1 + i)^n}{(1 + i)^n - 1}, \qquad Z_k = RS_{k-1} \cdot i, \qquad T_k = R - Z_k, \qquad RS_k = RS_{k-1} - T_k - S_k$$

*   **$K_0$**: Darlehensbetrag; **$i = p / 1200$**: Monatszins; **$n$**: Gesamtmonate; **$S_k$**: Sondertilgung im Monat $k$.

## Wirkung von Tilgungssatz & Sondertilgung (300.000 € zu 3,75 % Sollzins)

| Szenario | Monatsrate | Restschuld nach 10 J. | Laufzeit gesamt | Gesamtzinsen |
| :--- | :--- | :--- | :--- | :--- |
| **2,00 % anfängliche Tilgung** | 1.437,50 € | 227.337,46 € | 28 J. 3 Mon. | 186.543,43 € |
| **2,25 % (Standard)** | 1.500,00 € | 218.254,64 € | 26 J. 3 Mon. | 171.533,82 € |
| **3,00 % anfängliche Tilgung** | 1.687,50 € | 191.006,18 € | 21 J. 8 Mon. | 138.586,41 € |
| **2,25 % + 3.000 € ST / Jahr** | 1.500,00 € | 182.543,59 € | 20 J. 8 Mon. | 131.910,21 € |

## Passende Finanzrechner

Nutzen Sie ergänzend unseren [Hypothekenrechner](/de/rechner/hypothekenrechner), den [Autokreditrechner](/de/rechner/autokreditrechner) oder den [Kreditrechner](/de/rechner/kreditrechner).
