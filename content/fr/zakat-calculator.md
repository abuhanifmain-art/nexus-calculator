---
title: "Calculateur de Zakat"
description: "Calculez votre Zakat al-Maal (2,5 % lunaire ou 2,5775 % solaire) dans 14 devises avec Nisab or/argent, pureté 24K–14K, épargne, actions, crypto, Ushur et export CSV."
metaTitle: "Calculateur Zakat 2026 — Nisab Or, Argent & 2,5%"
metaDescription: "Calculateur de Zakat al-Maal 2026 : seuil du Nisab or (85g) et argent (595g), bijoux or 18K/22K, épargne, actions/ETF, dettes exigibles, Ushur et export CSV."
faqs:
  - question: "Quel est le seuil du Nisab or et argent en 2026 ?"
    answer: "La norme classique/AAOIFI fixe le Nisab à 85 g d'or pur 24K ou 595 g d'argent 999, tandis que la norme hanafite (tolas) retient 87,48 g d'or ou 612,36 g d'argent. Aux cours de référence 2026 (110 €/g or, 1,28 €/g argent), le Nisab classique atteint 9 350 € (or) ou 761,60 € (argent)."
  - question: "Faut-il choisir le Nisab basé sur l'or ou sur l'argent ?"
    answer: "Le cours de l'argent étant aujourd'hui nettement inférieur à celui de l'or, le Nisab argent (~762 €) rend davantage de foyers éligibles (recommandé par l'école hanafite et plusieurs ONG par précaution pour les démunis), tandis que de nombreux conseils européens préfèrent le Nisab or (~9 350 €) comme seuil d'aisance moderne."
  - question: "Comment calculer la Zakat sur des bijoux en or 18 carats ou 22 carats ?"
    answer: "Seul l'or fin 24K est imposable, hors alliages et pierres. Multipliez le poids brut par la pureté (`22K = 91,67 %`, `18K = 75 %`, `14K = 58,33 %`) : 40 g d'or 18K équivalent à 30 g d'or fin 24K (3 300 € à 110 €/g). L'école hanafite inclut les bijoux portés, alors que les écoles chafiite, malikite et hanbalite exonèrent généralement les bijoux d'usage courant."
  - question: "Pourquoi le taux de Zakat en année civile solaire est-il de 2,5775 % au lieu de 2,5 % ?"
    answer: "Le taux canonique d'un quarantième (2,5 %) s'applique à une année lunaire hégirienne de 354,36 jours (Hawl). Pour une date fixe du calendrier grégorien de 365,25 jours, le taux ajusté de 2,5775 % compense exactement les 11 jours supplémentaires."
  - question: "Comment évaluer les actions, ETF long terme et cryptomonnaies ?"
    answer: "Les actions de trading et cryptomonnaies sont imposées sur 100 % de leur valeur de marché. Pour les ETF et placements boursiers de long terme, les normes AAOIFI admettent une quote-part d'actifs circulants zakatables souvent estimée à 25 % de la valeur totale (soit 0,625 % effectif)."
  - question: "Peut-on déduire la totalité d'un prêt immobilier long terme de sa Zakat ?"
    answer: "Non. Selon la norme AAOIFI n° 35 et l'avis majoritaire contemporain, seules les factures échues, impôts dus et échéances de dettes exigibles à court terme sont déductibles — jamais l'intégralité du capital restant d'un crédit immobilier sur 20 ans."
  - question: "Quel est le taux de la Zakat agricole (Ushur) ?"
    answer: "L'Ushur agricole est dû à la récolte séparément des 2,5 % : 10 % pour les cultures irriguées naturellement par la pluie ou les sources, 5 % pour l'irrigation artificielle (pompes/puits) et 7,5 % en cas d'irrigation mixte."
  - question: "Qui sont les huit catégories de bénéficiaires (Asnaf) de la Zakat ?"
    answer: "La sourate At-Tawbah (9:60) définit huit bénéficiaires : les pauvres (Al-Fuqara), les nécessiteux (Al-Masakin), les collecteurs de la Zakat, les cœurs à rallier, l'affranchissement, les endettés (Al-Gharimin), dans la voie de Dieu et les voyageurs en détresse (Ibn as-Sabil)."
---

Troisième pilier de l'Islam, la **Zakat al-Maal** est une aumône annuelle obligatoire égale au quarantième (**2,5 %** par année lunaire) du patrimoine net excédant le seuil du **Nisab** pendant un cycle complet d'une année lunaire (**Hawl**). Un calcul rigoureux implique de convertir les bijoux en équivalent or pur `24K`, de distinguer trading actif et ETF de long terme, de n'imputer que les dettes exigibles à court terme et d'utiliser des cours actuels des métaux précieux.

Notre **Calculateur de Zakat 2026** couvre **14 devises mondiales** avec cours de référence éditables ajustés automatiquement selon la devise, choix **Nisab Or ou Argent**, norme **Classique (`85 g / 595 g`) ou Hanafite (`87,48 g / 612,36 g`)**, taux **Lunaire (`2,5 %`) ou Solaire (`2,5775 %`)**, pureté `24K–14K` et module dédié à l'**Ushur agricole (`10 % / 5 % / 7,5 %`)** ainsi qu'au plan des **8 Asnaf**. Complétez votre bilan patrimonial avec notre [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net) et la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne).

## Formule de l'Assiette Zakatable, Carats & Taux Lunaire/Solaire

Dès que votre patrimoine net `W_net` atteint ou dépasse le Nisab pendant une année lunaire (*Hawl*), la Zakat al-Maal due s'obtient par :

$$
W_{\text{net}} = \left(L + P_{\text{Or}} \sum_{k} g_k \frac{k}{24} + P_{\text{Ag}} g_{\text{Ag}} + I_{\text{actif}} + p_{\text{LT}} I_{\text{LT}} + S_{\text{pro}}\right) - D_{\text{ct}}, \qquad Z = r_{\text{cal}} \cdot W_{\text{net}}
$$

- **Conversion des Carats (`g_k × k/24`) :** `24K` (`999`) = `100 %`, `22K` (`916`) = `91,67 %`, `21K` (`875`) = `87,50 %`, `18K` (`750`) = `75,00 %` et `14K` (`585`) = `58,33 %`. Les pierres précieuses restent exonérées.
- **Biens Personnels Exonérés :** Résidence principale, voiture quotidienne, mobilier et outils professionnels sont exclus (`0 %`). Pour un bien locatif, seuls les loyers nets épargnés et encore disponibles à la date anniversaire sont intégrés (estimez vos flux sur le [Calculateur de Propriété Locative](/fr/calculatrices/calculateur-propriete-locative)).

## Exemple Chiffré 2026 : Foyer en Euros avec Or `18K` et ETF

Prenons un ménage calculant sa Zakat en 2026 avec des cours éditables de **`110,00 €/g`** pour l'or `24K` et **`1,28 €/g`** pour l'argent `999`, sous le Nisab classique en or (`85 g` = **`9 350,00 €`**) :

1. **Liquidités et Épargne :** **`16 000,00 €`** sur comptes courants et livrets (hors intérêts conventionnels à purifier séparément).
2. **Bijoux en Or `18K` (`40 g` Bruts) :** `40 g × (18 / 24) = 30,00 g` d'or pur `24K` × `110,00 €/g` = **`3 300,00 €`**.
3. **Placements Boursiers :** `5 000 €` d'actions actives (`100 %`) + `12 000 €` d'ETF long terme retenus à la quote-part de `25 %` (`3 000 €`) = **`8 000,00 €`** (suivez vos placements via la [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement)).
4. **Actif Brut moins Passif Exigible :** Actif brut de **`27 300,00 €`** moins `1 000 €` de factures échues et `800 €` d'impôts dus (`1 800 €`) = **`25 500,00 €`** d'assiette nette (au-dessus du Nisab de `9 350,00 €`).
5. **Zakat Due :** Au taux **lunaire de 2,5 %**, la Zakat atteint **`637,50 €`** (`53,13 €/mois`), ou **`657,26 €`** au taux **solaire de 2,5775 %**.

## Benchmarks 2026 par Devise et Norme de Nisab

| Profil (Cours Réf. 2026) | Nisab Actif | Équiv. Or Fin | Assiette Nette | Zakat Lunaire (2,5 %) | Zakat Solaire (2,5775 %) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Foyer FR (`110 €/g` Or)** | `9 350,00 €` (Or 85 g) | 30,00 g (`40 g` 18K) | `25 500,00 €` | **`637,50 €`** | `657,26 €` |
| **Foyer DE (`110 €/g` Or)** | `9 350,00 €` (Or 85 g) | 45,00 g (`60 g` 18K) | `27 000,00 €` | **`675,00 €`** | `695,92 €` |
| **Foyer US (`$117`/g Or)** | `$9,945.00` (Or 85 g) | 36,67 g (`40 g` 22K) | `$39,290.00` | **`$982.25`** | `$1,012.70` |
| **UK Hanafite (`£1.07`/g Ag)** | `£655.23` (Argent 612,36 g) | 45,83 g (`50 g` 22K) | `£22,123.67` | **`£553.09`** | `£570.24` |

**Repère Ushur Agricole :** Pour une récolte brute de `10 000 €`, le taux naturel (pluie) s'élève à `1 000,00 €` (`10 %`) et l'irrigation artificielle à `500,00 €` (`5 %`).

## Conseils Pratiques & Avertissement

- **Devises Étrangères :** Si vous détenez des liquidités en plusieurs monnaies (EUR, USD, GBP, MAD, SAR), convertissez-les au taux du jour via notre [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises).
- **Avertissement :** Les cours d'or et d'argent pré-remplis sont des repères 2026 modifiables ; ajustez-les selon la cotation du jour et consultez un savant qualifié pour les bilans d'entreprises complexes.

## Foire Aux Questions

### Quel est le seuil du Nisab or et argent en 2026 ?
La norme classique/AAOIFI fixe le Nisab à 85 g d'or pur 24K ou 595 g d'argent 999, tandis que la norme hanafite (tolas) retient 87,48 g d'or ou 612,36 g d'argent. Aux cours de référence 2026 (110 €/g or, 1,28 €/g argent), le Nisab classique atteint 9 350 € (or) ou 761,60 € (argent).

### Faut-il choisir le Nisab basé sur l'or ou sur l'argent ?
Le cours de l'argent étant aujourd'hui nettement inférieur à celui de l'or, le Nisab argent (~762 €) rend davantage de foyers éligibles (recommandé par l'école hanafite et plusieurs ONG par précaution pour les démunis), tandis que de nombreux conseils européens préfèrent le Nisab or (~9 350 €) comme seuil d'aisance moderne.

### Comment calculer la Zakat sur des bijoux en or 18 carats ou 22 carats ?
Seul l'or fin 24K est imposable, hors alliages et pierres. Multipliez le poids brut par la pureté (`22K = 91,67 %`, `18K = 75 %`, `14K = 58,33 %`) : 40 g d'or 18K équivalent à 30 g d'or fin 24K (3 300 € à 110 €/g). L'école hanafite inclut les bijoux portés, alors que les écoles chafiite, malikite et hanbalite exonèrent généralement les bijoux d'usage courant.

### Pourquoi le taux de Zakat en année civile solaire est-il de 2,5775 % au lieu de 2,5 % ?
Le taux canonique d'un quarantième (2,5 %) s'applique à une année lunaire hégirienne de 354,36 jours (Hawl). Pour une date fixe du calendrier grégorien de 365,25 jours, le taux ajusté de 2,5775 % compense exactement les 11 jours supplémentaires.

### Comment évaluer les actions, ETF long terme et cryptomonnaies ?
Les actions de trading et cryptomonnaies sont imposées sur 100 % de leur valeur de marché. Pour les ETF et placements boursiers de long terme, les normes AAOIFI admettent une quote-part d'actifs circulants zakatables souvent estimée à 25 % de la valeur totale (soit 0,625 % effectif).

### Peut-on déduire la totalité d'un prêt immobilier long terme de sa Zakat ?
Non. Selon la norme AAOIFI n° 35 et l'avis majoritaire contemporain, seules les factures échues, impôts dus et échéances de dettes exigibles à court terme sont déductibles — jamais l'intégralité du capital restant d'un crédit immobilier sur 20 ans.

### Quel est le taux de la Zakat agricole (Ushur) ?
L'Ushur agricole est dû à la récolte séparément des 2,5 % : 10 % pour les cultures irriguées naturellement par la pluie ou les sources, 5 % pour l'irrigation artificielle (pompes/puits) et 7,5 % en cas d'irrigation mixte.

### Qui sont les huit catégories de bénéficiaires (Asnaf) de la Zakat ?
La sourate At-Tawbah (9:60) définit huit bénéficiaires : les pauvres (Al-Fuqara), les nécessiteux (Al-Masakin), les collecteurs de la Zakat, les cœurs à rallier, l'affranchissement, les endettés (Al-Gharimin), dans la voie de Dieu et les voyageurs en détresse (Ibn as-Sabil).

## Calculateurs de Patrimoine, Épargne et Investissement Associés

Pilotez votre patrimoine, vos placements et vos devises grâce à nos calculateurs complémentaires :

- **Patrimoine et Épargne :** [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net), [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), [Calculatrice de Compte Épargne Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), [Calculatrice de Certificat de Dépôt](/fr/calculatrices/calculatrice-de-certificat-de-depot), [Calculateur de Budget](/fr/calculatrices/calculateur-budget) et [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises).
- **Placements et Retraite :** [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), [Calculatrice de Rendement S&P 500](/fr/calculatrices/calculatrice-de-rendement-sp500), [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Calculatrice de Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), [Calculateur de Fonds Communs](/fr/calculatrices/calculateur-fonds-communs), [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations), [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), [Calculateur 401(k)](/fr/calculatrices/calculateur-401k) et [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira).
- **Immobilier, Impôts et Crédits :** [Calculatrice Immobilier](/fr/calculatrices/calculatrice-immobilier), [Calculateur de Propriété Locative](/fr/calculatrices/calculateur-propriete-locative), [Calculatrice d'Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu), [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire), [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation), [Calculateur de Consolidation de Dettes](/fr/calculatrices/calculateur-de-consolidation-de-dettes) et [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret).
