---
title: "Calculatrice de Taxe de Vente"
metaTitle: "Calculatrice Taxe de Vente 2026 : HT, TTC & TVA"
description: "Calculez taxe de vente et TVA (20 %, 10 %, 5,5 %, 2,1 % et TPS/TVQ Québec) en HT vers TTC ou inversé TTC vers HT, ticket multi-taux, remises et taux effectif."
metaDescription: "Calculatrice taxe de vente et TVA 2026 : calcul HT vers TTC et inversé TTC vers HT, taux France 20 %/10 %/5,5 %, 50 États US, ticket multi-taux et CSV."
metaKeywords: "calculatrice taxe de vente 2026, calcul ht ttc tva, extraire tva montant ttc, taux tva france 2026, tps tvq quebec, taxe vente etats unis"
faqs:
  - question: "Comment passer d'un prix TTC à un prix HT (calcul inversé de taxe) ?"
    answer: "Divisez le montant TTC par (1 + taux de taxe en décimal) pour retrouver le prix hors taxes exact, puis soustrayez le HT au TTC pour isoler la taxe. Pour 250,00 € TTC à 20 % de TVA, divisez 250,00 par 1,20 : le montant HT vaut 208,33 € et la TVA 41,67 €."
  - question: "Pourquoi soustraire directement 20 % du montant TTC est-il faux ?"
    answer: "Parce que le taux de 20 % s'applique sur la base HT et non sur le total TTC. En retirant 20 % de 250,00 € TTC, vous obtenez 200,00 € au lieu de 208,33 € HT—une erreur comptable de 8,33 €."
  - question: "Quels sont les quatre taux de TVA applicables en France en 2026 ?"
    answer: "La France applique quatre taux : le taux normal de 20 % (biens courants, électronique, services), le taux intermédiaire de 10 % (restauration, travaux de rénovation, transports), le taux réduit de 5,5 % (alimentation de base en magasin, livres, abonnements énergie) et le taux particulier de 2,1 % (médicaments remboursés, presse inscrite)."
  - question: "Comment calculer la taxe de vente cumulée au Québec (TPS + TVQ) ou aux États-Unis ?"
    answer: "Saisissez la taxe fédérale/d'État dans le premier champ et la taxe provinciale/locale dans le second. Au Québec, la TPS (5,0 %) et la TVQ (9,975 %) forment un cumul exact de 14,975 % sur la base HT. Aux États-Unis en 2026, la Louisiane atteint le taux combiné moyen le plus élevé à 10,11 % (5,0 % État + 5,11 % local)."
  - question: "Comment ventiler un ticket de caisse comportant plusieurs taux de TVA ?"
    answer: "Utilisez l'onglet Ticket Multi-Taux pour isoler chaque taux (20 %, 10 %, 5,5 %). Sur un reçu de 260,00 € TTC comprenant 180 € à 20 %, 45 € de repas à 10 % et 35 € de livres/alimentation à 5,5 %, le total HT est 224,08 € et la TVA ventilée atteint 35,92 € (taux moyen effectif de 16,03 %)."
  - question: "Comment une remise commerciale HT diffère-t-elle d'un bon d'achat TTC ?"
    answer: "Une remise commerciale accordée avant facturation abaisse directement l'assiette taxable HT et réduit d'autant la taxe collectée. Un bon d'achat ou chèque cadeau utilisé en règlement final s'impute sur le TTC sans diminuer la TVA due."
  - question: "Comment retrouver le taux de taxe effectif à partir du prix HT et du prix TTC ?"
    answer: "Soustrayez le montant HT au total TTC, divisez la différence par le montant HT et multipliez par 100. Un écart de 20,00 € sur 100,00 € HT correspond exactement à un taux effectif de 20,000 %."
  - question: "Quelle réforme fiscale européenne majeure concerne la restauration en 2026 ?"
    answer: "Depuis le 1er janvier 2026, l'Allemagne a abaissé de manière permanente sa TVA (Umsatzsteuer) sur tous les repas en restauration (sur place et à emporter) à 7 %, tandis que les boissons restent soumises au taux normal de 19 %."
---

Que vous établissiez une facture en **France** (`TVA 20 % / 10 % / 5,5 % / 2,1 %`), calculiez la **TPS + TVQ au Québec (`14,975 %`)**, ou vérifiiez un reçu aux **États-Unis** (50 États + taxes locales), la maîtrise du passage **HT ↔ TTC** garantit des marges justes et des déclarations sans écart.

Cette **Calculatrice de Taxe de Vente 2026** réunit quatre modules dédiés : **Calcul HT ↔ TTC** avec séparation taxe nationale/locale et remises HT vs coupons TTC, **Ticket Multi-Taux**, **Détecteur de Taux Effectif** et **Comparatif Fiscal International** (incluant l'annuaire 2026 des **50 États américains + DC**).

## Formules HT vers TTC, Calcul Inversé et Taux Effectif

Pour une base hors taxes `HT`, un taux cumulé `t = t_etat + t_local` (exprimé en décimal) et un montant toutes taxes comprises `TTC` :

$$\text{TTC} = \text{HT} \cdot (1 + t), \qquad \text{HT} = \frac{\text{TTC}}{1 + t}, \qquad \text{Taxe} = \text{TTC} - \text{HT} = \frac{\text{TTC} \cdot t}{1 + t}, \qquad t_{\text{eff}} = \frac{\text{TTC} - \text{HT}}{\text{HT}}$$

Où :
* **HT** : montant net imposable après remise commerciale éventuelle.
* **t_etat + t_local** : taux cumulé (ex. `20 %` en France, `5 % + 9,975 % = 14,975 %` au Québec, `6,25 % + 1,95 % = 8,20 %` au Texas).
* **TTC / (1 + t)** : formule inversée exacte évitant l'erreur classique de soustraction directe.

## Exemples Chiffrés 2026 : France (`20 % / 10 % / 5,5 %`), Québec & USA

Prenons une base de **`250,00 €`** en France (taux normal `20 %`) et un ticket multi-taux typique de **`260,00 € TTC`** :

| Scénario Fiscal (2026) | Montant HT | Ventilation de la Taxe | Total Taxes | Montant Final TTC |
| :--- | :--- | :--- | :--- | :--- |
| **Ajout TVA (`250,00 € HT` à `20 %`)** | `250,00 €` | `20,00 %` TVA normale | **`50,00 €`** | **`300,00 €`** |
| **Calcul inversé (`250,00 € TTC` à `20 %`)** | **`208,33 €`** | Division `250 ÷ 1,20` | **`41,67 €`** | `250,00 €` *(évite `8,33 €` d'erreur)* |
| **Ticket multi-taux (`180 €` à `20 %`, `45 €` à `10 %`, `35 €` à `5,5 %`)** | `224,08 €` | `30,00 €` + `4,09 €` + `1,82 €` | **`35,92 €`** | **`260,00 €`** (`16,03 %` moyen) |
| **Québec TPS+TVQ (`250,00` HT à `14,975 %`)** | `250,00` | `12,50` TPS (`5 %`) + `24,94` TVQ (`9,975 %`) | **`37,44`** | **`287,44`** |

En comparaison transfrontalière sur une base HT identique de `250,00 €`, le total TTC s'élève à **`267,50 €`** aux Canaries (`7 %` IGIC), **`270,25 €`** en Suisse (`8,1 %`), **`297,50 €`** en Allemagne (`19 %`), **`300,00 €`** en France (`20 %`) et **`302,50 €`** en Espagne (`21 %`).

## Calculatrices Fiscales, Tarification et Commerce Associées

Approfondissez vos calculs européens sur le [Calculateur de TVA](/fr/calculatrices/calculateur-tva), vérifiez vos marges nettes dans la [Calculatrice de Marge](/fr/calculatrices/calculatrice-de-marge) et le [Calculateur de Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite), et estimez vos rétributions commerciales via le [Calculateur de Commission](/fr/calculatrices/calculateur-de-commission).

Pilotez impôts et budget avec la [Calculatrice Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu), le [Calculateur de Budget](/fr/calculatrices/calculateur-budget), la [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation) et le [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises).

Pour financer des achats importants ou votre trésorerie, comparez le [Calculateur de Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel), la [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret), la [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement), le [Calculateur TAEG](/fr/calculatrices/calculateur-taeg) et la [Calculatrice Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet). Évaluez rentabilité et actifs grâce au [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi), la [Calculatrice TRI](/fr/calculatrices/calculatrice-tri), le [Calculateur CAGR](/fr/calculatrices/calculateur-de-cagr), le [Calculateur d'Amortissement](/fr/calculatrices/calculateur-amortissement) et la [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere). Suivez enfin revenus et patrimoine avec la [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire), la [Calculatrice Salaire Horaire en Annuel](/fr/calculatrices/calculatrice-de-salaire-horaire-en-annuel), la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) et le [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

## Questions Fréquentes

### Comment passer d'un prix TTC à un prix HT (calcul inversé de taxe) ?
Divisez le montant TTC par `(1 + taux de taxe en décimal)` pour retrouver le prix hors taxes exact, puis soustrayez le HT au TTC pour isoler la taxe. Pour `250,00 € TTC` à `20 %` de TVA, divisez `250,00` par `1,20` : le montant HT vaut `208,33 €` et la TVA `41,67 €`.

### Pourquoi soustraire directement 20 % du montant TTC est-il faux ?
Parce que le taux de `20 %` s'applique sur la base HT et non sur le total TTC. En retirant `20 %` de `250,00 € TTC`, vous obtenez `200,00 €` au lieu de `208,33 € HT`—une erreur comptable de `8,33 €`.

### Quels sont les quatre taux de TVA applicables en France en 2026 ?
La France applique quatre taux : le taux normal de `20 %` (biens courants, électronique, services), le taux intermédiaire de `10 %` (restauration, travaux de rénovation, transports), le taux réduit de `5,5 %` (alimentation de base en magasin, livres, abonnements énergie) et le taux particulier de `2,1 %` (médicaments remboursés, presse inscrite).

### Comment calculer la taxe de vente cumulée au Québec (TPS + TVQ) ou aux États-Unis ?
Saisissez la taxe fédérale/d'État dans le premier champ et la taxe provinciale/locale dans le second. Au Québec, la TPS (`5,0 %`) et la TVQ (`9,975 %`) forment un cumul exact de `14,975 %` sur la base HT. Aux États-Unis en 2026, la Louisiane atteint le taux combiné moyen le plus élevé à `10,11 %` (`5,0 %` État + `5,11 %` local).

### Comment ventiler un ticket de caisse comportant plusieurs taux de TVA ?
Utilisez l'onglet **Ticket Multi-Taux** pour isoler chaque taux (`20 %`, `10 %`, `5,5 %`). Sur un reçu de `260,00 € TTC` comprenant `180 €` à `20 %`, `45 €` de repas à `10 %` et `35 €` de livres/alimentation à `5,5 %`, le total HT est `224,08 €` et la TVA ventilée atteint `35,92 €` (taux moyen effectif de `16,03 %`).

### Comment une remise commerciale HT diffère-t-elle d'un bon d'achat TTC ?
Une remise commerciale accordée avant facturation abaisse directement l'assiette taxable HT et réduit d'autant la taxe collectée. Un bon d'achat ou chèque cadeau utilisé en règlement final s'impute sur le TTC sans diminuer la TVA due.

### Comment retrouver le taux de taxe effectif à partir du prix HT et du prix TTC ?
Soustrayez le montant HT au total TTC, divisez la différence par le montant HT et multipliez par `100`. Un écart de `20,00 €` sur `100,00 € HT` correspond exactement à un taux effectif de `20,000 %`.

### Quelle réforme fiscale européenne majeure concerne la restauration en 2026 ?
Depuis le `1`er janvier `2026`, l'Allemagne a abaissé de manière permanente sa TVA (*Umsatzsteuer*) sur tous les repas en restauration (sur place et à emporter) à `7 %`, tandis que les boissons restent soumises au taux normal de `19 %`.
