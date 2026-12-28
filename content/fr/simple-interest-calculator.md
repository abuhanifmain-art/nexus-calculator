---
title: "Calculateur d'Intérêt Simple"
slug: "simple-interest-calculator"
category: "Financial"
locale: "fr"
metaTitle: "Intérêt Simple 2026 : Calculateur I = Prt & 360/365"
metaDescription: "Calculateur d'intérêt simple 2026 (I = Prt) : résolvez capital, taux ou durée avec base 360/365 jours, fiscalité PFU 30 %, écart intérêts composés et CSV."
lastUpdated: "2026-12-25"
faqs:
  - question: "Quelle est la formule exacte de l'intérêt simple et du capital final ?"
    answer: "L'intérêt simple se calcule uniquement sur le capital initial selon I = P × r × t, avec un montant final A = P(1 + rt). Par exemple, 15 000 EUR placés à 4,50 % pendant 3 ans génèrent 2 025,00 EUR d'intérêts bruts (17 025,00 EUR au total), soit 1 417,50 EUR nets après PFU de 30 %."
  - question: "Comment résoudre à l'envers le capital, le taux annuel ou la durée ?"
    answer: "En inversant A = P(1 + rt), on obtient : Capital P = A / (1 + rt), Taux annuel r = (A - P) / (P × t) et Durée t = (A - P) / (P × r). Les quatre boutons du calculateur isolent immédiatement l'inconnue souhaitée."
  - question: "Quelle différence sépare l'année civile (365 jours) de l'année commerciale (360 jours) ?"
    answer: "L'année civile divise par 365 jours, tandis que l'année commerciale bancaire (règle 30/360 ou Exact/360) divise par 360 jours — majorant les intérêts de +1,389 %. Sur 20 000 EUR placés 270 jours à 4,25 %, la base 360 donne 637,50 EUR contre 628,77 EUR en base 365 (+8,73 EUR)."
  - question: "Quel est l'écart entre intérêts simples et intérêts composés sur 3 à 5 ans ?"
    answer: "Sur 15 000 EUR à 4,50 % pendant 3 ans, l'intérêt simple atteint 17 025,00 EUR contre 17 163,72 EUR en capitalisation mensuelle (+138,72 EUR). Sur 5 ans à 6,0 % pour 10 000 USD, l'écart grimpe à +488,50 USD (13 488,50 USD vs 13 000,00 USD)."
  - question: "Quel impact a le PFU (Flat Tax de 30 %) sur un placement à intérêt simple en France ?"
    answer: "Sur les placements fiscalisés en France (comptes à terme, billets de trésorerie, obligations), le Prélèvement Forfaitaire Unique de 30 % réduit un rendement brut de 4,50 % à exactement 3,15 % net — amputant 2 025,00 EUR d'intérêts bruts de 607,50 EUR d'impôt et prélèvements sociaux."
  - question: "Quels produits financiers réels fonctionnent à intérêt simple ?"
    answer: "Les billets de trésorerie, bons du Trésor (BTF / T-Bills), comptes à terme versant des coupons sans réinvestissement, crédits relais à court terme et certains prêts automobiles à calcul journalier utilisent l'intérêt simple."
  - question: "L'intérêt simple est-il plus avantageux pour l'emprunteur ou l'épargnant ?"
    answer: "Il avantage nettement l'emprunteur car les intérêts ne produisent pas d'intérêts sur eux-mêmes, tandis que l'épargnant long terme privilégie les intérêts composés. Sur moins de 6 mois, l'écart reste minime."
  - question: "Pourquoi le taux annuel composé équivalent (TCAC) baisse-t-il avec la durée ?"
    answer: "Parce que le montant annuel d'intérêt simple reste fixe (675 EUR/an sur 15 000 EUR à 4,5 %), il représente un pourcentage décroissant du capital accumulé — ramenant le TCAC équivalent à 4,311 % sur 3 ans."
---

L'**intérêt simple** rémunère ou facture exclusivement le capital de départ, sans jamais capitaliser les intérêts des périodes antérieures. Pour des calculs bancaires exacts en 2026, il est essentiel de maîtriser la **convention de jours (`Exact/365` vs année commerciale `360`)**, la **résolution algébrique à 4 inconnues** (`I/A`, `P`, `r`, `t`), l'**impact du PFU de `30 %`** et l'écart face à la capitalisation composée. Pour simuler le réinvestissement automatique des gains, utilisez notre [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes) ou la [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets).

## Formule de l'Intérêt Simple et Inversion Algébrique

Avec un capital initial `P`, un taux annuel nominal `r` et une durée `t` en années (`jours / 365`, `jours / 360` ou `mois / 12`), les intérêts `I` et le solde final `A` s'écrivent :

$$I = P \cdot r \cdot t, \quad A = P(1 + r t)$$

Le solveur intégré isole au choix le capital (`P = A / (1 + rt)`), le taux (`r = (A - P) / (P × t)`) ou la durée (`t = (A - P) / (P × r)`). Pour intégrer les frais bancaires dans un taux global, consultez la [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet) et le [Calculateur TAEG](/fr/calculatrices/calculateur-taeg).

## Repères Chiffrés 2026 : France PFU `30 %`, Base `30/360` et T-Bill US

| Indicateur | France 3 Ans PFU (`15 000 €`) | Commercial 270j `30/360` (`20 000 €`) | Billet US 5 Ans (`$10,000`) | T-Bill US 180j (`$25,000`, `360`) |
| :--- | :--- | :--- | :--- | :--- |
| **Base / Durée (`t` ans)** | `Exact/365` (`3,000` ans) | `30/360` (`0,750` an) | `Exact/365` (`5,000` ans) | `Bancaire 360` (`0,500` an) |
| **Intérêts Bruts (`I`)** | **`2 025,00 €`** (`56,25 €/mois`) | **`637,50 €`** (`2,36 €/jour`) | **`$3,000.00`** (`$50.00/m`) | **`$593.75`** (`$3.30/jour`) |
| **Montant Final Brut (`A`)** | **`17 025,00 €`** | **`20 637,50 €`** | **`$13,000.00`** | **`$25,593.75`** |
| **Fiscalité / Impôt** | `30 %` PFU (`-607,50 €`) | `26,375 %` (`-168,14 €`) | `22 %` (`-$660.00`) | `24 %` (`-$142.50`) |
| **Solde Net (Taux Net)** | **`16 417,50 €`** (`3,15 %`) | **`20 469,36 €`** (`3,13 %`) | **`$12,340.00`** (`4,68 %`) | **`$25,451.25`** (`3,61 %`) |
| **Capitalisation Mensuelle** | `17 163,72 €` (`+138,72 €`) | `20 646,61 €` (`+9,11 €`) | `$13,488.50` (**`+$488.50`**) | `$25,599.66` (`+$5.91`) |
| **Majoration Base `360` vs `365`** | `+28,13 €` (`+1,389 %`) | **`+8,73 €`** (`637,50 €` vs `628,77 €`) | `+$41.67` | **`+$8.13`** (`$593.75` vs `$585.62`) |

Calculez votre temps de doublement en intérêts composés via le [Calculateur Règle des 72](/fr/calculatrices/calculateur-regle-des-72) et mesurez le rendement réel net d'inflation avec la [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation).

## Outils Connexes de Crédit et d'Épargne

Pour vos financements amortissables, accédez à la [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret), la [Calculatrice Prêt Auto](/fr/calculatrices/calculatrice-pret-auto), le [Calculateur Prêt Personnel](/fr/calculatrices/calculateur-pret-personnel), la [Calculatrice Prêt Étudiant](/fr/calculatrices/calculatrice-pret-etudiant), le [Calculateur Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel), la [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement), la [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement) et le [Calculateur de Remboursement de Dette](/fr/calculatrices/calculateur-remboursement-dette).

Pour comparer livrets, dépôts à terme et obligations, utilisez la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), la [Calculatrice Compte Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), le [Calculateur Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot), le [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations), le [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future), le [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), le [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr) et le [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi).

## Foire aux Questions

### Quelle est la formule exacte de l'intérêt simple et du capital final ?

`I = P × r × t` et `A = P(1 + rt)`. Sur `15 000 €` à `4,50 %` pendant `3` ans, les intérêts bruts atteignent **`2 025,00 €`** (`17 025,00 €` au total).

### Comment résoudre à l'envers le capital, le taux annuel ou la durée ?

Utilisez `P = A / (1 + rt)`, `r = (A - P) / (P × t)` ou `t = (A - P) / (P × r)` directement via les 4 boutons de résolution du calculateur.

### Quelle différence sépare l'année civile (365 jours) de l'année commerciale (360 jours) ?

La base commerciale de `360` jours augmente les intérêts de **`+1,389 %`** : sur `20 000 €` à `4,25 %` pour `270` jours, elle donne **`637,50 €`** contre `628,77 €` en base 365 (`+8,73 €`).

### Quel est l'écart entre intérêts simples et intérêts composés sur 3 à 5 ans ?

Sur `15 000 €` à `4,50 %` (3 ans), la capitalisation mensuelle ajoute **`+138,72 €`** (`17 163,72 €` vs `17 025,00 €`). Sur 5 ans à `6 %` (`$10,000`), l'avantage atteint **`+$488.50`**.

### Quel impact a le PFU (Flat Tax de 30 %) sur un placement à intérêt simple en France ?

Le PFU de `30 %` prélève `607,50 €` sur `2 025,00 €` bruts, laissant **`1 417,50 €`** nets et un rendement effectif de **`3,15 %`**.

### Quels produits financiers réels fonctionnent à intérêt simple ?

Bons du Trésor (BTF/T-Bills), billets de trésorerie, comptes à terme sans capitalisation, crédits relais courts et prêts auto à calcul journalier simple.

### L'intérêt simple est-il plus avantageux pour l'emprunteur ou l'épargnant ?

Il favorise l'emprunteur (absence d'anatocisme) ; l'épargnant long terme privilégie les intérêts composés, même si l'écart reste négligeable sur moins de 6 mois.

### Pourquoi le taux annuel composé équivalent (TCAC) baisse-t-il avec la durée ?

Le gain annuel restant fixe (`675 €/an`), son rendement relatif diminue chaque année : sur 3 ans à `4,50 %` simple, le TCAC équivalent recule à **`4,311 %`**.
