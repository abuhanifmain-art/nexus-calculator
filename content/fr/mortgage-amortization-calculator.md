---
slug: mortgage-amortization-calculator
title: "Calculateur d'Amortissement Hypothécaire (2026) : Tableau & Remboursement Anticipé"
metaTitle: "Amortissement Hypothécaire 2026 — Tableau Prêt"
metaDescription: "Calculateur d'amortissement hypothécaire 2026 : tableau annuel et mensuel, remboursement anticipé, point de bascule, capitalisation canadienne et export CSV."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "Que contient un tableau d'amortissement hypothécaire à mensualité constante ?"
    answer: "Un tableau d'amortissement décompose chaque échéance entre intérêts versés à la banque, capital remboursé et capital restant dû (CRD) du mois 1 jusqu'au solde nul. Sur un prêt de 400 000 USD à 7,00 % sur 30 ans (mensualité 2 661,21 USD), le premier mois consacre 2 333,33 USD (87,7 %) aux intérêts et seulement 327,88 USD (12,3 %) au capital."
  - question: "Quand atteint-on le point de bascule d'un crédit immobilier ?"
    answer: "Le point de bascule correspond au premier mois où la part de capital remboursé dépasse enfin la part d'intérêts. Sur 400 000 USD à 7,00 % sur 30 ans, ce basculement n'intervient qu'au mois 242 (après plus de 20 ans), contre le mois 62 sur une durée de 15 ans."
  - question: "Combien économise le paiement aux deux semaines accéléré (bi-weekly) ?"
    answer: "Verser une demi-mensualité toutes les deux semaines génère 26 demi-paiements par an, soit 13 mensualités complètes au lieu de 12 (221,77 USD/mois supplémentaires sur 400 000 USD à 7,00 % sur 30 ans). L'échéance finale passe de 360 à 285 mois (6 ans et 3 mois gagnés) avec 136 565,95 USD d'intérêts économisés."
  - question: "Quel est l'effet d'un remboursement anticipé mensuel et annuel ?"
    answer: "Chaque euro ou dollar remboursé par anticipation supprime définitivement tous les intérêts futurs qu'il aurait produits. Ajouter 300 USD/mois plus 2 000 USD/an sur 400 000 USD à 7,00 % sur 30 ans ramène la durée à 237 mois (10 ans et 3 mois économisés), abaisse le CRD à 10 ans de 343 249,53 USD à 263 390,48 USD et économise 218 437,98 USD d'intérêts."
  - question: "En quoi la capitalisation semestrielle canadienne diffère-t-elle du calcul mensuel européen ?"
    answer: "En France et aux États-Unis, le taux mensuel vaut taux nominal / 12. Au Canada, la loi impose une capitalisation semestrielle sur les prêts à taux fixe : r = (1 + i/2)^(1/6) - 1. Pour 400 000 CAD à 5,50 % sur 25 ans, le taux mensuel effectif est de 0,4532 %, la mensualité de 2 441,57 CAD et le solde au renouvellement de 5 ans de 356 750,00 CAD."
  - question: "Comment fonctionne l'amortissement initial allemand (Tilgungssatz) ?"
    answer: "En Allemagne, l'annuité combine taux fixe (Sollzins) et taux d'amortissement initial (Tilgung). Sur 350 000 EUR à 3,60 % avec 2,0 % de Tilgung (1 633,33 EUR/mois), le solde à 10 ans reste à 265 891,66 EUR (344 mois au total) ; passer à 3,0 % de Tilgung plus 5 000 EUR/an de remboursement anticipé réduit ce solde à 164 744,95 EUR."
  - question: "Quand l'assurance hypothécaire américaine PMI s'arrête-t-elle automatiquement ?"
    answer: "Aux États-Unis, l'emprunteur conventionnel peut demander la suppression du PMI dès que le ratio prêt/valeur (LTV) passe sous 80 % de la valeur initiale, et la banque doit l'annuler automatiquement à 78 % LTV. Des versements anticipés rapprochent nettement cette échéance."
  - question: "Vaut-il mieux faire un remboursement anticipé ou un rachat de crédit immobilier ?"
    answer: "Un remboursement anticipé partiel offre une grande souplesse sans frais de dossier élevés (hormis éventuelles IRA plafonnées en France), tandis qu'un rachat de crédit est pertinent lorsque les taux reculent d'au moins 0,70 à 1,00 point et que la durée restante permet d'amortir les frais de garantie et de dossier."
---

Maîtriser le **tableau d'amortissement** de son prêt immobilier permet de comprendre exactement combien d'intérêts absorbent vos premières années de remboursement et combien de capital vous bâtissez réellement. Dans un crédit à mensualités constantes, la charge d'intérêts est fortement concentrée en début de contrat, retardant la constitution de votre patrimoine net.

Notre **Calculateur d'Amortissement Hypothécaire 2026** génère l'échéancier mensuel et annuel complet, repère le **point de bascule** exact, modélise les paiements accélérés (supplément mensuel, versement annuel, capital ponctuel et rythme aux deux semaines), intègre la **capitalisation semestrielle canadienne**, le régime allemand **Tilgungssatz**, l'arrêt automatique du PMI à 78 % LTV et l'export CSV instantané.

## Formule de la Mensualité Constante d'Amortissement

Pour un emprunt de capital `P`, à un taux périodique mensuel `r` sur `n` mensualités, la mensualité hors assurance (`M`) obéit à l'équation classique d'annuité constante :

$$M = P \cdot \frac{r(1+r)^n}{(1+r)^n - 1}$$

En France, dans la zone euro et aux États-Unis, `r = taux nominal / 12`. Au Canada, les prêts hypothécaires à taux fixe appliquent la capitalisation semestrielle légale `r = (1 + i/2)^(1/6) - 1`. À chaque échéance `k`, la banque prélève `Intérêts_k = CRD_(k-1) × r` et affecte le solde `Capital_k = M - Intérêts_k` au désendettement.

Pour prolonger vos analyses d'emprunt immobilier ou de crédit classique, consultez également notre [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire), notre [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement), notre [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) et notre [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement).

## Repères d'Amortissement Vérifiés en 2026

Le tableau ci-dessous présente les calculs exacts de notre moteur sur un emprunt de 400 000 USD à 7,00 % nominal (bien de 500 000 USD, LTV initial 80 %) sur 15 à 30 ans ainsi que deux scénarios de remboursement accéléré :

| Scénario (400 000 USD à 7,00 %) | Mensualité (+ Extra) | Mois 1 : Capital / Intérêts | Mois de Bascule (`k*`) | CRD à 10 Ans | Durée Totale | Intérêts Totaux (Gain) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Référence 30 Ans** | 2 661,21 USD | 327,88 / 2 333,33 USD | Mois 242 | 343 249,53 USD | 30 ans 0 m | 558 035,59 USD (0 USD) |
| **Paiement Bi-Weekly** | 2 661,21 (+221,77 éq.) | 327,88 + extra / 2 333,33 | Mois 167 | 304 864,95 USD | 23 ans 9 m | 421 469,64 USD (136 565,95 USD) |
| **+300 USD/m & +2 000 USD/an** | 2 961,21 (+2 000/an) | 627,88 / 2 333,33 USD | Mois 12 | 263 390,48 USD | 19 ans 9 m | 339 597,61 USD (218 437,98 USD) |
| **Durée Fixe 25 Ans** | 2 827,12 USD | 493,78 / 2 333,33 USD | Mois 182 | 314 533,59 USD | 25 ans 0 m | 448 135,04 USD (109 900,56 USD) |
| **Durée Fixe 20 Ans** | 3 101,20 USD | 767,86 / 2 333,33 USD | Mois 122 | 267 094,68 USD | 20 ans 0 m | 344 286,98 USD (213 748,61 USD) |
| **Durée Fixe 15 Ans** | 3 595,31 USD | 1 261,98 / 2 333,33 USD | Mois 62 | 181 570,48 USD | 15 ans 0 m | 247 156,36 USD (310 879,24 USD) |

Le constat à **10 ans** sur le scénario de référence à 30 ans est saisissant : après avoir déboursé 319 345 USD en une décennie, l'emprunteur a payé **262 594,73 USD** d'intérêts pour seulement **56 750,47 USD** de capital amorti (CRD encore à **343 249,53 USD**). En ajoutant 300 USD par mois et 2 000 USD par an, le capital amorti à 10 ans grimpe à **136 609,52 USD** et le prêt s'éteint plus de dix ans plus tôt.

## Point de Bascule et Stratégies de Désendettement

Le **point de bascule** désigne le moment où votre amortissement de capital dépasse enfin la charge d'intérêts dans la mensualité. Trois leviers majeurs permettent de l'avancer fortement :

- **Raccourcir la maturité contractuelle :** Passer de 30 ans à 15 ans économise **310 879,24 USD** d'intérêts à taux égal (davantage encore avec la décote de taux sur 15 ans) et ramène la bascule au mois 62. Testez le comparatif complet avec notre [Calculatrice Hypothécaire 15 Ans](/fr/calculatrices/calculatrice-hypothecaire-15-ans).
- **Versements anticipés précoces :** Un remboursement anticipé effectué dans les cinq premières années neutralise bien plus d'intérêts composés qu'un versement tardif.
- **Apport personnel et régimes aidés :** Un apport supérieur ou égal à 20 % abaisse immédiatement la base d'intérêts et supprime le PMI américain. Dimensionnez votre mise de fonds avec notre [Calculateur d'Apport Initial](/fr/calculatrices/calculateur-apport-initial) et comparez les dispositifs américains sur le [Calculateur Prêt FHA](/fr/calculatrices/calculateur-pret-fha) et la [Calculatrice de Prêt VA](/fr/calculatrices/calculatrice-de-pret-va).

## Conventions Canadienne (Semestrielle) et Allemande (Tilgung)

Notre simulateur intègre nativement les spécificités transfrontalières des marchés francophones et européens :

- **Hypothèque Canadienne (renouvellement à 5 ans) :** Sur 400 000 CAD à 5,50 % amortis sur 25 ans, la capitalisation semestrielle produit un taux mensuel effectif de **0,4532 %** et une mensualité de **2 441,57 CAD** (point de bascule mois 148, intérêts totaux **332 469,78 CAD**). Au terme des 5 ans, le solde atteint **356 750,00 CAD** ; un choc de taux à 6,50 % porte alors la mensualité à **2 641,74 CAD**. Retrouvez les règles SCHL détaillées sur la [Calculatrice Hypothécaire Canadienne](/fr/calculatrices/calculatrice-hypothecaire-canadienne).
- **Crédit Immobilier Allemand (Tilgungssatz) :** Pour 350 000 EUR à 3,60 % avec **2,0 % de Tilgung initial**, la mensualité est de **1 633,33 EUR** (durée 344 mois, solde à 10 ans **265 891,66 EUR**, intérêts totaux **211 411,50 EUR** ; un refinancement à 5,0 % ferait monter l'échéance à 1 828,20 EUR). Avec **3,0 % de Tilgung** et **5 000 EUR/an** de versement libre (1 925,00 EUR/mois), le CRD à 10 ans tombe à **164 744,95 EUR** et les intérêts reculent à **116 923,68 EUR**.

## Rachat de Crédit, Taux d'Endettement et Bilan Patrimonial

Un plan d'amortissement optimisé s'évalue toujours à l'échelle du budget global du foyer :

- **Renégociation et crédit adossé :** Vérifiez le seuil de rentabilité d'un refinancement avec notre [Calculateur de Rachat de Crédit Immobilier](/fr/calculatrices/calculateur-de-rachat-de-credit-immobilier) ou la mobilisation d'équité immobilière via le [Calculateur HELOC](/fr/calculatrices/calculateur-heloc).
- **Capacité d'emprunt et arbitrage location :** Contrôlez le plafond d'endettement (règle HCSF 35 % en France ou 28/36 % en Amérique du Nord) grâce au [Calculateur d'Abordabilité Maison](/fr/calculatrices/calculateur-abordabilite-maison), au [Calculateur Ratio d'Endettement](/fr/calculatrices/calculateur-ratio-endettement) et au [Calculateur Louer vs Acheter](/fr/calculatrices/calculateur-louer-vs-acheter).
- **Coût effectif et trajectoire patrimoniale :** Mesurez le TAEG frais inclus et la dynamique d'intérêts sur notre [Calculateur TAEG](/fr/calculatrices/calculateur-taeg), la [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet), le [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) et la [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes). Suivez l'enrichissement net et l'équilibre mensuel via le [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net), le [Calculateur de Budget](/fr/calculatrices/calculateur-budget), la [Calculatrice Inflation](/fr/calculatrices/calculatrice-inflation) et la [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere).

## Foire Aux Questions

### Que contient un tableau d'amortissement hypothécaire à mensualité constante ?

Un tableau d'amortissement décompose chaque échéance entre intérêts versés à la banque, capital remboursé et capital restant dû (CRD) du mois 1 jusqu'au solde nul. Sur un prêt de 400 000 USD à 7,00 % sur 30 ans (mensualité 2 661,21 USD), le premier mois consacre 2 333,33 USD (87,7 %) aux intérêts et seulement 327,88 USD (12,3 %) au capital.

### Quand atteint-on le point de bascule d'un crédit immobilier ?

Le point de bascule correspond au premier mois où la part de capital remboursé dépasse enfin la part d'intérêts. Sur 400 000 USD à 7,00 % sur 30 ans, ce basculement n'intervient qu'au mois 242 (après plus de 20 ans), contre le mois 62 sur une durée de 15 ans.

### Combien économise le paiement aux deux semaines accéléré (bi-weekly) ?

Verser une demi-mensualité toutes les deux semaines génère 26 demi-paiements par an, soit 13 mensualités complètes au lieu de 12 (221,77 USD/mois supplémentaires sur 400 000 USD à 7,00 % sur 30 ans). L'échéance finale passe de 360 à 285 mois (6 ans et 3 mois gagnés) avec 136 565,95 USD d'intérêts économisés.

### Quel est l'effet d'un remboursement anticipé mensuel et annuel ?

Chaque euro ou dollar remboursé par anticipation supprime définitivement tous les intérêts futurs qu'il aurait produits. Ajouter 300 USD/mois plus 2 000 USD/an sur 400 000 USD à 7,00 % sur 30 ans ramène la durée à 237 mois (10 ans et 3 mois économisés), abaisse le CRD à 10 ans de 343 249,53 USD à 263 390,48 USD et économise 218 437,98 USD d'intérêts.

### En quoi la capitalisation semestrielle canadienne diffère-t-elle du calcul mensuel européen ?

En France et aux États-Unis, le taux mensuel vaut taux nominal / 12. Au Canada, la loi impose une capitalisation semestrielle sur les prêts à taux fixe : r = (1 + i/2)^(1/6) - 1. Pour 400 000 CAD à 5,50 % sur 25 ans, le taux mensuel effectif est de 0,4532 %, la mensualité de 2 441,57 CAD et le solde au renouvellement de 5 ans de 356 750,00 CAD.

### Comment fonctionne l'amortissement initial allemand (Tilgungssatz) ?

En Allemagne, l'annuité combine taux fixe (Sollzins) et taux d'amortissement initial (Tilgung). Sur 350 000 EUR à 3,60 % avec 2,0 % de Tilgung (1 633,33 EUR/mois), le solde à 10 ans reste à 265 891,66 EUR (344 mois au total) ; passer à 3,0 % de Tilgung plus 5 000 EUR/an de remboursement anticipé réduit ce solde à 164 744,95 EUR.

### Quand l'assurance hypothécaire américaine PMI s'arrête-t-elle automatiquement ?

Aux États-Unis, l'emprunteur conventionnel peut demander la suppression du PMI dès que le ratio prêt/valeur (LTV) passe sous 80 % de la valeur initiale, et la banque doit l'annuler automatiquement à 78 % LTV. Des versements anticipés rapprochent nettement cette échéance.

### Vaut-il mieux faire un remboursement anticipé ou un rachat de crédit immobilier ?

Un remboursement anticipé partiel offre une grande souplesse sans frais de dossier élevés (hormis éventuelles IRA plafonnées en France), tandis qu'un rachat de crédit est pertinent lorsque les taux reculent d'au moins 0,70 à 1,00 point et que la durée restante permet d'amortir les frais de garantie et de dossier.
