---
title: "Calculateur d'Amortissement Hypothécaire"
metaTitle: "Amortissement Hypothécaire 2026 — Tableau Prêt"
description: "Simulez votre mensualité fixe, tableau d'amortissement annuel et mensuel, remboursement anticipé, point de bascule, taux semestriel canadien et export CSV."
metaDescription: "Calculateur d'amortissement hypothécaire 2026 : tableau annuel et mensuel, remboursement anticipé, point de bascule, capitalisation canadienne et export CSV."
metaKeywords: "calculateur amortissement hypothécaire 2026, tableau d'amortissement prêt immobilier, remboursement anticipé, point de bascule, taux semestriel canadien, TAEG"
faqs:
  - question: "Quelle est la différence entre le taux nominal du tableau d'amortissement et le TAEG ?"
    answer: "Le taux nominal (taux débiteur) calcule uniquement les intérêts mensuels sur le capital restant dû et construit votre tableau d'amortissement hors assurance. Le TAEG agrège en plus assurance emprunteur, frais de dossier, garantie (hypothèque/caution) et courtage pour comparer objectivement les offres bancaires."
  - question: "Qu'est-ce que le point de bascule d'un prêt immobilier ?"
    answer: "Le point de bascule est le mois exact où la part de capital amorti dépasse durablement celle des intérêts dans votre mensualité fixe. Sur un prêt de 250 000 € à 4,20 % sur 25 ans, il intervient au 103e mois (8 ans et 7 mois) : 674,59 € de capital contre 672,76 € d'intérêts."
  - question: "Combien économise un remboursement anticipé de 15 000 € au bout de 5 ans ?"
    answer: "Injecter 15 000 € en remboursement anticipé partiel au 60e mois sur un emprunt de 250 000 € à 4,20 % (25 ans) tout en conservant la même mensualité raccourcit la durée de 24 mois (2 ans) et supprime 18 276,77 € d'intérêts futurs."
  - question: "Comment la capitalisation semestrielle canadienne modifie-t-elle la mensualité ?"
    answer: "Au Canada, la loi impose une capitalisation semestrielle sur les prêts hypothécaires à taux fixe : r_CA = (1 + i / 2)^(1/6) - 1. Sur 250 000 CAD à 4,20 % sur 25 ans, la mensualité baisse à 1 342,30 CAD (vs 1 347,36 € en France), économisant 1 518,05 CAD d'intérêts."
  - question: "Comment fonctionne le tableau d'amortissement pour un prêt à taux zéro (PTZ 0 %) ?"
    answer: "Lorsque le taux saisi est de 0 %, la mensualité vaut exactement le capital divisé par le nombre de mois et 100 % de chaque versement amortit le capital. Notre moteur génère intégralement l'échéancier annuel et mensuel sans erreur à 0 %."
  - question: "Vaut-il mieux réduire la durée ou la mensualité lors d'un remboursement anticipé ?"
    answer: "Réduire la durée génère une économie d'intérêts et d'assurance emprunteur nettement supérieure, car la mensualité maintenue accélère chaque amortissement suivant. Réduire la mensualité ne se justifie que pour alléger un taux d'endettement tendu."
  - question: "Quel est le plafond légal des indemnités de remboursement anticipé (IRA) ?"
    answer: "En France, les IRA sont plafonnées par le Code de la consommation au plus petit de 6 mois d'intérêts sur le capital remboursé ou 3 % du capital restant dû. En Belgique, l'indemnité de remploi est plafonnée à 3 mois d'intérêts."
  - question: "Puis-je télécharger mon tableau d'amortissement complet mois par mois ?"
    answer: "Oui. Ouvrez l'onglet Tableau & CSV, sélectionnez la vue Annuel ou Mensuel et cliquez sur Exporter CSV pour récupérer toutes les échéances (capital, intérêts, solde restant dû et LTV) dans Excel."
---

Lors de la signature d'un prêt immobilier, la mensualité seule masque l'essentiel : la vitesse réelle à laquelle votre capital diminue. Pendant le premier tiers du crédit, les intérêts absorbent une large part de chaque échéance tandis que le capital restant dû baisse lentement.

Notre **Calculateur d'Amortissement Hypothécaire 2026** génère instantanément votre **tableau d'amortissement annuel et mensuel**, simule vos **remboursements anticipés (mensuels, annuels, ponctuels ou bihebdomadaires)**, calcule le **point de bascule** et le **solde à 7 ou 10 ans**, prend en charge la **capitalisation semestrielle canadienne** et le **taux 0 % (PTZ)**, compare **15 à 30 ans** et exporte le tableau complet en CSV.

## Formules d'amortissement constant et conventions France / Canada

Pour un capital emprunté $C_0$, $n = 12t$ mensualités et un taux mensuel $r$ (`i / 12` en France/Belgique/Suisse, ou `(1 + i / 2)^(1/6) - 1` au Canada) :

```text
Mensualité Hors Assurance : M   = C_0 × [ r(1 + r)^n ] / [ (1 + r)^n - 1 ]
Intérêts du Mois k :        I_k = C_(k-1) × r
Capital Amorti Mois k :     A_k = (M - I_k) + Anticipé_k
Point de Bascule (A > I) :  k*  = ceil( n + 1 - ln(2) / ln(1 + r) )
```

Pour une vision complète incluant frais de notaire, assurance et rachat de crédit, combinez ce tableau avec notre [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire), notre [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) et notre [Calculateur de Rachat de Crédit Immobilier](/fr/calculatrices/calculateur-de-rachat-de-credit-immobilier).

## Exemple vérifié : 250 000 € à 4,20 % sur 25 ans (`300` mois)

1. **Mensualité hors assurance (`r = 0,0035`) :** **`1 347,36 €/mois`** (`154 206,74 €` d'intérêts totaux, coût global `404 206,74 €`).
2. **Ventilation initiale et jalons :**
   - **Mois 1 :** `875,00 €` d'intérêts (`64,9 %`) pour `472,36 €` de capital → Solde `249 527,64 €`.
   - **Point de bascule :** **Mois `103`** (`8` ans et `7` mois : `674,59 €` de capital vs `672,76 €` d'intérêts).
   - **Fin d'année 10 (mois `120`) :** Après `40 %` de la durée, le solde restant dû reste à **`179 707,26 €`** (`71,9 %` du prêt).
3. **Capitalisation semestrielle canadienne (`r_CA = 0,34698 %`) :** La mensualité descend à **`1 342,30 CAD`**, économisant **`1 518,05 CAD`** d'intérêts.

## Comparatif des durées pour 250 000 € à 4,20 %

| Durée | Mensualité (Hors Ass.) | Intérêts Mois 1 | Point de Bascule | Solde à 7 Ans | Intérêts Totaux | Coût Total |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **15 ans** | 1 874,38 € | 875,00 € | Mois 1 | 152 605 € | 87 388 € | 337 388 € |
| **20 ans** | 1 541,43 € | 875,00 € | Mois 43 | 185 053 € | 119 942 € | 369 942 € |
| **25 ans** | 1 347,36 € | 875,00 € | Mois 103 | 203 966 € | 154 207 € | 404 207 € |
| **30 ans** | 1 222,54 € | 875,00 € | Mois 163 | 216 130 € | 190 115 € | 440 115 € |

Injecter **15 000 €** en versement ponctuel au **60e mois** sur le prêt de 25 ans réduit la durée de **24 mois** et efface **`18 276,77 €`** d'intérêts futurs.

## Calculatrices immobilières et financières complémentaires

- **Crédit Immobilier & Amortissement :** [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire) · [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) · [Remboursement Hypothécaire](/fr/calculatrices/calculateur-remboursement-hypothecaire) · [Rachat de Crédit Immobilier](/fr/calculatrices/calculateur-de-rachat-de-credit-immobilier) · [Hypothèque 15 Ans](/fr/calculatrices/calculatrice-hypothecaire-15-ans) · [Hypothèque 30 Ans](/fr/calculatrices/calculatrice-hypothecaire-30-ans)
- **Prêts Spécifiques & Régionaux :** [Calculateur Prêt FHA](/fr/calculatrices/calculateur-pret-fha) · [Prêt Hypothécaire VA](/fr/calculatrices/calculateur-de-pret-hypothecaire-va) · [Hypothèque Canadienne](/fr/calculatrices/calculatrice-hypothecaire-canadienne) · [Calculateur HELOC](/fr/calculatrices/calculateur-heloc)
- **Achat et Location :** [Abordabilité Maison](/fr/calculatrices/calculateur-abordabilite-maison) · [Calculateur d'Apport Initial](/fr/calculatrices/calculateur-apport-initial) · [Louer vs Acheter](/fr/calculatrices/calculateur-louer-vs-acheter) · [Calculateur de Loyer](/fr/calculatrices/calculateur-de-loyer)
- **Taux, Endettement & Épargne :** [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) · [Calculateur TAEG](/fr/calculatrices/calculateur-taeg) · [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets) · [Ratio d'Endettement](/fr/calculatrices/calculateur-ratio-endettement) · [Calculateur de Budget](/fr/calculatrices/calculateur-budget) · [Compte Épargne Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement)
