---
metaTitle: "Calculateur Rendement Moyen (2026) – TCAC & Vol."
metaDescription: "Calculez moyenne géométrique (TCAC / CAGR), moyenne arithmétique, coût de volatilité, rendement réel Fisher et TRI DCA avec nos formules 2026."
metaKeywords: "calculateur rendement moyen, moyenne geometrique rendement, tcac cagr, cout de volatilite, rendement reel fisher, tri portefeuille"
---

# Calculateur de Rendement Moyen : TCAC (CAGR), Volatilité et Rendement Réel (2026)

Parler du « rendement moyen » d'un PEA, d'une assurance-vie ou d'un portefeuille d'ETF prête souvent à confusion. La **Moyenne Arithmétique** surestime systématiquement votre capital final car les gains et les pertes boursières se composent de manière multiplicative, jamais additive.

Le calculateur ci-dessus regroupe trois analyses institutionnelles : **Rendements Périodiques & Coût de Volatilité** (écart-type `σ`, drawdown maximal, frais TER, fiscalité de type PFU et inflation exacte de Fisher), **Début & Fin (TCAC / CAGR et Règle des 72)**, ainsi que **Flux / DCA (TRI pondéré par les capitaux)**. Pour approfondir vos projections de capitalisation, associez cet outil à notre [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr), notre [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) et notre [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes).

## Formule de la Moyenne Géométrique (TCAC) et Coût de Volatilité

Pour une série de rendements périodiques `r₁, r₂, ..., rₙ` sur `n` périodes (`k = 1` annuel, `4` trimestriel ou `12` mensuel), la **Moyenne Géométrique Annualisée (TCAC / TWR)** enchaîne chaque facteur `(1 + rᵢ)` et extrait le taux composé équivalent :

$$
R_{\text{géo,ann}} = \left(\prod_{i=1}^{n} (1 + r_i)\right)^{\frac{k}{n}} - 1 \quad \approx \quad R_{\text{arith,ann}} - \frac{\sigma_{\text{ann}}^{2}}{2}
$$

L'écart entre moyenne arithmétique et moyenne géométrique (`R_arith − R_géo`) correspond au **Coût de Volatilité** (*volatility drag* ou drainage de variance), proche de la moitié de la variance annualisée (`σ² / 2`). Plus un actif est volatil, plus sa capitalisation réelle s'érode par rapport à sa moyenne simple. Comparez cette dynamique sur les actions américaines via notre [Calculatrice de Rendement S&P 500](/fr/calculatrices/calculatrice-de-rendement-sp500) et notre [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi).

## Benchmarks Vérifiés 2026 : Capitalisation Réelle vs Illusion Arithmétique

Le tableau ci-dessous présente des résultats exacts vérifiés par notre moteur sur quatre séquences de marché représentatives :

| Scénario et Séquence Annuelle | Capital Initial | Moyenne Arithmétique | TCAC Géométrique | Coût Vol. (`σ`) | Capital Final Réel | Illusion Arithmétique | TCAC Réel (Fisher) | Drawdown Max (Gain Req.) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Cycle Actions 5 Ans** (`+28,7 %, -18,1 %, +26,3 %, +25,0 %, +14,2 %` ; `2,5 %` inf, `0,03 %` TER) | `10 000 €` | `15,22 %` | **`13,70 %`** | `1,52 %` (`17,39 %`) | **`19 003,86 €`** | `20 306,70 €` (`+1 302,84 €`) | `10,93 %` | `-18,10 %` (`+22,10 %`) |
| **Piège Volatilité ±50 %** (`+50 %, -50 %` ; `0 %` inf/frais/impôt) | `10 000 €` | `0,00 %` | **`-13,40 %`** | `13,40 %` (`50,00 %`) | **`7 500,00 €`** | `10 000,00 €` (`+2 500,00 €`) | `-13,40 %` | `-50,00 %` (`+100,00 %`) |
| **Krach & Reprise** (`-35 %, +22 %, +18 %, +16 %, +12 %` ; `2,5 %` inf, `0,15 %` TER) | `25 000 €` | `6,60 %` | **`3,98 %`** | `2,62 %` (`21,05 %`) | **`30 392,84 €`** | `34 413,28 €` (`+4 020,44 €`) | `1,45 %` | `-35,00 %` (`+53,85 %`) |
| **Portefeuille 60/40** (`+11,4 %, -14,2 %, +17,6 %, +14,8 %, +8,5 %, +9,2 %` ; `2,5 %` inf, `0,10 %` TER) | `50 000 €` | `7,88 %` | **`7,33 %`** | `0,55 %` (`10,36 %`) | **`76 444,12 €`** | `78 830,84 €` (`+2 386,72 €`) | `4,71 %` | `-14,20 %` (`+16,55 %`) |

Sur le **Cycle Actions 5 Ans**, l'écart-type de `17,39 %` implique un drainage théorique `σ² / 2 = 1,51 %`, quasiment identique au coût de volatilité exact de `1,52 %` — pourtant, une projection fondée sur la moyenne arithmétique (`15,22 %`) surestime le patrimoine final de **`1 302,84 €`**. Après `0,03 %` de frais annuels (`13,67 %` net de frais, `18 975,38 €`) et `15 %` d'impôt sur la plus-value (ou `30 %` de PFU en compte-titres ordinaire, ajustable dans le champ fiscal), le capital net après impôt ressort à **`17 629,07 €`** (`12,01 %` TCAC net). Analysez l'impact des frais de gestion avec notre [Calculateur de Fonds Communs](/fr/calculatrices/calculateur-fonds-communs) et suivez votre bilan global dans notre [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

## Asymétrie du Drawdown : Pourquoi les Pertes Coûtent Plus Cher

Une baisse réduit l'assiette de capitalisation : pour revenir à l'équilibre après un recul `d`, le gain nécessaire vaut `d / (1 − d)` :

| Baisse Maximale (`d`) | Capital Restant (sur `10 000 €`) | Gain Requis pour Revenir à 0 | Années pour Récupérer à `8 %` TCAC |
| :---: | :---: | :---: | :---: |
| `-10 %` | `9 000 €` | **`+11,11 %`** | `1,37` an |
| `-20 %` | `8 000 €` | **`+25,00 %`** | `2,90` ans |
| `-35 %` | `6 500 €` | **`+53,85 %`** | `5,60` ans |
| `-50 %` | `5 000 €` | **`+100,00 %`** | `9,01` ans |
| `-75 %` | `2 500 €` | **`+300,00 %`** | `18,01` ans |

Combiner actions et supports obligataires ou monétaires limite l'ampleur des drawdowns. Comparez ces poches défensives grâce à notre [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations), notre [Calculatrice d'Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement) et notre [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne).

## Début & Fin (TCAC) vs Versements Programmés DCA (TRI / MWRR)

1. **Mode Début & Fin (Capital unique) :** Si `10 000 €` atteignent `22 500 €` en `7` ans (`+125,00 %` cumulé), diviser `125 % / 7` donne un **ROI simple annualisé trompeur de `17,86 %`**. Le véritable **TCAC s'établit à `12,28 %`** (`2,25×` de multiple), soit un doublement exact tous les **`5,98` ans** (`5,86` ans via la Règle des 72). Avec `2,5 %` d'inflation, l'**Équation de Fisher** donne un **TCAC réel de `9,54 %`** (`18 928,47 €` en pouvoir d'achat constant) et `0,20 %` de frais réduisent le capital final de `313,12 €` (`12,06 %` net). Prolongez l'analyse avec notre [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future), notre [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle) et notre [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation).
2. **Mode Flux / DCA (TRI pondéré par les capitaux) :** Avec `10 000 €` de départ et `500 €` investis chaque mois pendant `10` ans (`70 000 €` versés au total) pour un capital final de `115 000 €` (`45 000 €` de gain, `64,29 %` de ROI simple), notre solveur calcule un **TRI annuel effectif exact de `8,49 %`** (`8,18 %` nominal, **`5,85 %` TRI réel** hors `2,5 %` d'inflation et `89 837,82 €` en euros constants). Pour des flux irréguliers ou le réinvestissement de dividendes, explorez notre [Calculatrice de TRI](/fr/calculatrices/calculatrice-tri), notre [Calculatrice de Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes) et notre [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere).

## Retraite, Rentes et Enveloppes à Long Terme

Sur vingt ou trente ans, chaque point de rendement composé net sauvé sur les frais, la volatilité ou la fiscalité pèse lourdement sur votre autonomie financière. Simulez vos scénarios avec notre [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), notre [Calculateur 401(k)](/fr/calculatrices/calculateur-401k), notre [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira), notre [Calculateur de Rente](/fr/calculatrices/calculateur-rente), notre [Calculateur RMD](/fr/calculatrices/calculateur-rmd) et notre [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet).

## Foire Aux Questions (FAQ)

### 1. Quelle est la différence entre moyenne arithmétique et moyenne géométrique (TCAC) ?
La **moyenne arithmétique** additionne les performances périodiques puis divise par leur nombre, sans tenir compte de la capitalisation. La **moyenne géométrique (TCAC / CAGR)** multiplie les facteurs `(1 + r)` pour mesurer le taux annuel composé exact qui transforme votre capital de départ en capital final réel. Dès que les rendements fluctuent, le TCAC est toujours inférieur à la moyenne arithmétique.

### 2. Pourquoi `+50 %` puis `-50 %` donnent un TCAC de `-13,40 %` et non `0 %` ?
Avec `10 000 €`, une hausse de `+50 %` porte le portefeuille à `15 000 €`, puis une chute de `-50 %` le ramène à **`7 500 €`** (`-25,00 %` cumulé). Malgré une moyenne arithmétique de `0,00 %`, la performance géométrique annualisée vaut `(0,75)^(1/2) − 1 = -13,40 %`, soit un écart d'illusion de `2 500 €`.

### 3. Comment agit le coût de volatilité (`σ² / 2`) sur la capitalisation ?
Plus les variations annuelles sont amples, plus l'écart `R_arith − R_géo` se creuse selon `σ² / 2`. Dans notre cycle actions de 5 ans (`σ = 17,39 %`), l'approximation `(0,1739)² / 2 = 1,51 %` rejoint presque exactement le coût de volatilité mesuré de `1,52 %`.

### 4. Faut-il utiliser le TWR (Moyenne Géométrique) ou le TRI (MWRR) ?
Le **TWR (Mode 1)** évalue objectivement un fonds ou un ETF indépendamment du calendrier de vos dépôts. Le **TRI / MWRR (Mode 3)** reflète votre performance personnelle avec versements réguliers (DCA) : `10 000 € + 500 €/mois` sur `10` ans aboutissant à `115 000 €` correspond à un TRI annuel effectif de **`8,49 %`**.

### 5. Comment calculer le rendement réel net d'inflation ?
Soustraire l'inflation au rendement nominal (`r_nom − π`) reste approximatif. Notre moteur applique l'**Équation exacte de Fisher** : `r_réel = (1 + r_nom) / (1 + π) − 1`. Pour `12,28 %` de TCAC nominal et `2,50 %` d'inflation, le TCAC réel exact vaut **`9,54 %`** (et non `9,78 %`).

### 6. Comment annualiser des rendements trimestriels ou mensuels ?
Choisissez la fréquence **Trimestrielle (`4/an`)** ou **Mensuelle (`12/an`)** en Mode 1. Par exemple, quatre trimestres de `+5 %, -2 %, +6 %, +4 %` donnent une moyenne géométrique trimestrielle de `3,20 %` et un **TCAC annualisé exact de `13,44 %`** (`11 343,70 €` pour `10 000 €` investis).

### 7. Que se passe-t-il en cas de perte totale de `-100 %` sur une période ?
Une baisse de `-100 %` annule le multiplicateur (`1 − 1 = 0`) et ramène immédiatement la valeur du portefeuille à `0,00 €` (`-100,00 %` de TCAC), quels que soient les gains antérieurs. Le calculateur signale explicitement cette perte totale sans afficher d'erreur `NaN`.

### 8. Quelle est la précision de la Règle des 72 face au doublement exact ?
La Règle des 72 (`72 / TCAC %`) est particulièrement fiable entre `6 %` et `10 %`. À `12,28 %` de TCAC, elle estime `5,86` ans contre **`5,98` ans** par la formule logarithmique exacte `ln(2) / ln(1,1228)`. Le Mode 2 affiche les deux résultats côte à côte.
