---
title: "Calculatrice de Marge"
metaTitle: "Calculatrice de Marge 2026 — Taux de Marque"
description: "Calculez taux de marque, taux de marge (markup), prix HT/TTC avec TVA, impact des remises, marge nette et ROAS seuil."
metaDescription: "Calculatrice de marge 2026 : calculez taux de marque, taux de marge (markup), prix HT/TTC (TVA), impact des remises, marge nette et ROAS seuil CSV."
metaKeywords: "calculatrice de marge 2026, taux de marque vs taux de marge, marge brute ht ttc, coefficient multiplicateur, marge nette, roas seuil"
faqs:
  - question: "Quelle est la différence exacte entre le taux de marque et le taux de marge en comptabilité française ?"
    answer: "En comptabilité française, le taux de marque (Gross Margin) rapporte la marge commerciale au prix de vente HT : (Prix HT − Coût HT) ÷ Prix HT. Le taux de marge (Markup) rapporte la même marge au coût d'achat HT : (Prix HT − Coût HT) ÷ Coût HT. Pour un produit acheté 60 € HT et vendu 100 € HT (40 € de marge), le taux de marque est de 40,00 % et le taux de marge de 66,67 %."
  - question: "Doit-on calculer la marge commerciale sur le prix HT ou sur le prix TTC (TVA 20 %) ?"
    answer: "Toujours sur les montants hors taxes (HT). La TVA collectée est reversée à l'État et n'entre pas dans votre rentabilité. Pour un article acheté 50 € HT et affiché 120 € TTC (TVA 20 %), le prix HT vaut 120 ÷ 1,20 = 100 € HT : la marge brute est de 50 €, soit exactement 50,00 % de taux de marque et 100,00 % de taux de marge."
  - question: "Comment convertir un taux de marge en taux de marque (et inversement) ?"
    answer: "Utilisez les identités exactes : Taux de marque = Taux de marge ÷ (1 + Taux de marge) et Taux de marge = Taux de marque ÷ (1 − Taux de marque). Un taux de marge de 100 % (coefficient multiplicateur HT de 2,00×) correspond toujours à un taux de marque de 50,00 %."
  - question: "Quel est l'impact réel d'une remise commerciale de 10 % ou 20 % sur ma marge ?"
    answer: "Toute remise ampute directement la marge brute tandis que le coût d'achat reste fixe. Sur un produit vendu 100 € HT pour 60 € de coût (40 % de taux de marque), une remise de 10 % fait chuter la marge de 40 € à 30 € (−25 %) et impose +33,3 % de volumes vendus pour maintenir le même profit. À −20 %, vous devez doubler vos ventes (+100 %)."
  - question: "Quelle différence entre marge brute, marge sur coût variable et marge nette ?"
    answer: "La marge brute retranche uniquement le coût d'achat des marchandises (COGS). La marge sur coût variable déduit en plus les commissions de paiement ou marketplace, l'expédition et le coût d'acquisition publicitaire (CAC). La marge nette d'exploitation soustrait enfin les charges fixes mensuelles (loyer, salaires, logiciels)."
  - question: "Comment calculer le CPA maximal et le ROAS seuil en e-commerce ?"
    answer: "Calculez d'abord la marge unitaire avant publicité (Prix HT − Coût d'achat − Commissions − Expédition). Ce montant constitue votre CPA maximal tolérable. En divisant le prix HT par cette marge pré-pub, vous obtenez votre ROAS seuil : pour 50 € HT et 28 € de marge avant pub, le CPA maximal est de 28,00 € et le ROAS seuil est de 1,79×."
  - question: "Quels taux de marque sont jugés sains par secteur en 2026 ?"
    answer: "Les références varient fortement : grande distribution alimentaire et négoce évoluent entre 15 % et 25 % ; commerce de détail classique vise 45 % à 55 % (coefficient 2× HT) ; le e-commerce DTC exige généralement 60 % à 75 % pour absorber port et publicité ; les logiciels SaaS B2B atteignent 75 % à 88 %."
  - question: "Comment utiliser le coefficient multiplicateur pour fixer un prix public TTC ?"
    answer: "Le coefficient HT vaut 1 ÷ (1 − Taux de marque) = 1 + Taux de marge. Pour un taux de marque cible de 65 % sur une tasse coûtant 6,00 € HT, le coefficient HT est de 2,86× (185,71 % de taux de marge), donnant 17,14 € HT (11,14 € de marge brute), auquel s'ajoute ensuite la TVA applicable."
---

Fixer le juste prix conditionne la survie de toute boutique, marque e-commerce ou éditeur SaaS. Pourtant, deux erreurs reviennent sans cesse : confondre **taux de marque** (marge rapportée au prix de vente HT) et **taux de marge** (majoration sur le coût d'achat HT), ou oublier de retirer la **TVA à 20 %** avant de mesurer sa rentabilité réelle.

Cette **Calculatrice de Marge 2026** réunit trois modules professionnels dans une interface claire :

1. **Marge Brute, Taux de Marque & TVA (3 sens) :** Résolvez à partir de **Coût + Prix**, **Coût + Taux de marque %** ou **Coût + Taux de marge %**, séparez automatiquement le **Prix HT** du **Prix TTC (TVA `20 %`, `10 %`, `0 %` ou sur mesure)** et consultez la **matrice d'érosion par remise (`5 %–25 %`)**.
2. **Marge Nette & Unit Economics (E-commerce / SaaS) :** Intégrez coût d'achat, commissions de paiement, port/emballage, budget pub (`CAC`) et charges fixes mensuelles pour obtenir **marge sur coût variable**, **marge nette**, **seuil de rentabilité**, **CPA maximal** et **ROAS seuil**, avec export CSV.
3. **Convertisseur Taux de Marque ↔ Taux de Marge & Grille Tarifaire :** Convertissez instantanément vos taux et exportez une grille complète de `15 %` à `80 %` en prix HT et TTC.

---

## 1. Formules Comptables Exactes : Taux de Marque, Taux de Marge et Prix HT/TTC

Soit $C$ le coût d'achat unitaire HT et $R$ le prix de vente unitaire HT :

$$\text{Marge Brute} = R - C, \qquad \text{Taux de marque} = \frac{R - C}{R} \times 100, \qquad \text{Taux de marge} = \frac{R - C}{C} \times 100$$

$$R = \frac{C}{1 - m} = C \cdot (1 + u), \qquad u = \frac{m}{1 - m}, \qquad m = \frac{u}{1 + u}, \qquad \text{Prix TTC} = R \cdot (1 + \text{TVA})$$

### Exemple Chiffré avec TVA à 20 % (France)

Vous achetez un article **`50,00 € HT`** et le vendez **`120,00 € TTC`** (TVA normale `20 %`) :

* **Prix de vente HT :** `120,00 ÷ 1,20` = **`100,00 € HT`** (`20,00 €` de TVA collectée).
* **Marge commerciale brute :** `100,00 − 50,00` = **`50,00 € HT`**.
* **Taux de marque (Gross Margin) :** `50,00 ÷ 100,00` = **`50,00 %`**.
* **Taux de marge (Markup) :** `50,00 ÷ 50,00` = **`100,00 %`** (coefficient multiplicateur HT **`2,00×`**).

Pour vérifier vos conversions HT/TTC sur d'autres taux réduits (`5,5 %`, `10 %`, `20 %`), utilisez également notre [Calculateur de TVA](/fr/calculatrices/calculateur-tva) et la [Calculatrice de Taxe de Vente](/fr/calculatrices/calculatrice-taxe-de-vente).

---

## 2. Impact des Soldes et Remises sur la Marge Commerciale

Une remise s'impute à 100 % sur votre marge brute. Sur un article vendu **`100,00 € HT`** pour un coût de **`60,00 € HT`** (`40,0 %` de taux de marque, `40,00 €` de marge) :

| Remise | Prix HT Remisé | Nouvelle Marge € | Nouveau Taux de Marque | Baisse de Marge | Volumes Supp. Requis |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **Prix normal** | 100,00 € | 40,00 € | 40,0 % | — | Base |
| **-5 %** | 95,00 € | 35,00 € | 36,8 % | -12,5 % | **+14,3 % unités** |
| **-10 %** | 90,00 € | 30,00 € | 33,3 % | -25,0 % | **+33,3 % unités** |
| **-15 %** | 85,00 € | 25,00 € | 29,4 % | -37,5 % | **+60,0 % unités** |
| **-20 %** | 80,00 € | 20,00 € | 25,0 % | -50,0 % | **+100,0 % (le double)** |
| **-25 %** | 75,00 € | 15,00 € | 20,0 % | -62,5 % | **+166,7 % unités** |

Simulez vos prix soldés dans le [Calculateur de Pourcentage de Réduction](/fr/calculatrices/calculateur-pourcentage-reduction) et contrôlez votre point mort dans le [Calculateur de Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite).

---

## 3. Unit Economics E-commerce : Marge Brute vs. Marge Nette

Prenons une boutique vendant **500 unités/mois à `50,00 € HT`** :

* **Coût d'achat (`14,00 €`) :** Marge brute = **`36,00 €/unité`** (**`72,00 %`** de taux de marque).
* **Commission paiement (`2,9 %` = `1,45 €`) + Expédition (`6,55 €`) :** Marge avant pub = **`28,00 €/unité`** → **CPA maximal `28,00 €`** et **ROAS seuil `1,79×`**.
* **Publicité (`12,00 €/unité`) :** Marge sur coût variable = **`16,00 €/unité`** (**`32,00 %`**), soit `8 000 €/mois`.
* **Charges fixes mensuelles (`3 500 €`) :** **Seuil de rentabilité = `219` unités/mois** (`10 950 €` de CA HT) et **bénéfice net mensuel = `4 500,00 €`** (**`18,00 %` de marge nette**).

---

## 4. Table d'Équivalence Taux de Marque ↔ Taux de Marge

| Taux de Marque (Margin) | Taux de Marge (Markup) | Coefficient HT | Exemple (Coût `25,00 € HT` → Prix HT) |
| :--- | ---: | ---: | ---: |
| **20,0 %** | 25,00 % | 1,25× | 31,25 € |
| **30,0 %** | 42,86 % | 1,43× | 35,71 € |
| **40,0 %** | 66,67 % | 1,67× | 41,67 € |
| **50,0 % (Keystone)** | 100,00 % | 2,00× | 50,00 € |
| **60,0 %** | 150,00 % | 2,50× | 62,50 € |
| **65,0 %** | 185,71 % | 2,86× | 71,43 € |
| **75,0 %** | 300,00 % | 4,00× | 100,00 € |
| **80,0 % (SaaS)** | 400,00 % | 5,00× | 125,00 € |

---

## Calculatrices Financières et Commerciales Associées

- **Prix, Fiscalité & Ventes :** [Calculateur de TVA](/fr/calculatrices/calculateur-tva) · [Taxe de Vente](/fr/calculatrices/calculatrice-taxe-de-vente) · [Pourcentage de Réduction](/fr/calculatrices/calculateur-pourcentage-reduction) · [Calculatrice de Pourcentage](/fr/calculatrices/calculatrice-de-pourcentage) · [Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite) · [Calculateur de Commission](/fr/calculatrices/calculateur-de-commission) · [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises)
- **Gestion & Rentabilité :** [Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel) · [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi) · [Calculatrice TRI](/fr/calculatrices/calculatrice-tri) · [Calculateur CAGR](/fr/calculatrices/calculateur-de-cagr) · [Calculateur d'Amortissement](/fr/calculatrices/calculateur-amortissement) · [Calculateur de Budget](/fr/calculatrices/calculateur-budget) · [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation)
- **Salaires, Taux & Croissance :** [Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu) · [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire) · [Salaire Horaire en Annuel](/fr/calculatrices/calculatrice-de-salaire-horaire-en-annuel) · [Salaire Bihebdomadaire](/fr/calculatrices/calculatrice-de-salaire-bihebdomadaire) · [Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet) · [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets) · [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) · [Valeur Future](/fr/calculatrices/calculateur-valeur-future)
