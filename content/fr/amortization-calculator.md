---
title: "Calculatrice d'Amortissement"
metaTitle: "Calculatrice d'Amortissement — Tableau & Intérêts"
description: "Générez un tableau d'amortissement annuel et mensuel complet avec remboursements anticipés, amortissement constant, option Canada et export CSV."
metaDescription: "Calculez votre tableau d'amortissement annuel et mensuel (mensualités constantes ou amortissement constant, remboursement anticipé, Canada et export CSV)."
metaKeywords: "calculatrice amortissement, tableau d'amortissement prêt, amortissement constant, remboursement anticipé, capitalisation semestrielle canada, export csv amortissement"
faqs:
  - question: "Quelle est la différence entre mensualités constantes et amortissement constant ?"
    answer: "Avec des mensualités constantes (système français), l'échéance reste fixe tandis que la part de capital augmente progressivement. Avec l'amortissement constant (système allemand), la fraction de capital remboursée chaque mois est fixe et les mensualités diminuent au fil du temps, réduisant le coût total des intérêts."
  - question: "Pourquoi paie-t-on autant d'intérêts au début d'un tableau d'amortissement ?"
    answer: "Les intérêts de chaque mois s'appliquent au capital restant dû. Au démarrage, ce solde est maximal, mobilisant une grande part des premières mensualités avant que l'amortissement ne s'accélère."
  - question: "Comment fonctionne la capitalisation semestrielle pour une hypothèque canadienne ?"
    answer: "Au Canada, la loi impose une capitalisation semestrielle sur les prêts hypothécaires à taux fixe. En sélectionnant 'Semestrielle (Hypothèque Canada)' dans Avancé, la calculatrice utilise le taux mensuel exact r = (1 + Taux/2)^(1/6) − 1."
  - question: "Quel est le gain réel d'un versement anticipé mensuel ou annuel ?"
    answer: "100 % des versements supplémentaires viennent en déduction directe du capital restant dû, supprimant les intérêts futurs sur cette tranche. Notre panneau Optionnel calcule instantanément les mois et euros économisés."
  - question: "Qu'est-ce que le point de bascule d'un prêt amortissable ?"
    answer: "Le point de bascule est la première échéance mensuelle où le capital amorti devient supérieur aux intérêts du mois. La calculatrice l'affiche automatiquement avec le cap des 50 % remboursés."
  - question: "Comment le paiement aux deux semaines (bi-hebdomadaire) accélère-t-il le remboursement ?"
    answer: "Verser la moitié de la mensualité toutes les deux semaines représente 26 demi-paiements par an, soit 13 mensualités complètes au lieu de 12, ce qui raccourcit sensiblement la durée totale du crédit."
  - question: "Peut-on simuler un prêt à taux zéro (0 %) ?"
    answer: "Oui. À 0 %, le capital est divisé uniformément sur la durée totale (C / N) sans aucun intérêt, avec génération complète de l'échéancier annuel et mensuel."
  - question: "Puis-je télécharger le tableau d'amortissement au format Excel / CSV ?"
    answer: "Oui. Cliquez sur 'Exporter CSV' pour obtenir l'échéancier mensuel complet (date, solde initial, mensualité, capital, intérêts, versement extra et solde final)."
---

Le **tableau d'amortissement** détaille mois après mois et année après année la répartition de chaque échéance entre capital amorti et intérêts. Notre **Calculatrice d'Amortissement** intègre les **remboursements anticipés** (mensuels, annuels et ponctuels), le **paiement bi-hebdomadaire accéléré**, le choix entre **mensualités constantes** et **amortissement constant**, la **capitalisation semestrielle canadienne** et l'**export CSV**.

## Formule Actuarielle d'Amortissement

$$M = C_0 \times \frac{r(1 + r)^N}{(1 + r)^N - 1}, \qquad I_k = CRD_{k-1} \cdot r, \qquad A_k = M - I_k, \qquad CRD_k = CRD_{k-1} - A_k - E_k$$

*   **Europe (France, Belgique, Suisse)** : $r = T_{\text{annuel}} / 1200$
*   **Hypothèque fixe au Canada** : $r = (1 + T_{\text{annuel}} / 200)^{1/6} - 1$

## Jalons Clés : Prêt de 200 000 € sur 20 ans à 3,60 %

| Échéance | Mensualité (€) | Intérêts (€) | Capital amorti (€) | Intérêts cumulés (€) | Capital restant dû (€) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mois 1** | 1 170,22 | 600,00 | 570,22 | 600,00 | 199 429,78 |
| **Mois 10 (bascule)** | 1 170,22 | 584,42 | 585,80 | 5 922,41 | 194 220,21 |
| **Mois 60 (5 ans)** | 1 170,22 | 489,77 | 680,45 | 32 788,74 | 162 575,54 |
| **Mois 120 (10 ans)** | 1 170,22 | 355,79 | 814,43 | 58 208,80 | 117 782,40 |
| **Mois 240 (solde)** | 1 171,19 | 3,50 | 1 167,69 | **80 853,77** | **0,00** |

## Outils Associés

Complétez votre simulation avec notre [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire), notre [Calculatrice de Prêt Auto](/fr/calculatrices/calculatrice-pret-auto) ou notre [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret).
