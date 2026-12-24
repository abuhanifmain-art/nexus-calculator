---
title: "Calculateur de Versement de Rente"
metaTitle: "Versement de Rente 2026 — Revenu & Durée"
description: "Calculateur de Versement de Rente 2026 : rente mensuelle à durée fixe, longévité du capital, seuil perpétuel, pouvoir d'achat réel, fiscalité, capital requis et CSV."
metaDescription: "Calculateur de Versement de Rente 2026 : rente mensuelle à durée fixe, longévité du capital, seuil perpétuel, pouvoir d'achat réel, fiscalité, capital requis et CSV."
faqs:
  - question: "Quelle différence distingue une rente certaine d'une rente viagère ?"
    answer: "Une rente certaine (durée fixe) verse un revenu sur un horizon déterminé jusqu'à épuisement du capital ou conservation d'un capital résiduel transmissible aux héritiers. Une rente viagère garantit le paiement jusqu'au décès, couvrant le risque de longévité contre l'aliénation du capital auprès de l'assureur."
  - question: "À partir de quel montant la rente devient-elle perpétuelle ?"
    answer: "Dès que votre retrait périodique reste inférieur ou égal aux intérêts générés sur la période (V <= Capital × taux périodique). Sur 250 000 € placés à 4,50 % (0,375 % par mois), le seuil perpétuel est de 937,50 € par mois : le capital nominal ne s'épuise jamais."
  - question: "Comment l'inflation affecte-t-elle une rente nominale fixe ?"
    answer: "Avec 2,5 % d'inflation annuelle, une mensualité fixe perd environ 39 % de son pouvoir d'achat en 20 ans. Notre simulateur calcule à la fois le pouvoir d'achat réel en dernière année et le montant de départ d'une rente indexée sur l'inflation."
  - question: "Quelle est la différence entre terme échu et terme à échoir ?"
    answer: "À terme échu (fin de période), le capital entier fructifie pendant le premier mois avant le premier retrait. À terme à échoir (début de période), le premier versement a lieu le jour 1, réduisant légèrement chaque mensualité par le facteur 1 / (1 + r)."
  - question: "Comment sont imposées les rentes en France, en Suisse et au Canada ?"
    answer: "En France, une rente viagère à titre onéreux (assurance-vie, PEA) n'est imposée que sur une fraction selon l'âge (40 % entre 60 et 69 ans, 30 % dès 70 ans), alors qu'une rente issue d'un PER déduit est imposée comme une pension. En Suisse (LPP) et au Canada (FERR), les versements s'ajoutent généralement au revenu imposable."
  - question: "Puis-je simuler un décaissement tout en conservant un capital à transmettre ?"
    answer: "Oui. Indiquez le montant souhaité dans le champ Capital Résiduel / Transmission du Mode 1 : la mensualité s'ajuste exactement pour préserver cette réserve à l'échéance."
  - question: "Quel capital faut-il pour toucher 2 000 € par mois pendant 20 ans ?"
    answer: "Dans le Mode 3 (Capital Requis), à 4,50 % par an sur 20 ans, il faut 316 131 € pour consommer le capital jusqu'à zéro, ou 533 333 € pour percevoir 2 000 €/mois à perpétuité sur les seuls intérêts."
  - question: "Comment limiter le risque de séquence des rendements à la retraite ?"
    answer: "Une baisse boursière durant les cinq premières années de retraits accélère irréversiblement l'érosion du capital. Sécurisez deux à trois ans de dépenses sur un livret ou un compte à terme avant d'entamer le décaissement."
---

Transformer un capital retraite — qu'il provienne d'un **PER**, d'une assurance-vie, d'un **2e pilier LPP** suisse ou d'un **FERR** canadien — en revenu mensuel fiable exige d'équilibrer rendement, durée de vie, fiscalité et érosion monétaire.

Ce **Calculateur de Versement de Rente 2026** combine trois modules complémentaires : le **Mode 1** détermine la **rente à durée fixe** (terme échu ou à échoir) avec **capital résiduel transmissible**, suivi du **pouvoir d'achat réel après inflation**, **fiscalité** sur intérêts ou 100 % imposable et export CSV ; le **Mode 2** calcule la **longévité exacte du capital** avec détection de **rente perpétuelle** ; et le **Mode 3** résout le **capital initial requis** selon un barème de rendement de `3 % à 7 %`.

## Équations du décaissement : versement, longévité et capital requis

La mensualité (`V`) avec capital résiduel optionnel (`L`), le nombre d'échéances avant épuisement (`n`) et le capital requis (`PV`) obéissent à trois formules actuarielles directes :

$$V = \frac{\left(C_0 - L(1 + r)^{-n}\right) \cdot r}{1 - (1 + r)^{-n}} \qquad\Big|\qquad n = -\frac{\ln\!\left(1 - \frac{C_0 \cdot r}{V}\right)}{\ln(1 + r)} \qquad\Big|\qquad PV = V \cdot \frac{1 - (1 + r)^{-n}}{r} + L(1 + r)^{-n}$$

- **Terme à échoir (début de période) :** Divisez `V` par `(1 + r)` lorsque la rente est versée au premier jour de chaque cycle.
- **Régime perpétuel :** Tant que `V <= C_0 × r`, les seuls intérêts couvrent vos prélèvements et le capital ne diminue jamais.
- **Pouvoir d'achat & impôts :** Affinez l'érosion monétaire dans notre [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation) et la fiscalité dans la [Calculatrice d'Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu).

## Études de cas vérifiées : Europe (`€`) et Canada (`CAD`)

### Cas 1 (Mode 1) : Rente mensuelle sur `250 000 €` à `4,50 %` pendant `20` ans
1. **Mensualité brute constante (`240` mois) :** **`1 581,62 €/mois`** (`18 979,48 €/an`).
2. **Total perçu et intérêts :** **`379 589,63 €`** encaissés sur 20 ans, dont **`129 589,63 €`** d'intérêts produits pendant le décaissement.
3. **Seuil perpétuel :** Tout prélèvement inférieur ou égal à **`937,50 €/mois`** préserve indéfiniment le capital nominal de `250 000 €`.

### Cas 2 (Mode 2) : Longévité d'un FERR de `200 000 CAD` à `5,00 %` (`1 200 CAD/mois`)
Le retrait mensuel de `1 200 CAD` dépassant le seuil perpétuel de `833,33 CAD/mois`, le FERR finance exactement **`23 ans et 9 mois`** (`285,14` mensualités), pour **`342 170,50 CAD`** perçus au total (**`142 170,50 CAD`** d'intérêts).

## Barème de référence : mensualité brute pour `200 000 €`

| Horizon de Décaissement | Rendement `2,0 %` | Rendement `4,0 %` | Rendement `6,0 %` | Intérêts Totaux à `4,0 %` |
| :--- | :---: | :---: | :---: | :---: |
| **10 ans (`120` mois)** | `1 840,27 €` | `2 024,90 €` | `2 220,41 €` | `42 988 €` |
| **15 ans (`180` mois)** | `1 287,02 €` | `1 479,38 €` | `1 687,71 €` | `66 288 €` |
| **20 ans (`240` mois)** | `1 011,77 €` | `1 211,96 €` | `1 432,86 €` | `90 871 €` |
| **25 ans (`300` mois)** | `847,71 €` | `1 055,67 €` | `1 288,60 €` | `116 702 €` |
| **30 ans (`360` mois)** | `739,24 €` | `954,83 €` | `1 199,10 €` | `143 739 €` |
| **Rente Perpétuelle (`∞`)** | `333,33 €` | `666,67 €` | `1 000,00 €` | Capital préservé |

## Trois réflexes clés pour sécuriser votre revenu de retraite

1. **Constituer un coussin de trésorerie sécurisé :** Isolez 2 à 3 ans de retraits sur un support sans risque via notre [Calculatrice d'Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement) ou [Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot).
2. **Anticiper la transmission patrimoniale :** Si vous fixez un capital résiduel en Mode 1, estimez l'impact successoral avec notre [Calculateur de Droits de Succession](/fr/calculatrices/calculateur-droits-de-succession).
3. **Articuler rente privée et retraite publique :** Croisez vos simulations avec la [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite) et le [Calculateur de Sécurité Sociale](/fr/calculatrices/calculateur-de-securite-sociale).

## Calculatrices de retraite, rente et épargne associées

Complétez votre stratégie patrimoniale grâce à nos calculateurs vérifiés :

- **Retraite & Décaissement :** [Calculateur de Rente](/fr/calculatrices/calculateur-rente), [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), [Calculateur 401(k)](/fr/calculatrices/calculateur-401k), [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira), [Sécurité Sociale](/fr/calculatrices/calculateur-de-securite-sociale), [Calculateur RMD](/fr/calculatrices/calculateur-rmd) et [Retraite Anticipée FIRE](/fr/calculatrices/calculatrice-fire-retraite-anticipee).
- **Placements, Obligations & Épargne :** [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), [Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), [Réinvestissement de Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations) et [Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot).
- **Valeur Temps, Inflation & Impôts :** [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), [Valeur Future](/fr/calculatrices/calculateur-valeur-future), [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere), [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation), [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets), [Calculatrice TRI](/fr/calculatrices/calculatrice-tri), [Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu) et [Droits de Succession](/fr/calculatrices/calculateur-droits-de-succession).
