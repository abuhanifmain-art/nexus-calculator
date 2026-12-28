---
title: "Calculateur d’Intérêts Composés"
metaTitle: "Intérêts Composés 2026 : Calculateur & Rendement"
metaDescription: "Calculateur gratuit 2026 d’intérêts composés : simulez capitalisation mensuelle, journalière ou continue, pouvoir d’achat réel, fiscalité PEA/PFU et règle de 72."
lastUpdated: "2026-12-25"
faqs:
  - question: "Quelle est la différence entre intérêts simples et intérêts composés ?"
    answer: "Les intérêts simples rémunèrent uniquement votre capital versé, offrant une progression linéaire. Les intérêts composés réinvestissent les gains à chaque échéance afin qu’ils produisent eux-mêmes des intérêts. Avec 10 000 € initiaux et 400 €/mois à 6,5% sur 20 ans, les intérêts simples atteignent 181 140 € contre 232 733 € bruts en capitalisation mensuelle (+51 593 € de bonus)."
  - question: "Quelle est la différence entre taux nominal et taux effectif annuel (APY) ?"
    answer: "Le taux nominal annuel ne tient pas compte des capitalisations en cours d’année, alors que le taux effectif (APY) mesure le rendement annuel réel. Un taux nominal de 6,50% donne 6,50% effectif en capitalisation annuelle, 6,66% trimestrielle, 6,70% mensuelle et 6,72% journalière ou continue."
  - question: "Comment la fiscalité française (PEA 17,2% vs PFU 30%) impacte-t-elle la capitalisation ?"
    answer: "Sur un compte-titres ordinaire soumis chaque année au PFU (flat tax 30%) sur dividendes et coupons, le frottement fiscal réduit durablement la base capitalisée. En enveloppe PEA après 5 ans (17,2% de prélèvements sociaux), un frottement fiscal de 17,2% sur notre exemple 20 ans donne 201 136 € nets (vs 232 733 € bruts), préservant davantage l’effet boule de neige."
  - question: "Pourquoi faut-il analyser le pouvoir d’achat réel corrigé de l’inflation ?"
    answer: "L’inflation réduit la valeur réelle de l’épargne future. Avec 2,1% d’inflation annuelle pendant 20 ans, un capital net nominal de 201 136 € représente un pouvoir d’achat réel de 132 732 € en euros constants de 2026, soit un rendement annuel réel net de 3,35%."
  - question: "Quelle est la précision de la règle de 72 par rapport au temps de doublement exact ?"
    answer: "La règle de 72 estime le temps de doublement en divisant 72 par le taux annuel (72 / 6,5 = 11,08 ans). La formule logarithmique exacte ln(2) / ln(1 + APY) donne 10,69 ans pour un taux effectif mensuel de 6,70%."
  - question: "La capitalisation journalière ou continue rapporte-t-elle beaucoup plus que la mensuelle ?"
    answer: "L’écart majeur se situe entre la capitalisation annuelle (227 087 €) et mensuelle (232 733 €, +5 646 €). Passer de mensuelle à journalière (233 259 €) ou continue (233 277 €) ajoute à peine 544 € sur 20 ans."
  - question: "Vaut-il mieux verser en début de mois ou en fin de mois ?"
    answer: "Un versement programmé en début de mois permet à chaque mensualité de capitaliser un mois complet de plus qu’un versement en fin de mois. Sur 20 ans, ce simple réglage de calendrier augmente gratuitement votre capital final."
  - question: "Combien épargner par mois pour atteindre un objectif de 500 000 € ?"
    answer: "Avec 10 000 € au départ à 6,5% nominal mensuel (17,2% de fiscalité PEA), atteindre 500 000 € nets en 20 ans demande 1 096 €/mois. En conservant un versement de 400 €/mois, le cap des 500 000 € est franchi en 33,3 ans grâce à l’accélération exponentielle des dernières années."
---

## Comment Fonctionnent les Intérêts Composés en 2026

Les **intérêts composés** transforment une épargne régulière en capital exponentiel : chaque euro d’intérêt gagné est automatiquement réinvesti pour générer à son tour de nouveaux gains. Sur un horizon de `15` à `30` ans, les intérêts cumulés finissent par dépasser l’ensemble de vos versements personnels.

Notre moteur 2026 va bien au-delà des courbes brutes classiques : il modélise **6 fréquences de capitalisation** (jusqu’à la **capitalisation continue `e^{rt}`**), intègre la **fiscalité (PEA `17,2%` ou PFU `30%`)**, calcule votre **pouvoir d’achat réel corrigé de l’inflation** et résout vos **objectifs de capital** en un clic.

$$A = P\left(1 + \frac{r}{n}\right)^{nt} + PMT \cdot \frac{\left(1 + \frac{r}{n}\right)^{nt} - 1}{r/n}$$

---

## Exemple Chiffré 2026 en France (`10 000 €` + `400 €/mois` à `6,5%`)

Avec le profil par défaut **France 2026 (`PEA / Prélèvements Sociaux 17,2%`)** — `10 000 €` de capital initial, `400 €/mois` sur `20` ans à `6,5%` nominal mensuel (`6,70%` APY), `2,1%` d’inflation annuelle et `17,2%` de frottement fiscal :

| Indicateur Clé | Résultat à 20 Ans | Détail du Calcul |
| :--- | :---: | :--- |
| **Total Capital Versé** | **`106 000 €`** | `10 000 €` initial + `96 000 €` (`240 × 400 €`) |
| **Capital Brut (Avant Impôt)** | `232 733 €` | Taux effectif brut **`6,70%`** |
| **Capital Net Final (`17,2%`)** | **`201 136 €`** | Taux effectif net `5,52%` · Impact fiscal : `-31 597 €` |
| **Intérêts Composés Nets** | **`+95 136 €`** | Bonus face aux intérêts simples (`181 140 €`) : **`+51 593 €`** |
| **Pouvoir d’Achat Réel (Euros 2026)** | **`132 732 €`** | Rendement réel net `3,35%` à `2,1%` d’inflation |
| **Vitesse de Doublement** | **`10,69 ans`** exacts | Règle de 72 : `11,08 ans` (`72 / 6,5`) |

---

## Fréquences de Capitalisation & Sensibilité au Rendement

| Méthode de Capitalisation | Taux Effectif (APY) | Capital Brut (20 Ans) | Écart vs. Annuelle |
| :--- | :---: | :---: | :---: |
| **Intérêts Simples** | `6,50%` | `181 140 €` | `-45 947 €` |
| **Annuelle (`1× / an`)** | `6,50%` | `227 087 €` | `0 €` (référence) |
| **Semestrielle (`2× / an`)** | `6,61%` | `230 092 €` | `+3 005 €` |
| **Trimestrielle (`4× / an`)** | `6,66%` | `231 661 €` | `+4 574 €` |
| **Mensuelle (`12× / an`)** | `6,70%` | `232 733 €` | `+5 646 €` |
| **Journalière (`365× / an`)** | `6,72%` | `233 259 €` | `+6 172 €` |
| **Continue (`e^rt`)** | `6,72%` | `233 277 €` | `+6 190 €` |

### Sensibilité au Rendement (`-2%` / Base / `+2%` · `17,2%` Fiscalité & `2,1%` Inflation)

| Scénario de Rendement | Capital Net Final | Pouvoir d’Achat Réel |
| :--- | :---: | :---: |
| **Prudent (`4,5%`)** | `163 322 €` | `107 778 €` |
| **Base (`6,5%`)** | **`201 136 €`** | **`132 732 €`** |
| **Dynamique (`8,5%`)** | `250 028 €` | `164 996 €` |

---

## Solveur d’Objectif : Comment Viser `500 000 €`

Pour atteindre un patrimoine cible de **`500 000 €`** nets avec `10 000 €` de départ à `6,5%` mensuel (`17,2%` de prélèvements sociaux) :

- **Atteindre `500 000 €` en `20` ans :** versement requis de **`1 096 €/mois`**.
- **Conserver `400 €/mois` :** objectif atteint en **`33,3` ans**.

---

## Calculateurs d’Épargne, Bourse et Retraite Associés

Complétez votre plan de capitalisation avec nos outils financiers connectés de 2026 :

- **Épargne, Livrets & Intérêts :** Planifiez vos versements sur la [Calculatrice d’Épargne](/fr/calculatrices/calculatrice-epargne), comparez les taux avec le [Compte d’Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement) et le [Certificat de Dépôt](/fr/calculatrices/calculatrice-de-certificat-de-depot), ou comparez les méthodes via le [Calculateur d’Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) et la [Calculatrice d’Intérêts](/fr/calculatrices/calculatrice-interets).
- **Placements, Actions & Dividendes :** Projetez votre portefeuille avec la [Calculatrice d’Investissement](/fr/calculatrices/calculatrice-investissement), simulez les marchés US via le [Rendement S&P 500](/fr/calculatrices/calculatrice-de-rendement-sp500), modélisez le réinvestissement sur la [Calculatrice de Dividendes (DRIP)](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), comparez les [Fonds Communs](/fr/calculatrices/calculateur-fonds-communs) et les obligations sur le [Calculateur d’Obligations](/fr/calculatrices/calculateur-d-obligations).
- **Indicateurs de Performance :** Mesurez la croissance annualisée avec le [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr), la rentabilité globale sur le [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi), les moyennes via le [Rendement Moyen](/fr/calculatrices/calculateur-rendement-moyen), les flux complexes dans la [Calculatrice TRI](/fr/calculatrices/calculatrice-tri) et les taux implicites sur la [Calculatrice Taux d’Intérêt](/fr/calculatrices/calculatrice-taux-interet).
- **Valeur Temporelle & Inflation :** Calculez la capitalisation pure avec la [Valeur Future](/fr/calculatrices/calculateur-valeur-future), actualisez un capital via la [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle) et mesurez l’érosion monétaire sur la [Calculatrice d’Inflation](/fr/calculatrices/calculatrice-inflation).
- **Retraite & Indépendance Financière :** Préparez vos revenus futurs sur la [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), déterminez votre liberté financière via la [Calculatrice FIRE](/fr/calculatrices/calculatrice-fire-retraite-anticipee), et explorez les plans US avec le [Calculateur 401(k)](/fr/calculatrices/calculateur-401k) et le [Calculateur Roth IRA](/fr/calculatrices/calculatrice-roth-ira).

---

## Foire aux Questions

### Quelle est la différence entre intérêts simples et intérêts composés ?
Les intérêts simples rémunèrent uniquement votre capital versé, offrant une progression linéaire. Les intérêts composés réinvestissent les gains à chaque échéance afin qu’ils produisent eux-mêmes des intérêts. Avec `10 000 €` initiaux et `400 €/mois` à `6,5%` sur `20` ans, les intérêts simples atteignent `181 140 €` contre `232 733 €` bruts en capitalisation mensuelle (`+51 593 €` de bonus).

### Quelle est la différence entre taux nominal et taux effectif annuel (APY) ?
Le taux nominal annuel ne tient pas compte des capitalisations en cours d’année, alors que le taux effectif (APY) mesure le rendement annuel réel. Un taux nominal de `6,50%` donne `6,50%` effectif en capitalisation annuelle, `6,66%` trimestrielle, `6,70%` mensuelle et `6,72%` journalière ou continue.

### Comment la fiscalité française (PEA 17,2% vs PFU 30%) impacte-t-elle la capitalisation ?
Sur un compte-titres ordinaire soumis chaque année au PFU (`flat tax 30%`) sur dividendes et coupons, le frottement fiscal réduit durablement la base capitalisée. En enveloppe PEA après `5` ans (`17,2%` de prélèvements sociaux), un frottement fiscal de `17,2%` sur notre exemple `20` ans donne `201 136 €` nets (vs `232 733 €` bruts), préservant davantage l’effet boule de neige.

### Pourquoi faut-il analyser le pouvoir d’achat réel corrigé de l’inflation ?
L’inflation réduit la valeur réelle de l’épargne future. Avec `2,1%` d’inflation annuelle pendant `20` ans, un capital net nominal de `201 136 €` représente un pouvoir d’achat réel de `132 732 €` en euros constants de 2026, soit un rendement annuel réel net de `3,35%`.

### Quelle est la précision de la règle de 72 par rapport au temps de doublement exact ?
La règle de 72 estime le temps de doublement en divisant `72` par le taux annuel (`72 / 6,5 = 11,08` ans). La formule logarithmique exacte `ln(2) / ln(1 + APY)` donne `10,69` ans pour un taux effectif mensuel de `6,70%`.

### La capitalisation journalière ou continue rapporte-t-elle beaucoup plus que la mensuelle ?
L’écart majeur se situe entre la capitalisation annuelle (`227 087 €`) et mensuelle (`232 733 €`, `+5 646 €`). Passer de mensuelle à journalière (`233 259 €`) ou continue (`233 277 €`) ajoute à peine `544 €` sur `20` ans.

### Vaut-il mieux verser en début de mois ou en fin de mois ?
Un versement programmé en début de mois permet à chaque mensualité de capitaliser un mois complet de plus qu’un versement en fin de mois. Sur `20` ans, ce simple réglage de calendrier augmente gratuitement votre capital final.

### Combien épargner par mois pour atteindre un objectif de 500 000 € ?
Avec `10 000 €` au départ à `6,5%` nominal mensuel (`17,2%` de fiscalité PEA), atteindre `500 000 €` nets en `20` ans demande `1 096 €/mois`. En conservant un versement de `400 €/mois`, le cap des `500 000 €` est franchi en `33,3` ans grâce à l’accélération exponentielle des dernières années.
