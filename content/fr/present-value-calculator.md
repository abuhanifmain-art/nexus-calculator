---
title: "Calculateur de Valeur Actuelle"
metaTitle: "Calculateur Valeur Actuelle 2026 : VAN, DCF & Taux"
metaDescription: "Calculateur gratuit 2026 de Valeur Actuelle (VA) : actualisez capitaux futurs, annuités, flux DCF/VAN, rente perpétuelle croissante Gordon-Shapiro et CSV."
lastUpdated: "2026-12-25"
faqs:
  - question: "Qu’est-ce que la Valeur Actuelle (VA) en finance ?"
    answer: "La Valeur Actuelle exprime aujourd’hui la valeur d’un capital ou d’une série de flux futurs grâce à un taux d’actualisation (CMPC/WACC ou rendement sans risque). Un montant de 50 000 € reçu dans 10 ans actualisé à 5,0% vaut aujourd’hui 30 696 € (facteur d’actualisation 0,6139)."
  - question: "Quelle est la différence entre Valeur Actuelle (VA) et Valeur Actuelle Nette (VAN) ?"
    answer: "La VA brute additionne uniquement les flux de trésorerie entrants actualisés, tandis que la VAN soustrait l’investissement initial C0. Si un projet coûtant 40 000 € génère 55 650 € de flux actualisés à 5,0%, sa VAN est de +15 650 € (Indice de Profitabilité 1,39x)."
  - question: "Pourquoi un titre de 50 000 € versant 2 500 €/an actualisé à 5,0% vaut-il exactement 50 000 € ?"
    answer: "C’est l’identité obligataire au pair : lorsque le coupon annuel (2 500 € / 50 000 € = 5,0%) égale exactement le taux d’actualisation du marché (5,0%), la VA du remboursement final (30 696 €) plus la VA des 10 coupons (19 304 €) reconstitue pile 50 000 €."
  - question: "Quelle différence entre annuité de fin de période et début de période ?"
    answer: "Une annuité à terme échu (fin de période) est versée en clôture d’année (coupons obligataires), alors qu’une annuité à échoir (début de période) est encaissée immédiatement (loyers). Elle vaut exactement (1 + r) fois l’annuité ordinaire."
  - question: "Comment fonctionne la formule de Gordon-Shapiro (rente perpétuelle croissante) ?"
    answer: "Pour des flux perpétuels croissant au taux constant g inférieur au taux d’actualisation r, la valeur vaut VA = C1 / (r - g). Un flux de 4 000 € croissant de 2,0% actualisé à 5,0% vaut 133 333 €, contre 80 000 € sans croissance."
  - question: "Quel impact a la fréquence d’actualisation (annuelle vs continue) ?"
    answer: "Une actualisation mensuelle ou continue (e^-rt) majore le taux effectif annuel d’actualisation et diminue légèrement la Valeur Actuelle par rapport à une actualisation annuelle simple."
  - question: "Que mesure le délai de récupération actualisé dans un modèle DCF ?"
    answer: "Il indique le temps exact nécessaire pour que les flux de trésorerie actualisés remboursent le capital investi C0. Sur notre profil France (40 000 € investis à 5,0%), le capital est récupéré en 3,74 ans."
  - question: "Comment choisir le bon taux d’actualisation (OAT vs CMPC) en 2026 ?"
    answer: "Adaptez le taux au profil de risque : taux sans risque OAT (~3%–3,5%) pour des flux garantis, coût moyen pondéré du capital CMPC (5%–9%) pour une valorisation DCF d’entreprise, et > 12% pour un projet risqué."
---

## Comment Calculer la Valeur Actuelle (VA), la VAN et un Modèle DCF en 2026

La **Valeur Actuelle (VA)** est la brique fondamentale de la finance d’entreprise, de l’évaluation obligataire et de l’arbitrage d’investissement : elle convertit des flux futurs en **euros d’aujourd’hui** afin de comparer objectivement deux projets sur une base identique.

Notre calculateur 2026 réunit la **VA d’un capital + annuités** (`5` fréquences dont l’**actualisation continue `e^{-rt}`**), un modèle éditable de **Flux Irréguliers (DCF / VAN)** avec **Indice de Profitabilité et Délai de Récupération Actualisé**, la **Perpétuité Croissante Gordon-Shapiro** et l’export **CSV**.

$$VA = \frac{VF}{(1+r)^n} + \sum_{t=1}^{n} \frac{CF_t}{(1+r)^t}$$

---

## Exemple Chiffré 2026 en France (`50 000 €` VF + `2 500 €/an` à `5,0%`)

Avec le profil par défaut **France 2026 (`Actualisation 5,0%`)** — `50 000 €` à l’An `10` plus `2 500 €/an` d’annuités en fin de période (identique à une obligation au pair de `5,0%`) :

| Poste de Valorisation | Valeur Aujourd’hui (VA) | Flux Nominaux | Analyse Financière |
| :--- | :---: | :---: | :--- |
| **Capital Futur (`50 000 €` An 10)** | **`30 696 €`** | `50 000 €` | Facteur An 10 : **`0,6139`** |
| **Annuités 10 Ans (`2 500 €/an`)** | **`19 304 €`** | `25 000 €` | Annuité ordinaire fin de période |
| **Valeur Actuelle Totale (VA)** | **`50 000 €`** | **`75 000 €`** | `66,7%` conservé (`-25 000 €` décote temporelle) |
| **DCF / VAN (`40 000 €` Invest.)** | **`+15 650 €` VAN** | `65 000 €` flux | VA Brute `55 650 €` · IP **`1,39×`** · Délai **`3,74` ans** |
| **Gordon-Shapiro (`4 000 €`, `g=2%`)** | **`133 333 €`** | Infini | Sans croissance (`4 000 / 5%`) : **`80 000 €`** |

---

## Sensibilité au Taux d’Actualisation (`3,0%` à `7,0%`)

| Taux d’Actualisation | Valeur Actuelle Totale | Écart vs. Pair (`5,0%`) |
| :--- | :---: | :---: |
| **`3,00%` (`-2%`)** | **`58 530 €`** | `+8 530 €` |
| **`4,00%` (`-1%`)** | `54 055 €` | `+4 055 €` |
| **`5,00%` (Base)** | **`50 000 €`** | `0 €` |
| **`6,00%` (`+1%`)** | `46 320 €` | `-3 680 €` |
| **`7,00%` (`+2%`)** | **`42 976 €`** | `-7 024 €` |

---

## Outils d’Actualisation, Finance d’Entreprise et Placement Associés

Explorez toute la chaîne de valeur temporelle et de rentabilité avec nos outils 2026 connectés :

- **Valeur Temps & Capitalisation :** Projetez un capital sur la [Valeur Future](/fr/calculatrices/calculateur-valeur-future), simulez la croissance via les [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), comparez l’[Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) et les [Intérêts](/fr/calculatrices/calculatrice-interets), résolvez le [Taux d’Intérêt](/fr/calculatrices/calculatrice-taux-interet) et mesurez l’érosion avec la [Calculatrice d’Inflation](/fr/calculatrices/calculatrice-inflation).
- **Finance d’Entreprise & Rentabilité :** Calculez le rendement interne dans la [Calculatrice TRI](/fr/calculatrices/calculatrice-tri), le retour global via le [ROI](/fr/calculatrices/calculateur-de-roi), la croissance annualisée sur le [CAGR](/fr/calculatrices/calculateur-de-cagr), le [Rendement Moyen](/fr/calculatrices/calculateur-rendement-moyen), les calculs TVM sur la [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere), l’[Amortissement / Dépréciation](/fr/calculatrices/calculateur-amortissement) et le [Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite).
- **Obligations, Rentes & Bourse :** Évaluez la dette sur le [Calculateur d’Obligations](/fr/calculatrices/calculateur-d-obligations), planifiez vos flux sur le [Calculateur de Rente](/fr/calculatrices/calculateur-rente) et [Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente), et projetez vos actifs via [Investissement](/fr/calculatrices/calculatrice-investissement) et [Dividendes (DRIP)](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes).
- **Retraite & Immobilier :** Préparez l’avenir avec la [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite) et [FIRE](/fr/calculatrices/calculatrice-fire-retraite-anticipee), ou valorisez un bien via le [Cap Rate](/fr/calculatrices/calculateur-de-taux-de-capitalisation) et [Propriété Locative](/fr/calculatrices/calculateur-propriete-locative).

---

## Foire aux Questions

### Qu’est-ce que la Valeur Actuelle (VA) en finance ?
La Valeur Actuelle exprime aujourd’hui la valeur d’un capital ou d’une série de flux futurs grâce à un taux d’actualisation (CMPC/WACC ou rendement sans risque). Un montant de `50 000 €` reçu dans `10` ans actualisé à `5,0%` vaut aujourd’hui `30 696 €` (facteur d’actualisation `0,6139`).

### Quelle est la différence entre Valeur Actuelle (VA) et Valeur Actuelle Nette (VAN) ?
La VA brute additionne uniquement les flux de trésorerie entrants actualisés, tandis que la VAN soustrait l’investissement initial `C0`. Si un projet coûtant `40 000 €` génère `55 650 €` de flux actualisés à `5,0%`, sa VAN est de `+15 650 €` (Indice de Profitabilité `1,39×`).

### Pourquoi un titre de 50 000 € versant 2 500 €/an actualisé à 5,0% vaut-il exactement 50 000 € ?
C’est l’identité obligataire au pair : lorsque le coupon annuel (`2 500 € / 50 000 € = 5,0%`) égale exactement le taux d’actualisation du marché (`5,0%`), la VA du remboursement final (`30 696 €`) plus la VA des `10` coupons (`19 304 €`) reconstitue pile `50 000 €`.

### Quelle différence entre annuité de fin de période et début de période ?
Une annuité à terme échu (fin de période) est versée en clôture d’année (coupons obligataires), alors qu’une annuité à échoir (début de période) est encaissée immédiatement (loyers). Elle vaut exactement `(1 + r)` fois l’annuité ordinaire.

### Comment fonctionne la formule de Gordon-Shapiro (rente perpétuelle croissante) ?
Pour des flux perpétuels croissant au taux constant `g` inférieur au taux d’actualisation `r`, la valeur vaut `VA = C1 / (r - g)`. Un flux de `4 000 €` croissant de `2,0%` actualisé à `5,0%` vaut `133 333 €`, contre `80 000 €` sans croissance.

### Quel impact a la fréquence d’actualisation (annuelle vs continue) ?
Une actualisation mensuelle ou continue (`e^-rt`) majore le taux effectif annuel d’actualisation et diminue légèrement la Valeur Actuelle par rapport à une actualisation annuelle simple.

### Que mesure le délai de récupération actualisé dans un modèle DCF ?
Il indique le temps exact nécessaire pour que les flux de trésorerie actualisés remboursent le capital investi `C0`. Sur notre profil France (`40 000 €` investis à `5,0%`), le capital est récupéré en `3,74` ans.

### Comment choisir le bon taux d’actualisation (OAT vs CMPC) en 2026 ?
Adaptez le taux au profil de risque : taux sans risque OAT (`~3%–3,5%`) pour des flux garantis, coût moyen pondéré du capital CMPC (`5%–9%`) pour une valorisation DCF d’entreprise, et `> 12%` pour un projet risqué.
