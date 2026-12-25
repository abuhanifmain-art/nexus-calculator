---
title: "Calculatrice Roth IRA"
description: "Simulez la croissance exonérée d'un Roth IRA selon les plafonds IRS 2026, comparez avec Traditional IRA et compte-titres (PFU 30 %) et vérifiez les seuils MAGI."
metaTitle: "Calculatrice Roth IRA 2026 — Croissance & MAGI"
metaDescription: "Calculatrice Roth IRA 2026 : plafonds IRS 7 500 USD et 8 600 USD (50+ ans), pouvoir d'achat réel, comparatif Traditional IRA / CTO (PFU), seuils MAGI et CSV."
faqs:
  - question: "Quels sont les plafonds officiels IRS 2026 pour un Roth IRA ?"
    answer: "Selon l'IRS Notice 2025-67 pour l'année fiscale 2026, le plafond annuel de base passe à `7 500 $` USD avant 50 ans. À partir de 50 ans, un rattrapage (catch-up) indexé de `1 100 $` porte le plafond total à `8 600 $` USD."
  - question: "Quels sont les seuils de revenus MAGI pour cotiser directement en 2026 ?"
    answer: "En 2026, la cotisation directe est dégressive entre `153 000 $` et `168 000 $` pour un célibataire ou chef de foyer, entre `242 000 $` et `252 000 $` pour un couple marié en déclaration commune et reste fixée entre `0 $` et `10 000 $` en déclaration séparée."
  - question: "Combien d'impôt un modèle Roth économise-t-il face à un compte-titres au PFU (30 %) ?"
    answer: "Sur 33 ans (32 à 65 ans) avec 12 000 € initiaux et 7 500 €/an (+1 100 € dès 50 ans) à 7,5 %, l'enveloppe exonérée atteint 1 250 893 € nets contre 871 738 € sur un compte-titres soumis au PFU de 30 % (+0,45 % de frottement annuel), soit 379 154 € d'impôt économisé."
  - question: "Quand le Roth IRA bat-il un Traditional IRA (ou PER) à effort d'épargne identique ?"
    answer: "Même en réinvestissant 100 % de l'économie d'impôt initiale sur un compte-titres parallèle, ce fonds subit la fiscalité sur plus-values. Avec un TMI de 30 % actif et 25 % retraité, le modèle Roth conserve +51 202 € d'avance (TMI d'équilibre de 20,9 %)."
  - question: "Comment fonctionne le Backdoor Roth IRA et la règle Pro-Rata ?"
    answer: "Au-dessus des plafonds MAGI 2026, on verse sur un Traditional IRA non déductible avant conversion immédiate vers le Roth IRA (IRS Form 8606). Sans autre IRA pré-impôt, la conversion est exonérée ; avec `50 000 $` de Traditional IRA existant, 92,1 % d'une conversion de `4 300 $` devient imposable."
  - question: "Comment le Roth IRA est-il traité par la convention fiscale France–États-Unis ?"
    answer: "La convention fiscale franco-américaine (article 18) accorde généralement aux États-Unis l'imposition exclusive des pensions de source américaine, offrant un traitement favorable aux retraits qualifiés d'un Roth IRA pour les résidents fiscaux français — à valider toutefois au cas par cas avec un fiscaliste transfrontalier."
  - question: "Quelles sont les conditions des 59,5 ans et des 5 ans pour des retraits sans impôt ?"
    answer: "Les versements initiaux peuvent être retirés à tout moment sans impôt ni pénalité. Pour retirer les gains en franchise totale d'impôt, il faut atteindre 59,5 ans et détenir le Roth IRA depuis au moins 5 années fiscales."
  - question: "Le Roth IRA est-il soumis aux retraits minimums obligatoires (RMD) ?"
    answer: "Non. Le titulaire initial d'un Roth IRA n'est soumis à aucune obligation de RMD de son vivant, contrairement au Traditional IRA ou au 401(k), ce qui en fait un outil patrimonial remarquable."
---

Le **Roth IRA (Individual Retirement Account)** repose sur une fiscalité anticipée : vous investissez des revenus déjà imposés afin que l'intégralité des dividendes, arbitrages et plus-values capitalise **sans aucun impôt sur le revenu ni sur les plus-values** jusqu'à la retraite. Avec l'**IRS Notice 2025-67**, les plafonds **2026** grimpent à **`7 500 $`** (**`8 600 $`** dès 50 ans), renforçant son intérêt tant pour les résidents américains et expatriés que pour les épargnants français qui comparent le modèle exonéré au **PEA** ou au **compte-titres ordinaire (PFU 30 %)**.

Notre **Calculatrice Roth IRA 2026** réunit trois moteurs : capitalisation mensuelle avec rattrapage automatique à 50 ans, comparatif à budget net égal (**Roth IRA vs Traditional IRA + économie fiscale réinvestie vs Compte-Titres**) et contrôle exact des **seuils MAGI 2026 et règle Pro-Rata Backdoor**. Complétez votre stratégie avec notre [Calculateur 401(k)](/fr/calculatrices/calculateur-401k) et la [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite).

## Méthodologie de Capitalisation Exonérée & TMI d'Équilibre

Pour évaluer objectivement un Roth IRA face à une enveloppe déductible à l'entrée (Traditional IRA ou PER français imposé au taux `t_ret` à la sortie), le moteur compare un budget net strictement identique en réinvestissant chaque année l'économie fiscale immédiate dans un fonds annexe net d'impôt (`S_annexe,net`) :

$$
VF_{\text{Roth}} = P_0 \left(1 + \frac{r}{12}\right)^{12n} + \sum_{k=1}^{12n} c_k \left(1 + \frac{r}{12}\right)^{12n - k}, \qquad t_{\text{eq}} = 1 - \frac{VF_{\text{Roth}} - S_{\text{annexe,net}}}{VF_{\text{Trad,brut}}}
$$

- **Rattrapage Automatique à 50 Ans (`c_k`) :** Conformément à **IRS Notice 2025-67 (2026)**, votre plafond progresse de **`+1 100 $`** dès l'âge de 50 ans (`7 500 $` → `8 600 $`).
- **Frottement Fiscal du Compte-Titres :** Un compte-titres ordinaire subit l'imposition annuelle des dividendes (`0,40 %–0,45 %` de frein annuel) puis le **PFU de 30 %** en France (`15 %` aux États-Unis) à la cession — testez l'effet pur de la capitalisation dans la [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes).
- **TMI d'Équilibre (`t_eq`) :** Dès que votre taux marginal d'imposition à la retraite dépasse `t_eq`, le modèle Roth domine même lorsque 100 % de l'avantage fiscal initial est réinvesti.

## Exemple Chiffré 2026 : Référence EU (`PFU 30 %`) vs Modèle US

Prenons un épargnant de **32 ans** disposant de **`12 000 €`** qui investit **`7 500 €`/an** (plus le bonus de **`+1 100 €`** dès 50 ans, soit `8 600 €/an`) à **`7,5 %`** brut (`2,2 %` d'inflation) jusqu'à **65 ans** (`33` ans), avec un TMI de `30 %` actif et `25 %` à la retraite :

1. **Versements Cumulés :** Vous déposez **`276 000 €`** au total (`12 000 €` initiaux + `247 500 €` de base + **`16 500 €`** sur 15 années de rattrapage).
2. **Capital Exonéré à 65 Ans :** L'enveloppe Roth atteint **`1 250 893 €`** nominaux (**`610 015 €`** en euros constants d'aujourd'hui), dont **`974 893 €`** (**`77,9 %`**) de gains totalement nets d'impôt (comparez aux indices actions via la [Calculatrice de Rendement S&P 500](/fr/calculatrices/calculatrice-de-rendement-sp500)).
3. **Rente 4 % Nette d'Impôt :** Soit **`4 170 €/mois`** nominaux (**`2 033 €/mois`** réels) sans prélèvement obligatoire ni RMD (vérifiez les RMD dans le [Calculateur RMD](/fr/calculatrices/calculateur-rmd)).
4. **Impôt Économisé face au Compte-Titres (PFU 30 %) :** Le même portefeuille sur un CTO taxé à `30 %` (+`0,45 %` de frottement annuel) s'établit à **`871 738 €`** nets : le modèle exonéré économise **`379 154 €`** d'impôt.
5. **Roth vs Enveloppe Déductible (`30 %` → `25 %`) :** Même en réinvestissant chaque année l'économie fiscale (`261 522 €` nets), le total déductible atteint **`1 199 691 €`** (`938 170 €` sans fonds annexe). Le modèle Roth conserve **`+51 202 €`** d'avance (`t_eq = 20,9 %`).

## Benchmarks 2026 et Plafonds MAGI Officiels (IRS Notice 2025-67)

| Profil (2026) | Horizon / Rend. | Plafond Annuel | Capital Roth (Nom. / Réel) | CTO Net | Impôt Économisé | TMI d'Équilibre |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **US 30 Ans (`10k $`)** | 35 ans / 8,0 % | `7 500 $` → `8 600 $` | `1 628 322 $` / `686 128 $` | `1 295 177 $` | **`333 145 $`** | 17,5 % |
| **US 50+ Ans (`120k $`)** | 17 ans / 7,5 % | `8 600 $` | `721 810 $` / `474 370 $` | `619 803 $` | **`102 007 $`** | 20,6 % |
| **FR PFU 30 % (`12k €`)** | 33 ans / 7,5 % | `7 500 €` → `8 600 €` | `1 250 893 €` / `610 015 €` | `871 738 €` | **`379 154 €`** | 20,9 % |
| **DE ETF (`15k €`)** | 30 ans / 7,5 % | `7 500 €` → `8 600 €` | `1 013 828 €` / `527 761 €` | `815 614 €` | **`198 215 €`** | 28,2 % |

**Seuils MAGI IRS 2026 :** Célibataire **`153 000 $ – 168 000 $`** (`160 000 $` à 35 ans → `4 000 $` direct + `3 500 $` Backdoor) ; Marié déclaration commune **`242 000 $ – 252 000 $`** (`245 000 $` à 50 ans → `6 020 $` direct + `2 580 $` Backdoor) ; Marié déclaration séparée **`0 $ – 10 000 $`**.

## Règle Pro-Rata, Fiscalité Franco-Américaine & Précautions

- **Évitez le Piège Pro-Rata avant un Backdoor Roth :** Détenir **`50 000 $`** sur un Traditional/SEP/SIMPLE IRA tout en convertissant **`4 300 $`** rend **`92,1 %`** (`3 959 $`) imposable immédiatement (`950 $` d'impôt à `24 %`). Transférer l'ancien IRA vers un 401(k) rétablit une conversion quasi exonérée.
- **Expatriés et Convention Fiscale :** Vérifiez votre tranche d'imposition sur le [Calculateur d'Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu) et le [Calculateur d'Impôt Mariage](/fr/calculatrices/calculateur-impot-mariage).
- **Avertissement :** Ces projections sont fournies à titre éducatif sur la base de l'IRS Notice 2025-67 et ne constituent pas un conseil fiscal ou juridique personnalisé.

## Foire Aux Questions

### Quels sont les plafonds officiels IRS 2026 pour un Roth IRA ?
Selon l'IRS Notice 2025-67 pour l'année fiscale 2026, le plafond annuel de base passe à `7 500 $` USD avant 50 ans. À partir de 50 ans, un rattrapage (catch-up) indexé de `1 100 $` porte le plafond total à `8 600 $` USD.

### Quels sont les seuils de revenus MAGI pour cotiser directement en 2026 ?
En 2026, la cotisation directe est dégressive entre `153 000 $` et `168 000 $` pour un célibataire ou chef de foyer, entre `242 000 $` et `252 000 $` pour un couple marié en déclaration commune et reste fixée entre `0 $` et `10 000 $` en déclaration séparée.

### Combien d'impôt un modèle Roth économise-t-il face à un compte-titres au PFU (30 %) ?
Sur 33 ans (32 à 65 ans) avec 12 000 € initiaux et 7 500 €/an (+1 100 € dès 50 ans) à 7,5 %, l'enveloppe exonérée atteint 1 250 893 € nets contre 871 738 € sur un compte-titres soumis au PFU de 30 % (+0,45 % de frottement annuel), soit 379 154 € d'impôt économisé.

### Quand le Roth IRA bat-il un Traditional IRA (ou PER) à effort d'épargne identique ?
Même en réinvestissant 100 % de l'économie d'impôt initiale sur un compte-titres parallèle, ce fonds subit la fiscalité sur plus-values. Avec un TMI de 30 % actif et 25 % retraité, le modèle Roth conserve +51 202 € d'avance (TMI d'équilibre de 20,9 %).

### Comment fonctionne le Backdoor Roth IRA et la règle Pro-Rata ?
Au-dessus des plafonds MAGI 2026, on verse sur un Traditional IRA non déductible avant conversion immédiate vers le Roth IRA (IRS Form 8606). Sans autre IRA pré-impôt, la conversion est exonérée ; avec `50 000 $` de Traditional IRA existant, 92,1 % d'une conversion de `4 300 $` devient imposable.

### Comment le Roth IRA est-il traité par la convention fiscale France–États-Unis ?
La convention fiscale franco-américaine (article 18) accorde généralement aux États-Unis l'imposition exclusive des pensions de source américaine, offrant un traitement favorable aux retraits qualifiés d'un Roth IRA pour les résidents fiscaux français — à valider toutefois au cas par cas avec un fiscaliste transfrontalier.

### Quelles sont les conditions des 59,5 ans et des 5 ans pour des retraits sans impôt ?
Les versements initiaux peuvent être retirés à tout moment sans impôt ni pénalité. Pour retirer les gains en franchise totale d'impôt, il faut atteindre 59,5 ans et détenir le Roth IRA depuis au moins 5 années fiscales.

### Le Roth IRA est-il soumis aux retraits minimums obligatoires (RMD) ?
Non. Le titulaire initial d'un Roth IRA n'est soumis à aucune obligation de RMD de son vivant, contrairement au Traditional IRA ou au 401(k), ce qui en fait un outil patrimonial remarquable.

## Calculateurs Retraite, Investissement et Fiscalité Associés

Optimisez votre préparation retraite et votre rendement net grâce à nos outils complémentaires :

- **Retraite et Rentes :** [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), [Calculateur 401(k)](/fr/calculatrices/calculateur-401k), [Calculateur RMD](/fr/calculatrices/calculateur-rmd), [Calculateur de Sécurité Sociale](/fr/calculatrices/calculateur-de-securite-sociale), [Calculateur de Rente](/fr/calculatrices/calculateur-rente) et [Calculateur de Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente).
- **Placements et Intérêts Composés :** [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), [Calculatrice de Rendement S&P 500](/fr/calculatrices/calculatrice-de-rendement-sp500), [Calculatrice de Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), [Calculateur de Rendement Moyen](/fr/calculatrices/calculateur-rendement-moyen), [Calculateur de Fonds Communs](/fr/calculatrices/calculateur-fonds-communs) et [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations).
- **Épargne, Inflation, Impôts et Patrimoine :** [Calculatrice de Compte Épargne Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), [Calculatrice de Certificat de Dépôt](/fr/calculatrices/calculatrice-de-certificat-de-depot), [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future), [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation), [Calculateur d'Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu), [Calculateur d'Impôt Mariage](/fr/calculatrices/calculateur-impot-mariage), [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net) et [Calculateur de Budget](/fr/calculatrices/calculateur-budget).
