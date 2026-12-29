---
metaTitle: "Calculateur Règle des 72 2026 : Doublement"
metaDescription: "Comparez la Règle des 72 au calcul logarithmique exact ln(2)/ln(1+r), Règle des 69,3, triplement (114), inflation (Règle des 70) et rendement cible requis."
faqs:
  - question: "Quelle est la précision réelle de la Règle des 72 face au logarithme exact ?"
    answer: "La Règle des 72 atteint son pic de précision à 8,0 pour cent par an, donnant 9,00 ans contre 9,01 ans exactement (écart de seulement -0,07 pour cent). Aux taux extrêmes l'erreur augmente : à 4,5 pour cent elle surestime de +0,25 an (16,00 vs 15,75 ans), et à 24,0 pour cent elle sous-estime de -0,22 an (3,00 vs 3,22 ans, soit -6,90 pour cent)."
  - question: "Quand utiliser la Règle des 69,3 ou des 70 plutôt que la Règle des 72 ?"
    answer: "Employez la Règle des 69,3 (69,3 / r + 0,35) pour la capitalisation continue ou quotidienne régie par ln(2) = 0,6931. Employez la Règle des 70 (70 / inflation) pour les faibles taux entre 1 et 5 pour cent : à 3,0 pour cent d'inflation, le pouvoir d'achat fond de moitié en 23,33 ans (Règle des 70) contre 23,45 ans exactement."
  - question: "Comment fonctionnent les Règles des 114 et 144 pour tripler ou quadrupler un capital ?"
    answer: "Divisez 114 par votre rendement annuel pour estimer le temps de triplement (3x) et 144 pour le quadruplement (4x). À 10,0 pour cent par an, la Règle des 114 indique 11,40 ans contre 11,53 ans exactement ; à 8,0 pour cent elle donne 14,25 ans contre 14,27 ans."
  - question: "Quel est l'impact de l'inflation et de la fiscalité sur le doublement réel ?"
    answer: "Un doublement nominal masque l'érosion monétaire et l'impôt. À 8,0 pour cent brut avec 15 pour cent de fiscalité annuelle, le taux net tombe à 6,80 pour cent ; corrigé de 3,0 pour cent d'inflation par la relation de Fisher, le taux réel net chute à 3,69 pour cent, faisant passer le doublement réel de 9,01 à 19,13 ans."
  - question: "Comment déterminer le taux requis pour doubler son capital en 10 ans ?"
    answer: "Divisez 72 par l'horizon souhaité (72 / 10 = 7,20 pour cent) ou appliquez la racine géométrique exacte (2^(1/10) - 1) = 7,18 pour cent. Ce calcul inversé permet de vérifier immédiatement le niveau de risque nécessaire à vos objectifs patrimoniaux."
  - question: "Pourquoi la Règle des 72 est-elle cruciale face aux crédits renouvelables à 24 pour cent ?"
    answer: "La capitalisation joue symétriquement contre l'emprunteur. Un solde impayé au TAEG de 24,0 pour cent double en 3,22 ans exactement (3,00 ans par la Règle des 72), prouvant que rembourser une dette chère surpasse presque tout placement sans risque."
  - question: "Que produit une échelle de doublements multiples sur 30 ans ?"
    answer: "Placer USD 20 000 à 8,0 pour cent par an génère environ 3,33 doublements sur 30 ans, portant le capital nominal à USD 201 253,14. Même après 2,5 pour cent d'inflation annuelle, le pouvoir d'achat réel atteint USD 95 945,96."
  - question: "La capitalisation mensuelle raccourcit-elle le délai de doublement ?"
    answer: "Oui, modérément. Un taux nominal de 8,0 pour cent capitalisé mensuellement offre un taux annuel effectif de 8,30 pour cent, réduisant le temps de doublement de 9,01 ans à 8,69 ans."
---

# Calculateur de la Règle des 72 (2026) : Doublement Exact, Règles 69,3 / 70 / 114 & Inflation

La **Règle des 72** est l'outil de calcul mental incontournable pour estimer rapidement le nombre d'années nécessaires au doublement d'un placement ou d'une dette (`72 / r`). Pourtant, en **2026**, une stratégie patrimoniale sérieuse ne peut ignorer les écarts aux taux extrêmes, la fréquence de capitalisation, la **Règle des 70 appliquée à l'inflation**, la **Règle des 114 pour tripler un capital** ni l'effet cumulé de la **fiscalité et de l'inflation** sur le doublement en pouvoir d'achat réel.

Associez ce diagnostic rapide à nos outils [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr), [Investissement](/fr/calculatrices/calculatrice-investissement) et [Inflation](/fr/calculatrices/calculatrice-inflation) pour bâtir des projections financières complètes.

## Formule Logarithmique Exacte vs. Règles d'Approximation (72, 70, 69,3, 114, 144)

Alors que la Règle des 72 estime `t ≈ 72 / (100r)`, le nombre d'années exact `t` pour multiplier un capital par un facteur `k` (`2x`, `3x`, `4x`) au taux annuel effectif `r_{\text{eff}}`, ainsi que le rendement requis inversé, relèvent du logarithme naturel :

$$t_{\text{exact}}(k, r_{\text{eff}}) = \frac{\ln(k)}{\ln(1 + r_{\text{eff}})}, \qquad r_{\text{req}}(k, t) = k^{1/t} - 1$$

Puisque `ln(2) ≈ 0,693147`, la capitalisation continue suit exactement **`69,3 / r`**. En capitalisation annuelle discrète, le développement autour de `8%` donne `69,3 × (1 + r/2) ≈ 72,08`, ce qui explique la précision quasi parfaite de `72` à `8,0%` (`-0,07%` d'écart) et sa divisibilité pratique par `2, 3, 4, 6, 8, 9, 12 et 24`.

## Benchmarks Vérifiés 2026 : Doublement Nominal, Triplement & Réel Net

Chaque valeur ci-dessous est vérifiée par notre moteur logarithmique 2026 (avec `3,0%` d'inflation et `15%` de pression fiscale annuelle pour le doublement réel net) :

| Rendement Annuel (`r`) | Règle des 72 (`72/r`) | Log Exact (`2x`) | Écart (`ans` / `%`) | Règle des 114 (`3x`) | Log Exact (`3x`) | Doublement Réel Net (`3%` Infl, `15%` Imp.) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **4,5% (Livret / DAT)** | `16,00 a` | **15,75 a** | `+0,25 a` (`+1,60%`) | `25,33 a` | **24,96 a** | **86,88 a** *(couvre à peine l'inflation)* |
| **8,0% (Pic Précision)** | `9,00 a` | **9,01 a** | `-0,01 a` (`-0,07%`) | `14,25 a` | **14,27 a** | **19,13 a** *(plus du double du nominal)* |
| **10,0% (Actions Long Terme)** | `7,20 a` | **7,27 a** | `-0,07 a` (`-1,00%`) | `11,40 a` | **11,53 a** | **13,32 a** |
| **24,0% (Crédit Renouvelable)** | `3,00 a` | **3,22 a** | `-0,22 a` (`-6,90%`) | `4,75 a` | **5,11 a** | **4,44 a** *(dérive rapide de la dette)* |

Deux enseignements majeurs ressortent :
1. **Le choc du taux réel net :** À `4,5%` brut avec `15%` d'impôt (`3,825%` net) et `3,0%` d'inflation, le taux réel net descend à `0,80%`, repoussant le doublement réel de `15,75` à **`86,88` ans**. Même à `8,0%` en actions, le doublement en pouvoir d'achat réel exige **`19,13` ans** contre `9,01` ans nominaux.
2. **Règle des 70 & Rendement Requis :** À `3,0%` d'inflation, une trésorerie non rémunérée perd la moitié de son pouvoir d'achat en **`23,45` ans exacts** (`23,33` ans par la Règle des 70). À l'inverse, doubler un capital en **`10` ans** nécessite exactement **`7,18%`** (`7,20%` via Règle des 72). Sur `30` ans à `8,0%`, `USD 20 000` deviennent **`USD 201 253,14` nominaux** (`USD 95 945,96` réels à `2,5%` d'inflation).

## Relier le Temps de Doublement à Vos Outils Financiers

- **Valeur Temps de l'Argent & Taux :** Complétez vos calculs via la [Valeur Future](/fr/calculatrices/calculateur-valeur-future), la [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), les [Intérêts Simples](/fr/calculatrices/calculateur-d-interet-simple) et le [Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet).
- **Épargne Sécurisée & Obligations :** Comparez les rendements sans risque à l'inflation avec l'[Épargne](/fr/calculatrices/calculatrice-epargne), le [Compte Épargne Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), le [Compte de Dépôt (CD)](/fr/calculatrices/calculateur-de-compte-de-depot) et les [Obligations](/fr/calculatrices/calculateur-d-obligations).
- **Marchés Actions, Dividendes & Projets :** Évaluez la performance boursière avec le [Rendement S&P 500](/fr/calculatrices/calculatrice-de-rendement-sp500), le [Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), le [Rendement Moyen](/fr/calculatrices/calculateur-rendement-moyen), le [ROI](/fr/calculatrices/calculateur-de-roi) et le [TRI (IRR)](/fr/calculatrices/calculatrice-tri).
- **Retraite, Enveloppes Fiscales & Patrimoine :** Limitez la friction fiscale pour préserver votre vitesse de capitalisation avec la [Croissance 401(k)](/fr/calculatrices/calculatrice-de-croissance-401k), le [Roth IRA](/fr/calculatrices/calculatrice-roth-ira), la [Retraite Anticipée FIRE](/fr/calculatrices/calculatrice-fire-retraite-anticipee), la [Retraite](/fr/calculatrices/calculatrice-de-retraite) et le [Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

## Questions Fréquentes

### Quelle est la précision réelle de la Règle des 72 face au logarithme exact ?

La Règle des 72 atteint son pic de précision à `8,0%` par an, donnant `9,00` ans contre `9,01` ans exactement (écart de seulement `-0,07%`). Aux taux extrêmes l'erreur augmente : à `4,5%` elle surestime de `+0,25` an (`16,00` vs `15,75` ans), et à `24,0%` elle sous-estime de `-0,22` an (`3,00` vs `3,22` ans, soit `-6,90%`).

### Quand utiliser la Règle des 69,3 ou des 70 plutôt que la Règle des 72 ?

Employez la Règle des 69,3 (`69,3 / r + 0,35`) pour la capitalisation continue ou quotidienne régie par `ln(2) = 0,6931`. Employez la Règle des 70 (`70 / inflation`) pour les faibles taux entre `1%` et `5%` : à `3,0%` d'inflation, le pouvoir d'achat fond de moitié en `23,33` ans (Règle des 70) contre `23,45` ans exactement.

### Comment fonctionnent les Règles des 114 et 144 pour tripler ou quadrupler un capital ?

Divisez `114` par votre rendement annuel pour estimer le temps de triplement (`3x`) et `144` pour le quadruplement (`4x`). À `10,0%` par an, la Règle des 114 indique `11,40` ans contre `11,53` ans exactement ; à `8,0%` elle donne `14,25` ans contre `14,27` ans.

### Quel est l'impact de l'inflation et de la fiscalité sur le doublement réel ?

Un doublement nominal masque l'érosion monétaire et l'impôt. À `8,0%` brut avec `15%` de fiscalité annuelle, le taux net tombe à `6,80%` ; corrigé de `3,0%` d'inflation par la relation de Fisher, le taux réel net chute à `3,69%`, faisant passer le doublement réel de `9,01` à `19,13` ans.

### Comment déterminer le taux requis pour doubler son capital en 10 ans ?

Divisez `72` par l'horizon souhaité (`72 / 10 = 7,20%`) ou appliquez la racine géométrique exacte `(2^(1/10) - 1) = 7,18%`. Ce calcul inversé permet de vérifier immédiatement le niveau de risque nécessaire à vos objectifs patrimoniaux.

### Pourquoi la Règle des 72 est-elle cruciale face aux crédits renouvelables à 24 pour cent ?

La capitalisation joue symétriquement contre l'emprunteur. Un solde impayé au TAEG de `24,0%` double en `3,22` ans exactement (`3,00` ans par la Règle des 72), prouvant que rembourser une dette chère surpasse presque tout placement sans risque.

### Que produit une échelle de doublements multiples sur 30 ans ?

Placer `USD 20 000` à `8,0%` par an génère environ `3,33` doublements sur `30` ans, portant le capital nominal à `USD 201 253,14`. Même après `2,5%` d'inflation annuelle, le pouvoir d'achat réel atteint `USD 95 945,96`.

### La capitalisation mensuelle raccourcit-elle le délai de doublement ?

Oui, modérément. Un taux nominal de `8,0%` capitalisé mensuellement offre un taux annuel effectif de `8,30%`, réduisant le temps de doublement de `9,01` ans à `8,69` ans.
