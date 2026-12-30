---
slug: interest-calculator
title: "Calculatrice d'Intérêts (2026) : Simple, Composé, Continu & Fiscalité"
metaTitle: "Calculatrice d'Intérêts 2026 — Simple et Composé"
metaDescription: "Calculatrice d'intérêts 2026 : comparez 7 modes de capitalisation, ajoutez des versements mensuels, appliquez fiscalité et inflation et exportez en CSV."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "Quelle est la différence entre intérêt simple, intérêt composé et capitalisation continue ?"
    answer: "L'intérêt simple ne porte que sur le capital initial, l'intérêt composé réintègre les intérêts acquis à chaque période (annuelle, trimestrielle, mensuelle ou quotidienne) et la capitalisation continue correspond à la limite mathématique P × e^(rt). Pour 10 000 USD à 5,00 % sur 10 ans, le simple rapporte 5 000,00 USD (15 000,00 total), le composé mensuel 6 470,10 USD (16 470,10) et le continu 6 487,21 USD (16 487,21)."
  - question: "Combien gagne-t-on réellement entre capitalisation annuelle, mensuelle et quotidienne ?"
    answer: "Le gain décisif provient du passage de l'intérêt simple à la capitalisation annuelle (+1 288,95 USD sur 10 000 USD à 5 % sur 10 ans). Passer d'annuel (16 288,95 USD) à mensuel (16 470,10 USD) ajoute 181,15 USD, tandis que le quotidien (16 486,65 USD) n'apporte que 16,55 USD supplémentaires sur dix ans."
  - question: "Comment la fiscalité annuelle et l'inflation pèsent-elles sur la capitalisation ?"
    answer: "L'imposition annuelle des intérêts réduit le capital qui continue de fructifier, et l'inflation réduit le pouvoir d'achat réel. Sur 10 000 USD plus 250 USD/mois à 6,00 % mensuel sur 15 ans (55 000 USD versés), le solde brut atteint 97 245,61 USD, une taxe de 24 % le ramène à 84 458,02 USD (9 302,53 USD d'impôt) et 2,5 % d'inflation abaisse le pouvoir d'achat réel à 58 315,35 USD."
  - question: "Comment convertir un taux nominal en taux effectif annuel (EAR / TAEG) ?"
    answer: "Appliquez EAR = (1 + r/n)^n - 1 (ou e^r - 1 en continu). Un taux nominal de 5,00 % correspond à 5,000 % annuel, 5,0625 % semestriel, 5,0945 % trimestriel, 5,1162 % mensuel, 5,1267 % quotidien et 5,1271 % continu."
  - question: "Quelle est la différence entre base exacte Act/365 et convention commerciale 30/360 ?"
    answer: "Act/365 rapporte les jours exacts à 365, alors que la convention bancaire européenne 30/360 compte 30 jours par mois et 360 jours par an (180/360 = exactement 0,5 an). Sur 50 000 EUR à 4,50 % simple pendant 180 jours en 30/360, les intérêts atteignent exactement 1 125,00 EUR."
  - question: "Quelle est la précision de la Règle des 72 face au temps de doublement logarithmique ?"
    answer: "À 5,00 % capitalisé mensuellement (5,1162 % EAR), le doublement exact demande 13,89 ans. La Règle des 69,3 (13,86 ans) est quasi exacte en capitalisation fréquente, tandis que la Règle des 72 (14,40 ans) donne une estimation rapide utile."
  - question: "Vaut-il mieux verser son épargne en début ou en fin de période ?"
    answer: "Verser en début de mois ou d'année accorde une période entière de capitalisation supplémentaire à chaque dépôt, augmentant le capital final sur longue durée."
  - question: "Quand utiliser cette Calculatrice d'Intérêts universelle plutôt qu'un simulateur dédié ?"
    answer: "Utilisez cet outil universel pour comparer simultanément les 7 régimes de capitalisation, vérifier les conventions de jours Act/365 ou 30/360 et mesurer le frein fiscal et inflationniste ; préférez les calculateurs dédiés pour les livrets réglementés, comptes à terme ou emprunts amortissables."
---

Comparer un placement à intérêts simples sur 180 jours, un plan d'épargne mensuel capitalisé sur 15 ans ou la limite théorique de la capitalisation continue exige une vision unifiée des taux effectifs. En 2026, ne regarder que le taux nominal brut masque deux facteurs essentiels : la **fréquence de capitalisation** et l'érosion cumulée de la **fiscalité annuelle et de l'inflation**.

Notre **Calculatrice d'Intérêts 2026** évalue simultanément les **7 modes de calcul** (Simple, Annuel, Semestriel, Trimestriel, Mensuel, Quotidien et Continu), gère les durées en **Années, Mois ou Jours** (Act/365 ou 30/360), intègre vos versements récurrents, calcule le **taux effectif annuel (EAR)**, le **rendement réel après impôt (Fisher)** et le **temps exact de doublement**, avec export CSV complet.

## Formule Universelle des Intérêts Composés avec Versements

Pour un capital initial `P`, un taux nominal annuel `r`, `n` périodes de capitalisation par an, une durée `t` en années et un versement périodique `PMT` en fin de période, le solde brut final `A` s'écrit :

$$A = P\left(1 + \frac{r}{n}\right)^{nt} + PMT \cdot \frac{\left(1 + \frac{r}{n}\right)^{nt} - 1}{r/n}$$

En intérêt simple la croissance est linéaire (`P × (1 + r × t)`) et en capitalisation continue elle tend vers `P × e^(rt)`. Approfondissez chaque mécanique avec notre [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), le [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple), la [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet) et le [Calculateur TAEG](/fr/calculatrices/calculateur-taeg).

## Matrice Vérifiée des 7 Modes (10 000 USD à 5,00 % sur 10 Ans)

Voici les résultats exacts calculés par notre moteur (0 % impôt, 2,5 % d'inflation annuelle) :

| Mode de Capitalisation | Périodes / An | Taux Effectif (EAR) | Intérêts Bruts | Solde Final Brut | Gain vs Simple | Solde Réel (2,5 % IPC) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Intérêt Simple** | Aucune | 5,0000 % | 5 000,00 USD | 15 000,00 USD | 0,00 USD | 11 717,98 USD |
| **Annuelle (1×)** | 1 | 5,0000 % | 6 288,95 USD | 16 288,95 USD | +1 288,95 USD | 12 724,90 USD |
| **Semestrielle (2×)** | 2 | 5,0625 % | 6 386,16 USD | 16 386,16 USD | +1 386,16 USD | 12 800,85 USD |
| **Trimestrielle (4×)** | 4 | 5,0945 % | 6 436,19 USD | 16 436,19 USD | +1 436,19 USD | 12 839,93 USD |
| **Mensuelle (12×)** | 12 | 5,1162 % | 6 470,10 USD | 16 470,10 USD | +1 470,10 USD | 12 866,41 USD |
| **Quotidienne (365×)** | 365 | 5,1267 % | 6 486,65 USD | 16 486,65 USD | +1 486,65 USD | 12 879,34 USD |
| **Continue (`e^(rt)`)** | Infini | 5,1271 % | 6 487,21 USD | 16 487,21 USD | +1 487,21 USD | 12 879,78 USD |

À 5,00 % mensuel, les intérêts représentent **39,3 %** du solde final avec **+1 470,10 USD** de bonus composé sur le simple et un doublement exact en **13,89 ans** (voir le [Calculateur Règle des 72](/fr/calculatrices/calculateur-regle-des-72)), mais 2,5 % d'inflation retranchent **3 603,68 USD** de pouvoir d'achat réel.

## Versements Réguliers, Fiscalité et Pouvoir d'Achat Réel

- **Plan 15 Ans US (`10 000 USD` + `250 USD/m`, `6,00 %` mensuel, `24 %` impôt, `2,5 %` IPC) :** 55 000 USD versés atteignent **97 245,61 USD** brut (+13 108,11 USD vs simple), **84 458,02 USD** nets après 9 302,53 USD d'impôts (**4,69 %** EAR net) et **58 315,35 USD** en pouvoir d'achat réel (**2,13 %** réel).
- **Plan Européen (`25 000 EUR` + `200 EUR/m`, `4,00 %` annuel, `10 ans`, `26,375 %` impôt, `2,0 %` IPC) :** 49 000 EUR versés donnent **66 345,29 EUR** brut, **61 230,47 EUR** nets (4 381,37 EUR d'impôts, **2,95 %** EAR net) et **50 230,31 EUR** réels (**+3 475,19 EUR** de gain réel).
- **Placement Court 30/360 (`50 000 EUR`, `4,50 %` simple, `180 jours`) :** Exactement **1 125,00 EUR** d'intérêts (**51 125,00 EUR** à l'échéance).

## Épargne, Investissement et Emprunts Associés

Prolongez vos calculs d'intérêts sur des supports spécifiques avec la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), la [Calculatrice de Compte d'Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), le [Calculateur de Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot) et le [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations). Analysez vos placements financiers sur la [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), le [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future), le [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), le [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr), le [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi) et la [Calculatrice TRI](/fr/calculatrices/calculatrice-tri). Intégrez inflation, fiscalité, retraite et crédit via la [Calculatrice Inflation](/fr/calculatrices/calculatrice-inflation), la [Calculatrice Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu), la [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), le [Calculateur de Rente](/fr/calculatrices/calculateur-rente), la [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret), la [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) et la [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere).

## Foire Aux Questions

### Quelle est la différence entre intérêt simple, intérêt composé et capitalisation continue ?

L'intérêt simple ne porte que sur le capital initial, l'intérêt composé réintègre les intérêts acquis à chaque période (annuelle, trimestrielle, mensuelle ou quotidienne) et la capitalisation continue correspond à la limite mathématique P × e^(rt). Pour 10 000 USD à 5,00 % sur 10 ans, le simple rapporte 5 000,00 USD (15 000,00 total), le composé mensuel 6 470,10 USD (16 470,10) et le continu 6 487,21 USD (16 487,21).

### Combien gagne-t-on réellement entre capitalisation annuelle, mensuelle et quotidienne ?

Le gain décisif provient du passage de l'intérêt simple à la capitalisation annuelle (+1 288,95 USD sur 10 000 USD à 5 % sur 10 ans). Passer d'annuel (16 288,95 USD) à mensuel (16 470,10 USD) ajoute 181,15 USD, tandis que le quotidien (16 486,65 USD) n'apporte que 16,55 USD supplémentaires sur dix ans.

### Comment la fiscalité annuelle et l'inflation pèsent-elles sur la capitalisation ?

L'imposition annuelle des intérêts réduit le capital qui continue de fructifier, et l'inflation réduit le pouvoir d'achat réel. Sur 10 000 USD plus 250 USD/mois à 6,00 % mensuel sur 15 ans (55 000 USD versés), le solde brut atteint 97 245,61 USD, une taxe de 24 % le ramène à 84 458,02 USD (9 302,53 USD d'impôt) et 2,5 % d'inflation abaisse le pouvoir d'achat réel à 58 315,35 USD.

### Comment convertir un taux nominal en taux effectif annuel (EAR / TAEG) ?

Appliquez EAR = (1 + r/n)^n - 1 (ou e^r - 1 en continu). Un taux nominal de 5,00 % correspond à 5,000 % annuel, 5,0625 % semestriel, 5,0945 % trimestriel, 5,1162 % mensuel, 5,1267 % quotidien et 5,1271 % continu.

### Quelle est la différence entre base exacte Act/365 et convention commerciale 30/360 ?

Act/365 rapporte les jours exacts à 365, alors que la convention bancaire européenne 30/360 compte 30 jours par mois et 360 jours par an (180/360 = exactement 0,5 an). Sur 50 000 EUR à 4,50 % simple pendant 180 jours en 30/360, les intérêts atteignent exactement 1 125,00 EUR.

### Quelle est la précision de la Règle des 72 face au temps de doublement logarithmique ?

À 5,00 % capitalisé mensuellement (5,1162 % EAR), le doublement exact demande 13,89 ans. La Règle des 69,3 (13,86 ans) est quasi exacte en capitalisation fréquente, tandis que la Règle des 72 (14,40 ans) donne une estimation rapide utile.

### Vaut-il mieux verser son épargne en début ou en fin de période ?

Verser en début de mois ou d'année accorde une période entière de capitalisation supplémentaire à chaque dépôt, augmentant le capital final sur longue durée.

### Quand utiliser cette Calculatrice d'Intérêts universelle plutôt qu'un simulateur dédié ?

Utilisez cet outil universel pour comparer simultanément les 7 régimes de capitalisation, vérifier les conventions de jours Act/365 ou 30/360 et mesurer le frein fiscal et inflationniste ; préférez les calculateurs dédiés pour les livrets réglementés, comptes à terme ou emprunts amortissables.
