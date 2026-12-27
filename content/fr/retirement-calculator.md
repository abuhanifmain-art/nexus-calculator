---
title: "Calculatrice de Retraite"
metaTitle: "Calculatrice de Retraite 2026 : Capital & Revenu"
description: "Simulez votre capital retraite nominal et réel, la phase de décumulation jusqu'à 92+ ans, l'âge légal 2026 (64 ans), la règle des 4 %, l'effort d'épargne requis et les tests de krach."
metaDescription: "Calculatrice de retraite 2026 : capital nominal et réel net d'inflation, décumulation 92+ ans, âge légal 64 ans, règle des 4 %, effort mensuel et CSV."
metaKeywords: "calculatrice de retraite 2026, capital retraite reel, regle des 4 pourcent, age legal retraite 64 ans, epargne retraite per, test de krach"
faqs:
  - question: "Quel est l'âge légal de départ à la retraite en France en 2026 ?"
    answer: "En 2026, l'âge légal de départ progresse par génération vers 64 ans (entre 62 ans 9 mois et 64 ans selon la date de naissance), avec une durée de cotisation requise évoluant vers 172 trimestres pour obtenir le taux plein sans décote."
  - question: "Pourquoi raisonner en euros constants (pouvoir d'achat réel) plutôt qu'en capital nominal ?"
    answer: "Une inflation de 2,1 % par an érode près de la moitié du pouvoir d'achat sur 29 ans. Un capital nominal projeté de 1 016 579 € à 64 ans correspond en réalité à 556 410 € d'euros constants d'aujourd'hui—seule mesure fiable pour estimer votre train de vie futur."
  - question: "Comment combler l'écart entre sa pension obligatoire et son revenu cible à la retraite ?"
    answer: "Si vous visez 3 200 €/mois nets et que vos régimes obligatoires (base + Agirc-Arrco) versent 1 850 €/mois, votre épargne personnelle (PEA, Assurance-vie après 8 ans, PER) doit générer 1 350 €/mois nets—soit 1 534 €/mois bruts sous une fiscalité moyenne de 12 % sur les retraits."
  - question: "Quelle est la différence entre l'horizon fini (92 ans) et la règle des 4 % ?"
    answer: "L'objectif à horizon fini calcule le capital minimal pour consommer principal et rendements jusqu'à 92 ans (377 380 € réels, soit 340 €/mois d'épargne dans notre profil français). La règle des 4 % (460 227 € réels, soit 460 €/mois) offre une marge de sécurité face aux marchés baissiers et à une longévité accrue."
  - question: "Quel est l'effet de décaler son départ de 64 à 67 ans ?"
    answer: "Trois années supplémentaires cumulent cotisations additionnelles, intérêts composés intacts et trois années de retraits en moins. Dans notre simulation française, passer de 64 à 67 ans fait bondir le capital réel de 556 410 € à 657 138 € et porte le revenu mensuel durable de 3 482 € à 3 778 €."
  - question: "Comment le risque de séquence des rendements menace-t-il un capital retraite ?"
    answer: "Un krach boursier de -20 % dès la première année de retraite oblige à vendre des actifs à bas prix pour financer ses dépenses, réduisant durablement le capital restant. Notre onglet Test de Krach mesure immédiatement la survie de votre plan face à ce choc."
  - question: "Comment la fiscalité des retraits (Assurance-vie, PEA, PER) influence-t-elle le capital requis ?"
    answer: "En France, les retraits sur PEA (après 5 ans) et Assurance-vie (après 8 ans, abattement annuel de 4 600 €/9 200 €) subissent essentiellement les prélèvements sociaux sur la seule part de plus-values, ce qui abaisse fortement le taux effectif sur retrait total par rapport à une sortie imposable en capital d'un PER."
  - question: "Quelles sont les grandes règles retraite 2026 aux États-Unis, en Allemagne et en Espagne ?"
    answer: "En 2026, les plafonds IRS américains atteignent 24 500 USD (401k) et 7 500 USD (IRA) pour une pension SSA moyenne de 2 071 USD/mois ; l'Allemagne porte sa valeur de point (Rentenwert) à 42,52 € avec un plancher de 48 % vers 67 ans ; l'Espagne fixe l'âge ordinaire à 66 ans et 10 mois."
---

Projeter uniquement une somme nominale à l'âge de la retraite masque l'essentiel : l'érosion due à l'**inflation**, la **fiscalité sur les retraits**, le socle de votre **pension obligatoire** et la survie réelle de votre capital durant **25 à 30 ans de décumulation**.

Cette **Calculatrice de Retraite 2026** intègre quatre moteurs actuariels dans une seule interface : **Cycle de Vie & Décumulation jusqu'à 92+ ans**, **Effort d'Épargne Mensuel Requis**, **Sensibilité de l'Âge de Départ** et **Tests de Krach / Inflation**, calibrés aux paramètres **2026** (`âge légal 64 ans`).

## Formules en Euros Constants, Décumulation et Règle des 4 %

Pour un capital nominal `W_nom`, une inflation `i`, un rendement réel en retraite `r_reel = (1 + r_post)/(1 + i) - 1`, un écart mensuel net `E_net = Cible − Pension` et une fiscalité effective sur retrait `tau` :

$$W_{\text{réel}} = \frac{W_{\text{nom}}}{(1 + i)^t}, \qquad W_{\text{fini}} = \frac{E_{\text{net}}}{1 - \tau} \cdot \frac{1 - (1 + r_{\text{réel}}/12)^{-12 T}}{r_{\text{réel}}/12}, \qquad W_{\text{SWR}} = \frac{12 \cdot E_{\text{net}}}{(1 - \tau) \cdot \text{SWR}}$$

Où :
* **W_réel** : capital exprimé en pouvoir d'achat actuel après `t` années de capitalisation.
* **E_net / (1 − tau)** : retrait mensuel brut nécessaire pour couvrir votre complément net d'impôt.
* **W_fini vs W_SWR** : capital suffisant sur `T` années de retraite face à la règle prudente des `4 %` (`25×` l'écart annuel brut).

## Exemple Chiffré 2026 : 35 Ans Vers 64 Ans (`600 €/mois`, Pension `1 850 €/mois`)

Prenons un actif de `35` ans disposant de **`40 000 €`** investis, épargnant **`600 €/mois`** (indexés à `2 %/an`), à `6,5 %` avant retraite et `4,5 %` après avec `2,1 %` d'inflation, pour un revenu net visé de **`3 200 €/mois`** dont **`1 850 €/mois`** de pension obligatoire (**écart `1 350 €/mois`**, `12 %` de fiscalité effective sur retraits) :

| Scénario de Retraite (2026) | Capital Réel (Euros Constants) | Revenu Durable / Mois | Survie du Capital | Enseignement Clé |
| :--- | :--- | :--- | :--- | :--- |
| **Scénario Central (Départ `64` ans)** | **`556 410 €`** (`1,02 M €` nom.) | **`3 482 €/mois`** (`4 %` SWR) | **Tient jusqu'à `92+` ans** | Solde réel `366 070 €` (`147,4 %` couvert) |
| **Départ Anticipé (`61` ans)** | `468 092 €` | `3 223 €/mois` | **Tient jusqu'à `92+` ans** | Couvre la cible dès `61` ans |
| **Départ Décalé (`67` ans)** | **`657 138 €`** | **`3 778 €/mois`** | **Tient jusqu'à `92+` ans** | `+100 728 €` de capital réel supplémentaire |
| **Krach Année 1 (`-20 %` SORR)** | `556 410 €` *(avant choc)* | Absorbe le krach | **Tient jusqu'à `92+` ans** | Solde réel de `147 349 €` conservé |
| **Marché Baissier (`-1,5 %` / an)** | Croissance réduite | Marge comprimée | **Épuisé à `90` ans** | Maintenir une poche défensive à l'approche |

## Calculatrices Retraite, Placement et Fiscalité Associées

Complétez votre bilan patrimonial avec le [Calculateur 401(k)](/fr/calculatrices/calculateur-401k), la [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira), le [Calculateur de Sécurité Sociale](/fr/calculatrices/calculateur-de-securite-sociale), le [Calculateur RMD](/fr/calculatrices/calculateur-rmd), la [Calculatrice FIRE Retraite Anticipée](/fr/calculatrices/calculatrice-fire-retraite-anticipee), le [Calculateur de Rente](/fr/calculatrices/calculateur-rente), le [Calculateur de Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente) et le [Calculateur Droits de Succession](/fr/calculatrices/calculateur-droits-de-succession).

Simulez la croissance long terme de vos placements dans la [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), la [Calculatrice de Rendement S&P 500](/fr/calculatrices/calculatrice-de-rendement-sp500), la [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), le [Calculateur Fonds Communs](/fr/calculatrices/calculateur-fonds-communs), la [Calculatrice Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), le [Calculateur Rendement Moyen](/fr/calculatrices/calculateur-rendement-moyen) et le [Calculateur Valeur Future](/fr/calculatrices/calculateur-valeur-future).

Sécurisez votre épargne de précaution, votre inflation et votre impôt via le [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations), la [Calculatrice Certificat de Dépôt](/fr/calculatrices/calculatrice-de-certificat-de-depot), la [Calculatrice Compte Épargne Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), la [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation), la [Calculatrice Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu) et le [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

## Questions Fréquentes

### Quel est l'âge légal de départ à la retraite en France en 2026 ?
En `2026`, l'âge légal de départ progresse par génération vers `64` ans (entre `62` ans `9` mois et `64` ans selon la date de naissance), avec une durée de cotisation requise évoluant vers `172` trimestres pour obtenir le taux plein sans décote.

### Pourquoi raisonner en euros constants (pouvoir d'achat réel) plutôt qu'en capital nominal ?
Une inflation de `2,1 %` par an érode près de la moitié du pouvoir d'achat sur `29` ans. Un capital nominal projeté de `1 016 579 €` à `64` ans correspond en réalité à `556 410 €` d'euros constants d'aujourd'hui—seule mesure fiable pour estimer votre train de vie futur.

### Comment combler l'écart entre sa pension obligatoire et son revenu cible à la retraite ?
Si vous visez `3 200 €/mois` nets et que vos régimes obligatoires (base + Agirc-Arrco) versent `1 850 €/mois`, votre épargne personnelle (PEA, Assurance-vie après `8` ans, PER) doit générer `1 350 €/mois` nets—soit `1 534 €/mois` bruts sous une fiscalité moyenne de `12 %` sur les retraits.

### Quelle est la différence entre l'horizon fini (92 ans) et la règle des 4 % ?
L'objectif à horizon fini calcule le capital minimal pour consommer principal et rendements jusqu'à `92` ans (`377 380 €` réels, soit `340 €/mois` d'épargne dans notre profil français). La règle des `4 %` (`460 227 €` réels, soit `460 €/mois`) offre une marge de sécurité face aux marchés baissiers et à une longévité accrue.

### Quel est l'effet de décaler son départ de 64 à 67 ans ?
Trois années supplémentaires cumulent cotisations additionnelles, intérêts composés intacts et trois années de retraits en moins. Dans notre simulation française, passer de `64` à `67` ans fait bondir le capital réel de `556 410 €` à `657 138 €` et porte le revenu mensuel durable de `3 482 €` à `3 778 €`.

### Comment le risque de séquence des rendements menace-t-il un capital retraite ?
Un krach boursier de `-20 %` dès la première année de retraite oblige à vendre des actifs à bas prix pour financer ses dépenses, réduisant durablement le capital restant. Notre onglet **Test de Krach** mesure immédiatement la survie de votre plan face à ce choc.

### Comment la fiscalité des retraits (Assurance-vie, PEA, PER) influence-t-elle le capital requis ?
En France, les retraits sur PEA (après `5` ans) et Assurance-vie (après `8` ans, abattement annuel de `4 600 €/9 200 €`) subissent essentiellement les prélèvements sociaux sur la seule part de plus-values, ce qui abaisse fortement le taux effectif sur retrait total par rapport à une sortie imposable en capital d'un PER.

### Quelles sont les grandes règles retraite 2026 aux États-Unis, en Allemagne et en Espagne ?
En `2026`, les plafonds IRS américains atteignent `$24,500` (401k) et `$7,500` (IRA) pour une pension SSA moyenne de `$2,071/mois` ; l'Allemagne porte sa valeur de point (*Rentenwert*) à `42,52 €` avec un plancher de `48 %` vers `67` ans ; l'Espagne fixe l'âge ordinaire à `66` ans et `10` mois.
