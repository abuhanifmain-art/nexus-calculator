---
slug: bond-calculator
title: "Calculateur d'Obligations (2026) : Prix, TRA, Duration, Convexité & YTC"
metaTitle: "Calculateur d'Obligations 2026 : Prix, TRA & YTC"
metaDescription: "Calculez en 2026 le cours pied de coupon, TRA/effectif, duration modifiée, convexité, coupon couru, rendement au rappel (YTC) et rendement net."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "Quelle est la différence entre cours pied de coupon et prix dirty d'une obligation ?"
    answer: "Le cours pied de coupon (clean price) est le prix coté en bourse hors intérêts courus. Le prix dirty (prix plein) ajoute le coupon couru depuis le dernier détachement : c'est la somme réellement débitée au règlement. Sur une obligation semestrielle de 1 000 USD à 5 % cotée 925,61 USD pied de coupon après 60 jours écoulés, le coupon couru est de 8,22 USD et le prix dirty atteint 933,83 USD."
  - question: "Pourquoi le cours d'une obligation baisse-t-il quand les taux montent ?"
    answer: "Une obligation existante verse un coupon fixe ; si les taux du marché augmentent, son cours doit reculer afin que l'acheteur obtienne le nouveau taux de rendement actuariel (TRA) exigé. Sur une OAT à 8 ans à coupon 4 % et TRA 5 % (sensibilité 6,63, convexité 54,14), une hausse de +100 pb fait baisser le cours de 6,37 %, alors qu'une baisse de -100 pb le fait grimper de 6,91 %."
  - question: "Comment distinguer taux facial, rendement courant et TRA (YTM) ?"
    answer: "Le taux facial (4,00 %) s'applique au nominal, le rendement courant divise le coupon par le cours pied de coupon (40 / 935,37 = 4,28 %), tandis que le TRA (5,00 %) intègre à la fois les coupons et la plus-value de 64,63 EUR réalisée lors du remboursement au pair de 1 000 EUR à l'échéance."
  - question: "Quand faut-il analyser le rendement au rappel (YTC) et le Yield to Worst (YTW) ?"
    answer: "Dès qu'une obligation callable cote au-dessus du pair (avec prime), l'émetteur a intérêt à la rembourser par anticipation pour se refinancer moins cher. Sur une obligation de 10 ans à 5 % cotée 1 068 USD et rappelable au pair à 5 ans, le TRA ressort à 4,16 % mais le YTC tombe à 3,51 %, qui devient le véritable Yield to Worst (YTW)."
  - question: "Que mesurent la duration de Macaulay, la sensibilité (duration modifiée) et le DV01 ?"
    answer: "La duration de Macaulay mesure la durée de vie moyenne pondérée des flux actualisés (6,96 ans pour une OAT 8 ans à 4 % et TRA 5 %, ou 10,00 ans exacts pour un zéro-coupon 10 ans). La duration modifiée (6,63) estime la variation en pourcentage pour 100 pb de taux, et le DV01 (0,62 EUR pour 1 000 EUR nominal) chiffre le gain ou la perte par point de base."
  - question: "Pourquoi la convexité positive protège-t-elle un portefeuille obligataire ?"
    answer: "Grâce à la convexité positive, une baisse des taux génère une plus-value supérieure à la moins-value causée par une hausse de taux de même ampleur. Sur une obligation zéro-coupon à 10 ans (convexité 100,18), un repli de -100 pb rapporte +10,29 % tandis qu'un choc haussier de +100 pb limite la baisse à -9,28 %."
  - question: "Comment la flat tax (PFU 30 %) affecte-t-elle le rendement obligataire en France ?"
    answer: "En compte-titres ordinaire français, les coupons et la prime de remboursement subissent par défaut le Prélèvement Forfaitaire Unique de 30 % (12,8 % d'impôt sur le revenu et 17,2 % de prélèvements sociaux). Sur une OAT 8 ans affichant un TRA brut de 5,00 %, le PFU de 30 % ramène le TRA net après impôt à 3,53 %."
  - question: "Quelle est la particularité d'une obligation canadienne par rapport à une OAT européenne ?"
    answer: "Les obligations d'État européennes (OAT, Bund) détachent généralement un coupon annuel (fréquence 1), où TRA nominal et taux effectif sont identiques. Les obligations canadiennes et américaines versent un coupon semestriel (fréquence 2) : une obligation canadienne 10 ans à 5 % achetée 920 CAD offre un TRA nominal de 6,08 %, soit un taux effectif annuel (EAY) de 6,17 %."
---

Évaluer une obligation d'État (OAT, Bund, Bon du Trésor), une obligation d'entreprise ou un titre municipal exige de dépasser le simple taux facial du coupon. En 2026, dans un environnement de taux normalisés en zone euro comme en Amérique du Nord, tout investisseur rigoureux doit contrôler le **cours pied de coupon (clean price)**, le **prix dirty** incluant le coupon couru, le **taux de rendement actuariel (TRA / YTM)**, le **taux effectif annuel (EAY)**, la **duration modifiée**, la **convexité**, le **Yield to Worst (YTW)** et le **rendement net après fiscalité**.

Notre Calculateur d'Obligations fonctionne dans les deux sens : saisissez un TRA cible pour obtenir la juste valeur intrinsèque, ou entrez le cours observé chez votre courtier pour extraire le TRA exact par résolution numérique, en coupon annuel, semestriel, trimestriel ou mensuel.

## Formule d'Actualisation Obligataire

Le cours pied de coupon d'une obligation à taux fixe correspond à la somme actualisée de ses coupons futurs et de sa valeur nominale remboursée à l'échéance :

$$P = \sum_{t=1}^{N} \frac{C}{(1 + y/m)^t} + \frac{F}{(1 + y/m)^N}$$

Dans cette équation, `P` désigne le cours pied de coupon, `C = F × (taux facial / m)` le coupon périodique, `F` le nominal au pair, `y` le TRA nominal annuel, `m` le nombre de coupons par an (`1` pour les OAT et euro-obligations, `2` pour les obligations canadiennes et américaines) et `N = maturité × m` le nombre total de périodes.

L'évaluation obligataire repose directement sur l'actualisation financière que vous pouvez approfondir avec notre [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), notre [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future) et notre [Calculatrice TRI](/fr/calculatrices/calculatrice-tri), le TRA étant rigoureusement égal au taux de rentabilité interne d'une détention jusqu'à l'échéance.

## Repères de Valorisation Obligataire 2026

Le tableau ci-dessous rassemble les résultats exacts calculés par notre moteur sur quatre obligations représentatives (nominal de 1 000 unités, conventions locales incluses) :

| Profil Obligataire (Nominal 1 000) | Coupon / Maturité | Cours Pied de Coupon | TRA Nominal (EAY) | Dur. Mod. / Convexité | Choc +100 / -100 pb | TRA Net / TEY |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OAT Euro 8 Ans (Annuel, PFU 30 %)** | 4,00 % / 8 ans | 935,37 EUR | 5,00 % (5,00 %) | 6,63 / 54,14 | -6,37 % / +6,91 % | 3,53 % / 7,14 % |
| **Obligation Canada 10 Ans (Sem.)** | 5,00 % / 10 ans | 920,00 CAD | 6,08 % (6,17 %) | 7,65 / 71,64 | -7,31 % / +8,03 % | 4,30 % / 8,68 % |
| **Callable Muni US 10A (Call 5A)** | 5,00 % / 10 ans | 1 068,00 USD | 4,16 % (YTC 3,51 %) | 7,90 / 75,17 | -7,54 % / +8,29 % | 2,62 % / 6,12 % |
| **Zéro-Coupon Strip 10 Ans (Sem.)** | 0,00 % / 10 ans | 625,35 USD | 4,75 % (4,81 %) | 9,77 / 100,18 | -9,28 % / +10,29 % | 3,79 % / 6,25 % |

Sur l'OAT 8 ans à coupon annuel de 4 % valorisée à 5,00 % de TRA, le cours pied de coupon de **935,37 EUR** se décompose en **258,53 EUR** pour la valeur actuelle des 8 coupons de 40 EUR et **676,84 EUR** pour le remboursement du nominal. Conservée jusqu'à maturité, elle délivre 320,00 EUR de coupons plus **64,63 EUR** de gain en capital au remboursement, soit **384,63 EUR** de revenu total avant impôt.

## Cours Pied de Coupon, Prix Dirty et Coupon Couru

Les bourses affichent le **cours pied de coupon** pour isoler l'effet des taux sans déformation mécanique lors du détachement annuel ou semestriel. Lors d'un achat sur le marché secondaire entre deux dates de coupon, l'acheteur indemnise toutefois le vendeur pour la fraction d'intérêt déjà courue :

- **Formule du coupon couru :** `Coupon couru = Coupon périodique × (Jours écoulés / Jours de la période)`.
- **Exemple chiffré (60 jours écoulés) :** Sur une obligation corporative de 1 000 USD à 5 % semestriel (25 USD par semestre sur 182,5 jours) cotée 925,61 USD pied de coupon, le coupon couru représente **8,22 USD**, portant le **prix dirty** facturé à **933,83 USD**.
- **Décote profonde (45 jours écoulés) :** Sur une obligation 5 ans à 5 % achetée 800,00 USD pied de coupon (TRA 10,21 %, EAY 10,47 %), le coupon couru de **6,16 USD** fixe le règlement à **806,16 USD**, montant intégralement récupéré au premier détachement complet.

Pour comparer l'accumulation d'intérêts simples sur courte période à la capitalisation multi-annuelle, associez cet outil au [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) et à la [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes).

## Sensibilité, Convexité et DV01

Trois indicateurs gouvernent le pilotage du risque de taux sur un portefeuille obligataire :

- **Duration de Macaulay :** Durée moyenne pondérée de récupération des flux (6,96 ans sur l'OAT 8 ans, 7,89 ans sur l'obligation canadienne 10 ans et exactement 10,00 ans sur le zéro-coupon 10 ans).
- **Duration modifiée (sensibilité) et DV01 :** La sensibilité (`Macaulay / (1 + y/m)`) mesure l'impact en pourcentage d'un glissement de 100 pb. Le **DV01** indique la variation monétaire pour +1 point de base : **0,62 EUR** par titre de 1 000 EUR sur l'OAT 8 ans et **0,70 CAD** sur l'obligation canadienne 10 ans.
- **Asymétrie favorable de la convexité :** La courbe prix-rendement étant incurvée vers le haut, l'obligation zéro-coupon 10 ans (convexité 100,18) gagne **+10,29 %** si les taux baissent de 100 pb, mais ne recule que de **-9,28 %** s'ils montent d'autant.

## Obligations Rappelables (YTC/YTW) et Fiscalité

Deux pièges réduisent fréquemment le rendement effectivement encaissé par les particuliers :

- **Clause de rappel anticipé (Callable) :** Une obligation cotée **1 068 USD** avec un coupon de 5 % affiche un TRA de 4,16 %, mais un rappel au pair à 5 ans raccourcit l'amortissement de la prime de 68 USD et ramène le **Yield to Call (YTC)** à **3,51 %**. Toujours raisonner sur le **Yield to Worst (YTW)** évite de surpayer un titre callable.
- **Fiscalité PFU et rendements concurrents :** En France, la flat tax de 30 % abaisse le TRA de 5,00 % à **3,53 % net**, tandis qu'un épargnant américain taxé à 32 % doit exiger **6,12 % imposable (TEY)** pour égaler un muni exonéré à 4,16 %. Comparez vos rendements nets obligataires aux dépôts et livrets grâce au [Calculateur de Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot), à la [Calculatrice de Compte d'Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), à la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) et à la [Calculatrice Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu).

## Intégrer les Obligations dans une Stratégie 2026

Échelonner vos maturités (échelle obligataire sur 2, 4, 6, 8 et 10 ans) réduit à la fois le choc de duration et le risque de réinvestissement des coupons :

- **Rendement réel et capitalisation :** Mesurez l'érosion monétaire et le rythme de doublement de votre capital avec la [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), le [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr), le [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi), le [Calculateur Règle des 72](/fr/calculatrices/calculateur-regle-des-72) et la [Calculatrice Inflation](/fr/calculatrices/calculatrice-inflation).
- **Taux équivalents et arbitrage :** Vérifiez les taux implicites et montages globaux sur notre [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet) et notre [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere).
- **Revenus de retraite et rentes :** Articulez poche obligataire, dividendes et décaissements de retraite grâce à la [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), au [Calculateur de Rente](/fr/calculatrices/calculateur-rente), au [Calculateur de Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente), à la [Calculatrice de Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), à la [Calculatrice de Croissance 401(k)](/fr/calculatrices/calculatrice-de-croissance-401k) et à la [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira).

## Foire Aux Questions

### Quelle est la différence entre cours pied de coupon et prix dirty d'une obligation ?

Le cours pied de coupon (clean price) est le prix coté en bourse hors intérêts courus. Le prix dirty (prix plein) ajoute le coupon couru depuis le dernier détachement : c'est la somme réellement débitée au règlement. Sur une obligation semestrielle de 1 000 USD à 5 % cotée 925,61 USD pied de coupon après 60 jours écoulés, le coupon couru est de 8,22 USD et le prix dirty atteint 933,83 USD.

### Pourquoi le cours d'une obligation baisse-t-il quand les taux montent ?

Une obligation existante verse un coupon fixe ; si les taux du marché augmentent, son cours doit reculer afin que l'acheteur obtienne le nouveau taux de rendement actuariel (TRA) exigé. Sur une OAT à 8 ans à coupon 4 % et TRA 5 % (sensibilité 6,63, convexité 54,14), une hausse de +100 pb fait baisser le cours de 6,37 %, alors qu'une baisse de -100 pb le fait grimper de 6,91 %.

### Comment distinguer taux facial, rendement courant et TRA (YTM) ?

Le taux facial (4,00 %) s'applique au nominal, le rendement courant divise le coupon par le cours pied de coupon (40 / 935,37 = 4,28 %), tandis que le TRA (5,00 %) intègre à la fois les coupons et la plus-value de 64,63 EUR réalisée lors du remboursement au pair de 1 000 EUR à l'échéance.

### Quand faut-il analyser le rendement au rappel (YTC) et le Yield to Worst (YTW) ?

Dès qu'une obligation callable cote au-dessus du pair (avec prime), l'émetteur a intérêt à la rembourser par anticipation pour se refinancer moins cher. Sur une obligation de 10 ans à 5 % cotée 1 068 USD et rappelable au pair à 5 ans, le TRA ressort à 4,16 % mais le YTC tombe à 3,51 %, qui devient le véritable Yield to Worst (YTW).

### Que mesurent la duration de Macaulay, la sensibilité (duration modifiée) et le DV01 ?

La duration de Macaulay mesure la durée de vie moyenne pondérée des flux actualisés (6,96 ans pour une OAT 8 ans à 4 % et TRA 5 %, ou 10,00 ans exacts pour un zéro-coupon 10 ans). La duration modifiée (6,63) estime la variation en pourcentage pour 100 pb de taux, et le DV01 (0,62 EUR pour 1 000 EUR nominal) chiffre le gain ou la perte par point de base.

### Pourquoi la convexité positive protège-t-elle un portefeuille obligataire ?

Grâce à la convexité positive, une baisse des taux génère une plus-value supérieure à la moins-value causée par une hausse de taux de même ampleur. Sur une obligation zéro-coupon à 10 ans (convexité 100,18), un repli de -100 pb rapporte +10,29 % tandis qu'un choc haussier de +100 pb limite la baisse à -9,28 %.

### Comment la flat tax (PFU 30 %) affecte-t-elle le rendement obligataire en France ?

En compte-titres ordinaire français, les coupons et la prime de remboursement subissent par défaut le Prélèvement Forfaitaire Unique de 30 % (12,8 % d'impôt sur le revenu et 17,2 % de prélèvements sociaux). Sur une OAT 8 ans affichant un TRA brut de 5,00 %, le PFU de 30 % ramène le TRA net après impôt à 3,53 %.

### Quelle est la particularité d'une obligation canadienne par rapport à une OAT européenne ?

Les obligations d'État européennes (OAT, Bund) détachent généralement un coupon annuel (fréquence 1), où TRA nominal et taux effectif sont identiques. Les obligations canadiennes et américaines versent un coupon semestriel (fréquence 2) : une obligation canadienne 10 ans à 5 % achetée 920 CAD offre un TRA nominal de 6,08 %, soit un taux effectif annuel (EAY) de 6,17 %.
