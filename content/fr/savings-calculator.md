---
title: "Calculatrice d'Épargne"
metaTitle: "Calculatrice d'Épargne 2026 — Intérêts & Objectif"
description: "Simulez la croissance de votre épargne avec intérêts composés, versements programmés, pouvoir d'achat réel net d'inflation, fiscalité (PFU ou Livret A) et objectif financier."
metaDescription: "Calculatrice d'épargne 2026 : intérêts composés, versements réguliers, pouvoir d'achat réel net d'inflation, PFU ou Livret A, objectif et export CSV."
metaKeywords: "calculatrice epargne 2026, simulateur epargne, interets composes, versements programmes, pouvoir achat inflation, objectif financier"
faqs:
  - question: "Comment la fréquence de capitalisation modifie-t-elle le rendement effectif ?"
    answer: "Plus les intérêts sont capitalisés fréquemment, plus vite ils produisent eux-mêmes des intérêts. Un taux nominal de 4,80 % rapporte 4,80 % en capitalisation annuelle, 4,91 % en capitalisation mensuelle et 4,92 % en capitalisation quotidienne."
  - question: "Quelle différence fait un versement en début de mois par rapport à la fin de mois ?"
    answer: "Verser en début de mois (à échoir) ajoute un mois complet de capitalisation à chaque contribution. Sur 5 000 € initiaux et 250 €/mois à 4,80 % pendant 15 ans, opter pour le début de mois porte le capital de 75 975,22 € à 76 238,10 € (+262,87 € sans versement supplémentaire)."
  - question: "Pourquoi comparer le solde nominal au pouvoir d'achat réel ajusté de l'inflation ?"
    answer: "Le solde nominal correspond au chiffre affiché sur votre relevé bancaire, mais l'inflation réduit sa valeur d'achat. Avec 2,20 % d'inflation sur 15 ans, un capital nominal de 75 975,22 € équivaut à 54 816,15 € en euros constants d'aujourd'hui."
  - question: "Quel est l'impact du PFU de 30 % par rapport à une enveloppe exonérée comme le Livret A ou le CELI ?"
    answer: "Sur 5 000 € initiaux plus 250 €/mois à 4,80 % sur 15 ans, une enveloppe exonérée (0 % d'impôt) atteint 75 975,22 €, tandis qu'un livret fiscalisé soumis chaque année au PFU de 30 % termine à 66 806,95 € (7 202,98 € d'impôts cumulés), soit 9 168,27 € d'écart grâce à l'effet composé."
  - question: "Comment le planificateur d'objectif gère-t-il un taux d'intérêt de 0 % ?"
    answer: "Lorsque le taux annuel est nul, le planificateur bascule automatiquement vers un partage linéaire exact entre le solde manquant et le nombre de périodes, garantissant un résultat fiable sans erreur de calcul."
  - question: "Comment fonctionne la fiscalité de l'épargne en Belgique, en Suisse et au Canada ?"
    answer: "En Belgique, les comptes réglementés offrent une exonération jusqu'au plafond légal (puis 15 % de précompte mobilier, contre 30 % hors réglementé). Au Canada, le CELI et le CELIAPP protègent totalement la croissance ; en Suisse, utilisez le pilier 3a pour réduire votre charge fiscale."
  - question: "Combien garder en épargne de précaution avant d'investir ?"
    answer: "Les conseillers recommandent généralement 3 à 6 mois de dépenses courantes sur un support liquide et garanti (Livret A, LDDS ou compte à haut rendement) avant d'allouer le surplus sur des placements long terme."
  - question: "Pourquoi indexer ses versements mensuels sur l'inflation ?"
    answer: "Un versement figé pendant 15 ou 20 ans perd progressivement son poids réel. Une hausse annuelle de 2 % à 3 % suit l'évolution habituelle des revenus et amplifie fortement le capital accumulé."
---

Épargner sans mesurer l'effet combiné du temps, du rendement, de la fiscalité et de l'inflation conduit souvent à surestimer son futur pouvoir d'achat. Entre **2,50 %** et **7,00 %** par an, le capital accumulé sur vingt ans varie presque du simple au double pour un même effort mensuel.

Notre **Calculatrice d'Épargne** projette votre dépôt initial, vos versements réguliers (hebdomadaires, mensuels, trimestriels ou annuels), la capitalisation, l'inflation, **l'imposition annuelle des intérêts avec abattement**, les dépôts ponctuels, le **comparateur Scénario A vs B**, le **planificateur d'objectif inversé** et l'export CSV en euros (`€`), dollars canadiens (`CAD`) ou francs suisses (`CHF`).

## Formules des Intérêts Composés, Inflation et Objectif

Pour un taux nominal annuel $i$ capitalisé $m$ fois par an ($m = 1, 4, 12, 365$), le taux mensuel équivalent $r_m$ et le capital nominal final $V_f$ après $N = 12t$ mois ($t$ années) valent :

$$V_f = P(1 + r_m)^N + V_m \cdot \frac{(1 + r_m)^N - 1}{r_m} \cdot (1 + \delta \cdot r_m), \qquad r_m = \left(1 + \frac{i}{m}\right)^{m/12} - 1$$

Avec $\delta = 0$ pour un versement en **fin de mois** (terme échu) et $\delta = 1$ en **début de mois** (à échoir). Face à une inflation annuelle $\pi$, la valeur en euros constants $V_{\text{réel}}$ et le versement mensuel requis $V_{\text{req}}$ pour une cible $V_{\text{cible}}$ s'expriment par :

$$V_{\text{réel}} = \frac{V_f}{(1 + \pi)^t}, \qquad V_{\text{req}} = \frac{\left[V_{\text{cible}} - P(1 + r_m)^N\right] \cdot r_m}{\left((1 + r_m)^N - 1\right)(1 + \delta \cdot r_m)}$$

## Exemple Chiffré Pas à Pas : 5 000 € + 250 €/Mois sur 15 Ans

Considérons un dépôt initial de **5 000 €**, **250 €/mois** en fin de mois ($\delta = 0$) pendant **15 ans** ($N = 180$) à **4,80 %** nominal (capitalisation mensuelle, $m = 12$), avec **2,20 %/an** d'inflation :

1. **Taux mensuel et effectif :** $r_m = 0{,}048 / 12 = 0{,}0040$ (`0,40 %`/mois, soit **`4,91 %`** effectif annuel) et $(1{,}004)^{180} = 2{,}051485$.
2. **Capital exonéré d'impôt (0 % — type Livret A / CELI) :** $10\,257{,}42\,\text{€} + 65\,717{,}80\,\text{€} = \mathbf{75\,975{,}22\,\text{€}}$ pour **`50 000,00 €`** versés, soit **`25 975,22 €`** d'intérêts composés (`34,2 %`). En début de mois, le capital grimpe à **`76 238,10 €`** (`+262,87 €`).
3. **Pouvoir d'achat réel (0 % d'impôt) :** divisé par $(1{,}022)^{15} = 1{,}386001$, le solde réel atteint **`54 816,15 €`**.
4. **Impact du PFU de 30 % (livret fiscalisé) :** avec `30 %` d'impôt annuel sur les intérêts, le capital final net tombe à **`66 806,95 €`** (`48 201,24 €` réels), avec **`16 806,95 €`** d'intérêts nets et **`7 202,98 €`** d'impôts cumulés.
5. **Objectif de 100 000 € en 15 ans :** le planificateur inversé calcule **`341,39 €/mois`** (exonéré) ; démarrer 5 ans plus tard (sur 10 ans) pour réunir `75 975 €` exige **`441,98 €/mois`**.

## Comparatif Selon l'Horizon et le Taux Annuel

Base : **5 000 €** initiaux, **250 €/mois** (fin de mois, capitalisation mensuelle, hors impôt) et **2,20 %** d'inflation annuelle :

| Horizon | Total Versé | À 2,50 % (Nominal / Réel) | À 4,80 % (Nominal / Réel) | À 7,00 % (Nominal / Réel) |
| :--- | ---: | ---: | ---: | ---: |
| **5 ans** | 20 000 € | 21 625 € / 19 396 € | 23 268 € / 20 869 € | 24 986 € / 22 410 € |
| **10 ans** | 35 000 € | 40 461 € / 32 549 € | 46 481 € / 37 391 € | 53 320 € / 42 892 € |
| **15 ans** | 50 000 € | 61 803 € / 44 591 € | 75 975 € / 54 816 € | 93 485 € / 67 450 € |
| **20 ans** | 65 000 € | 85 983 € / 55 641 € | 113 452 € / 73 417 € | 150 425 € / 97 343 € |

À **20 ans** et **7,00 %**, les intérêts cumulés (`85 425 €`) dépassent largement vos propres versements (`65 000 €`), illustrant la puissance exponentielle de la seconde décennie.

## Pièges Fréquents et Spécificités Francophones

- **Oublier la fiscalité ou les frais d'enveloppe :** saisissez `30 %` pour un livret fiscalisé français (PFU) ou belge hors plafond, et retranchez toujours les frais de gestion annuels d'une assurance-vie ou d'un fonds.
- **Négliger la règle des quinzaines ou la prime de fidélité :** en France, déposez avant le 1er ou le 16 ; en Belgique, conservez vos fonds 12 mois complets pour sécuriser la prime de fidélité.
- **Figer son versement face à l'inflation :** activez une hausse annuelle de `2 %` à `3 %` dans les options avancées pour maintenir votre effort d'épargne constant.

## Calculatrices Financières et d'Épargne Associées

Poursuivez vos simulations financières avec nos outils spécialisés :

- **Épargne et Intérêts :** [Compte d'Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement) · [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes) · [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets) · [Compte de Dépôt (CD)](/fr/calculatrices/calculateur-de-compte-de-depot) · [Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) · [Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet)
- **Investissement et Valeur Temps :** [Valeur Future](/fr/calculatrices/calculateur-valeur-future) · [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle) · [Investissement](/fr/calculatrices/calculatrice-investissement) · [Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes) · [Obligations](/fr/calculatrices/calculateur-d-obligations) · [Calculatrice TRI (IRR)](/fr/calculatrices/calculatrice-tri)
- **Retraite, Études et Inflation :** [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite) · [Calculateur 401(k)](/fr/calculatrices/calculateur-401k) · [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira) · [Coût des Études](/fr/calculatrices/calculateur-cout-etudes) · [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation)
- **Budget, Revenus et Crédit :** [Calculateur de Budget](/fr/calculatrices/calculateur-budget) · [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire) · [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement) · [Prêt Personnel](/fr/calculatrices/calculateur-pret-personnel) · [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises)
