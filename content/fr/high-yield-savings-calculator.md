---
title: "Calculatrice de Compte d'Épargne à Haut Rendement"
metaTitle: "Calculatrice Compte Épargne Haut Rendement (2026)"
description: "Simulez les intérêts composés nets après PFU (30 %) ou exonérés (Livret A / LDDS), évaluez les taux boostés temporaires, l'inflation et la garantie FGDR."
metaDescription: "Simulez votre compte d'épargne haut rendement 2026 : taux effectif vs nominal, fiscalité PFU 30 % vs Livret A, taux boosté, inflation et export CSV."
metaKeywords: "calculatrice compte épargne haut rendement, simulation livret bancaire boosté 2026, calcul intérêts livret A LEP PFU, règle des quinzaines, épargne de précaution"
faqs:
  - question: "Comment fonctionne la règle des quinzaines sur les livrets d'épargne en France ?"
    answer: "En France, les livrets réglementés (Livret A, LDDS, LEP) et la majorité des livrets bancaires calculent les intérêts par quinzaine, le 1er et le 16 de chaque mois (24 quinzaines par an). Un versement effectué entre le 1er et le 15 ne porte intérêt qu'à compter du 16 ; un retrait réalisé le 28 annule les intérêts de toute la seconde quinzaine depuis le 16."
  - question: "Comment comparer un livret bancaire fiscalisé avec le Livret A ?"
    answer: "Les intérêts du Livret A, du LDDS et du LEP sont 100 % exonérés d'impôt et de prélèvements sociaux. À l'inverse, un livret bancaire non réglementé ou compte espèces rémunéré subit le Prélèvement Forfaitaire Unique (PFU / Flat Tax) de 30 % (12,8 % d'IR + 17,2 % de prélèvements sociaux). Il faut multiplier le taux brut par 0,70 : un livret à 3,60 % brut ne rapporte que 2,52 % net."
  - question: "Un livret à taux boosté de 5 % pendant 3 mois bat-il un compte fixe à 3,60 % ?"
    answer: "Rarement au-delà de quelques mois. Sur 25 000 € plus 300 €/mois pendant 24 mois avec PFU 30 %, un super-livret offrant 5,00 % brut pendant 3 mois puis 2,00 % brut pendant 21 mois ne génère que 943,57 € d'intérêts nets (capitalisation mensuelle), contre 1 467,49 € nets pour un compte fixe à 3,60 % brut — soit 523,92 € de manque à gagner."
  - question: "Quelle différence entre taux nominal brut (APR) et taux effectif annuel (APY) ?"
    answer: "Le taux nominal brut est le taux affiché avant prise en compte de la fréquence de versement des intérêts. Lorsque les intérêts sont versés chaque mois et capitalisés, le taux effectif annuel (APY) est légèrement supérieur : 3,60 % nominal mensuel correspond à 3,66 % effectif annuel brut (et 2,549 % effectif annuel net après PFU 30 %)."
  - question: "Quelle est la spécificité de la prime de fidélité sur les comptes d'épargne en Belgique ?"
    answer: "Les comptes d'épargne réglementés belges associent un taux de base (calculé au jour le jour et versé au 1er janvier) et une prime de fidélité, acquise uniquement sur les sommes restées déposées sans interruption pendant 12 mois consécutifs, puis versée le trimestre suivant."
  - question: "Quel est le plafond de garantie des dépôts bancaires (FGDR, FDIC, esisuisse) ?"
    answer: "En France et dans l'Union européenne, le FGDR protège les dépôts jusqu'à 100 000 € par déposant et par établissement bancaire (200 000 € pour un compte joint). Aux États-Unis, la FDIC couvre 250 000 USD par titulaire et banque, et esisuisse garantit 100 000 CHF en Suisse."
  - question: "Pourquoi certains comptes espèces rémunérés calculent-ils les intérêts au jour le jour ?"
    answer: "Les courtiers européens, néobanques et comptes d'épargne à intérêt élevé (CEIE) au Canada calculent les intérêts chaque jour (Act/365) avec versement mensuel. Cette méthode supprime toute perte de quinzaine lors des virements et accélère la capitalisation mensuelle."
  - question: "Comment savoir si mon compte d'épargne bat réellement l'inflation ?"
    answer: "Il faut comparer votre taux net après impôt à l'inflation via l'équation de Fisher : taux réel = ((1 + taux net) / (1 + inflation)) - 1. Avec 3,60 % brut (2,52 % net après PFU) et 2,00 % d'inflation, votre rendement réel n'est que de +0,51 %/an. Notre calculateur affiche en direct votre solde réel corrigé de l'inflation."
---

Construire et rémunérer efficacement son **épargne de précaution** — l'équivalent de 3 à 6 mois de dépenses courantes disponibles immédiatement sans risque de perte en capital — est la base de toute gestion patrimoniale rigoureuse. Entre les livrets réglementés exonérés, les **comptes d'épargne à haut rendement**, les « super-livrets » à taux boosté temporaire et les comptes espèces rémunérés au jour le jour, le taux facial brut ne suffit jamais : la fiscalité (PFU 30 %), la durée réelle du boost et l'inflation déterminent votre gain net véritable.

Cette calculatrice 2026 convertit exactement **taux effectif (APY) et taux nominal (APR)**, compare la **Flat Tax de 30 %** face à une enveloppe exonérée (Livret A / LDDS / CELI), isole le coût d'un **taux boosté temporaire ou d'un plafond de rémunération**, vérifie la **garantie FGDR de 100 000 €** et exporte votre échéancier complet en CSV.

## Capitalisation, fiscalité nette (PFU 30 %) et équations clés

Deux paramètres techniques gouvernent votre rendement net effectif : le **mode de capitalisation** (mensuelle au jour le jour vs annuelle par quinzaines) et le **prélèvement fiscal** ($\tau = 30\text{ \%}$ de PFU en France hors livrets réglementés).

```text
Taux net annuel :      t_net = t_brut × (1 - τ)
Taux effectif (APY) :  APY   = (1 + t_brut / m)^m - 1
Valeur future (VF) :   VF    = C_0 × (1 + r_m)^n  +  V × [ ((1 + r_m)^n - 1) / r_m ]
```

Pour comparer une capitalisation mensuelle, trimestrielle ou annuelle sur des horizons plus longs, complétez votre analyse avec notre [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), notre [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) et notre [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet).

## Cas pratique vérifié : 25 000 € + 300 €/mois sur 24 mois (PFU 30 %)

Supposons que vos livrets défiscalisés (Livret A et LDDS) soient au plafond et que vous placiez **25 000 €** complétés par **300 €/mois** pendant **2 ans (`24` mois)**, soit **32 200,00 €** de versements cumulés, avec une inflation annuelle de **2,00 %**.

### Scénario A : Compte rémunéré fixe à 3,60 % nominal brut (capitalisation et PFU mensuels)

1. **Taux mensuel net après PFU 30 % :** `r_m = (0,036 / 12) × 0,70 = 0,0021` (`0,21 %/mois`, soit `2,52 %` nominal net / an).
2. **Capital net acquis par le dépôt initial de 25 000 € :** `25 000 × (1,0021)^24 = 26 290,90 €`.
3. **Capital net acquis par les 24 versements de 300 € :** `300 × [((1,0021)^24 - 1) / 0,0021] = 7 376,59 €`.
4. **Solde net final après 24 mois :** **`33 667,49 €`** — soit **`1 467,49 €` d'intérêts nets** (`2 096,41 €` d'intérêts bruts générés sur le solde fiscalisé moins **`628,92 €`** de PFU).
5. **Pouvoir d'achat réel (inflation 2,00 %) :** **`32 360,14 €`** en euros d'aujourd'hui (le taux net surpasse légèrement l'inflation).

### Scénario B : Super-livret boosté à 5,00 % brut pendant 3 mois, puis 2,00 % brut pendant 21 mois

1. **Taux effectif pondéré Année 1 :** seulement **`2,79 %` brut** (`2,75 %` nominal moyen sur 12 mois), puis **`2,00 %` brut** en Année 2.
2. **Solde net final après 24 mois (PFU 30 %, capitalisation mensuelle) :** **`33 143,57 €`** — soit **`943,57 €` d'intérêts nets** (et `936,51 €` en capitalisation annuelle par quinzaines).
3. **Verdict chiffré :** Le livret « boosté à 5 % » vous fait perdre **`523,92 €` nets** par rapport au compte stable à 3,60 % brut. Testez vos propres offres dans l'onglet **Taux Boosté & Comparatif**.

## Comparatif 2026 des supports d'épargne sans risque (France, Belgique, Canada)

Comparez ces enveloppes avec notre [Calculateur de Compte à Terme / CD](/fr/calculatrices/calculateur-de-compte-de-depot) et notre [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations) :

| Support d'Épargne | Plafond | Capitalisation | Fiscalité | Taux Net Eff. (pour 3 % brut) |
| :--- | :--- | :--- | :--- | :--- |
| **Livret A / LDDS (France)** | 22 950 € / 12 000 € | Quinzaine / Annuelle | 0 % (Exonéré) | **3,00 % net** |
| **LEP (France)** | 10 000 € *(sous RFR)* | Quinzaine / Annuelle | 0 % (Exonéré) | **3,00 % net** |
| **Super-Livret (France)** | 100 000 € à Illimité | Quinzaine / Annuelle | 30 % (PFU) | **2,10 % net** |
| **Compte Espèces Rémunéré** | Variable | Jour le jour / Mensuelle | 30 % (PFU) | **2,12 % net** |
| **Compte Réglementé (Belgique)** | Plafond fiscal | Jour + Fidélité 12 mois | 0 % sous plafond | **3,00 % net** |
| **CEIE en CELI (Canada)** | Droits CELI | Jour le jour / Mensuelle | 0 % (CELI) | **3,04 % net** |

## Quatre réflexes pour optimiser votre trésorerie sans risque

- **Saturez d'abord vos enveloppes défiscalisées (LEP, Livret A, LDDS ou CELI) :** Chaque point de rendement exonéré équivaut à `1,43 %` brut sur un livret soumis au PFU 30 %.
- **Synchronisez vos virements avec les quinzaines :** Versements entre le **12 et le 14** ou entre le **27 et le 29** du mois ; retraits le **1er** ou le **16** pour ne perdre aucune quinzaine.
- **Évitez l'excès de liquidités sur le long terme :** Une fois votre matelas de 3 à 6 mois et votre projet immobilier (voir [Calculateur d'Apport Initial](/fr/calculatrices/calculateur-apport-initial)) financés, orientez l'excédent vers des placements dynamiques via notre [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) ou [Calculatrice de Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes).
- **Respectez le plafond FGDR de 100 000 € :** Répartissez votre trésorerie entre plusieurs banques européennes ou utilisez un fonds monétaire indexé sur l'€STR au-delà du plafond.

## Calculatrices financières complémentaires

- **Épargne et Taux Fixe :** [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) · [Calculateur de Compte à Terme (CD)](/fr/calculatrices/calculateur-de-compte-de-depot) · [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes) · [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets) · [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) · [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet) · [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations)
- **Fiscalité, Inflation et Budget :** [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation) · [Calculatrice d'Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu) · [Calculateur de Budget](/fr/calculatrices/calculateur-budget) · [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises)
- **Projets et Patrimoine Long Terme :** [Calculateur d'Apport Initial](/fr/calculatrices/calculateur-apport-initial) · [Calculateur de Coût des Études](/fr/calculatrices/calculateur-cout-etudes) · [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future) · [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle) · [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) · [Calculatrice de Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes) · [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite) · [Calculateur 401(k)](/fr/calculatrices/calculateur-401k) · [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira)
