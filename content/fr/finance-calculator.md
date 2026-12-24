---
title: "Calculatrice Financière"
metaTitle: "Calculatrice Financière 2026 — TVM (FV, PV, PMT)"
description: "Résolvez les 5 variables TVM : Valeur Future (FV), Valeur Actuelle (PV), Mensualité (PMT), Taux (I/Y) et Périodes (N) avec capitalisation P/Y, C/Y et export CSV."
metaDescription: "Calculatrice financière TVM 2026 : Valeur Future (FV), Valeur Actuelle (PV), Mensualité (PMT), Taux (I/Y), Périodes (N), capitalisation continue, inflation et CSV."
metaKeywords: "calculatrice financiere 2026, valeur temporelle argent, tvm calculateur, valeur future, valeur actuelle, mensualite pmt, taux effectif"
faqs:
  - question: "Quelles cinq variables cette Calculatrice Financière TVM résout-elle ?"
    answer: "Elle calcule au choix la Valeur Future (FV), le Versement Périodique (PMT), le Taux d'Intérêt Annuel (I/Y), le Nombre de Périodes (N) ou la Valeur Actuelle (PV). Saisissez quatre paramètres connus et changez d'onglet pour obtenir le cinquième en double précision."
  - question: "Pourquoi les dépôts et mensualités portent-ils un signe négatif (−) ?"
    answer: "Conformément à la convention des calculatrices financières (TI BA II Plus, HP 12C, Excel), les sorties de trésorerie (dépôts, remboursements) sont négatives (−) et les entrées (capital emprunté, retrait final) sont positives (+)."
  - question: "Quelle différence entre fin de période (END) et début de période (BGN) ?"
    answer: "En fin de période (END, terme échu — standard des crédits), chaque versement fructifie dès la période suivante. En début de période (BGN, à échoir — loyers, épargne programmée le 1er), chaque contribution gagne un cycle supplémentaire : sur 10 000 € + 200 €/mois à 6 % sur 15 ans, BGN porte le capital de 82 704,68 € à 82 995,50 € (+290,82 €)."
  - question: "Comment la calculatrice gère-t-elle la capitalisation semestrielle canadienne (P/Y = 12, C/Y = 2) ?"
    answer: "Lorsque la fréquence de paiement (P/Y) diffère de la capitalisation (C/Y), le moteur calcule le taux périodique exact r = (1 + I/Y / C/Y)^(C/Y / P/Y) − 1. Pour un prêt hypothécaire canadien de 500 000 $ sur 25 ans à 5,5 % (C/Y = 2), la mensualité exacte est de −3 051,96 $/mois (taux effectif 5,576 %)."
  - question: "Comment le taux d'intérêt (I/Y) est-il résolu avec des versements périodiques ?"
    answer: "Lorsque PMT ≠ 0, l'équation TVM est un polynôme de degré N sans inverse algébrique direct ; notre moteur combine Newton-Raphson analytique et bissection encadrée pour converger à plus de 12 décimales."
  - question: "Comment évaluer son pouvoir d'achat réel après inflation ?"
    answer: "Saisissez une inflation annuelle optionnelle pour déflater la valeur future par (1 + inflation)^années. Un portefeuille nominal de 82 704,68 € sur 15 ans avec 2,0 % d'inflation correspond à 61 450,79 € en euros constants d'aujourd'hui."
  - question: "Quelle est la différence entre capitalisation annuelle, mensuelle et continue ?"
    answer: "À 7,20 % nominal, le taux annuel effectif passe de 7,200 % (annuel) à 7,442 % (mensuel) et atteint sa limite mathématique de 7,466 % en capitalisation continue (e^rt)."
  - question: "Dois-je saisir un taux brut ou net de frais et de fiscalité ?"
    answer: "Déduisez les frais de gestion annuels avant le calcul. Pour un PEA, une assurance-vie, un CELI ou un pilier 3a, simulez le rendement net de frais ; pour un livret fiscalisé (PFU 30 %), appliquez le taux net d'impôt."
---

En gestion de patrimoine comme en finance d'entreprise, la **valeur temporelle de l'argent (TVM)** relie cinq variables indissociables : **`FV`**, **`PV`**, **`PMT`**, **`I/Y`** et **`N`**. Cette **Calculatrice Financière (Studio TVM)** offre la précision d'une **TI BA II Plus / HP 12C / Excel** dans votre navigateur : résolution des 5 modes, échéances **fin (`END`) ou début (`BGN`) de période**, fréquences **`P/Y` et `C/Y` indépendantes** (y compris la capitalisation semestrielle canadienne et continue), pouvoir d'achat net d'**inflation** et export **CSV** (`€`, `CAD`, `CHF`, `$`).

## Équation Unifiée de la Valeur Temporelle de l'Argent

Les cinq onglets résolvent une seule identité d'équilibre avec le taux périodique effectif $r$ et le paramètre d'échéance $t \in \{0\ (\text{END}), 1\ (\text{BGN})\}$ :

$$PV(1 + r)^N + \text{PMT}(1 + r \cdot t)\frac{(1 + r)^N - 1}{r} + FV = 0, \qquad r = \left(1 + \frac{I/Y}{C/Y}\right)^{C/Y / P/Y} - 1$$

En capitalisation continue, $r = e^{(I/Y)/(P/Y)} - 1$ ; à taux nul ($r = 0$), l'équation devient exactement $PV + \text{PMT} \cdot N + FV = 0$.

## Exemples Vérifiés sur les 5 Modes TVM

| Scénario (Mode) | Paramètres (`P/Y = 12`) | Résultat Calculé | Intérêts Totaux | Taux Effectif |
| :--- | :--- | ---: | ---: | :---: |
| **Épargne 15 Ans (`FV`, `END`)** | `N=180`, `6,0%`, `PV=-10 000 €`, `PMT=-200 €`, `2%` infl | **+82 704,68 €** *(Réel : 61 450,79 €)* | 36 704,68 € | 6,168 % |
| **Épargne 15 Ans (`FV`, `BGN`)** | `N=180`, `6,0%`, `PV=-10 000 €`, `PMT=-200 €`, 1er du mois | **+82 995,50 €** *(+290,82 €)* | 36 995,50 € | 6,168 % |
| **Hypothèque Canada (`PMT`)** | `N=300`, `5,5%`, `PV=+500 000 $`, `FV=0`, **`C/Y=2`** | **−3 051,96 $ / mois** | 415 587,22 $ | 5,576 % |
| **Prêt Immo 30 Ans (`PMT`)** | `N=360`, `6,5%`, `PV=+400 000 €`, `FV=0`, `C/Y=12` | **−2 528,27 € / mois** | 510 177,95 € | 6,697 % |
| **Crédit Auto 5 Ans (`PMT`)** | `N=60`, `5,9%`, `PV=+35 000 €`, `FV=0` | **−675,02 € / mois** | 5 501,31 € | 6,062 % |
| **Rendement Requis (`I/Y`)** | `N=180`, `PV=-50 000 €`, `PMT=-500 €`, `FV=+500 000 €` | **11,2353 % nominal** | 360 000,00 € | 11,832 % |
| **Horizon 1 Million (`N`)** | `8,0%`, `PV=-50 000 €`, `PMT=-1 500 €`, `FV=+1 M€` | **224,83 mois (18,74 ans)** | 612 747,67 € | 8,300 % |
| **Actualisation (`PV`)** | `N=120`, `8,0%`, `PMT=+500 €`, `FV=+100 000 €` | **−86 263,09 €** | 73 736,91 € | 8,300 % |

## Bonnes Pratiques de Modélisation Financière

- **Respectez la convention des signes :** Pour résoudre `I/Y` ou `N`, les sorties et les entrées doivent porter des signes opposés ; le bouton **+/−** inverse instantanément un flux.
- **Intégrez frais et inflation :** Des frais annuels de `1,5 %` amenuisent fortement la capitalisation sur 20 ans ; activez le champ d'inflation pour mesurer votre vrai pouvoir d'achat.
- **Complétez par nos simulateurs dédiés :** Utilisez la [Calculatrice TRI](/fr/calculatrices/calculatrice-tri) pour des flux irréguliers, la [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire) pour l'immobilier ou la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) avec fiscalité.

## Calculatrices Financières, TVM et Crédits Associées

Poursuivez vos analyses avec nos outils financiers spécialisés :

- **TVM et Intérêts Composés :** [Valeur Future](/fr/calculatrices/calculateur-valeur-future) · [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle) · [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes) · [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets) · [Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet) · [Calculateur de Rente](/fr/calculatrices/calculateur-rente)
- **Crédits et Amortissement :** [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement) · [Amortissement](/fr/calculatrices/calculatrice-amortissement) · [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) · [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire) · [Prêt Auto](/fr/calculatrices/calculatrice-pret-auto) · [Prêt Personnel](/fr/calculatrices/calculateur-pret-personnel)
- **Investissement et Épargne :** [Investissement](/fr/calculatrices/calculatrice-investissement) · [Calculatrice TRI (IRR)](/fr/calculatrices/calculatrice-tri) · [Obligations](/fr/calculatrices/calculateur-d-obligations) · [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite) · [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) · [Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement)
- **Inflation, Devises et Budget :** [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation) · [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises) · [Calculateur de Budget](/fr/calculatrices/calculateur-budget) · [Remboursement Carte de Crédit](/fr/calculatrices/remboursement-cartes-de-credit)
