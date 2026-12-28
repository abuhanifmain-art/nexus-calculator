---
title: "Calculatrice de Croissance 401(k) et Épargne Retraite"
slug: "401k-growth-calculator"
category: "Financial"
locale: "fr"
metaTitle: "Croissance 401(k) 2026 : Plafonds IRS & Abondement"
metaDescription: "Calculatrice de croissance 401(k) et PER 2026 : plafonds IRS (24 500 USD et 11 250 USD super rattrapage 60-63 ans), abondement employeur, jalons et CSV."
lastUpdated: "2026-12-25"
faqs:
  - question: "Quels sont les plafonds officiels IRS 401(k) en 2026 selon la Notice 2025-67 ?"
    answer: "Pour 2026, le plafond individuel salarié est de 24 500 USD avant 50 ans. De 50 à 59 ans et dès 64 ans, le rattrapage standard de 8 000 USD porte la limite à 32 500 USD ; entre 60 et 63 ans, le Super Rattrapage SECURE 2.0 de 11 250 USD atteint 35 750 USD. Le cumul salarié plus employeur (Section 415(c)) est plafonné à 72 000 USD hors rattrapage."
  - question: "Combien rapporte réellement l'abondement employeur sur une carrière complète ?"
    answer: "Sur notre profil PER France (32 à 64 ans, 55 000 EUR, 6 % salarié + abondement de 100 % jusqu'à 3 %, 6,30 % net), 72 975 EUR d'abondement créent 205 016 EUR de capital supplémentaire (756 333 EUR contre 551 317 EUR sans abondement). Sur le repère US Carrière (28 à 65 ans, 85 000 USD), l'abondement ajoute 701 861 USD (3 229 811 USD au total)."
  - question: "À quel âge un épargnant 401(k) de 28 ans franchit-il le cap du million ?"
    answer: "Sur le profil US Carrière (9 % salarié + 3 % abondement effectif à 7,94 % net), le compte franchit 100k USD à 33 ans, 500k USD à 45 ans, 1 million USD à 52 ans, 2 millions à 60 ans et 3 millions à 65 ans. Sur le profil PER France, porter l'épargne à 11 % permet d'atteindre 1 098 026 EUR dès 63 ans."
  - question: "Qu'impose la règle 2026 du rattrapage Roth obligatoire au-delà de 150 000 USD ?"
    answer: "Dès 2026 sous SECURE 2.0, tout salarié âgé de 50 ans ou plus dont les salaires FICA de l'année précédente dépassaient 150 000 USD auprès de son employeur doit verser l'intégralité de ses cotisations de rattrapage (8 000 USD ou 11 250 USD) dans un compartiment Roth 401(k) après impôt."
  - question: "Pourquoi atteindre le plafond 401(k) trop tôt dans l'année peut-il réduire l'abondement sans true-up ?"
    answer: "Lorsque l'employeur calcule l'abondement paie par paie sans régularisation annuelle (true-up), saturer le plafond de 32 500 USD dès la 22e paie sur 26 (profil 52 ans à 165 000 USD et 24 %) supprime 4 paies d'abondement et fait perdre 1 269 USD par an."
  - question: "Quel est le coût réel d'un retard de 5 ou 10 ans au démarrage de l'épargne retraite ?"
    answer: "Sur notre profil PER France (55 000 EUR), attendre 5 ans coûte 236 896 EUR et attendre 10 ans détruit 407 870 EUR. Sur le profil US Carrière (85 000 USD), retarder de 5 ans fait perdre 1 123 422 USD et retarder de 10 ans fait perdre 1 878 763 USD."
  - question: "Comment fonctionne le calendrier d'acquisition des droits (vesting) lors d'un départ ?"
    answer: "Vos propres versements restent acquis à 100 % dès le premier jour, tandis que l'abondement d'un 401(k) peut dépendre d'un palier de 3 ans (cliff) ou d'une grille progressive de 2 à 6 ans (20 % par an dès l'An 2). Quitter l'entreprise après 2 ans sur grille progressive expose 80 % de l'abondement (4 131 USD sur le profil US Carrière)."
  - question: "Quelle différence sépare le capital nominal du pouvoir d'achat réel à la retraite ?"
    answer: "Le capital nominal (756 333 EUR sur le profil PER France ; 3 229 811 USD aux États-Unis) inclut l'inflation future, tandis que le capital réel en euros ou dollars d'aujourd'hui (401 335 EUR soit 1 338 EUR/mois à 4 % en France ; 1 295 371 USD soit 4 318 USD/mois aux États-Unis) mesure votre vrai niveau de vie."
---

Un plan d'épargne retraite d'entreprise — **401(k)** américain pour les expatriés et salariés de groupes US, ou **PER d'entreprise collectif** en France — démultiplie votre patrimoine grâce à trois leviers cumulés : les **versements automatiques sur salaire**, l'**abondement de l'employeur** (*employer match*) et la **progression annuelle de votre rémunération**. Tandis que notre [Calculateur 401(k)](/fr/calculatrices/calculateur-401k) approfondit l'arbitrage fiscal Traditionnel vs Roth, cette **Calculatrice de Croissance 401(k) 2026** modélise votre trajectoire de carrière complète sous la **Notice IRS 2025-67**, avec jalons patrimoniaux, risques de *vesting* et *true-up*, échelle de cotisation et stress-test boursier. Complétez votre simulation avec notre [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite) et la [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes).

## Formule Annuelle de Croissance Nette des Frais de Gestion

Chaque année `k`, le capital acquis `B_{k-1}` fructifie au taux net `r_net` (`rendement brut - frais annuels`), tandis que les flux réguliers de l'année — cotisation salariale `E_k` et abondement employeur `M_k` — capitalisent en moyenne sur une demi-année :

$$B_k = B_{k-1}(1 + r_{\text{net}}) + (E_k + M_k)\left(1 + \frac{r_{\text{net}}}{2}\right)$$

En intégrant l'érosion monétaire (`2,0 %` à `2,5 %`) et les frais annuels, vous visualisez immédiatement votre pouvoir d'achat réel. Testez l'impact de l'inflation avec notre [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation) ou comparez vos placements hors entreprise via la [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) et le [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future).

## Plafonds Officiels IRS 401(k) 2026 (Notice IRS 2025-67)

| Tranche d'Âge (au 31 déc. 2026) | Plafond Salarié de Base | Rattrapage (Catch-Up) | Plafond Salarié Total | Cumul Sec. 415(c) |
| :--- | :--- | :--- | :--- | :--- |
| **Moins de 50 ans** | `$24,500` | `$0` | `$24,500` | `$72,000` |
| **50 à 59 ans et 64+** | `$24,500` | `$8,000` | `$32,500` | `$80,000` |
| **60 à 63 ans (SECURE 2.0 Super)** | `$24,500` | `$11,250` | **`$35,750`** | **`$83,250`** |

**Règle 2026 du Rattrapage Roth Obligatoire :** Les salariés américains de 50 ans et plus ayant perçu plus de **`$150,000`** de salaires FICA l'année précédente doivent diriger tout versement de rattrapage (`$8,000` ou `$11,250`) vers un compte **Roth 401(k)** après impôt. Comparez vos enveloppes fiscales avec la [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira) et la [Calculatrice d'Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu).

## Comparatif France PER Collectif vs. 401(k) Américain (Résultats 2026)

| Indicateur Clé | France PER Collectif (`32 → 64 ans`) | US Carrière 401(k) (`28 → 65 ans`) | US Rattrapage 401(k) (`52 → 65 ans`) |
| :--- | :--- | :--- | :--- |
| **Capital Initial / Salaire** | `20 000 €` / `55 000 €` (`6 %`) | `$25,000` / `$85,000` (`9 %`) | `$350,000` / `$165,000` (`24 %`) |
| **Abondement Employeur** | `100 %` jusqu'à `3 %` (`1 650 €/an` An 1) | `50 %` jusqu'à `6 %` (`$2,550/an` An 1) | `100 %` jusqu'à `5 %` (`$8,250/an` An 1) |
| **Cotisations Salarié / Employeur** | `145 949 €` / `72 975 €` | `$456,965` / `$152,322` | `$508,508` / `$121,113` (`$137,567` catch-up) |
| **Capital Nominal Final** | **`756 333 €`** (`2 521 €/mois` à `4 %`) | **`$3,229,811`** (`$10,766/mois`) | **`$1,896,814`** (`$6,323/mois`) |
| **Pouvoir d'Achat Réel** | **`401 335 €`** (`1 338 €/mois` réels) | **`$1,295,371`** (`$4,318/mois`) | **`$1,375,988`** (`$4,587/mois`) |
| **Gain Net de l'Abondement** | **`+205 016 €`** (`551 317 €` sans) | **`+$701,861`** (`$2,527,950` sans) | **`+$196,087`** (`$1,700,727` sans) |
| **Coût d'un Retard de 5 Ans** | **`-236 896 €`** (`-407 870 €` à `+10` ans) | **`-$1,123,422`** (`-$1,878,763` à `+10` ans) | **`-$783,485`** (`4` ans Super Catch-Up) |

Sur le scénario **France PER Collectif**, augmenter sa cotisation personnelle de `6 %` à `9 %` (`+138 €/mois` en Année 1) ajoute **`+205 016 €`** à l'échéance (`961 349 €`), et passer à `11 %` (`+229 €/mois`) permet de franchir **`1 098 026 €`** dès l'âge de `63` ans. Sous test de stress boursier (`4,0 %` prudent / `6,5 %` base / `8,5 %` dynamique), le PER oscille entre **`462 194 €`**, **`756 333 €`** et **`1 151 941 €`**.

## Compléter Votre Stratégie de Retraite et de Patrimoine

Planifiez une indépendance financière anticipée avec notre [Calculatrice FIRE Retraite Anticipée](/fr/calculatrices/calculatrice-fire-retraite-anticipee), anticipez les pensions publiques avec le [Calculateur de Sécurité Sociale](/fr/calculatrices/calculateur-de-securite-sociale) et calculez les retraits minimums obligatoires américains avec le [Calculateur RMD](/fr/calculatrices/calculateur-rmd). Pour des rentes garanties, consultez notre [Calculateur de Rente](/fr/calculatrices/calculateur-rente) et le [Calculateur de Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente).

Pour évaluer vos rendements annualisés et flux financiers, appuyez-vous sur le [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr), le [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi), le [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), la [Calculatrice de Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes) et la [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets). Pilotez enfin votre épargne mensuelle grâce à la [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire), la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), le [Calculateur de Budget](/fr/calculatrices/calculateur-budget) et le [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

## Foire aux Questions

### Quels sont les plafonds officiels IRS 401(k) en 2026 selon la Notice 2025-67 ?

En 2026, le plafond salarié est fixé à **`$24,500`** avant 50 ans, **`$32,500`** de 50 à 59 ans et dès 64 ans (`+$8,000`), et **`$35,750`** entre 60 et 63 ans (`+$11,250` Super Rattrapage). Le plafond global Section 415(c) atteint **`$72,000`** hors rattrapage (`$80,000` dès 50 ans ; `$83,250` de 60 à 63 ans).

### Combien rapporte réellement l'abondement employeur sur une carrière complète ?

Sur le profil France PER (`55 000 €`, 32 à 64 ans), `72 975 €` d'abondement produisent **`+205 016 €`** de capital final (`756 333 €` vs `551 317 €`). Sur le profil US Carrière (`$85,000`, 28 à 65 ans), l'abondement ajoute **`+$701,861`** (`$3,229,811` au total).

### À quel âge un épargnant 401(k) de 28 ans franchit-il le cap du million ?

Sur le profil US Carrière (`9 %` + `3 %` d'abondement effectif), le portefeuille dépasse `$100k` à `33` ans, `$500k` à `45` ans, **`$1M` à `52` ans**, `$2M` à `60` ans et `$3M` à `65` ans. Sur le profil PER France, cotiser `11 %` atteint `1,10 M€` à `63` ans.

### Qu'impose la règle 2026 du rattrapage Roth obligatoire au-delà de 150 000 USD ?

En 2026 (SECURE 2.0), les salariés de 50 ans et plus ayant dépassé **`$150,000`** de salaires FICA l'année précédente doivent affecter l'ensemble de leurs versements de rattrapage (`$8,000` ou `$11,250`) en **Roth 401(k)** après impôt.

### Pourquoi atteindre le plafond 401(k) trop tôt dans l'année peut-il réduire l'abondement sans true-up ?

Sans clause *true-up* de régularisation annuelle, saturer le plafond de `$32,500` dès la `22e` paie sur `26` (profil 52 ans à `$165,000` et `24 %`) interrompt les retenues et fait perdre **`$1,269/an`** d'abondement employeur.

### Quel est le coût réel d'un retard de 5 ou 10 ans au démarrage de l'épargne retraite ?

Attendre `5` ans réduit le capital PER France de **`236 896 €`** (`407 870 €` pour `10` ans) et ampute le 401(k) américain de **`$1,123,422`** (`$1,878,763` pour `10` ans).

### Comment fonctionne le calendrier d'acquisition des droits (vesting) lors d'un départ ?

Vos cotisations salariales sont acquises immédiatement à `100 %`. L'abondement 401(k) peut suivre un palier (*cliff*) de 3 ans ou une acquisition progressive sur 2 à 6 ans (`20 %/an`), exposant **`$4,131`** d'abondement non acquis en cas de départ à 2 ans.

### Quelle différence sépare le capital nominal du pouvoir d'achat réel à la retraite ?

Le capital nominal (`756 333 €` en France ; `$3,229,811` aux États-Unis) reflète les montants futurs affichés, alors que le capital réel (`401 335 €` soit `1 338 €/mois` à `4 %` ; `$1,295,371` soit `$4,318/mois`) traduit votre pouvoir d'achat actuel net d'inflation.
