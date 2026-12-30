---
metaTitle: "Calculatrice Financière 2026 — TVM (FV, PV, PMT)"
metaDescription: "Calculatrice financière TVM 2026 : Valeur Future (FV), Valeur Actuelle (PV), Mensualité (PMT), Taux (I/Y), Périodes (N), capitalisation continue, inflation et CSV."
faqs:
  - question: "Quelles sont les cinq variables TVM résolues par une calculatrice financière ?"
    answer: "Tout calcul de valeur temporelle de l'argent (TVM) relie cinq grandeurs : N (nombre total de périodes), I/Y (taux d'intérêt nominal annuel), PV (Valeur Actuelle ou capital de départ), PMT (flux périodique constant) et FV (Valeur Future ou solde final). À partir de quatre valeurs connues, de P/Y, de C/Y et du mode terme échu (END) ou à échoir (BGN), notre moteur résout exactement la cinquième avec la précision d'une TI BA II Plus."
  - question: "Pourquoi saisir les sorties de trésorerie en négatif et les entrées en positif ?"
    answer: "Les calculatrices financières professionnelles (HP 12C, TI BA II Plus, Excel) appliquent une convention de signe afin que la somme actualisée de tous les flux égale zéro. Les sommes qui quittent votre compte — capital investi (-25 000 EUR) ou versement mensuel (-1 000 EUR) — sont négatives, tandis que les sommes reçues — capital final (+638 826,69 EUR) ou montant emprunté (+400 000 EUR) — sont positives."
  - question: "Combien rapportent 25 000 EUR plus 1 000 EUR par mois sur 20 ans à 7,2 pour cent ?"
    answer: "Avec N = 240 mois, I/Y = 7,2 pour cent (taux effectif annuel de 7,442 pour cent), PV = -25 000 EUR et PMT = -1 000 EUR en mode END, la Valeur Future atteint exactement 638 826,69 EUR. Vos versements cumulés représentent 265 000 EUR et les intérêts composés ajoutent 373 826,69 EUR, soit 389 857,37 EUR en pouvoir d'achat réel avec 2,5 pour cent d'inflation."
  - question: "Quelle est la différence entre annuité de fin de période (END) et début de période (BGN) ?"
    answer: "En mode terme échu (END), chaque flux intervient en fin de période (crédits immobiliers, prêts auto, obligations). En mode terme à échoir (BGN), les paiements ont lieu au début de chaque période (loyers, crédit-bail, épargne programmée le 1er du mois). Passer notre plan sur 20 ans de END à BGN offre une période de capitalisation supplémentaire à chaque versement et ajoute 3 202,57 EUR (642 029,26 EUR au lieu de 638 826,69 EUR)."
  - question: "Comment trouver le taux d'intérêt requis (I/Y) quand PV et PMT sont tous deux non nuls ?"
    answer: "Dès qu'un capital initial et des versements réguliers coexistent, aucune formule algébrique fermée ne permet d'isoler I/Y. Notre moteur combine la méthode de Newton-Raphson et une dichotomie sécurisée pour converger vers le taux exact : atteindre 500 000 EUR en 15 ans (N = 180) avec 50 000 EUR au départ et 500 EUR par mois exige un taux nominal annuel de 11,2353 pour cent (11,832 pour cent effectif)."
  - question: "Comment fonctionne la séparation entre P/Y (paiements/an) et C/Y (capitalisations/an) ?"
    answer: "Alors que les crédits standards alignent P/Y = 12 et C/Y = 12, une hypothèque canadienne capitalise semestriellement (C/Y = 2) pour des paiements mensuels (P/Y = 12), et la finance quantitative utilise la capitalisation continue. Notre moteur calcule toujours le taux effectif par période de paiement : 10 000 EUR à 6,0 pour cent en capitalisation continue sur 10 ans produisent exactement 18 221,19 EUR (6,184 pour cent annuel effectif)."
  - question: "Combien de temps faut-il pour atteindre 1 000 000 EUR avec 50 000 EUR et 1 500 EUR/mois à 8 pour cent ?"
    answer: "En résolvant N pour PV = -50 000 EUR, PMT = -1 500 EUR, FV = +1 000 000 EUR et I/Y = 8,0 pour cent (capitalisation mensuelle, 8,300 pour cent effectif), l'objectif est atteint en exactement 224,83 mois, soit 18,74 ans. Vos apports totalisent 387 252,33 EUR et les intérêts composés génèrent 612 747,67 EUR."
  - question: "Peut-on utiliser cette calculatrice TVM pour un crédit immobilier, un prêt auto ou une rente ?"
    answer: "Oui. Pour PV = +400 000 EUR sur 360 mois à 6,5 pour cent (FV = 0), la mensualité exacte est -2 528,27 EUR (510 177,95 EUR d'intérêts). Pour un prêt auto de 35 000 EUR sur 60 mois à 5,9 pour cent, la mensualité vaut -675,02 EUR (5 501,31 EUR d'intérêts). Pour actualiser 500 EUR/mois et 100 000 EUR finaux sur 10 ans à 8 pour cent, la Valeur Actuelle est exactement -86 263,09 EUR."
---

# Calculatrice Financière TVM (2026) : Résolveur Double Précision FV, PV, PMT, I/Y & N

La **Valeur Temporelle de l'Argent (TVM)** constitue le socle mathématique de toute analyse financière : crédit immobilier, épargne retraite, évaluation obligataire, crédit-bail ou choix d'investissement. Un euro disponible aujourd'hui vaut davantage qu'un euro encaissé dans vingt ans, car il peut capitaliser immédiatement tout en échappant à l'érosion monétaire.

Cette Calculatrice Financière TVM 2026 reproduit avec exactitude le comportement des **TI BA II Plus**, **HP 12C** et fonctions Excel (`VC`, `VA`, `VPM`, `NPM`, `TAUX`) grâce à un moteur TypeScript double précision. Elle dissocie librement la fréquence des flux (**P/Y**) et la fréquence de capitalisation (**C/Y**, y compris la capitalisation continue), bascule entre terme échu (**END**) et terme à échoir (**BGN**), calcule le pouvoir d'achat réel après inflation et exporte les tableaux annuels ou périodiques au format CSV. Associez-la à la [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes) et à la [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) pour auditer n'importe quel calendrier de flux.

## Équation Fondamentale de Conservation TVM

Les cinq variables financières obéissent à une équation unique de conservation de la valeur future, où **r** est le taux effectif par période de paiement et **k** vaut **0** en mode **END** (annuité ordinaire) ou **1** en mode **BGN** (annuité de début de période) :

$$PV(1+r)^N + PMT \cdot \frac{(1+r)^N - 1}{r}(1 + r \cdot k) + FV = 0$$

Pour résoudre **FV**, **PV**, **PMT** ou **N**, le moteur applique des formules analytiques fermées dotées de garde-fous pour les taux nuls (`r = 0`). Lorsque l'inconnue est le taux nominal **I/Y** en présence d'un capital initial et de flux périodiques, notre solveur combine Newton-Raphson sécurisé et dichotomie encadrée afin de garantir une convergence rigoureuse. Pour des simulations mono-objectif rapides, consultez également le [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future), le [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle) et la [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet).

## Repères Auditables 2026 sur les Cinq Modes TVM

Le tableau ci-dessous compile les résultats vérifiés issus de notre moteur TVM 2026 pour les six scénarios de référence ainsi que la capitalisation continue :

| Scénario Vérifié 2026 | Mode | Paramètres (`N`, `I/Y`, `PV`, `PMT`, `FV`, Terme) | Résultat Exact | Taux Effectif (EAR) | Intérêts / Gains Totaux | Repère Réel / Équivalence |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| **Épargne Retraite (END)** | `FV` | `N=240`, `7,2%`, `PV=-25 000`, `PMT=-1 000` | **+638 826,69** | 7,442% | +373 826,69 | Réel (2,5% inf.) : **389 857,37** |
| **Épargne Retraite (BGN)** | `FV` | `N=240`, `7,2%`, `PV=-25 000`, `PMT=-1 000` (`BGN`) | **+642 029,26** | 7,442% | +377 029,26 | +3 202,57 grâce au début de mois |
| **Prêt Immobilier 30 Ans** | `PMT` | `N=360`, `6,5%`, `PV=+400 000`, `FV=0` | **-2 528,27/mois** | 6,697% | 510 177,95 | Sur 300 000 : -1 896,20/mois |
| **Crédit Auto 5 Ans** | `PMT` | `N=60`, `5,9%`, `PV=+35 000`, `FV=0` | **-675,02/mois** | 6,062% | 5 501,31 | Total remboursé : 40 501,31 |
| **Taux de Rendement Cible** | `I/Y` | `N=180`, `PV=-50 000`, `PMT=-500`, `FV=+500 000` | **11,2353% nom.** | 11,832% | +360 000,00 | Doubler en 10 ans : **6,9515%** |
| **Objectif 1 Million** | `N` | `I/Y=8,0%`, `PV=-50 000`, `PMT=-1 500`, `FV=+1 000 000` | **224,83 m (18,74 a)** | 8,300% | +612 747,67 | 10k+500/m→100k : **9,50 ans** |
| **Actualisation Flux (VA)** | `PV` | `N=120`, `I/Y=8,0%`, `PMT=+500`, `FV=+100 000` | **-86 263,09** | 8,300% | +73 736,91 | Valeur actuelle nette exacte |
| **Capitalisation Continue** | `FV` | `N=10`, `I/Y=6,0%`, `PV=-10 000`, `P/Y=1`, `C/Y=cont.` | **+18 221,19** | 6,184% | +8 221,19 | Formule d'Euler `e^(0,6)` |

Retenez deux enseignements majeurs de ces résultats vérifiés :
1. **L'avantage du terme à échoir (`BGN`) :** Verser 1 000 EUR le 1er du mois plutôt que le 30 pendant 20 ans à 7,2% rapporte **+3 202,57 EUR** supplémentaires (**642 029,26 EUR** contre **638 826,69 EUR**) sans effort d'épargne additionnel.
2. **Correction de l'inflation :** Même si **638 826,69 EUR** paraissent considérables, 20 ans d'inflation à 2,5% réduisent ce capital à **389 857,37 EUR** constants — un écart à approfondir dans la [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation) et le [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple).

## Convention de Signe et Pièges Classiques en TVM

La quasi-totalité des erreurs `SIGN_CONFLICT` provient de la saisie de toutes les variables en positif. Adoptez systématiquement votre propre point de vue de trésorerie :

- **Phase d'Épargne :** L'apport initial (`PV`) et les versements périodiques (`PMT`) sortent de votre compte (**négatifs**) ; le capital final récupéré (`FV`) entre sur votre compte (**positif**).
- **Phase d'Emprunt :** Le capital emprunté (`PV`) est encaissé (**positif**) ; les mensualités (`PMT`) et l'éventuelle valeur résiduelle (`FV`) sont décaissées (**négatives**).
- **Taux Nominal vs TAEG / EAR :** Un crédit à 6,5% nominal mensuel correspond à un taux effectif annuel de **6,697%**, et un placement à 6,0% en capitalisation continue atteint **6,184% effectif**.

Pour comparer le coût global des crédits et mesurer la performance réelle de vos capitaux, croisez vos analyses avec le [Calculateur TAEG](/fr/calculatrices/calculateur-taeg), la [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets), le [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr), le [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi), la [Calculatrice TRI](/fr/calculatrices/calculatrice-tri) et le [Calculateur Règle des 72](/fr/calculatrices/calculateur-regle-des-72).

## Relier la TVM aux Emprunts, Obligations et Projets Retraite

Une fois vos cinq grandeurs TVM verrouillées, prolongez l'étude avec nos simulateurs spécialisés :

1. **Crédits et Échéanciers :** Transformez vos mensualités `PMT` en plans complets avec remboursements anticipés via la [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement), la [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) et la [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire).
2. **Obligations et Rentes Viagères :** Calculez prix pied de coupon, rendement actuariel (YTM) et duration dans le [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations), ou modélisez des rentes différées et immédiates dans le [Calculateur de Rente](/fr/calculatrices/calculateur-rente) et le [Calculateur de Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente).
3. **Épargne Long Terme et Retraite :** Construisez votre trajectoire patrimoniale complète avec la [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) et la [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite).

## Questions Fréquentes

### Quelles sont les cinq variables TVM résolues par une calculatrice financière ?

Tout calcul de valeur temporelle de l'argent (TVM) relie cinq grandeurs : N (nombre total de périodes), I/Y (taux d'intérêt nominal annuel), PV (Valeur Actuelle ou capital de départ), PMT (flux périodique constant) et FV (Valeur Future ou solde final). À partir de quatre valeurs connues, de P/Y, de C/Y et du mode terme échu (END) ou à échoir (BGN), notre moteur résout exactement la cinquième avec la précision d'une TI BA II Plus.

### Pourquoi saisir les sorties de trésorerie en négatif et les entrées en positif ?

Les calculatrices financières professionnelles (HP 12C, TI BA II Plus, Excel) appliquent une convention de signe afin que la somme actualisée de tous les flux égale zéro. Les sommes qui quittent votre compte — capital investi (-25 000 EUR) ou versement mensuel (-1 000 EUR) — sont négatives, tandis que les sommes reçues — capital final (+638 826,69 EUR) ou montant emprunté (+400 000 EUR) — sont positives.

### Combien rapportent 25 000 EUR plus 1 000 EUR par mois sur 20 ans à 7,2 pour cent ?

Avec N = 240 mois, I/Y = 7,2 pour cent (taux effectif annuel de 7,442 pour cent), PV = -25 000 EUR et PMT = -1 000 EUR en mode END, la Valeur Future atteint exactement 638 826,69 EUR. Vos versements cumulés représentent 265 000 EUR et les intérêts composés ajoutent 373 826,69 EUR, soit 389 857,37 EUR en pouvoir d'achat réel avec 2,5 pour cent d'inflation.

### Quelle est la différence entre annuité de fin de période (END) et début de période (BGN) ?

En mode terme échu (END), chaque flux intervient en fin de période (crédits immobiliers, prêts auto, obligations). En mode terme à échoir (BGN), les paiements ont lieu au début de chaque période (loyers, crédit-bail, épargne programmée le 1er du mois). Passer notre plan sur 20 ans de END à BGN offre une période de capitalisation supplémentaire à chaque versement et ajoute 3 202,57 EUR (642 029,26 EUR au lieu de 638 826,69 EUR).

### Comment trouver le taux d'intérêt requis (I/Y) quand PV et PMT sont tous deux non nuls ?

Dès qu'un capital initial et des versements réguliers coexistent, aucune formule algébrique fermée ne permet d'isoler I/Y. Notre moteur combine la méthode de Newton-Raphson et une dichotomie sécurisée pour converger vers le taux exact : atteindre 500 000 EUR en 15 ans (N = 180) avec 50 000 EUR au départ et 500 EUR par mois exige un taux nominal annuel de 11,2353 pour cent (11,832 pour cent effectif).

### Comment fonctionne la séparation entre P/Y (paiements/an) et C/Y (capitalisations/an) ?

Alors que les crédits standards alignent P/Y = 12 et C/Y = 12, une hypothèque canadienne capitalise semestriellement (C/Y = 2) pour des paiements mensuels (P/Y = 12), et la finance quantitative utilise la capitalisation continue. Notre moteur calcule toujours le taux effectif par période de paiement : 10 000 EUR à 6,0 pour cent en capitalisation continue sur 10 ans produisent exactement 18 221,19 EUR (6,184 pour cent annuel effectif).

### Combien de temps faut-il pour atteindre 1 000 000 EUR avec 50 000 EUR et 1 500 EUR/mois à 8 pour cent ?

En résolvant N pour PV = -50 000 EUR, PMT = -1 500 EUR, FV = +1 000 000 EUR et I/Y = 8,0 pour cent (capitalisation mensuelle, 8,300 pour cent effectif), l'objectif est atteint en exactement 224,83 mois, soit 18,74 ans. Vos apports totalisent 387 252,33 EUR et les intérêts composés génèrent 612 747,67 EUR.

### Peut-on utiliser cette calculatrice TVM pour un crédit immobilier, un prêt auto ou une rente ?

Oui. Pour PV = +400 000 EUR sur 360 mois à 6,5 pour cent (FV = 0), la mensualité exacte est -2 528,27 EUR (510 177,95 EUR d'intérêts). Pour un prêt auto de 35 000 EUR sur 60 mois à 5,9 pour cent, la mensualité vaut -675,02 EUR (5 501,31 EUR d'intérêts). Pour actualiser 500 EUR/mois et 100 000 EUR finaux sur 10 ans à 8 pour cent, la Valeur Actuelle est exactement -86 263,09 EUR.
