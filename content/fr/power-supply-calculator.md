---
title: "Calculateur d’Alimentation PC (PSU)"
description: "Calculez la puissance d’alimentation PC (PSU) pour RTX 5090/5080, RX 9070 XT et Ryzen 9000 : pics ATX 3.1, courbe 80 PLUS, charges CC/LED, moteurs et onduleur UPS."
metaTitle: "Calculateur d’Alimentation PC (PSU) — Wattage ATX 3.1"
metaDescription: "Calculateur gratuit d’alimentation PC (PSU) pour RTX 5090/5080, RX 9070 XT et Ryzen 9000. Calculez les watts ATX 3.1, rendement 80 PLUS, LED et onduleur."
metaKeywords: "calculateur alimentation pc, calculateur psu, puissance alimentation pc, wattage psu, alimentation atx 3.1, rtx 5090 psu, rtx 5080 psu, calculateur onduleur va"
features:
  - "Catalogue PC 2026 avec GPU NVIDIA RTX 50/40/30, AMD RX 9000/7000, Ryzen 9000/7000 et Intel Core Ultra 200S/14e gén. basés sur la puissance boost réelle (PPT/PL2)"
  - "Modélisation des pics transitoires ATX 3.1 / PCIe 5.1, détection du connecteur natif 12V-2x6, ampérage du rail +12V et paliers commerciaux (450W–1600W)"
  - "Courbe interactive de rendement 80 PLUS (White à Titanium) positionnant votre configuration dans la zone optimale 40 %–70 %"
  - "Dimensionnement CC/CA simple et multi-charges avec rendement des convertisseurs buck/boost et pics d’appel au démarrage"
  - "Outil dédié aux rubans LED (5V/12V/24V avec alerte chute de tension) et au courant d’appel (inrush) des moteurs et pompes"
  - "Calculateur d’onduleur (VA) et d’autonomie batterie AGM / LiFePO4 / Li-Ion avec capacité Ah requise"
useCases:
  - "Joueurs et créateurs choisissant une alimentation ATX 3.1 pour RTX 5090, RTX 5080, RX 9070 XT ou station IA bi-GPU"
  - "Administrateurs serveur dimensionnant une redondance N+1 / 2N, la dissipation thermique (BTU/h) et un onduleur"
  - "Électroniciens et makers dimensionnant des blocs 5V, 12V, 24V et 48V pour rubans LED, moteurs, Raspberry Pi et vidéosurveillance"
  - "Techniciens estimant la puissance VA d’un onduleur et les Ah de batterie nécessaires à une coupure secteur"
howToSteps:
  - "Choisissez le mode : PC & Workstation, Charge CC/CA, Multi-Charges CC, LED & Moteur, ou Onduleur & Batterie."
  - "En mode PC, sélectionnez votre GPU, CPU, overclocking, carte mère, RAM, SSD NVMe/SATA, refroidissement et ventilateurs — ou utilisez un profil 2026."
  - "Réglez la marge de sécurité (25 %–30 % recommandés) et la certification 80 PLUS."
  - "Consultez la puissance PSU recommandée, la norme ATX 3.1 / câble 12V-2x6, le courant +12V et votre point sur la courbe 80 PLUS."
  - "Copiez la fiche technique, partagez le lien de configuration ou imprimez le PDF."
faqs:
  - question: "Comment calculer la puissance d’alimentation (PSU) nécessaire pour un PC gamer ?"
    answer: "Additionnez la puissance boost maximale du CPU (PPT/PL2), le TGP de la carte graphique et 90W à 150W pour la carte mère, la RAM, les SSD NVMe, le watercooling AIO et les ventilateurs. Multipliez par 1,25 à 1,35 (marge de 25 %–35 %) puis arrondissez au palier commercial supérieur (750W, 850W, 1000W ou 1200W)."
  - question: "Quelle alimentation choisir pour une RTX 5090, RTX 5080 ou RX 9070 XT ?"
    answer: "Une RTX 5090 (575W TGP, pics jusqu’à ~900W) avec un Ryzen 9 ou Core Ultra 9 requiert idéalement 1200W à 1600W ATX 3.1 (1000W strict minimum). Une RTX 5080 (360W) s’associe à 850W–1000W ATX 3.1 et une AMD RX 9070 XT (304W) à 750W–850W."
  - question: "Pourquoi la norme ATX 3.1 avec câble 12V-2x6 est-elle essentielle ?"
    answer: "Les alimentations ATX 3.1 encaissent des excursions de puissance de 200 % pendant 100 µs sans coupure OCP. Le connecteur 12V-2x6 remplace le 12VHPWR avec des broches de détection raccourcies pour sécuriser la délivrance continue jusqu’à 600W."
  - question: "Quelle est la zone optimale 80 PLUS et une alimentation surdimensionnée consomme-t-elle plus ?"
    answer: "Le rendement maximal et le silence optimal se situent entre 40 % et 70 % de charge. Un bloc plus puissant ne consomme pas davantage en charge — les composants ne tirent que le courant nécessaire — avec une légère baisse de rendement uniquement sous 10 % au repos."
  - question: "Pourquoi l’ampérage du rail +12V compte-t-il plus que la puissance totale ?"
    answer: "Plus de 90 % de la consommation d’un PC moderne (CPU, GPU, pompe AIO, ventilateurs) passe par le rail +12V (I = P / 12V). Une bonne alimentation fournit quasiment 100 % de sa puissance nominale sur ce rail."
  - question: "Comment dimensionner une alimentation pour rubans LED 12V/24V ou moteurs CC ?"
    answer: "Pour un ruban LED, multipliez la longueur (m) par W/m puis ajoutez 25 % de marge (alimentez aux deux extrémités au-delà de 5m en 12V ou 10m en 24V). Pour un moteur CC, prévoyez un appel de courant au démarrage de 3× à 6×."
  - question: "Comment convertir les Watts en VA d’onduleur et calculer l’autonomie batterie ?"
    answer: "Divisez la charge protégée (avec marge) par le facteur de puissance de l’onduleur (0,7–0,9) : VA = W / PF. L’autonomie (heures) vaut (V × Ah × DoD × Rendement) / Charge W (DoD 50 % en AGM, 85 % en LiFePO4)."
  - question: "Peut-on alimenter des appareils 5V et 12V avec un seul bloc 12V ?"
    answer: "Oui, via un convertisseur abaisseur DC-DC (buck ~90 %). Ne branchez jamais du 5V directement sur du 12V. Sur le bus 12V, la charge 5V consomme P_5V / (12V × 0,90) ampères."
---

# Guide de Dimensionnement d’Alimentation (PSU) : PC ATX 3.1, 80 PLUS, CC & Onduleur

Bien dimensionner son bloc d’alimentation (PSU) protège vos composants contre les coupures OCP lors des pics de charge, limite l’échauffement et maintient le ventilateur silencieux dans la plage de rendement optimal.

## 1. Puissance Réelle PC : Boost PPT/PL2 & Pics Transitoires ATX 3.1

Les processeurs récents dépassent fortement leur TDP de base en charge multi-cœurs (`230W` PPT pour un Ryzen 9 9950X, `250W` MTP pour un Core Ultra 9 285K), tandis que les GPU génèrent des pics transitoires de `1,6×` à `2,0×` leur TGP nominal.

```mermaid
xychart-beta
    title "GPU 2026 : TGP Continu vs Pic Transitoire (Watts)"
    x-axis ["RTX 5070", "RX 9070 XT", "RTX 5080", "RTX 4090", "RTX 5090"]
    y-axis "Puissance (W)" 0 --> 1000
    bar [250, 304, 360, 450, 575]
    line [438, 608, 666, 743, 903]
```

## 2. Conversion Secteur CA/CC, Rendement 80 PLUS et Pertes Thermiques

$$P_{\text{secteur CA}} = \frac{P_{\text{charge CC}}}{\eta}, \qquad P_{\text{chaleur}} = P_{\text{secteur CA}} - P_{\text{charge CC}}$$

```mermaid
flowchart LR
    A["Prise Secteur CA<br/>667 W"] --> B{"PSU 80 PLUS Gold<br/>90 % Rendement"}
    B --> C["Chaleur Dissipée<br/>67 W (229 BTU/h)"]
    B --> D["Sortie CC Régulée<br/>600 W (+12V / +5V)"]
    D --> E(("Composants PC<br/>CPU + GPU"))
    style B fill:#518231,stroke:#365314,color:#fff
    style C fill:#ef4444,stroke:#991b1b,color:#fff
```

## 3. Charges CC, Rubans LED, Moteurs & Autonomie Onduleur

- **Bus CC mixtes :** Lorsqu’un convertisseur buck abaisse `12V` vers `5V` ($\eta \approx 90\%$), le courant réel tiré sur le bus `12V` vaut $I_{\text{bus}} = P_{\text{5V}} / (12 \times 0,90)$.
- **Rubans LED & Moteurs :** Ajoutez `25 %` de réserve sur les rubans LED (double alimentation au-delà de `5 m` en `12V`) et intégrez un facteur d’appel de `3×–6×` pour les moteurs inductifs.
- **Onduleurs (UPS) :** Calculez la puissance apparente en $\text{VA} = W / \text{PF}$ et respectez la profondeur de décharge (DoD) : `50 %` pour AGM et `85 %` pour LiFePO4.
