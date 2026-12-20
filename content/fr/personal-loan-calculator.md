---
title: "Calculateur de Prêt Personnel"
metaTitle: "Calculateur Prêt Personnel 2026 — Mensualité"
description: "Estimez votre mensualité constante, le TAEG actuariel avec frais de dossier, le gain d'un remboursement anticipé, le rachat de crédit et le taux d'endettement HCSF."
metaDescription: "Calculateur prêt personnel 2026 : mensualité fixe, TAEG réel avec frais de dossier, remboursement anticipé, rachat crédit renouvelable, taux HCSF 35% et CSV."
metaKeywords: "calculateur pret personnel 2026, simulation credit consommation, calcul mensualite taeg, frais dossier taeg, rachat credit, tableau amortissement"
faqs:
  - question: "Quelle est la différence entre le taux débiteur nominal et le TAEG d'un prêt personnel ?"
    answer: "Le taux débiteur nominal sert uniquement à calculer les intérêts mensuels sur le capital restant dû. Le TAEG (Taux Annuel Effectif Global), obligatoire en France et en Belgique, intègre les intérêts capitalisés selon la méthode actuarielle ainsi que les frais de dossier et coûts obligatoires, ce qui en fait le seul repère fiable pour comparer deux banques."
  - question: "Quels sont les montants et durées légales d'un prêt personnel non affecté ?"
    answer: "En France, le prêt personnel relève du crédit à la consommation encadré par le Code de la consommation pour un capital compris entre 200 € et 75 000 € et une durée supérieure à 3 mois, généralement de 12 à 84 mois. Contrairement au crédit affecté (auto ou travaux), les fonds sont versés librement sans justificatif de facture."
  - question: "Des indemnités de remboursement anticipé (IRA) s'appliquent-elles sur un prêt personnel ?"
    answer: "En France, le remboursement anticipé d'un crédit à la consommation est totalement gratuit jusqu'à 10 000 € par période de 12 mois. Au-delà de ce seuil, l'indemnité légale est plafonnée à 1 % du capital remboursé par anticipation si la durée restante dépasse un an, ou à 0,5 % si elle est inférieure ou égale à un an."
  - question: "Comment les frais de dossier font-ils grimper le TAEG d'un prêt personnel ?"
    answer: "Pour un prêt de 18 000 € à 5,40 % nominal sur 48 mois, le TAEG sans frais vaut 5,54 %. Si la banque prélève 1 % de frais de dossier (180 €) au déblocage (17 820 € nets reçus), le TAEG actuariel grimpe à 6,08 % pour la même mensualité de 417,80 €."
  - question: "L'assurance emprunteur est-elle obligatoire pour un prêt personnel ?"
    answer: "Non, l'assurance décès-invalidité est juridiquement facultative pour un prêt personnel. Si vous y adhérez, vérifiez si la prime est calculée sur le capital initial (constante) ou sur le capital restant dû (dégressive), et consultez le TAEA affiché sur la fiche d'informations précontractuelles européennes normalisées (FIPEN)."
  - question: "Comment un prêt personnel impacte-t-il le taux d'endettement HCSF de 35 % ?"
    answer: "Toute mensualité de crédit à la consommation s'ajoute directement à vos charges dans le plafond de 35 % des revenus nets fixé par le HCSF en France. Une mensualité de 417,80 €/mois réduit par exemple votre capacité d'emprunt immobilier d'environ 72 000 € sur 20 ans à 3,50 %."
  - question: "Combien économise un complément mensuel ou un remboursement anticipé ?"
    answer: "Sur un emprunt de 18 000 € à 5,40 % sur 48 mois (417,80 €/mois), verser 100 € supplémentaires par mois réduit la durée de 48 à 38 mois (10 mois gagnés) et fait chuter les intérêts totaux de 2 054,24 € à 1 618,55 € — soit 435,70 € d'intérêts économisés."
  - question: "Quel est le délai légal de rétractation après signature d'un prêt personnel ?"
    answer: "En France, en Belgique et en Suisse, vous disposez d'un droit légal de rétractation de 14 jours calendaires à compter de la signature du contrat pour renoncer sans frais ni justification."
---

Le **prêt personnel** est un crédit à la consommation amortissable à taux fixe et à échéances constantes qui finance librement un projet — travaux, véhicule, trésorerie ou rachat de crédits renouvelables coûteux — sans justificatif de facture ni hypothèque. Avant de signer une offre en France, en Belgique, en Suisse ou au Canada, simuler le coût réel incluant frais de dossier et taux d'endettement reste indispensable.

Notre **Calculateur de Prêt Personnel 2026** réunit trois outils complémentaires : **(1)** le calcul de la **mensualité constante**, du **TAEG actuariel réel** avec frais de dossier et de l'économie d'un remboursement anticipé ; **(2)** un **Simulateur de Rachat de Crédit Renouvelable** à budget mensuel identique ; et **(3)** une **Jauge d'Endettement HCSF (35 %)** assortie d'une matrice par profil de taux. Vous pouvez également croiser vos scénarios avec notre [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) ou vérifier l'équivalence actuarielle dans le [Calculateur de TAEG](/fr/calculatrices/calculateur-taeg).

---

## 1. Formule d'Amortissement et Calcul Actuariel du TAEG

### Mensualité constante hors assurance
Pour un capital emprunté $C$, un taux débiteur annuel nominal $t_a$ et une durée de $n$ mois ($t_m = t_a / 12$), la mensualité constante $M$ vaut :

$$M = C \times \frac{t_m (1 + t_m)^n}{(1 + t_m)^n - 1}$$

À chaque échéance $k$, les intérêts portent uniquement sur le capital restant dû précédent ($I_k = CRD_{k-1} \times t_m$), tandis que le capital amorti progresse ($A_k = M - I_k$).

### Équivalence actuarielle du TAEG avec frais de dossier
Le **TAEG** (Taux Annuel Effectif Global) intègre les frais de dossier $F$ retenus au déblocage par actualisation actuarielle :

$$C - F = \sum_{k=1}^{n} \frac{M}{(1 + \text{TAEG})^{k/12}}$$

Même avec $F = 0$, la capitalisation mensuelle actuarielle donne $\text{TAEG} = (1 + t_m)^{12} - 1$, légèrement supérieur au taux nominal. Consultez le détail mois par mois dans notre [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) ou retrouvez le taux implicite d'une offre grâce à la [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet).

---

## 2. Exemple Chiffré Pas à Pas : Emprunt de 18 000 € sur 48 Mois

Prenons un prêt personnel de **18 000,00 €** sur **48 mois (4 ans)** au taux débiteur nominal fixe de **5,40 %**, assorti de **1 % de frais de dossier (180,00 €)** prélevés au déblocage :

1. **Taux mensuel et facteur de capitalisation :** $t_m = 0{,}054 \div 12 = 0{,}0045$ ; $(1{,}0045)^{48} \approx 1{,}240501$.
2. **Mensualité constante :** **417,80 €/mois**.
3. **Coût total du financement :** Cumul des 48 échéances = **20 054,24 €**, dont **2 054,24 €** d'intérêts. En incluant les **180,00 €** de frais de dossier, le coût global s'élève à **2 234,24 €**.
4. **Capital net débloqué et TAEG réel :** Vous recevez **17 820,00 €** nets ; sans frais, le TAEG s'établit à **5,54 %**, mais les 180 € de frais portent le **TAEG actuariel réel à 6,08 %** (taux nominal effectif de **5,91 %**).
5. **Effet d'un remboursement anticipé mensuel (+100 €/mois) :** En ajoutant 100 €/mois au capital, le prêt est soldé en **38 mois** (**10 mois gagnés**) et les intérêts tombent de **2 054,24 €** à **1 618,55 €** (**435,70 € économisés**).

---

## 3. Tableau Comparatif : Durée et Taux pour un Prêt de 18 000 € (Hors Frais)

| Durée ($n$) | Mensualité (5,40 %) | Intérêts (5,40 %) | Coût relatif (5,40 %) | Mensualité (7,20 %) | Intérêts (7,20 %) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **24 mois** | 792,91 € | 1 029,92 € | 5,72 % | 807,54 € | 1 380,95 € |
| **36 mois** | 542,71 € | 1 537,73 € | 8,54 % | 557,44 € | 2 067,67 € |
| **48 mois** | 417,80 € | 2 054,24 € | 11,41 % | 432,70 € | 2 769,82 € |
| **60 mois** | 342,99 € | 2 579,44 € | 14,33 % | 358,12 € | 3 487,35 € |
| **72 mois** | 293,24 € | 3 113,31 € | 17,30 % | 308,61 € | 4 220,19 € |
| **84 mois** | 257,81 € | 3 655,81 € | 20,31 % | 273,43 € | 4 968,24 € |

Doubler la durée de 36 à 72 mois allège la mensualité de 249,47 €, mais fait plus que doubler les intérêts (de 1 537,73 € à 3 113,31 € à 5,40 %).

---

## 4. Bonnes Pratiques et Pièges à Éviter

- **Comparer sur le TAEG et le coût total en euros :** En France, le TAEG ne peut jamais dépasser le taux d'usure trimestriel publié par la Banque de France.
- **Vérifier le rachat de crédit renouvelable :** Remplacer un crédit renouvelable ou une carte à 21 % par un prêt amortissable à taux fixe peut diviser le coût des intérêts par trois ; testez le regroupement complet dans notre [Calculateur de Consolidation de Dettes](/fr/calculatrices/calculateur-de-consolidation-de-dettes), la [Calculatrice Paiement Minimum Carte](/fr/calculatrices/calculatrice-de-paiement-minimum-carte-de-credit) ou le [Remboursement Cartes de Crédit](/fr/calculatrices/remboursement-cartes-de-credit).
- **Maîtriser le plafond HCSF de 35 % :** Évaluez votre reste à vivre et l'impact sur un projet immobilier avec notre [Calculateur de Ratio d'Endettement](/fr/calculatrices/calculateur-ratio-endettement), la [Calculatrice de Budget](/fr/calculatrices/calculateur-budget) et la [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire).
- **Rembourser par anticipation tôt dans le contrat :** En France, tout remboursement anticipé inférieur ou égal à 10 000 € sur 12 mois est exonéré d'indemnité (IRA). Planifiez votre désendettement avec le [Calculateur de Remboursement de Dette](/fr/calculatrices/calculateur-remboursement-dette).

---

## Calculateurs Financiers et de Crédit Associés

Retrouvez l'ensemble de nos outils de simulation de crédit, d'endettement et de budget :

- **Crédit, Taux et Amortissement :** [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) · [Calculateur de TAEG](/fr/calculatrices/calculateur-taeg) · [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) · [Calculatrice Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet) · [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets) · [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement)
- **Rachat de Crédits et Endettement :** [Consolidation de Dettes](/fr/calculatrices/calculateur-de-consolidation-de-dettes) · [Remboursement de Dette](/fr/calculatrices/calculateur-remboursement-dette) · [Paiement Minimum Carte](/fr/calculatrices/calculatrice-de-paiement-minimum-carte-de-credit) · [Remboursement Cartes de Crédit](/fr/calculatrices/remboursement-cartes-de-credit) · [Ratio d'Endettement](/fr/calculatrices/calculateur-ratio-endettement)
- **Auto, Véhicules et Projets Dédiés :** [Calculatrice Prêt Auto](/fr/calculatrices/calculatrice-pret-auto) · [Calculatrice Leasing Auto (LOA/LLD)](/fr/calculatrices/calculatrice-de-location) · [Prêt Camping-Car](/fr/calculatrices/calculatrice-de-pret-camping-car) · [Prêt Bateau](/fr/calculatrices/calculateur-pret-bateau) · [Prêt Moto](/fr/calculatrices/calculatrice-de-pret-moto) · [Prêt Étudiant](/fr/calculatrices/calculatrice-pret-etudiant) · [Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel) · [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire)
- **Revenus, Budget et Épargne :** [Calculatrice de Budget](/fr/calculatrices/calculateur-budget) · [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire) · [Compte d'Épargne Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement)
