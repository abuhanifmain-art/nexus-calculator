---
title: "Calculateur de ROI (Retour sur Investissement) — Guide 2026"
metaTitle: "Calculateur ROI 2026 : Rendement Net, Taxe & ROAS"
description: "Calculez le ROI total et annualisé (TCAC) 2026 net de frais, PFU/PEA et inflation, ROAS vs. profit marketing réel, comparatif 3 projets, cascade et export CSV."
metaDescription: "Calculez le ROI total et annualisé (TCAC) 2026 net de frais, PFU/PEA et inflation, ROAS vs. profit marketing réel, comparatif 3 projets, cascade et export CSV."
metaKeywords: "calculateur roi 2026, retour sur investissement, roi annualise tcac, roas vs roi marketing, rendement net impot pfu"
lastUpdated: "2026-12-25"
faqs:
  - question: "Quelle est la formule exacte du ROI net incluant frais, dividendes et taux annualisé ?"
    answer: "Le ROI net avant impôt divise (Valeur Finale + Dividendes/Flux - Mise Initiale - Frais) par (Mise Initiale + Frais). Pour comparer des durées différentes, le ROI Annualisé (TCAC) calcule (Retour Total / Capital Total Engagé)^(1 / Ans) - 1. Dans notre profil France 2026 (50 000 € + 1 500 € frais -> 78 500 € + 3 500 € flux sur 4 ans), le ROI est +59,22% et le taux annualisé 12,33%."
  - question: "Pourquoi un ROAS marketing de 4,0x ne dégage-t-il parfois que 48,65% de ROI net réel ?"
    answer: "Le ROAS (CA / Budget Pub) ignore le coût d'achat des produits (marge brute) et les honoraires d'agence ou logiciels. Transformer 25 000 € de pub en 100 000 € de ventes affiche un ROAS de 4,00x (+300% ROI naïf), mais avec 55% de marge brute (55 000 €) moins 25 000 € de pub et 12 000 € d'agence, le profit net réel n'est que de 18 000 € : 48,65% de ROI marketing réel pour un ROAS seuil complet de 2,69x."
  - question: "Quel est l'impact du PFU (30%) et de l'inflation sur le ROI réel en France en 2026 ?"
    answer: "Sur 30 500 € de gain brut en 4 ans, la Flat Tax (PFU 30%) prélève 9 150 €, ramenant le ROI de 59,22% à 41,46% (9,06%/an). En intégrant 2,0% d'inflation annuelle (-5 548 € d'érosion monétaire), votre capital réel disponible atteint 67 302 €, soit un ROI Réel Net de 30,68% (6,92%/an). Sur PEA (>5 ans à 17,2%), le ROI net grimpe nettement."
  - question: "Pourquoi l'Option C (+52,0% ROI total) bat-elle l'Option B (+65,3% ROI total) ?"
    answer: "Le ROI total occulte le facteur temps. L'Option B rapporte +65,3% sur 5 ans (10,58%/an, payback 7,65 ans), tandis que l'Option C génère +52,0% en seulement 2,5 ans — soit 18,23%/an annualisé et un retour sur mise de 4,81 ans."
  - question: "Qu'est-ce que la surperformance (Alpha) par rapport au taux sans risque ?"
    answer: "Tout projet risqué doit battre un placement sans risque (3,0% livrets/monétaire = 6 464 € de gain sans risque sur 4 ans). En déduisant cette base de vos 30 500 €, votre véritable alpha atteint +24 036 € (+9,33% par an)."
  - question: "Comment calculer un ROI entre deux dates calendaires exactes ?"
    answer: "Basculez sur le mode dates exactes pour diviser les jours écoulés par 365,25. Par exemple, du 01/03/2022 au 01/09/2026 équivaut exactement à 4,504 ans, offrant une précision bancaire sur vos cessions ou projets."
  - question: "Quelle différence entre ROI, MOIC, TCAC (CAGR) et TRI (IRR) ?"
    answer: "Le ROI exprime le profit net en pourcentage (+59,22%) ; le MOIC indique le multiple de capital récupéré (1,59x) ; le TCAC annualise la performance composée (12,33%/an) ; et le TRI intègre les flux intermédiaires irréguliers."
  - question: "Comment le calculateur traite-t-il une perte totale de capital (-100%) ?"
    answer: "Si la valeur finale et les flux annexes tombent à 0 €, le ROI total comme le ROI annualisé affichent exactement -100,00% sans plancher artificiel."
---

## Comment fonctionne le Calculateur de ROI 2026

Le **Retour sur Investissement (ROI)** mesure le gain net dégagé par euro investi dans un placement financier, un bien immobilier, une campagne d’acquisition ou un projet d’entreprise. Or les calculateurs simplistes surestiment systématiquement la rentabilité en ignorant **les frais**, **la durée réelle**, **la fiscalité (PFU `30%` / PEA `17,2%`)**, **l’inflation** et **la marge brute produit**.

Ce **Calculateur de ROI 2026** réunit quatre outils professionnels : **ROI Investissement** (Brut, Net de frais, Net d’impôt et Réel + Alpha sans risque), **ROAS vs. ROI Marketing Net Réel**, **Comparatif de 3 Projets** par taux annualisé et payback, **Cascade de Valeur SVG** et **export CSV**.

### Formules Exactes : ROI Net, ROI Annualisé (TCAC) et ROI Marketing Réel

Pour une mise initiale `I_0`, frais `F`, valeur finale `V_n`, flux encaissés `CF`, durée `n` en années, budget pub `A`, chiffre d’affaires `R`, marge brute `m` et frais d’agence `O` :

$$\text{ROI}_{\text{net}} = \frac{(V_n + CF) - (I_0 + F)}{I_0 + F}, \qquad \text{ROI}_{\text{ann}} = \left(\frac{V_n + CF}{I_0 + F}\right)^{\!\frac{1}{n}} - 1, \qquad \text{ROI}_{\text{mkt}} = \frac{mR - (A + O)}{A + O}$$

Approfondissez la croissance composée et les flux multiples avec notre [Calculateur de TCAC / CAGR](/fr/calculatrices/calculateur-de-cagr), notre [Calculatrice TRI (IRR)](/fr/calculatrices/calculatrice-tri) et notre [Calculatrice d’Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes).

---

## Exemple Chiffré France 2026 (`50 000 €` + `1 500 €` Frais → `82 000 €` sur 4 Ans)

Avec notre **profil France 2026** (`50 000 €` investis + `1 500 €` de frais = `51 500 €` engagés, `78 500 €` valeur finale + `3 500 €` dividendes = `82 000 €` récupérés en `4` ans, PFU `30%`, inflation `2,0%` et taux sans risque `3,0%`) :

| Étape de Rendement | Montant | ROI Cumulé | ROI Annualisé | Impact / Repère |
| :--- | :---: | :---: | :---: | :--- |
| **Capital Total Engagé** | `51 500 €` | — | — | `50 000 €` mise + `1 500 €` frais |
| **Gain Net Avant Impôt** | **`82 000 €`** (`+30 500 €`) | **`+59,22%`** | **`12,33%`** | `1,59×` MOIC · `6,75 ans` payback |
| **Net d’Impôt (`30%` PFU)** | **`72 850 €`** (`+21 350 €`) | **`+41,46%`** | **`9,06%`** | `−9 150 €` prélèvement forfaitaire unique |
| **Réel Net (Euros d’Auj.)** | **`67 302 €`** (`+15 802 €`) | **`+30,68%`** | **`6,92%`** | `−5 548 €` érosion monétaire (`2,0%/an`) |
| **Alpha vs. `3,0%` Sans Risque** | **`+24 036 €`** | — | **`+9,33%`** | Gain sans risque : `6 464 €` |

---

## ROAS Marketing vs. ROI Net Réel (Le Piège du ROAS `4,0×`)

Sur notre campagne type (`25 000 €` de pub, `100 000 €` de ventes, `55%` de marge brute et `12 000 €` d’agence et logiciels) :

| Indicateur Marketing | Résultat 2026 | Analyse Financière |
| :--- | :---: | :--- |
| **ROAS Plateforme (`ROI Naïf`)** | **`4,00×`** (`+300%`) | Ignore coût produit et frais d’agence |
| **Marge Brute (`55%`)** | **`55 000 €`** | `45 000 €` absorbés par le coût des marchandises |
| **Coût Marketing Total** | **`37 000 €`** | `25 000 €` achat média + `12 000 €` agence/outils |
| **ROAS Seuil Marge / Complet** | **`1,82×`** / **`2,69×`** | Sous `2,69×` ROAS, la campagne détruit de la trésorerie |
| **Profit Net & ROI Réel** | **`+18 000 €`** (**`+48,65%`**) | Profit net réel par euro marketing engagé |

Vérifiez vos marges unitaires et votre point mort avec notre [Calculatrice de Marge](/fr/calculatrices/calculatrice-de-marge), notre [Calculateur de Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite) et notre [Calculateur d’Amortissement](/fr/calculatrices/calculateur-amortissement).

---

## Comparatif de 3 Projets (Pourquoi le ROI Annualisé Décide)

| Option | Coût Total | Retour Total | Durée | Profit Net | ROI Total | ROI Annualisé | Payback |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Option A (Actuelle)** | `51 500 €` | `82 000 €` | `4,0 ans` | `30 500 €` | `+59,2%` | `12,33%` | `6,75 ans` |
| **Option B (Long Terme)** | `75 000 €` | `124 000 €` | `5,0 ans` | `49 000 €` | **`+65,3%`** | `10,58%` | `7,65 ans` |
| **Option C (Rapide — Gagnante)** | `30 000 €` | `45 600 €` | `2,5 ans` | `15 600 €` | `+52,0%` | **`18,23%`** | **`4,81 ans`** |

Actualisez vos flux ou comparez des placements sûrs avec notre [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), notre [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future), notre [Calculatrice d’Investissement](/fr/calculatrices/calculatrice-investissement), notre [Calculatrice d’Inflation](/fr/calculatrices/calculatrice-inflation), notre [Calculatrice de Taux d’Intérêt](/fr/calculatrices/calculatrice-taux-interet), notre [Calculatrice d’Épargne](/fr/calculatrices/calculatrice-epargne) et notre [Calculateur de Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot).

Pour l’immobilier et la retraite, associez le ROI à notre [Calculateur de Propriété Locative](/fr/calculatrices/calculateur-propriete-locative), notre [Calculatrice Immobilier](/fr/calculatrices/calculatrice-immobilier), notre [Calculateur Louer vs. Acheter](/fr/calculatrices/calculateur-louer-vs-acheter), notre [Calculateur d’Abordabilité Immobilière](/fr/calculatrices/calculateur-abordabilite-maison), notre [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net), notre [Calculatrice FIRE Retraite Anticipée](/fr/calculatrices/calculatrice-fire-retraite-anticipee), notre [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), notre [Calculateur 401(k)](/fr/calculatrices/calculateur-401k) et notre [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira).

---

## Foire Aux Questions

### Quelle est la formule exacte du ROI net incluant frais, dividendes et taux annualisé ?

Le ROI net avant impôt divise `(Valeur Finale + Dividendes/Flux − Mise Initiale − Frais)` par `(Mise Initiale + Frais)`. Pour comparer des durées différentes, le ROI Annualisé (TCAC) calcule `(Retour Total / Capital Total Engagé)^(1 / Ans) − 1`. Dans notre profil France 2026 (`50 000 €` + `1 500 €` frais → `78 500 €` + `3 500 €` flux sur `4` ans), le ROI est **`+59,22%`** et le taux annualisé **`12,33%`**.

### Pourquoi un ROAS marketing de 4,0x ne dégage-t-il parfois que 48,65% de ROI net réel ?

Le ROAS (`CA / Budget Pub`) ignore le coût d'achat des produits (marge brute) et les honoraires d'agence ou logiciels. Transformer `25 000 €` de pub en `100 000 €` de ventes affiche un ROAS de `4,00×` (`+300%` ROI naïf), mais avec `55%` de marge brute (`55 000 €`) moins `25 000 €` de pub et `12 000 €` d'agence, le profit net réel n'est que de **`18 000 €`** : **`48,65%`** de ROI marketing réel pour un ROAS seuil complet de **`2,69×`**.

### Quel est l'impact du PFU (30%) et de l'inflation sur le ROI réel en France en 2026 ?

Sur `30 500 €` de gain brut en `4` ans, la Flat Tax (PFU `30%`) prélève `9 150 €`, ramenant le ROI de `59,22%` à **`41,46%`** (`9,06%/an`). En intégrant `2,0%` d'inflation annuelle (`−5 548 €` d'érosion monétaire), votre capital réel disponible atteint `67 302 €`, soit un **ROI Réel Net de `30,68%`** (`6,92%/an`). Sur PEA (`>5` ans à `17,2%`), le ROI net grimpe nettement.

### Pourquoi l'Option C (+52,0% ROI total) bat-elle l'Option B (+65,3% ROI total) ?

Le ROI total occulte le facteur temps. L'Option B rapporte `+65,3%` sur `5` ans (`10,58%/an`, payback `7,65` ans), tandis que l'Option C génère `+52,0%` en seulement `2,5` ans — soit **`18,23%/an`** annualisé et un retour sur mise de **`4,81` ans**.

### Qu'est-ce que la surperformance (Alpha) par rapport au taux sans risque ?

Tout projet risqué doit battre un placement sans risque (`3,0%` livrets/monétaire = `6 464 €` de gain sans risque sur `4` ans). En déduisant cette base de vos `30 500 €`, votre véritable alpha atteint **`+24 036 €`** (`+9,33%` par an).

### Comment calculer un ROI entre deux dates calendaires exactes ?

Basculez sur le mode dates exactes pour diviser les jours écoulés par `365,25`. Par exemple, du `01/03/2022` au `01/09/2026` équivaut exactement à **`4,504 ans`**, offrant une précision bancaire sur vos cessions ou projets.

### Quelle différence entre ROI, MOIC, TCAC (CAGR) et TRI (IRR) ?

Le ROI exprime le profit net en pourcentage (`+59,22%`) ; le MOIC indique le multiple de capital récupéré (`1,59×`) ; le TCAC annualise la performance composée (`12,33%/an`) ; et le TRI intègre les flux intermédiaires irréguliers.

### Comment le calculateur traite-t-il une perte totale de capital (-100%) ?

Si la valeur finale et les flux annexes tombent à `0 €`, le ROI total comme le ROI annualisé affichent exactement **`−100,00%`** sans plancher artificiel.
