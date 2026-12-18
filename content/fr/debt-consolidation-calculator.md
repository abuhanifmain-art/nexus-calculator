---
title: "Calculateur de Consolidation de Dettes"
metaTitle: "Calculateur de Consolidation de Dettes (2026)"
description: "Comparez le coût total, le TAEG et les mensualités de vos emprunts actuels avec un rachat de crédit unique (frais financés ou comptant, matrice des durées et audit par prêt)."
metaDescription: "Simulez votre regroupement de dettes et rachat de crédit : comparez TAEG réel avec frais de dossier, nouvelle mensualité, piège de durée et économie nette."
metaKeywords: "calculateur de consolidation de dettes, rachat de crédit, regroupement de prêts, taux moyen pondéré, TAEG frais dossier, économie d'intérêts, amortissement prêt personnel"
faqs:
  - question: "Une baisse de mensualité signifie-t-elle toujours que la consolidation de dettes est rentable ?"
    answer: "Non. Réduire la mensualité en allongeant fortement la durée de remboursement (72 ou 84 mois) peut augmenter le coût total des intérêts, même lorsque le nouveau taux nominal est nettement inférieur au taux moyen pondéré de vos dettes actuelles. Utilisez notre Matrice Durées / Pièges pour visualiser le point de bascule."
  - question: "Comment les frais de dossier et les indemnités de remboursement anticipé modifient-ils le calcul ?"
    answer: "Lorsque les frais de dossier ou de courtage sont financés à même le nouveau prêt, ils majorent le capital emprunté et génèrent eux-mêmes des intérêts pendant toute la durée du contrat. En France, pour un crédit à la consommation dont le capital remboursé par anticipation dépasse 10 000 € sur douze mois, l'indemnité de remboursement anticipé (IRA) est plafonnée à 1 % du montant remboursé (0,5 % s'il reste moins d'un an). Saisissez-les dans le champ Frais Fixes / IRA."
  - question: "Quelle est la différence entre le taux nominal et le TAEG lors d'un rachat de crédit ?"
    answer: "Le taux nominal sert uniquement à calculer les intérêts sur le capital restant dû. Le Taux Annuel Effectif Global (TAEG), obligatoire en France et en Belgique, agrège le taux nominal et les frais initiaux. Notre moteur calcule automatiquement votre TAEG réel afin de comparer deux offres objectivement."
  - question: "Faut-il inclure un prêt existant dont le taux est inférieur à celui du rachat ?"
    answer: "Non. Inclure un crédit auto ou un prêt personnel à taux inférieur dans un regroupement plus cher dégrade votre bilan net. Notre onglet Audit par Crédit repère automatiquement ces emprunts et permet de les exclure en un clic."
  - question: "Que se passe-t-il si la mensualité d'une dette actuelle est inférieure aux intérêts mensuels ?"
    answer: "Si la mensualité versée sur une carte de crédit ou un crédit renouvelable ne couvre pas les intérêts générés chaque mois (M ≤ B × r), le capital ne s'amortit jamais et la dette croît indéfiniment (amortissement négatif). Notre calculateur signale immédiatement cette spirale et montre comment un prêt amortissable fixe y met fin."
  - question: "Que gagne-t-on en conservant la même mensualité globale après le regroupement ?"
    answer: "Si votre trésorerie le permet, réaffecter la baisse de mensualité au remboursement accéléré du nouveau prêt (à taux plus faible) réduit fortement la durée et multiplie les économies d'intérêts. Le bandeau d'accélération affiche ce gain automatiquement."
  - question: "Un prêt de consolidation de dettes affecte-t-il le dossier ou la cote de crédit ?"
    answer: "Au Canada, la demande initiale entraîne une brève enquête de crédit, mais solder des cartes de crédit saturées abaisse le ratio d'utilisation du crédit renouvelable et améliore généralement la cote à moyen terme. En France (FICP), en Belgique et en Suisse (ZEK), un regroupement consenti hors incident n'entraîne aucun fichage négatif et peut ramener le taux d'endettement sous 35 %."
  - question: "Quand privilégier la méthode avalanche plutôt qu'un rachat de crédit ?"
    answer: "Si aucune banque ne propose un TAEG inférieur à votre taux moyen pondéré actuel, ou si les frais de dossier annulent l'économie, conservez vos prêts séparés et affectez chaque euro excédentaire au crédit le plus cher (méthode avalanche)."
---

Cumuler plusieurs soldes de cartes de crédit, un crédit renouvelable et des prêts personnels complique le suivi budgétaire et alourdit la charge d'intérêts. La **consolidation de dettes** — appelée **rachat de crédit** ou **regroupement de prêts** en France et en Belgique — consiste à solder ces encours grâce à un emprunt unique à mensualité fixe. Avant de signer, il convient de vérifier si l'opération produit une réelle économie ou si elle se contente d'alléger la mensualité au prix d'un surcoût global.

Ce calculateur confronte l'amortissement résiduel de vos dettes actuelles à celui du prêt consolidé, en intégrant le taux nominal, la durée et les frais de dossier financés.

## Équations d'Amortissement et Rentabilité d'un Regroupement

Le modèle actuariel s'applique à toute devise (euros `€`, dollars canadiens `$ CA` ou francs suisses `CHF`).

### 1. Situation actuelle : taux pondéré et durée restante

Pour $k$ dettes de solde $B_i$, de taux annuel $t_i$ (taux mensuel $r_i = t_i / 12$) et de mensualité $M_i$, le capital total $C_{\text{total}}$ et le taux moyen pondéré $\bar{t}$ valent :

$$C_{\text{total}} = \sum_{i=1}^{k} B_i \qquad \text{et} \qquad \bar{t} = \frac{\sum_{i=1}^{k} B_i \cdot t_i}{C_{\text{total}}}$$

Pour chaque encours dont la mensualité dépasse les intérêts mensuels ($M_i > B_i \cdot r_i$), le nombre de mois restants $n_i$ s'obtient par :

$$n_i = -\frac{\ln\!\left(1 - \dfrac{B_i \cdot r_i}{M_i}\right)}{\ln(1 + r_i)}$$

Le coût résiduel cumulé atteint $K_{\text{actuel}} = \sum_{i=1}^{k} M_i \cdot n_i$, dont $I_{\text{actuel}} = K_{\text{actuel}} - C_{\text{total}}$ d'intérêts.

### 2. Prêt consolidé et seuil de viabilité

Avec des frais de dossier financés au taux décimal $f$, un nouveau taux annuel $t_{\text{nouv}}$ ($r_{\text{nouv}} = t_{\text{nouv}} / 12$) et une durée de $N$ mois, le capital financé vaut $C_{\text{nouv}} = C_{\text{total}} \cdot (1 + f)$ et la mensualité fixe s'établit à :

$$M_{\text{nouv}} = \frac{C_{\text{nouv}} \cdot r_{\text{nouv}}}{1 - (1 + r_{\text{nouv}})^{-N}}$$

Le coût total ressort à $K_{\text{nouv}} = M_{\text{nouv}} \cdot N$ (coût net de financement $I_{\text{nouv}} = K_{\text{nouv}} - C_{\text{total}}$, frais inclus). L'opération est rentable lorsque l'économie nette $\Delta K = K_{\text{actuel}} - K_{\text{nouv}}$ est positive.

## Exemple Chiffré Pas à Pas : Consolider 24 000 € de Crédits

Un ménage regroupe **trois encours** totalisant **$24\,000\text{ €}$** et **$750{,}00\text{ €}$** de mensualités :

1. **Crédit renouvelable** : $6\,000\text{ €}$ à $19{,}80\,\%$ ($r_1 = 0{,}0165$), $190\text{ €}$/mois $\Rightarrow$ $44{,}98\text{ mois}$, coût **$8\,546{,}79\text{ €}$** ($2\,546{,}79\text{ €}$ d'intérêts).
2. **Prêt personnel** : $11\,000\text{ €}$ à $11{,}40\,\%$ ($r_2 = 0{,}0095$), $320\text{ €}$/mois $\Rightarrow$ $41{,}81\text{ mois}$, coût **$13\,380{,}55\text{ €}$** ($2\,380{,}55\text{ €}$ d'intérêts).
3. **Crédit auto résiduel** : $7\,000\text{ €}$ à $8{,}40\,\%$ ($r_3 = 0{,}0070$), $240\text{ €}$/mois $\Rightarrow$ $32{,}74\text{ mois}$, coût **$7\,857{,}05\text{ €}$** ($857{,}05\text{ €}$ d'intérêts).

* **Bilan actuel** : Taux moyen pondéré de **$12{,}63\,\%$** ($12{,}625\,\%$), coût total de **$29\,784{,}39\text{ €}$**, soit **$5\,784{,}39\text{ €}$** d'intérêts.
* **Offre étudiée** : **$6{,}90\,\%$** ($r_{\text{nouv}} = 0{,}00575$) sur **$48\text{ mois}$**, avec **$1{,}5\,\%$** de frais financés ($360{,}00\text{ €}$).
  * Capital financé : $24\,000 \times 1{,}015 = \mathbf{24\,360{,}00\text{ €}}$.
  * Nouvelle mensualité : $\dfrac{24\,360 \times 0{,}00575}{1 - (1{,}00575)^{-48}} = \mathbf{582{,}20\text{ €}}$.
  * Coût total : $582{,}2011 \times 48 = \mathbf{27\,945{,}65\text{ €}}$ (soit $3\,945{,}65\text{ €}$ d'intérêts et frais).
* **Résultat** : Gain de trésorerie de **$167{,}80\text{ €}$/mois** et **économie globale nette de $1\,838{,}74\text{ €}$**.

## Comparatif des Scénarios sur 24 000 € de Dettes

Pour cet encours (coût actuel $29\,784{,}39\text{ €}$, mensualité $750{,}00\text{ €}$) avec $1{,}5\,\%$ de frais financés, la durée choisie inverse rapidement la rentabilité :

| Scénario (Taux / Durée) | Mensualité | Écart mensuel | Coût total | Bilan net |
| :--- | :--- | :--- | :--- | :--- |
| **6,90 % sur 36 mois** | 751,05 € | −1,05 € | 27 037,90 € | **+2 746,49 €** |
| **6,90 % sur 48 mois** | 582,20 € | +167,80 € | 27 945,65 € | **+1 838,74 €** |
| **6,90 % sur 60 mois** | 481,21 € | +268,79 € | 28 872,52 € | **+911,86 €** |
| **6,90 % sur 72 mois** | 414,15 € | +335,85 € | 29 818,44 € | **−34,06 €** |
| **6,90 % sur 84 mois** | 366,47 € | +383,53 € | 30 783,31 € | **−998,93 €** |
| **8,50 % sur 48 mois** | 600,43 € | +149,57 € | 28 820,77 € | **+963,62 €** |
| **8,50 % sur 72 mois** | 433,08 € | +316,92 € | 31 181,86 € | **−1 397,48 €** |

Dès $72\text{ mois}$, l'allongement efface l'avantage d'un taux pourtant divisé presque par deux.

## Conseils Pratiques et Pièges à Éviter

* **Écarter les prêts déjà peu coûteux** : Conservez séparément tout emprunt dont le taux reste inférieur à celui du regroupement (prêt auto promotionnel ou éco-prêt à taux zéro).
* **Comparer le TAEG complet et le cadre réglementaire** : En France (taux d'usure trimestriel de la Banque de France), en Belgique et en Suisse (Loi fédérale sur le crédit à la consommation), intégrez l'assurance emprunteur, les frais de courtage et les indemnités de remboursement anticipé éventuelles. Au Canada, distinguez un prêt de consolidation amortissable à taux fixe d'une marge de crédit à taux variable, exposée aux hausses de taux directeur.
* **Confronter la consolidation à la méthode avalanche** : Si votre capacité d'épargne mensuelle suffit, concentrer chaque euro ou dollar excédentaire sur la dette au taux le plus élevé (ici le crédit renouvelable à $19{,}80\,\%$) permet parfois d'économiser sans payer de frais de dossier.
* **Clôturer les réserves reconstituées** : Le piège majeur après consolidation consiste à réutiliser les cartes de crédit ou réserves renouvelables soldées, ce qui double l'endettement.
* **Limiter l'allongement de durée** : Passer de $60$ à $48\text{ mois}$ exige $101\text{ €}$/mois en plus mais économise $927\text{ €}$. Si vous devez allonger pour revenir sous le seuil d'endettement de $35\,\%$ (repère HCSF en France), prévoyez des remboursements anticipés partiels dès que votre budget le permet.

## Calculatrices de Crédit et de Dettes Associées

* [Calculateur de Remboursement de Dette](/fr/calculatrices/calculateur-remboursement-dette) — Comparez les méthodes boule de neige et avalanche sans contracter de nouvel emprunt.
* [Calculatrice de Paiement Minimum Carte](/fr/calculatrices/calculatrice-de-paiement-minimum-carte-de-credit) — Mesurez le coût réel des paiements minimums sur vos cartes renouvelables.
* [Calculateur de Prêt Personnel](/fr/calculatrices/calculateur-pret-personnel) — Évaluez vos mensualités et tableaux d'amortissement pour un crédit amortissable fixe.
* [Calculateur de TAEG](/fr/calculatrices/calculateur-taeg) — Déterminez le coût annuel effectif global frais de dossier et assurance inclus.
* [Calculateur de Budget](/fr/calculatrices/calculateur-budget) — Dégagez une capacité de remboursement mensuelle grâce à la règle 50/30/20.
