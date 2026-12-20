---
title: "Calculatrice d'Intérêts"
metaTitle: "Calculatrice d'Intérêts 2026 — Simple et Composé"
description: "Calculez vos intérêts simples, composés (annuels à quotidiens) et continus avec versements réguliers, base 30/360 ou Act/365, fiscalité, inflation et export CSV."
metaDescription: "Calculatrice d'intérêts 2026 : comparez 7 modes de capitalisation, ajoutez des versements mensuels, appliquez fiscalité et inflation et exportez en CSV."
metaKeywords: "calculatrice d'intérêts 2026, intérêt composé, intérêt simple, capitalisation continue, taux effectif annuel, règle de 72, base 30/360, rendement réel"
faqs:
  - question: "Quelle est la différence entre un taux nominal et un taux effectif annuel (TAE) ?"
    answer: "Le taux nominal correspond au taux affiché avant prise en compte de la fréquence de capitalisation. Dès que les intérêts sont capitalisés plusieurs fois par an, ils génèrent à leur tour des intérêts durant l'année : à 5,00 % nominal, le taux effectif annuel atteint 5,1162 % en capitalisation mensuelle et 5,1267 % en capitalisation quotidienne."
  - question: "Pourquoi passer d'une capitalisation mensuelle à quotidienne ou continue change-t-il peu le solde ?"
    answer: "L'effet de la fréquence converge mathématiquement vers la constante d'Euler e. Pour 10 000 € à 5,00 % sur 10 ans, la capitalisation mensuelle atteint 16 470,09 €, la quotidienne 16 486,65 € et la continue plafonne à 16 487,21 € (seulement +0,56 € au-delà du quotidien). L'essentiel du gain provient du passage de l'intérêt simple à annuel, puis mensuel."
  - question: "Puis-je ajouter des versements mensuels ou annuels dans cette calculatrice d'intérêts ?"
    answer: "Oui. Le bloc Versements Périodiques Optionnels intègre des apports mensuels et/ou annuels (en début ou fin de période), tout en calculant simultanément le solde composé, la référence en intérêt simple, l'impact fiscal et le pouvoir d'achat réel."
  - question: "Comment fonctionne la règle de 72 et la règle de 69,3 pour le doublement du capital ?"
    answer: "Divisez 72 par le taux annuel en pourcentage pour estimer le délai de doublement en capitalisation annuelle : à 4,50 %, 72 / 4,5 = 16,00 ans (valeur exacte : 15,75 ans). En capitalisation continue, le délai exact suit la règle de 69,3 (69,31 / 4,5 = 15,40 ans)."
  - question: "Dans quels cas utilise-t-on la capitalisation continue ?"
    answer: "Les banques de détail appliquent des fréquences discrètes (annuelle, semestrielle, mensuelle), tandis que la capitalisation continue (A = C × e^(r×t)) sert de norme en finance quantitative, valorisation d'options (Black-Scholes) et calcul des taux zéro-coupon obligataires."
  - question: "Quelle est la différence entre les bases de calcul Act/365 et 30/360 en jours ?"
    answer: "La base Act/365 divise le nombre exact de jours calendaires par 365 (standard épargne et bons du Trésor), alors que la base bancaire 30/360 retient 30 jours par mois et 360 jours par an (escompte commercial, certains crédits européens). Sélectionnez l'unité Jours dans la calculatrice pour basculer librement entre les deux."
  - question: "Comment les livrets d'épargne francophones calculent-ils les intérêts ?"
    answer: "En France, le Livret A et le LDDS calculent les intérêts par quinzaine (1er et 16 du mois) et les capitalisent une fois par an au 31 décembre. En Belgique, les comptes réglementés associent taux de base et prime de fidélité après 12 mois. Au Canada, les prêts hypothécaires à taux fixe capitalisent semestriellement par la loi."
  - question: "Comment évaluer le rendement réel après PFU (30 %) et inflation ?"
    answer: "Appliquez le prélèvement fiscal sur les intérêts (ex. 30 % de PFU en France hors livrets réglementés) puis corrigez de l'inflation via la relation de Fisher : r_réel = ((1 + r_net) / (1 + inflation)) - 1. La calculatrice affiche directement votre taux réel et votre solde en euros constants."
---

Qu'il s'agisse de projeter un compte à terme, une assurance-vie en fonds euros, un certificat de placement garanti (CPG) canadien, un plan d'épargne mensuel ou le coût d'un emprunt sans amortissement intermédiaire, le régime de calcul des intérêts gouverne directement la somme finale.

Notre **calculatrice d'intérêts 2026** évalue instantanément **sept modes de calcul** (`Simple`, `Annuelle`, `Semestrielle`, `Trimestrielle`, `Mensuelle`, `Quotidienne` et `Continue`), prend en charge les durées en **années, mois ou jours (`Act/365` et `30/360`)**, intègre les **versements mensuels ou annuels**, mesure l'impact de la **fiscalité et de l'inflation (Fisher)** et exporte votre échéancier en CSV.

## Formules clés et taux effectif annuel

Soient $C$ le capital initial, $r$ le taux nominal annuel (décimal), $t$ la durée en années et $n \in \{1, 2, 4, 12, 365\}$ le nombre de capitalisations par an :

```text
Intérêt simple :          A = C × (1 + r × t)               I = C × r × t
Intérêt composé discret : A = C × (1 + r / n)^(n × t)       TAE = (1 + r / n)^n - 1
Capitalisation continue : A = C × e^(r × t)                 TAE = e^r - 1
Rendement réel (Fisher) : r_réel = ((1 + TAE_net) / (1 + π)) - 1
```

Complétez vos simulations avec notre [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), notre [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) et notre [Calculatrice de Compte d'Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement).

## Exemple vérifié : comparer quatre régimes sur 20 000 € pendant 8 ans (4,50 %)

Un épargnant place **20 000 €** pendant **8 ans** (`96` mois) au taux nominal fixe de **4,50 %** ($r = 0,045$) sans versements complémentaires :

1. **Intérêt simple :** `I = 20 000 × 0,045 × 8 = 7 200,00 €` → **`27 200,00 €`**.
2. **Capitalisation annuelle (`n = 1`) :** `20 000 × (1,045)^8 =` **`28 442,01 €`** (`8 442,01 €` d'intérêts, soit **`+1 242,01 €`** vs simple).
3. **Capitalisation mensuelle (`n = 12`, `0,375 %/mois`) :** `20 000 × (1,00375)^96 =` **`28 647,29 €`** (`8 647,29 €` d'intérêts, **`+205,28 €`** au-dessus de l'annuelle).
4. **Capitalisation continue :** `20 000 × e^(0,36) =` **`28 666,59 €`** (seulement **`+19,30 €`** de plus que la mensuelle sur 8 ans).

## Tableau comparatif des 7 fréquences (10 000 € à 5,00 % sur 10 ans)

| Régime de calcul | Périodes / an (`n`) | Taux effectif annuel | Solde final | Intérêts totaux | Surplus / simple |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Intérêt simple** | — | 5,0000 % | 15 000,00 € | 5 000,00 € | 0,00 € |
| **Annuelle** | 1 | 5,0000 % | 16 288,95 € | 6 288,95 € | +1 288,95 € |
| **Semestrielle** | 2 | 5,0625 % | 16 386,16 € | 6 386,16 € | +1 386,16 € |
| **Trimestrielle** | 4 | 5,0945 % | 16 436,19 € | 6 436,19 € | +1 436,19 € |
| **Mensuelle** | 12 | 5,1162 % | 16 470,09 € | 6 470,09 € | +1 470,09 € |
| **Quotidienne** | 365 | 5,1267 % | 16 486,65 € | 6 486,65 € | +1 486,65 € |
| **Continue** | $\infty$ | 5,1271 % | 16 487,21 € | 6 487,21 € | +1 487,21 € |

La capitalisation annuelle capte déjà **86,7 %** du gain maximal face à l'intérêt simple (`1 288,95 €` sur `1 487,21 €`), tandis que l'écart quotidien vs continu n'est que de **0,56 €** sur une décennie.

## Précautions fiscales et pratiques dans l'espace francophone

- **Intégrez la fiscalité locale dans le calculateur :** Saisissez **30 %** pour le PFU français (hors Livret A, LDDS, LEP) ou le précompte mobilier belge au-delà de la tranche exonérée, ou `0 %` pour un CELI canadien, puis comparez avec la [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation).
- **Vérifiez les conventions nationales :** Au Canada, les hypothèques à taux fixe utilisent la capitalisation **semestrielle** (`n = 2`) ; en Europe, comparez toujours le coût global d'un emprunt via notre [Calculateur TAEG](/fr/calculatrices/calculateur-taeg).
- **Ajoutez vos versements mensuels :** Renseignez une épargne mensuelle régulière (en début ou fin de mois) pour visualiser l'effet boule de neige dans le graphique et l'onglet **Échéancier & CSV**.

## Calculatrices financières complémentaires

- **Intérêts et Épargne :** [Compte d'Épargne Haut Rendement (HYSA)](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement) · [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes) · [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) · [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet) · [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) · [Calculateur de Compte à Terme (CD)](/fr/calculatrices/calculateur-de-compte-de-depot) · [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations)
- **Investissement et Valeur Temps :** [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) · [Réinvestissement des Dividendes (DRIP)](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes) · [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future) · [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle) · [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation) · [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite)
- **Crédits, TAEG et Budget :** [Calculateur TAEG](/fr/calculatrices/calculateur-taeg) · [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) · [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) · [Calculatrice Prêt Auto](/fr/calculatrices/calculatrice-pret-auto) · [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire) · [Paiement Minimum Carte de Crédit](/fr/calculatrices/calculatrice-de-paiement-minimum-carte-de-credit) · [Calculateur de Budget](/fr/calculatrices/calculateur-budget)
