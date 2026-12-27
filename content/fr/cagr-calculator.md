---
title: "Calculateur de TCAC / CAGR (Taux de Croissance Annuel Composé) — 2026"
metaTitle: "Calculateur TCAC / CAGR 2026 : Rendement Réel"
description: "Calculez gratuitement le TCAC (CAGR) nominal, réel (inflation) et net d’impôt 2026, temps de doublement, coût de volatilité, solver inversé, 5 indices et CSV."
metaDescription: "Calculez gratuitement le TCAC (CAGR) nominal, réel (inflation) et net d’impôt 2026, temps de doublement, coût de volatilité, solver inversé, 5 indices et CSV."
metaKeywords: "calculateur cagr 2026, calculateur tcac, taux de croissance annuel compose, tcac reel inflation, cout volatilite moyenne geometrique"
lastUpdated: "2026-12-25"
faqs:
  - question: "Quelle est la formule exacte du TCAC (CAGR) et du TCAC Réel (Fisher) ?"
    answer: "Le TCAC nominal vaut (Valeur Finale / Valeur Initiale)^(1 / n) moins 1, où n est la durée en années. Pour mesurer le gain réel de pouvoir d'achat, l'équation exacte de Fisher divise (1 + TCAC nominal) par (1 + inflation annuelle) puis retranche 1. Un TCAC nominal de 8,50% avec 2,0% d'inflation correspond à 6,37% de TCAC réel."
  - question: "Pourquoi le TCAC géométrique est-il toujours inférieur à la moyenne arithmétique (Coût de Volatilité) ?"
    answer: "La capitalisation est multiplicative : une baisse de 20% nécessite un rebond de 25% pour revenir à l'équilibre. Sur notre séquence type de 5 ans (+25%, -20%, +25%, +28%, +25%), la moyenne arithmétique atteint 16,60% alors que le TCAC géométrique réel n'est que de 14,87%, soit un coût de volatilité de -1,73% (écart-type de 20,5%)."
  - question: "Quel est l'impact du PEA (17,2%) ou du PFU (30%) sur le TCAC net d'impôt en France 2026 ?"
    answer: "Sur un PEA détenu plus de 5 ans, seuls les prélèvements sociaux (17,2%) s'appliquent sur la plus-value à la sortie. Passer de 100 000 € à 226 098 € sur 10 ans (8,50% nominal) entraîne 21 689 € de prélèvements, laissant 204 409 € nets — un TCAC net d'impôt de 7,41% et réel net de 5,31%. Sur CTO au PFU (30%), l'impôt monte à 37 829 €."
  - question: "La Règle de 72 est-elle fiable par rapport au temps de doublement logarithmique exact ?"
    answer: "Le temps exact de doublement vaut ln(2) / ln(1 + TCAC). À 8,50% de TCAC, le doublement exact demande 8,50 ans contre 8,47 ans avec la Règle de 72 (écart infime de 0,03 an). Au-delà de 20%, la Règle de 72 sous-estime la durée réelle : notre outil affiche les deux valeurs."
  - question: "Comment calculer un TCAC entre deux dates calendaires précises ?"
    answer: "Basculez sur le mode dates exactes pour calculer le nombre réel de jours divisé par 365,25. Par exemple, du 15/01/2021 au 15/07/2026 représente 2 007 jours soit 5,495 ans, évitant tout biais d'arrondi sur vos relevés de PEA, assurance-vie ou KPI SaaS."
  - question: "À quoi servent les trois solveurs inversés de TCAC ?"
    answer: "Ils permettent d'estimer le capital final projeté, le capital initial requis aujourd'hui (221 143 € à 8,50% pour atteindre 500 000 € en 10 ans), ou le nombre exact d'années nécessaires pour atteindre votre cible (19,73 ans de 100 000 € à 500 000 € à 8,50%)."
  - question: "Quelle différence entre TCAC (CAGR), ROI et TRI (IRR) ?"
    answer: "Le ROI exprime la performance cumulée totale sans intégrer le temps (+126,1% sur 10 ans). Le TCAC annualise un placement unique du début à la fin. Le TRI (Taux de Rendement Interne) est indispensable dès qu'il y a des versements programmés ou retraits intermédiaires."
  - question: "Que donne le TCAC en cas de perte totale (-100%) ?"
    answer: "Lorsque la valeur finale tombe à 0 € pour une mise initiale positive, le TCAC géométrique exact est de -100,00%, reflétant la perte totale du capital sans plancher artificiel."
---

## Comment fonctionne le Calculateur de TCAC / CAGR 2026

Le **Taux de Croissance Annuel Composé (TCAC)** — appelé **CAGR** (*Compound Annual Growth Rate*) en finance internationale — mesure le taux de croissance annuel lissé permettant de passer d'une valeur initiale à une valeur finale sur un horizon donné. Il constitue la métrique de référence pour comparer un ETF MSCI World, un portefeuille actions PEA ou la croissance d'un chiffre d'affaires sur des durées différentes.

Ce **Calculateur TCAC / CAGR 2026** réunit quatre modules experts : **TCAC Nominal, Réel (Équation de Fisher) et Net d'Impôt**, **durée par dates calendaires exactes** (`jours / 365,25`), **Solveurs Inversés** (capital futur, mise requise, années jusqu'à la cible), **Analyse du Coût de Volatilité** (moyenne arithmétique vs. géométrique), **5 indices de référence** et **export CSV**.

### Formules Exactes : TCAC Nominal, Réel (Fisher) et Net d'Impôt

Pour un capital initial `V_0`, une valeur finale `V_n`, une durée `n` en années, une inflation annuelle `i` et un taux d'imposition sur la plus-value `tau` :

$$\text{TCAC}_{\text{nom}} = \left(\frac{V_n}{V_0}\right)^{\!\frac{1}{n}} - 1, \qquad \text{TCAC}_{\text{réel}} = \frac{1 + \text{TCAC}_{\text{nom}}}{1 + i} - 1, \qquad \text{TCAC}_{\text{net}} = \left(\frac{V_n - \tau\max(0,\,V_n - V_0)}{V_0}\right)^{\!\frac{1}{n}} - 1$$

Complétez votre analyse de performance avec notre [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi), notre [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes) et notre [Calculatrice TRI (IRR)](/fr/calculatrices/calculatrice-tri) en cas de flux multiples.

---

## Exemple Chiffré France 2026 (`100 000 €` à `226 098 €` sur 10 Ans en PEA)

Avec notre **profil France 2026** — un ETF actions monde passant de `100 000 €` à `226 098 €` sur `10` ans, `2,0%` d'inflation cible BCE et `17,2%` de prélèvements sociaux sur **PEA de plus de 5 ans** :

| Indicateur de Performance | Taux Annualisé | Capital Final | Lecture Patrimoniale |
| :--- | :---: | :---: | :--- |
| **TCAC Nominal** | **`8,50%`** | **`226 098 €`** | Multiple `2,26×` (`+126,1%` cumulés) |
| **TCAC Net d'Impôt (`17,2%` PEA)** | **`7,41%`** | **`204 409 €`** | `21 689 €` de prélèvements (`−1,09%` d'écart fiscal) |
| **TCAC Réel (Fisher, `2,0%` IPC)** | **`6,37%`** | **`185 479 €`** | Pouvoir d'achat en euros constants d'aujourd'hui |
| **TCAC Réel Net d'Impôt** | **`5,31%`** | **`167 687 €`** | Enrichissement net disponible réel |
| **Temps Exact de Doublement** | **`8,50 ans`** | `2,00×` | Règle de 72 : `8,47 ans` |

Pour viser **`500 000 €`** à `8,50%` de TCAC, le **Calcul Inversé** indique soit **`19,73 ans`** en partant de `100 000 €`, soit **`221 143 €`** à placer dès aujourd'hui sur `10` ans. Simulez vos versements mensuels avec notre [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), notre [Calculatrice FIRE Retraite Anticipée](/fr/calculatrices/calculatrice-fire-retraite-anticipee) et notre [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite).

---

## Moyenne Arithmétique vs. TCAC Géométrique (Le Coût de Volatilité)

Confondre la **moyenne arithmétique** des rendements annuels avec le **TCAC géométrique** surestime systématiquement le patrimoine final. Parce qu'une perte de `20%` demande un gain de `25%` pour être effacée, la variance réduit la capitalisation selon l'approximation `TCAC ≈ Moyenne − (σ² / 2)`.

Sur notre séquence de **5 ans** (`+25%`, `−20%`, `+25%`, `+28%`, `+25%`) avec `100 000 €` investis :

| Indicateur de Séquence | Valeur | Effet sur la Capitalisation |
| :--- | :---: | :--- |
| **Moyenne Arithmétique** | `16,60%` | Somme divisée par `5` — surestime la performance réelle |
| **TCAC Géométrique Exact** | **`14,87%`** | Taux réel menant `100 000 €` à `200 000 €` (`2,00×`) |
| **Coût de Volatilité (Drag)** | **`−1,73%`** | Érosion annuelle due à `20,5%` d'écart-type |
| **Perte Maximale (Drawdown)** | **`−20,0%`** | Creux de l'Année 2 de `125 000 €` à `100 000 €` |

Anticipez le risque de séquence en phase de rente grâce à notre [Calculateur de Rente](/fr/calculatrices/calculateur-rente), notre [Calculateur 401(k)](/fr/calculatrices/calculateur-401k) et notre [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira).

---

## Matrice Comparative de 5 Classes d'Actifs (`100 000 €` sur 10 Ans)

Comparez la capitalisation de `100 000 €` sur `10` ans (avec `2,0%` d'inflation annuelle) à travers cinq grandes classes d'actifs :

| Actif / Indice de Référence | TCAC Nominal | Capital Nominal (10 Ans) | Capital Réel (Auj.) | Multiple |
| :--- | :---: | :---: | :---: | :---: |
| **Livrets / Fonds Monétaire** | `3,5%` | `141 060 €` | `115 718 €` | `1,41×` |
| **Obligations Agrégées** | `4,5%` | `155 297 €` | `127 398 €` | `1,55×` |
| **ETF MSCI World** | `8,5%` | `226 098 €` | `185 479 €` | `2,26×` |
| **S&P 500 Historique** | `10,0%` | `259 374 €` | `212 777 €` | `2,59×` |
| **ARR SaaS Top Quartile** | `25,0%` | `931 323 €` | `764 009 €` | `9,31×` |

Mesurez l'érosion monétaire avec notre [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation), comparez les placements sécurisés via notre [Calculateur de Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot), notre [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) et notre [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple), ou actualisez vos flux avec notre [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), notre [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future) et notre [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet).

Dirigeants et investisseurs immobiliers peuvent également croiser le TCAC avec notre [Calculatrice de Marge](/fr/calculatrices/calculatrice-de-marge), notre [Calculateur de Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite), notre [Calculateur d'Amortissement](/fr/calculatrices/calculateur-amortissement), notre [Calculateur de Propriété Locative](/fr/calculatrices/calculateur-propriete-locative), notre [Calculateur Louer vs. Acheter](/fr/calculatrices/calculateur-louer-vs-acheter) et notre [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

---

## Foire Aux Questions

### Quelle est la formule exacte du TCAC (CAGR) et du TCAC Réel (Fisher) ?

Le TCAC nominal vaut `(Valeur Finale / Valeur Initiale)^(1 / n) − 1`, où `n` est la durée en années. Pour mesurer le gain réel de pouvoir d'achat, l'équation exacte de Fisher divise `(1 + TCAC nominal)` par `(1 + inflation annuelle)` puis retranche `1`. Un TCAC nominal de `8,50%` avec `2,0%` d'inflation correspond à **`6,37%` de TCAC réel**.

### Pourquoi le TCAC géométrique est-il toujours inférieur à la moyenne arithmétique (Coût de Volatilité) ?

La capitalisation est multiplicative : une baisse de `20%` nécessite un rebond de `25%` pour revenir à l'équilibre. Sur notre séquence type de `5` ans (`+25%, −20%, +25%, +28%, +25%`), la moyenne arithmétique atteint `16,60%` alors que le TCAC géométrique réel n'est que de **`14,87%`**, soit un **coût de volatilité de `−1,73%`** (écart-type de `20,5%`).

### Quel est l'impact du PEA (17,2%) ou du PFU (30%) sur le TCAC net d'impôt en France 2026 ?

Sur un PEA détenu plus de `5` ans, seuls les prélèvements sociaux (`17,2%`) s'appliquent sur la plus-value à la sortie. Passer de `100 000 €` à `226 098 €` sur `10` ans (`8,50%` nominal) entraîne `21 689 €` de prélèvements, laissant `204 409 €` nets — un **TCAC net d'impôt de `7,41%`** et **réel net de `5,31%`**. Sur CTO au PFU (`30%`), l'impôt monte à `37 829 €`.

### La Règle de 72 est-elle fiable par rapport au temps de doublement logarithmique exact ?

Le temps exact de doublement vaut `ln(2) / ln(1 + TCAC)`. À `8,50%` de TCAC, le doublement exact demande **`8,50 ans`** contre `8,47 ans` avec la Règle de 72 (écart infime de `0,03` an). Au-delà de `20%`, la Règle de 72 sous-estime la durée réelle : notre outil affiche les deux valeurs.

### Comment calculer un TCAC entre deux dates calendaires précises ?

Basculez sur le mode dates exactes pour calculer le nombre réel de jours divisé par `365,25`. Par exemple, du `15/01/2021` au `15/07/2026` représente `2 007` jours soit **`5,495 ans`**, évitant tout biais d'arrondi sur vos relevés de PEA, assurance-vie ou KPI SaaS.

### À quoi servent les trois solveurs inversés de TCAC ?

Ils permettent d'estimer le capital final projeté, le capital initial requis aujourd'hui (**`221 143 €`** à `8,50%` pour atteindre `500 000 €` en `10` ans), ou le nombre exact d'années nécessaires pour atteindre votre cible (**`19,73 ans`** de `100 000 €` à `500 000 €` à `8,50%`).

### Quelle différence entre TCAC (CAGR), ROI et TRI (IRR) ?

Le ROI exprime la performance cumulée totale sans intégrer le temps (`+126,1%` sur `10` ans). Le TCAC annualise un placement unique du début à la fin. Le TRI (Taux de Rendement Interne) est indispensable dès qu'il y a des versements programmés ou retraits intermédiaires.

### Que donne le TCAC en cas de perte totale (-100%) ?

Lorsque la valeur finale tombe à `0 €` pour une mise initiale positive, le TCAC géométrique exact est de **`−100,00%`**, reflétant la perte totale du capital sans plancher artificiel.
