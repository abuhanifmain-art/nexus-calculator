---
title: "Calculateur de Temps"
metaTitle: "Calculateur de Temps — Additionner & Soustraire Heures"
description: "Calculez l'écart entre deux horaires (passage à minuit et pause), additionnez/soustrayez jusqu'à 20 durées (j/h/min/s), projetez une heure et convertissez en heures décimales."
metaDescription: "Calculez l'écart entre deux horaires (minuit & pause), additionnez ou soustrayez plusieurs durées (j/h/min/s), projetez une heure et convertissez en décimal."
metaKeywords: "calculateur de temps, additionner des heures, soustraire des heures et minutes, calculer une durée, temps écoulé, conversion heures décimales, centièmes d'heure"
features:
  - "Écart entre deux horaires (avec secondes), passage à minuit automatique (+1 jour), déduction optionnelle de pause et conversion directe en heures décimales et centièmes d'heure"
  - "Journal multi-lignes pour additionner ou soustraire de 2 à 20 durées (jours, heures, minutes, secondes) sans erreur de retenue base 60"
  - "Mode Horloge ± Durée : ajoutez ou retranchez une durée à un horaire pour obtenir l'heure exacte (24 h & 12 h AM/PM) et le décalage de jours"
  - "Multiplication / division de durées et convertisseur instantané HH:MM:SS ↔ Heures Décimales ↔ Minutes ↔ Secondes ↔ Minutes Industrielles"
useCases:
  - "Calculer un temps de travail effectif (y compris poste de nuit 22:40 → 06:15) après déduction de la pause déjeuner"
  - "Additionner plusieurs séquences vidéo, relevés d'heures ou temps de trajet en une seule saisie multi-lignes"
  - "Déterminer l'heure exacte de fin d'une garde, d'une cuisson ou d'un vol en ajoutant une durée à l'heure de départ"
  - "Convertir exactement des heures et minutes en heures décimales (centièmes) pour la paie et la facturation"
howToSteps:
  - "Choisissez l'un des 4 onglets : Temps Écoulé, Ajouter/Soustraire Heures, Horloge ± Durée ou Multiplier / Décimal."
  - "Dans Temps Écoulé, indiquez début, fin et pause optionnelle : le résultat s'affiche instantanément avec gestion de minuit et heures décimales."
  - "Dans Ajouter/Soustraire Heures, ajoutez jusqu'à 20 lignes avec sélecteur individuel + ou −."
  - "Utilisez Horloge ± Durée pour projeter un horaire ou Multiplier / Décimal pour diviser une durée et convertir en centièmes d'heure."
faqs:
  - question: "Comment convertir des heures et minutes en heures décimales pour la paie ?"
    answer: "Divisez les minutes par 60 (et les secondes par 3 600) puis ajoutez aux heures entières : H_déc = h + (m / 60) + (s / 3 600). Par exemple, 7 h 45 équivaut exactement à 7,75 heures décimales (775 minutes industrielles), et jamais à 7,45."
  - question: "Comment le calculateur gère-t-il un horaire qui franchit minuit ?"
    answer: "Lorsque l'heure de fin est antérieure à l'heure de début (ex. poste de nuit 22 h 40 à 06 h 15), l'algorithme ajoute automatiquement 24 heures (86 400 secondes) et renvoie exactement 7 h 35 min (7,58 h décimales)."
  - question: "Pourquoi additionner 1 h 45 et 1 h 35 sur une calculatrice classique donne-t-il un résultat faux ?"
    answer: "Une calculatrice ordinaire opère en base 10 (1,45 + 1,35 = 2,80). Le temps obéit au système sexagésimal base 60 : 45 min + 35 min = 80 min = 1 h 20 min, soit un total exact de 3 h 20 min (3,33 heures décimales)."
  - question: "Peut-on additionner ou soustraire plus de deux durées à la fois ?"
    answer: "Oui. Le mode Ajouter/Soustraire Heures accepte jusqu'à 20 lignes indépendantes, chacune réglable sur Ajouter (+) ou Soustraire (−), idéal pour les feuilles d'heures ou le montage audio/vidéo."
  - question: "Comment ajouter ou retrancher une durée à une heure précise d'horloge ?"
    answer: "Ouvrez l'onglet Horloge ± Durée, saisissez l'horaire initial (ex. 22:00), choisissez + ou − et entrez jours, heures, minutes et secondes : vous obtenez l'horaire final en format 24 h et 12 h AM/PM ainsi que le décalage de jours (+1 Jour)."
  - question: "Comment diviser un temps total pour calculer une allure ou un temps moyen ?"
    answer: "Dans l'onglet Multiplier / Décimal, saisissez la durée globale (ex. 3 h 30 min), choisissez Diviser (÷) et entrez le nombre d'unités (ex. 42,195 km ou 26,2 miles) pour obtenir le temps exact par unité."
  - question: "Comment calculer la durée réelle d'un vol international entre fuseaux horaires ?"
    answer: "Convertissez d'abord l'heure locale de départ et l'heure locale d'arrivée en Temps Universel Coordonné (UTC) avant de calculer la différence, afin d'éliminer le décalage horaire entre les deux villes."
  - question: "Le calculateur tient-il compte des nuits de changement d'heure (été/hiver) ?"
    answer: "Le calcul d'horaires suppose une journée civile uniforme de 24 heures. Lors des deux nuits annuelles de changement d'heure (23 h au passage à l'heure d'été, 25 h en hiver), ajustez le résultat d'une heure."
---

Additionner des relevés d'heures, calculer un poste de nuit franchissant minuit, projeter une heure de fin ou convertir en centièmes d'heure pour la paie repose sur l'**arithmétique sexagésimale** (base 60 pour minutes/secondes, base 24 pour les heures).

Notre **Calculateur de Temps** regroupe **quatre modes temps réel** : **Écart d'Horaires** (secondes, minuit et pause), **Addition/Soustraction Multi-Lignes** (jusqu'à 20 durées), **Horloge ± Durée** et **Multiplication/Division + Convertisseur Décimal & Centièmes**.

## Formules Exactes de l'Arithmétique Temporelle

$$S_{\text{brut}} = \begin{cases} S_2 - S_1 & \text{si } S_2 \ge S_1 \\ (S_2 + 86\,400) - S_1 & \text{si } S_2 < S_1 \end{cases}, \qquad S_{\text{net}} = \max(0,\; S_{\text{brut}} - 60\,B)$$

$$S_{\text{total}} = \sum_{i=1}^{n} (\pm 1)_i \cdot (86\,400\,j_i + 3\,600\,h_i + 60\,m_i + s_i), \qquad H_{\text{déc}} = \frac{S_{\text{total}}}{3\,600}$$

## Table de Conversion : Minutes en Heures Décimales & Centièmes

| Durée (`h:min`) | Minutes | Secondes | Heures Décimales | Minutes Industrielles |
| :--- | :--- | :--- | :--- | :--- |
| **0 h 06 min** | `6 min` | `360 s` | **`0,1000 h`** | `10,0 IM` |
| **0 h 15 min** | `15 min` | `900 s` | **`0,2500 h`** | `25,0 IM` |
| **0 h 30 min** | `30 min` | `1 800 s` | **`0,5000 h`** | `50,0 IM` |
| **0 h 45 min** | `45 min` | `2 700 s` | **`0,7500 h`** | `75,0 IM` |
| **7 h 45 min** | `465 min` | `27 900 s` | **`7,7500 h`** | `775,0 IM` |
| **24 h 00 min** | `1 440 min` | `86 400 s` | **`24,0000 h`** | `2 400,0 IM` |

## Bonnes Pratiques & Outils Complémentaires

* **Ne confondez jamais `7 h 30` et `7,30 h` :** `7 h 30` vaut `7,50 h` décimales (`7,30 h` équivaut à `7 h 18 min`).
* **Outils associés :** gérez vos feuilles de paie avec le [Calculateur d'Heures](/fr/calculatrices/calculateur-d-heures), comptez des jours calendaires dans le [Calculateur de Date](/fr/calculatrices/calculateur-de-date) ou convertissez des unités avec le [Convertisseur d'Unités](/fr/calculatrices/convertisseur-d-unites).
