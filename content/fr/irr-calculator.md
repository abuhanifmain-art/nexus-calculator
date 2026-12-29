---
metaTitle: "Calculatrice TRI 2026 : VAN, TRIM, XIRR & Délai"
metaDescription: "Calculatrice 2026 de TRI, TRIM, XIRR et VAN : simulez des flux irréguliers, détectez les TRI multiples, testez votre WACC, indice de profitabilité et MOIC."
faqs:
  - question: "Qu'est-ce que le Taux de Rendement Interne (TRI) et son lien avec la VAN ?"
    answer: "Le TRI est le taux d'actualisation annuel exact qui annule la Valeur Actuelle Nette (VAN) d'un projet. Un investissement crée de la valeur lorsque son TRI dépasse votre coût du capital (WACC). Sur un projet CapEx de USD 100 000 générant USD 30 000 à USD 50 000 sur cinq ans, le TRI atteint 25,75 pour cent pour une VAN de +USD 56 643,43 à 8 pour cent de WACC."
  - question: "Pourquoi le TRI Modifié (TRIM / MIRR) corrige-t-il le biais du TRI classique ?"
    answer: "Le TRI classique suppose que chaque flux intermédiaire est réinvesti au TRI élevé du projet (par exemple 25,75 pour cent), ce qui surestime le rendement réel. Le TRIM réinvestit les flux positifs à un taux de marché réaliste et actualise les sorties au coût de financement, ramenant ce projet à un TRIM prudent de 18,14 pour cent à 8 pour cent."
  - question: "Quand utiliser le XIRR (TRI.PAIEMENTS) plutôt que le TRI périodique ?"
    answer: "Utilisez le XIRR dès que les appels de fonds ou distributions interviennent à des dates calendaires irrégulières. Sur base exacte 365 jours, des appels de -USD 100 000 (janv. 2026) et -USD 25 000 (août 2026) suivis de trois distributions (+45k, +55k, +95k) donnent un XIRR de 22,75 pour cent et une XNPV de +USD 32 831,68 à 10 pour cent."
  - question: "Pourquoi certains projets ont-ils plusieurs TRI selon la règle de Descartes ?"
    answer: "Lorsque les flux changent de signe plus d'une fois (par exemple un coût de démantèlement en fin de vie), le polynôme de VAN peut croiser zéro plusieurs fois. La séquence (-100 000, +230 000, -132 000) possède deux TRI exacts à 10,00 pour cent et 20,00 pour cent ; arbitrez alors via la VAN (+USD 127,55 à 12 pour cent) et le TRIM unique (7,95 pour cent)."
  - question: "Comment le multiple MOIC et l'indice de profitabilité complètent-ils le TRI ?"
    answer: "Le TRI mesure la vitesse annuelle de capitalisation, le MOIC mesure le multiple total du capital investi (2,00x sur le projet CapEx) et l'indice de profitabilité (PI = 1,57x) mesure la valeur actualisée créée par euro risqué."
  - question: "Quelle différence entre délai de récupération simple et actualisé (Discounted Payback) ?"
    answer: "Le délai simple compte les années nominales pour récupérer la mise initiale (2,88 ans sur USD 100 000). Le délai actualisé applique le facteur WACC à chaque flux avant cumul, donnant le vrai seuil de rentabilité économique (3,32 ans à 8 pour cent)."
  - question: "Le TRI et la VAN peuvent-ils diverger entre deux projets exclusifs ?"
    answer: "Oui. Un petit projet à retours rapides peut afficher un TRI supérieur en pourcentage alors qu'un projet plus vaste génère davantage de VAN absolue. En finance d'entreprise, la VAN la plus élevée prime toujours."
  - question: "Quelle différence entre le TRI et le TCAC (CAGR) ?"
    answer: "Le CAGR mesure la croissance entre un capital de départ et un capital final sans flux intermédiaires. Le TRI et le XIRR intègrent précisément chaque versement et retrait en cours de vie."
---

# Calculatrice TRI 2026 : Taux de Rendement Interne, TRIM, XIRR, VAN & MOIC

Le **Taux de Rendement Interne (TRI / IRR)**, le **TRI Modifié (TRIM / MIRR)** et le **XIRR à dates irrégulières** structurent l'analyse des fonds de Private Equity, des acquisitions immobilières et des décisions d'investissement industriel. En 2026, un arbitrage rigoureux associe systématiquement le TRI à la **Valeur Actuelle Nette (VAN)** au WACC, à l'hypothèse de réinvestissement du **TRIM**, à la détection des **TRI multiples** et au **délai de récupération actualisé**.

Complétez vos modélisations avec nos calculateurs de [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), [Valeur Future](/fr/calculatrices/calculateur-valeur-future), [CAGR](/fr/calculatrices/calculateur-de-cagr) et [ROI](/fr/calculatrices/calculateur-de-roi).

## Formule du TRI, du XIRR et de la Valeur Actuelle Nette (VAN)

Le TRI est le taux `r` annulant la VAN, tandis que le **XIRR** utilise les écarts exacts en jours sur base `365` jours (strictement conforme aux fonctions Excel `=TRI.PAIEMENTS()` et `=VAN.PAIEMENTS()`) :

$$\text{VAN}(r) = \sum_{i=0}^{n} \frac{\text{CF}_{i}}{(1 + r)^{(d_i - d_0)/365}} = 0$$

## Benchmarks Institutionnels 2026 : CapEx, Immobilier, TRI Multiples & XIRR

| Scénario (Moteur 2026 Vérifié) | Séquence des Flux | WACC | TRI / XIRR | TRIM | VAN / XNPV | PI / MOIC | Délai Simple / Act. |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Extension CapEx (`USD 100k`)** | `-100k`, `+30k`, `+35k`, `+40k`, `+45k`, `+50k` | 8,0% | **25,75%** | **18,14%** | **+USD 56 643** | `1,57x` / `2,00x` | `2,88` a / `3,32` a |
| **Immobilier Value-Add (`USD 250k`)** | `-250k`, `+18k`, `+20k`, `+22k`, `+24k`, `+320k` | 10,0% | **11,43%** | **10,76%** | **+USD 14 509** | `1,06x` / `1,62x` | `4,52` a / `4,93` a |
| **Flux Non Conventionnels (`2` signes)** | `-100k`, `+230k`, `-132k` | 12,0% | **10,0% & 20,0%** | **7,95%** | **+USD 128** | Alerte | Racines Multiples |
| **Private Equity XIRR Irrégulier** | `Jan-26 -100k`, `Août-26 -25k`, `Avr-27 +45k`, `Fév-28 +55k`, `Jan-29 +95k` | 10,0% | **22,75%** | — | **+USD 32 832** | `1,27x` / `1,56x` | Gain `+USD 70k` |

## Connecter le TRI à Vos Décisions Immobilières, Corporate et Patrimoniales

- **Investissement Immobilier :** Croisez votre TRI avec le [Taux de Capitalisation](/fr/calculatrices/calculateur-de-taux-de-capitalisation), la [Propriété Locative](/fr/calculatrices/calculateur-propriete-locative), l'[Immobilier](/fr/calculatrices/calculatrice-immobilier) et [Louer vs. Acheter](/fr/calculatrices/calculateur-louer-vs-acheter).
- **Finance d'Entreprise et Financement :** Validez vos flux opérationnels avec le [Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite), la [Marge](/fr/calculatrices/calculatrice-de-marge), l'[Amortissement Comptable](/fr/calculatrices/calculateur-amortissement), le [Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel), l'[Amortissement d'Emprunt](/fr/calculatrices/calculatrice-amortissement) et la [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere).
- **Comparaison aux Marchés Financiers :** Situez vos projets face aux rendements boursiers et obligataires grâce à l'[Investissement](/fr/calculatrices/calculatrice-investissement), les [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), les [Obligations](/fr/calculatrices/calculateur-d-obligations), le [Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), le [Rendement Moyen](/fr/calculatrices/calculateur-rendement-moyen), l'[Inflation](/fr/calculatrices/calculatrice-inflation), la [Croissance 401(k)](/fr/calculatrices/calculatrice-de-croissance-401k) et le [Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

## Questions Fréquentes

### Qu'est-ce que le Taux de Rendement Interne (TRI) et son lien avec la VAN ?

Le TRI est le taux d'actualisation annuel exact qui annule la Valeur Actuelle Nette (VAN) d'un projet. Un investissement crée de la valeur lorsque son TRI dépasse votre coût du capital (WACC). Sur un projet CapEx de `USD 100 000` générant `USD 30 000` à `USD 50 000` sur cinq ans, le TRI atteint `25,75%` pour une VAN de `+USD 56 643,43` à `8%` de WACC.

### Pourquoi le TRI Modifié (TRIM / MIRR) corrige-t-il le biais du TRI classique ?

Le TRI classique suppose que chaque flux intermédiaire est réinvesti au TRI élevé du projet (par exemple `25,75%`), ce qui surestime le rendement réel. Le TRIM réinvestit les flux positifs à un taux de marché réaliste et actualise les sorties au coût de financement, ramenant ce projet à un TRIM prudent de `18,14%` à `8%`.

### Quand utiliser le XIRR (TRI.PAIEMENTS) plutôt que le TRI périodique ?

Utilisez le XIRR dès que les appels de fonds ou distributions interviennent à des dates calendaires irrégulières. Sur base exacte `365` jours, des appels de `-USD 100 000` (janv. 2026) et `-USD 25 000` (août 2026) suivis de trois distributions (`+45k`, `+55k`, `+95k`) donnent un XIRR de `22,75%` et une XNPV de `+USD 32 831,68` à `10%`.

### Pourquoi certains projets ont-ils plusieurs TRI selon la règle de Descartes ?

Lorsque les flux changent de signe plus d'une fois (par exemple un coût de démantèlement en fin de vie), le polynôme de VAN peut croiser zéro plusieurs fois. La séquence `(-100 000, +230 000, -132 000)` possède deux TRI exacts à `10,00%` et `20,00%` ; arbitrez alors via la VAN (`+USD 127,55` à `12%`) et le TRIM unique (`7,95%`).

### Comment le multiple MOIC et l'indice de profitabilité complètent-ils le TRI ?

Le TRI mesure la vitesse annuelle de capitalisation, le MOIC mesure le multiple total du capital investi (`2,00x` sur le projet CapEx) et l'indice de profitabilité (`PI = 1,57x`) mesure la valeur actualisée créée par euro risqué.

### Quelle différence entre délai de récupération simple et actualisé (Discounted Payback) ?

Le délai simple compte les années nominales pour récupérer la mise initiale (`2,88` ans sur `USD 100 000`). Le délai actualisé applique le facteur WACC à chaque flux avant cumul, donnant le vrai seuil de rentabilité économique (`3,32` ans à `8%`).

### Le TRI et la VAN peuvent-ils diverger entre deux projets exclusifs ?

Oui. Un petit projet à retours rapides peut afficher un TRI supérieur en pourcentage alors qu'un projet plus vaste génère davantage de VAN absolue. En finance d'entreprise, la VAN la plus élevée prime toujours.

### Quelle différence entre le TRI et le TCAC (CAGR) ?

Le CAGR mesure la croissance entre un capital de départ et un capital final sans flux intermédiaires. Le TRI et le XIRR intègrent précisément chaque versement et retrait en cours de vie.
