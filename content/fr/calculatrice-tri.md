---
title: "Calculatrice TRI & VAN"
description: "Calculez gratuitement le Taux de Rentabilité Interne (TRI), TRIM, XIRR à dates irrégulières, Valeur Actuelle Nette (VAN), Indice de Profitabilité, MOIC et Payback."
metaTitle: "Calculatrice TRI & VAN 2026 — TRIM, XIRR et Payback"
metaDescription: "Calculez gratuitement le Taux de Rentabilité Interne (TRI), TRIM, XIRR à dates irrégulières, VAN, Indice de Profitabilité, MOIC et tableau DCF."
metaKeywords: "calculatrice tri, taux de rentabilité interne, calcul tri van, trim mirr, xirr dates irrégulières, indice de profitabilité, délai de récupération actualisé"
faqs:
  - question: "Qu'est-ce qu'un « bon » Taux de Rentabilité Interne (TRI) ?"
    answer: "Un TRI est satisfaisant dès lors qu'il dépasse votre Coût Moyen Pondéré du Capital (CMPC / WACC) compte tenu du risque. À titre indicatif, l'immobilier locatif vise souvent 8 % à 12 %, le Private Equity 18 % à 25 % et le capital-risque plus de 25 %."
  - question: "Quelle est la différence entre TRI, TRIM (MIRR) et XIRR ?"
    answer: "Le TRI standard s'applique à des flux espacés régulièrement et suppose le réinvestissement des gains au taux du TRI lui-même. Le TRIM (TRI Modifié) corrige ce biais via des taux distincts de financement et de réinvestissement. Le XIRR calcule le rendement annualisé exact sur des dates irrégulières (base 365 jours, identique à =TRI.PAIEMENTS() dans Excel)."
  - question: "Pourquoi un projet peut-il avoir plusieurs TRI ?"
    answer: "Selon la règle des signes de Descartes, lorsque les flux changent de signe plus d'une fois (par exemple un investissement initial puis de gros travaux CapEx en année 3), l'équation de la VAN peut s'annuler plusieurs fois. Notre moteur détecte ces changements de signe et fournit le TRIM et la VAN pour trancher sans ambiguïté."
  - question: "Quelle différence sépare le TRI de la VAN et du ROI ?"
    answer: "Le ROI mesure le gain global sans tenir compte de la valeur temporelle de l'argent. Le TRI exprime le taux de rendement annualisé pour lequel la VAN vaut zéro, tandis que la VAN mesure la création de richesse nette en euros aujourd'hui."
  - question: "Que mesurent l'Indice de Profitabilité (IP) et le MOIC ?"
    answer: "L'Indice de Profitabilité (IP = VA des Entrées ÷ VA des Sorties) mesure la valeur créée par euro actualisé investi (IP > 1 équivaut à une VAN positive). Le Multiple de Capital (MOIC = Encaissements Totaux ÷ Décaissements Totaux) indique combien de fois le capital investi est récupéré."
  - question: "Le taux d'actualisation (CMPC) modifie-t-il le TRI ?"
    answer: "Non : le TRI dépend uniquement des montants et dates des flux de trésorerie. En revanche, le taux d'actualisation pilote directement la VAN, l'Indice de Profitabilité et le délai de récupération actualisé."
  - question: "Quelle différence entre délai de récupération simple et délai actualisé ?"
    answer: "Le délai de récupération simple (Payback) indique la durée nécessaire pour récupérer la mise initiale en flux nominaux. Le délai actualisé tient compte du coût du capital (CMPC) avant de mesurer le point mort."
  - question: "Pourquoi le TRI affiche-t-il « Aucune Solution Réelle » ?"
    answer: "Le calcul d'un TRI réel exige au moins un flux négatif (investissement) et au moins un flux positif (encaissement). Si tous les flux sont de même signe, la courbe VAN ne coupe jamais zéro."
---

## Guide Complet du TRI, TRIM, XIRR et de la VAN (2026)

Le **Taux de Rentabilité Interne (TRI)** correspond au taux d'actualisation annualisé qui annule la **Valeur Actuelle Nette (VAN)** d'un investissement. Notre **Calculatrice TRI & VAN** intègre un solveur numérique hybride robuste, le **TRI Modifié (TRIM)**, le **XIRR à dates irrégulières**, l'**Indice de Profitabilité (IP)**, le **MOIC**, les **délais de récupération simple et actualisé**, le **Profil de la VAN**, l'import Excel rapide et l'export CSV.

### Équations Financières Clés

1. **Taux de Rentabilité Interne (TRI) :** Résout le taux $r$ tel que :
   $$\text{VAN}(r) = \sum_{t=0}^{n} \frac{CF_t}{(1+r)^t} = 0$$
2. **XIRR (Dates Irrégulières — Excel `=TRI.PAIEMENTS`) :**
   $$\text{XNPV}(r) = \sum_{i=0}^{n} \frac{CF_i}{(1+r)^{(d_i - d_0)/365}} = 0$$
3. **TRI Modifié (TRIM / MIRR) :**
   $$\text{TRIM} = \left(\frac{\text{VF}(\text{Flux Positifs},\, r_r)}{-\text{VA}(\text{Flux Négatifs},\, r_f)}\right)^{\frac{1}{n}} - 1$$

### Exemple Concret : Investissement Locatif sur 5 Ans (100 000 €)

Pour un achat de **100 000 €**, des loyers nets de **8 000 €/an** sur 4 ans et une revente en Année 5 à **120 000 €** + loyer (`128 000 €`) avec un taux d'actualisation de **8 %** :
- **TRI :** **11,20 %** (supérieur au CMPC de `8 %`, soit `+320 bps`)
- **TRIM (8 % / 8 %) :** **10,79 %**
- **VAN à 8 % :** **13 612 €** · **IP :** **1,14×** · **MOIC :** **1,60×**

### Calculatrices Financières et Immobilières Complémentaires

Approfondissez vos dossiers d'investissement avec notre [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Calculateur de Taux de Capitalisation](/fr/calculatrices/calculateur-de-taux-de-capitalisation) et [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement).
