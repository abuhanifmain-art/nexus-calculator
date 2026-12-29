---
metaTitle: "Provisionsrechner 2026: Staffel, OTE & Makler"
metaDescription: "Berechnen Sie 2026 Verkaufsprovisionen, Staffel-Akzeleratoren, OTE-Zielgehalt, Vorschüsse, Makler-Splits, Netto-Auszahlung und Deckungsbeitrags-Provision."
faqs:
  - question: "Was unterscheidet eine progressive Staffelprovision von einer rückwirkenden Kliff-Staffel?"
    answer: "Bei einer progressiven Staffel gilt jeder höhere Provisionssatz nur für den Umsatz innerhalb der jeweiligen Quotenstufe—analog zu Einkommensteuerstufen. Eine rückwirkende Kliff-Staffel hebt dagegen den Satz ab dem ersten Euro an. Bei 115 Prozent Zielerreichung im EU-B2B-Modell (EUR 690.000 auf EUR 600.000 Quote mit 5/8/12/16 Prozent) zahlt die progressive Staffel EUR 49.800 statt EUR 82.800."
  - question: "Wie funktionieren OTE-Zielgehalt und Quoten-Akzeleratoren im B2B-Vertrieb 2026?"
    answer: "OTE (On-Target Earnings) vereint Fixgehalt und variable Provision bei exakt 100 Prozent Zielerreichung. Bei EUR 65.000 Fixum und EUR 39.000 Zielprovision auf EUR 600.000 Quote liegt das Ziel-OTE bei EUR 104.000. Über 100 Prozent belohnen Akzeleratoren (12 und 16 Prozent) Übererfüllung deutlich stärker als lineare Modelle."
  - question: "Wie unterscheidet sich ein verrechenbarer Provisionsvorschuss von einer Garantie?"
    answer: "Ein verrechenbarer Vorschuss (Recoverable Draw) ist ein Vorgriff auf künftige Provisionen. Verdient ein Vertriebler nur USD 10.800 Provision gegen USD 15.000 verrechenbaren Vorschuss, erhält er zwar USD 15.000 Liquidität, trägt jedoch USD 4.200 Minus in die nächste Periode vor. Ein garantierter Vorschuss entfällt ohne Rückforderung."
  - question: "Wie werden Provisionen 2026 steuerlich in Deutschland und den USA behandelt?"
    answer: "In Deutschland unterliegen Verkaufsprovisionen als laufender oder sonstiger Arbeitslohn der vollen Lohnsteuer und Sozialversicherung (z. B. 35 Prozent Abzüge auf EUR 49.800 = EUR 32.370 netto). In den USA greift 2026 die pauschale IRS-Quellensteuer von 22 Prozent bis USD 1.000.000 und 37 Prozent darüber."
  - question: "Wie berechnet man den Makler-Split bei Immobilienprovisionen inklusive Büroanteil?"
    answer: "Bei einem deutschen Immobilienverkauf über EUR 420.000 mit 3,57 Prozent Verkäufer-Courtage (EUR 14.994 Brutto-Provision) verbleiben nach 5 Prozent Franchise-Gebühr (EUR 749,70), einem 75/25-Büro-Split (EUR 3.561,07 Büroanteil) und EUR 350 Abwicklungspauschale genau EUR 10.333,22 vor Steuern beim Makler."
  - question: "Warum stellen Unternehmen von Umsatzprovision auf Deckungsbeitrags-Provision um?"
    answer: "Umsatzprovisionen belohnen hohe Rabatte auf Kosten der Unternehmensmarge. Bei USD 100.000 Listenpreis und 55 Prozent Wareneinsatz drückt ein Rabatt von 15 Prozent den Deckungsbeitrag um ein Drittel auf USD 30.000. Eine 8-Prozent-Umsatzprovision kostet noch USD 6.800 (22,7 Prozent des DB), während 20 Prozent DB-Provision fair auf USD 6.000 sinken."
  - question: "Wie errechnet man rückwärts den nötigen Zielumsatz für eine Wunschprovision?"
    answer: "Füllen Sie die progressiven Quotenstufen nacheinander auf und teilen Sie die verbleibende Wunschprovision durch den aktiven Grenz-Provisionssatz. Im EU-B2B-Plan (EUR 600.000 Quote, 5/8/12/16 Prozent) erfordert eine Zielprovision von EUR 60.000 exakt EUR 768.750 Abschlussumsatz."
  - question: "Wie sollten Co-Seller- oder Tippgeber-Splits vertraglich geregelt werden?"
    answer: "Legen Sie klar fest, ob der Partner-Anteil auf die Brutto-Provision oder den Netto-Betrag nach Abzug von Büro- und Rabattkosten berechnet wird. Bei USD 6.800 Provision und 30 Prozent Partner-Split erhält der Lead-Verkäufer USD 4.760 und der Partner USD 2.040."
---

# Provisionsrechner 2026: Staffelprovision, OTE, Vorschuss & Makler-Split

Moderne Vertriebsvergütung im Jahr 2026 besteht längst nicht mehr aus einem starren Prozentsatz. Ob **SaaS-Account-Executive mit OTE und Quoten-Akzeleratoren**, **Provisionsvorschuss in der Einarbeitung**, **Immobilienmakler mit Büro- und Franchise-Split** oder **Deckungsbeitrags-Provision gegen Rabattschlachten**: kleine Vertragsdetails entscheiden schnell über fünfstellige Einkommensdifferenzen.

Nutzen Sie diesen Rechner zusammen mit dem [Gehaltsrechner](/de/rechner/gehaltsrechner), dem [Jahresgehalt-in-Stundenlohn-Rechner](/de/rechner/jahresgehalt-in-stundenlohn-rechner) und dem [Brutto-Netto-Rechner](/de/rechner/brutto-netto-rechner), um variable Abschlussprämien realistisch ins Monatsbudget zu übersetzen.

## Formel für Progressive Staffelprovision und Netto-Auszahlung

Bei gestaffelten Quotenstufen `B_k`, Stufensätzen `r_k`, möglichem Mindestvorschuss `D_min` und individuellem Steuer- und Abgabensatz `tau` gilt für die Netto-Provision:

$$P_{\text{netto}} = (1 - \tau)\,\max\!\left(D_{\text{min}},\, \sum_{k=1}^{4} r_k \cdot \max\!\left(0,\, \min(R, B_k) - B_{k-1}\right)\right)$$

Überprüfen Sie Ihre persönliche Steuerlast im [Einkommensteuer-Rechner](/de/rechner/einkommensteuer-rechner) sowie Auszahlungsrhythmen im [Zweiwöchentlichen Gehaltsrechner](/de/rechner/zweiwochentliches-gehalt-rechner).

## Quoten-Auszahlungsmatrix 2026 (`USD 80k` Fixum · `USD 800k` Quote · `6/10/15/20%`)

Die Tabelle verdeutlicht den Hebel progressiver Akzeleratoren oberhalb von `100%` Zielerreichung gegenüber einer starren `8%`-Durchschnittsprovision:

| Zielerreichung | Umsatz | Staffel Progressiv | Linear (`8%`) | Kliff Rückwirkend | Gesamtbrutto | Netto-Prov. (`22%`) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **25%** | USD 200.000 | USD 12.000 | USD 16.000 | USD 12.000 | USD 92.000 | USD 9.360 |
| **50%** | USD 400.000 | USD 24.000 | USD 32.000 | USD 40.000 | USD 104.000 | USD 18.720 |
| **75%** | USD 600.000 | USD 44.000 | USD 48.000 | USD 60.000 | USD 124.000 | USD 34.320 |
| **100% (OTE)** | USD 800.000 | **USD 64.000** | USD 64.000 | USD 120.000 | **USD 144.000** | USD 49.920 |
| **120% (SaaS)** | USD 960.000 | **USD 88.000** | USD 76.800 | USD 144.000 | **USD 168.000** | **USD 68.640** |
| **150%** | USD 1.200.000 | **USD 134.000** | USD 96.000 | USD 240.000 | **USD 214.000** | USD 104.520 |
| **200%** | USD 1.600.000 | **USD 214.000** | USD 128.000 | USD 320.000 | **USD 294.000** | USD 166.920 |

## Praxis-Benchmarks 2026: EU-Vertrieb, Makler-Split, Vorschuss & Deckungsbeitrag

| Szenario (Motor 2026 verifiziert) | Abschlussvolumen | Brutto-Basis | Abzüge / Splits | Ergebnis | Finanz-Erkenntnis |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **EU B2B-Vertrieb (`EUR 65k` · `115%`)** | EUR 690.000 | EUR 49.800 Prov. | Abgaben `35%` `-17.430` | **EUR 32.370,00** netto | Jahresbrutto gesamt `EUR 114.800` |
| **DE Makler-Split (`3,57%` + `3,57%`)** | EUR 420.000 | EUR 14.994 Seite | Franchise `-749,70`, Büro `-3.561,07`, Desk `-350` | **EUR 10.333,22** vor St. | `68,9%` der Seiten-Courtage verbleiben |
| **Verrechenbarer Vorschuss (`36%`)** | USD 180.000 | USD 10.800 Verdient | Vorschuss `15.000` -> Minus `-4.200` | **USD 0** Zusatzzahlung | `USD 4.200` Vortrag auf Folgeabschlüsse |
| **Rabatt-Deal (`15%` Nachlass, `55%` WE)** | USD 85.000 Netto | USD 30.000 DB (`35,3%`) | Umsatz `8%` = `6.800` vs. DB `20%` = `6.000` | **USD 800** Ersparnis | Schützt Marge vor Rabatt-Erosion |

Hinweis für angestellte Vertriebler und selbstständige Handelsvertreter (`§ 87 HGB`): In Deutschland entsteht der Provisionsanspruch regulär mit Ausführung des Geschäfts durch das Unternehmen, sofern vertraglich kein abweichender Zahlungseingangsvorbehalt vereinbart wurde. Prüfen Sie bei internationalen Verträgen zudem stets, ob die Zielquote auf den Netto-Auftragswert ohne Umsatzsteuer bezogen ist.

## Vertriebsvergütung mit Preiskalkulation, Immobilien & Vermögen Verknüpfen

- **Margen- & Rabatt-Kontrolle:** Bewerten Sie jeden Kundenrabatt vor Freigabe mit dem [Margenrechner](/de/rechner/margenrechner), [Prozent-Rabatt-Rechner](/de/rechner/prozentsatz-rabatt-rechner), [Break-Even-Rechner](/de/rechner/break-even-rechner), [ROI-Rechner](/de/rechner/roi-rechner) und [Prozentrechner](/de/rechner/prozentrechner).
- **Steuern & Fremdwährungen:** Trennen Sie Netto-Umsatz sauber von Steuern im [Mehrwertsteuer-Rechner](/de/rechner/mehrwertsteuer-rechner), [Umsatzsteuerrechner](/de/rechner/umsatzsteuerrechner) und [Währungsrechner](/de/rechner/waehrungsrechner).
- **Immobilien- & Finanzierungsrechnung:** Kombinieren Sie Maklercourtage direkt mit Kaufpreisen im [Immobilienrechner](/de/rechner/immobilienrechner), [Haus-Erschwinglichkeits-Rechner](/de/rechner/haus-erschwinglichkeits-rechner) und [Hypothekenrechner](/de/rechner/hypothekenrechner).
- **Schwankende Provisionen Klug Managen:** Vergleichen Sie effektive Stundensätze über den [Stundenlohn-in-Jahresgehalt-Rechner](/de/rechner/stundenlohn-in-jahresgehalt-rechner) und [Überstunden-Rechner](/de/rechner/ueberstunden-rechner), decken Sie Fixkosten über den [Budgetrechner](/de/rechner/budgetrechner) und legen Sie Spitzenquartale gezielt über den [401(k)-Wachstumsrechner](/de/rechner/401k-wachstumsrechner), [Spar-Rechner](/de/rechner/spar-rechner) und [Nettovermögen-Rechner](/de/rechner/nettovermoegen-rechner) an.

## Häufig Gestellte Fragen

### Was unterscheidet eine progressive Staffelprovision von einer rückwirkenden Kliff-Staffel?

Bei einer progressiven Staffel gilt jeder höhere Provisionssatz nur für den Umsatz innerhalb der jeweiligen Quotenstufe—analog zu Einkommensteuerstufen. Eine rückwirkende Kliff-Staffel hebt dagegen den Satz ab dem ersten Euro an. Bei `115%` Zielerreichung im EU-B2B-Modell (`EUR 690.000` auf `EUR 600.000` Quote mit `5/8/12/16%`) zahlt die progressive Staffel `EUR 49.800` statt `EUR 82.800`.

### Wie funktionieren OTE-Zielgehalt und Quoten-Akzeleratoren im B2B-Vertrieb 2026?

OTE (On-Target Earnings) vereint Fixgehalt und variable Provision bei exakt `100%` Zielerreichung. Bei `EUR 65.000` Fixum und `EUR 39.000` Zielprovision auf `EUR 600.000` Quote liegt das Ziel-OTE bei `EUR 104.000`. Über `100%` belohnen Akzeleratoren (`12%` und `16%`) Übererfüllung deutlich stärker als lineare Modelle.

### Wie unterscheidet sich ein verrechenbarer Provisionsvorschuss von einer Garantie?

Ein verrechenbarer Vorschuss (Recoverable Draw) ist ein Vorgriff auf künftige Provisionen. Verdient ein Vertriebler nur `USD 10.800` Provision gegen `USD 15.000` verrechenbaren Vorschuss, erhält er zwar `USD 15.000` Liquidität, trägt jedoch `USD 4.200` Minus in die nächste Periode vor. Ein garantierter Vorschuss entfällt ohne Rückforderung.

### Wie werden Provisionen 2026 steuerlich in Deutschland und den USA behandelt?

In Deutschland unterliegen Verkaufsprovisionen als laufender oder sonstiger Arbeitslohn der vollen Lohnsteuer und Sozialversicherung (z. B. `35%` Abzüge auf `EUR 49.800` = `EUR 32.370` netto). In den USA greift 2026 die pauschale IRS-Quellensteuer von `22%` bis `USD 1.000.000` und `37%` darüber.

### Wie berechnet man den Makler-Split bei Immobilienprovisionen inklusive Büroanteil?

Bei einem deutschen Immobilienverkauf über `EUR 420.000` mit `3,57%` Verkäufer-Courtage (`EUR 14.994` Brutto-Provision) verbleiben nach `5%` Franchise-Gebühr (`EUR 749,70`), einem `75/25`-Büro-Split (`EUR 3.561,07` Büroanteil) und `EUR 350` Abwicklungspauschale genau `EUR 10.333,22` vor Steuern beim Makler.

### Warum stellen Unternehmen von Umsatzprovision auf Deckungsbeitrags-Provision um?

Umsatzprovisionen belohnen hohe Rabatte auf Kosten der Unternehmensmarge. Bei `USD 100.000` Listenpreis und `55%` Wareneinsatz drückt ein Rabatt von `15%` den Deckungsbeitrag um ein Drittel auf `USD 30.000`. Eine `8%`-Umsatzprovision kostet noch `USD 6.800` (`22,7%` des DB), während `20%` DB-Provision fair auf `USD 6.000` sinken.

### Wie errechnet man rückwärts den nötigen Zielumsatz für eine Wunschprovision?

Füllen Sie die progressiven Quotenstufen nacheinander auf und teilen Sie die verbleibende Wunschprovision durch den aktiven Grenz-Provisionssatz. Im EU-B2B-Plan (`EUR 600.000` Quote, `5/8/12/16%`) erfordert eine Zielprovision von `EUR 60.000` exakt `EUR 768.750` Abschlussumsatz.

### Wie sollten Co-Seller- oder Tippgeber-Splits vertraglich geregelt werden?

Legen Sie klar fest, ob der Partner-Anteil auf die Brutto-Provision oder den Netto-Betrag nach Abzug von Büro- und Rabattkosten berechnet wird. Bei `USD 6.800` Provision und `30%` Partner-Split erhält der Lead-Verkäufer `USD 4.760` und der Partner `USD 2.040`.
