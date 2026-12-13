---
title: "Netzteil-Rechner (PSU-Wattzahl)"
description: "PC-Netzteil-Rechner für RTX 5090/5080, RX 9070 XT & Ryzen 9000: ATX-3.1-Lastspitzen, 80-PLUS-Effizienzkurve, DC-/LED-Lasten, Einschaltstrom und USV-Laufzeit."
metaTitle: "Netzteil-Rechner (PSU) — PC Wattzahl & ATX 3.1 Planer"
metaDescription: "Kostenloser PC-Netzteil-Rechner (PSU) für RTX 5090/5080, RX 9070 XT & Ryzen 9000. Berechne ATX 3.1 Wattzahl, 80 PLUS Effizienz, DC/LED-Lasten und USV-VA."
metaKeywords: "netzteil rechner, psu rechner, pc netzteil rechner, wattzahl rechner pc, atx 3.1 netzteil, rtx 5090 netzteil, rtx 5080 netzteil, usv va rechner"
features:
  - "2026 PC-Hardware-Datenbank mit NVIDIA RTX 50/40/30, AMD RX 9000/7000, Ryzen 9000/7000 & Intel Core Ultra 200S/14. Gen. mit realer Peak-Boost-Leistung (PPT/PL2)"
  - "ATX-3.1- / PCIe-5.1-Lastspitzenmodell, native 12V-2x6-Kabelerkennung, +12V-Schienenstrom und automatische Rundung auf Handelsgrößen (450W–1600W)"
  - "Interaktive 80-PLUS-Effizienzkurve (White bis Titanium) mit Markierung Ihres exakten Arbeitspunkts im optimalen 40%–70%-Lastbereich"
  - "Einzel-DC/AC- und Multi-Last-Dimensionierung mit DC-DC-Wandlerverlusten bei Mischspannungen und Anlaufstrom-Faktoren"
  - "LED-Streifen-Rechner (5V/12V/24V inkl. Spannungsabfall-Warnung) und Motor-/Pumpen-Einschaltstrom-Rechner"
  - "USV-Scheinleistungsrechner (VA) und Batterie-Backup-Laufzeit für AGM, LiFePO4 und Li-Ion inkl. benötigter Ah-Kapazität"
useCases:
  - "PC-Gamer und Workstation-Bauer bei der Auswahl von ATX-3.1-Netzteilen für RTX 5090, RTX 5080, RX 9070 XT oder Dual-GPU-Systeme"
  - "Server-Administratoren für N+1- / 2N-Redundanz, Abwärme (BTU/h) und USV-Absicherung"
  - "Elektroingenieure und Maker für 5V-, 12V-, 24V- und 48V-DC-Netzteile bei LED-Streifen, Motoren, Raspberry Pi und CCTV"
  - "Techniker zur Berechnung von USV-VA-Leistung und Batterie-Amperestunden für geplante Überbrückungszeiten"
howToSteps:
  - "Wählen Sie den Modus: PC & Workstation, Einzel-DC/AC, Multi-Last DC, LED & Motor oder USV & Batterie."
  - "Wählen Sie im PC-Modus GPU, CPU, Übertaktung, Mainboard, RAM, NVMe/SATA-Laufwerke, Kühlung und Lüfter — oder eine 2026-Vorlage."
  - "Stellen Sie Ihre Sicherheitsreserve (empfohlen 25 %–30 %) und die 80-PLUS-Klasse ein."
  - "Prüfen Sie die empfohlene Netzteil-Wattzahl, ATX 3.1 / 12V-2x6-Anforderungen, +12V-Ampere und den Arbeitspunkt auf der 80-PLUS-Kurve."
  - "Kopieren Sie das Datenblatt, teilen Sie den Konfigurations-Link oder drucken Sie den Bericht als PDF."
faqs:
  - question: "Wie berechne ich, wie viel Watt mein PC-Netzteil braucht?"
    answer: "Addieren Sie die reale CPU-Boost-Leistung (PPT/PL2, nicht nur die Basis-TDP), die GPU-TGP und etwa 90W–150W für Mainboard, RAM, NVMe-SSDs, Wasserkühlung und Lüfter. Multiplizieren Sie mit 1,25–1,35 (25 %–35 % Reserve) und wählen Sie die nächste Handelsgröße (750W, 850W, 1000W oder 1200W)."
  - question: "Welches Netzteil brauche ich für eine RTX 5090, RTX 5080 oder RX 9070 XT?"
    answer: "Für eine RTX 5090 (575W TGP, Lastspitzen bis ~900W) mit Ryzen 9 oder Core Ultra 9 empfiehlt sich ein 1200W–1600W ATX-3.1-Netzteil (1000W absolutes Minimum). Eine RTX 5080 (360W) läuft optimal mit 850W–1000W ATX 3.1, eine AMD RX 9070 XT (304W) mit 750W–850W."
  - question: "Warum ist ein ATX-3.1-Netzteil mit 12V-2x6-Kabel wichtig?"
    answer: "ATX-3.1-Netzteile müssen kurze Lastspitzen bis 200 % der Nennleistung (100 µs) abfangen, ohne die OCP-Schutzschaltung auszulösen. Der neue 12V-2x6-Stecker nutzt kürzere Sense-Pins als 12VHPWR und verhindert überhitzte Kontakte bei bis zu 600W."
  - question: "Wo liegt der 80-PLUS-Optimalbereich und verschwendet ein größeres Netzteil Strom?"
    answer: "Der höchste Wirkungsgrad und niedrigste Lüfterpegel liegen zwischen 40 % und 70 % Auslastung. Ein etwas größeres Netzteil verbraucht unter Last nicht mehr Strom — die Komponenten ziehen nur die benötigte Leistung — lediglich im extremen Leerlauf (<10 %) sinkt die Effizienz leicht."
  - question: "Warum ist die +12V-Schiene wichtiger als die Gesamtwattzahl?"
    answer: "Über 90 % der Energie eines modernen PCs (CPU, GPU, Pumpe, Lüfter) stammen aus der +12V-Schiene (I = P / 12V). Hochwertige Netzteile liefern nahezu 100 % ihrer Nennleistung direkt über +12V."
  - question: "Wie dimensioniere ich ein Netzteil für 12V/24V-LED-Streifen oder Gleichstrommotoren?"
    answer: "Bei LED-Streifen multiplizieren Sie Länge (m) × W/m und addieren 25 % Reserve (ab 5 m bei 12V bzw. 10 m bei 24V beidseitig einspeisen). Bei DC-Motoren und Pumpen müssen 3× bis 6× Anlaufstrom-Spitzen berücksichtigt werden."
  - question: "Wie rechne ich Watt in USV-VA um und berechne die Batterielaufzeit?"
    answer: "Teilen Sie die geschützte Last (inkl. Reserve) durch den USV-Leistungsfaktor (0,7–0,9): VA = W / PF. Die Laufzeit (Stunden) beträgt (V × Ah × DoD × Wechselrichter-Effizienz) / Last W (50 % DoD bei AGM, 85 % bei LiFePO4)."
  - question: "Kann ich 5V- und 12V-Geräte an einem gemeinsamen 12V-Netzteil betreiben?"
    answer: "Ja, mithilfe eines DC-DC-Abwärtswandlers (Buck, ~90 % Effizienz). Schließen Sie 5V-Geräte niemals direkt an 12V an. Auf dem 12V-Bus zieht die 5V-Last real P_5V / (12V × 0,90) Ampere."
---

# Leitfaden zur Netzteil-Dimensionierung (PSU): PC ATX 3.1, 80 PLUS, DC & USV

Die präzise Dimensionierung eines Netzteils verhindert plötzliche Abschaltungen durch die Überstromschutzschaltung (OCP), minimiert Abwärme und hält das System im leisesten Effizienzbereich.

## 1. Reale PC-Leistung: CPU-Boost (PPT/PL2) & ATX-3.1-Lastspitzen

Moderne Prozessoren überschreiten ihre Basis-TDP unter Volllast deutlich (`230W` PPT beim Ryzen 9 9950X, `250W` MTP beim Core Ultra 9 285K). Gleichzeitig erzeugen Grafikkarten extrem kurze Lastspitzen vom `1,6-` bis `2,0-Fachen` ihrer Dauer-TGP:

```mermaid
xychart-beta
    title "GPU 2026: Dauer-TGP vs. Transiente Lastspitze (Watt)"
    x-axis ["RTX 5070", "RX 9070 XT", "RTX 5080", "RTX 4090", "RTX 5090"]
    y-axis "Leistung (W)" 0 --> 1000
    bar [250, 304, 360, 450, 575]
    line [438, 608, 666, 743, 903]
```

## 2. AC-DC-Wandlung, 80-PLUS-Effizienz und Abwärme

$$P_{\text{AC Steckdose}} = \frac{P_{\text{DC Last}}}{\eta}, \qquad P_{\text{Abwärme}} = P_{\text{AC Steckdose}} - P_{\text{DC Last}}$$

```mermaid
flowchart LR
    A["AC-Steckdose<br/>667 W"] --> B{"80-PLUS-Gold-PSU<br/>90 % Wirkungsgrad"}
    B --> C["Abwärme<br/>67 W (229 BTU/h)"]
    B --> D["Geregelte DC-Last<br/>600 W (+12V / +5V)"]
    D --> E(("PC-Hardware<br/>CPU + GPU"))
    style B fill:#518231,stroke:#365314,color:#fff
    style C fill:#ef4444,stroke:#991b1b,color:#fff
```

## 3. DC-Netzteile, LED-Streifen, Motoren & USV-Backup

- **Mischspannungs-DC-Busse:** Bei Abwärtswandlung von `12V` auf `5V` ($\eta \approx 90\%$) beträgt der tatsächliche Busstrom $I_{\text{Bus}} = P_{\text{5V}} / (12 \times 0,90)$.
- **LED-Streifen & Motoren:** Planen Sie `25 %` Reserve für LED-Streifen (beidseitige Einspeisung ab `5 m` bei `12V`) und `3×–6×` Einschaltstrom für Gleichstrommotoren ein.
- **USV & Batterien:** Ermitteln Sie die Scheinleistung per $\text{VA} = W / \text{PF}$ und nutzen Sie realistische Entladetiefen (DoD): `50 %` bei AGM/Blei-Gel und `85 %` bei LiFePO4.
