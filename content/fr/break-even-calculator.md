---
title: "Calculateur de Seuil de Rentabilité (Point Mort)"
metaTitle: "Calculateur Seuil de Rentabilité 2026 : Point Mort"
description: "Calculez seuil de rentabilité en unités et CA HT, marge sur coût variable, marge de sécurité, mix multi-produits, prix HT (TVA 20 %) et seuil de trésorerie."
metaDescription: "Calculateur de seuil de rentabilité 2026 : unités, CA HT, marge sur coût variable, sécurité, prix HT (TVA 20 %), mix multi-SKU, sensibilité et export CSV."
metaKeywords: "calculateur seuil de rentabilite 2026, point mort entreprise, marge sur cout variable, marge de securite, seuil rentabilite multi produits, tresorerie"
faqs:
  - question: "Qu'est-ce que la marge sur coût variable (MCV) et pourquoi fixe-t-elle le seuil de rentabilité ?"
    answer: "La marge sur coût variable unitaire égale le prix de vente HT diminué du coût variable total par unité (achats, logistique et commissions de paiement). Elle indique combien chaque vente contribue à couvrir les charges fixes. Avec 80,00 € HT et 40,00 € de coût variable, chaque unité dégage 40,00 € (taux de MCV de 50,0 %), soit 400 unités pour absorber 16 000 € de charges fixes."
  - question: "Pourquoi faut-il toujours calculer le seuil de rentabilité en prix HT (hors TVA 20 %) ?"
    answer: "La TVA collectée auprès des clients est reversée à l'État et ne constitue jamais un produit d'exploitation. Intégrer un prix TTC de 96,00 € (dont 16,00 € de TVA à 20 %) fausse la marge unitaire et sous-estime gravement le chiffre d'affaires minimal requis."
  - question: "Que se passe-t-il si le prix de vente HT est inférieur ou égal au coût variable unitaire ?"
    answer: "Le seuil de rentabilité devient mathématiquement inatteignable : chaque unité supplémentaire vendue aggrave le déficit au lieu de couvrir les charges fixes. Il faut impérativement relever le prix HT ou réduire les coûts directs avant d'augmenter le volume."
  - question: "Comment déterminer le seuil de rentabilité d'une entreprise multi-produits ?"
    answer: "Calculez le taux de marge sur coût variable pondéré en additionnant le taux de MCV de chaque produit multiplié par sa part dans le chiffre d'affaires HT, puis divisez les charges fixes par ce taux pondéré. Avec un taux pondéré de 53,75 %, 16 000 € de charges fixes s'équilibrent à 29 767,44 € de CA HT."
  - question: "Pourquoi une remise commerciale de 10 % exige-t-elle beaucoup plus de ventes ?"
    answer: "Une remise de 10 % ampute presque intégralement la marge sur coût variable alors que le coût d'achat reste identique. Sur notre profil français (80 € HT, 36 € coût direct, 5 % commission), baisser le prix de 10 % impose de vendre 23,46 % d'unités supplémentaires rien que pour retrouver l'équilibre."
  - question: "Quelle différence sépare le seuil de rentabilité comptable du seuil de trésorerie ?"
    answer: "Le seuil comptable (résultat d'exploitation nul) inclut des dotations aux amortissements non décaissées mais ignore le remboursement du capital des emprunts et les investissements de maintien. Le seuil de trésorerie retire les amortissements et ajoute capital + CapEx, exigeant 430 unités contre 400 en comptabilité (+30 unités)."
  - question: "À quoi sert le levier opérationnel (DOL) dans le pilotage financier ?"
    answer: "Le levier opérationnel rapporte la marge sur coût variable totale au résultat d'exploitation. Un levier de 3,67x à 550 unités signifie qu'une hausse de 10 % du volume fait bondir le résultat de 36,7 %, mais qu'une baisse de 10 % le contracte dans la même proportion."
  - question: "Quel niveau de marge de sécurité viser en 2026 ?"
    answer: "La marge de sécurité mesure la baisse de chiffre d'affaires supportable avant de basculer en perte. Un coussin de 20 % à 30 % convient aux activités récurrentes (SaaS, conseil), tandis que le commerce, l'e-commerce et la restauration ciblent plutôt 25 % à 40 %."
---

Le **seuil de rentabilité** (souvent appelé **point mort** lorsqu'il est exprimé en jours ou mois d'activité) définit le niveau exact de ventes **hors taxes (HT)** à partir duquel l'entreprise couvre l'intégralité de ses charges fixes et variables (`résultat d'exploitation = 0`). Il constitue le socle de tout prévisionnel, lancement d'offre ou décision tarifaire.

Ce **Calculateur de Seuil de Rentabilité 2026** rassemble quatre modules actuariels complets : **Seuil Mono-Produit (CVP)** avec conversion automatique TTC vers HT (`TVA 20 %`), **Mix Multi-Produits (MCV pondérée)**, **Matrice de Sensibilité `5 × 5`** mesurant le piège des remises, et **Seuil Comptable vs Seuil de Trésorerie**.

## Formules du Point Mort, Mix Pondéré et Trésorerie

Pour des charges fixes mensuelles `CF`, un prix de vente HT `P_HT = P_TTC / (1 + TVA)`, un coût variable unitaire total `CV` (achats + frais de paiement `%`) et un mix multi-produits de pondérations `w_i` :

$$Q_{\text{SR}} = \frac{\text{CF}}{P_{\text{HT}} - \text{CV}}, \qquad \text{CA}_{\text{SR}}^{\text{mix}} = \frac{\text{CF}}{\sum_{i} w_i \cdot \frac{P_i - \text{CV}_i}{P_i}}, \qquad Q_{\text{cash}} = \frac{\text{CF} - \text{Dot} + \text{K}_{\text{emprunt}} + \text{CapEx}}{P_{\text{HT}} - \text{CV}}$$

Où :
* **P_HT − CV** : marge sur coût variable unitaire (`MCV`), strictement positive pour que le point mort existe.
* **w_i** : part de chaque référence dans le chiffre d'affaires HT global.
* **Dot, K_emprunt, CapEx** : retraitement de trésorerie retirant les dotations aux amortissements non décaissées et intégrant le remboursement du capital d'emprunt et les investissements récurrents.

## Exemple Chiffré 2026 : Boutique E-Commerce en France (`96,00 € TTC`, `20 % TVA`)

Considérons une entreprise supportant **`16 000 €`** de charges fixes mensuelles (loyer, salaires chargés, outils et `1 600 €` de dotations aux amortissements), commercialisant un produit à **`96,00 € TTC`** (`16,00 €` de TVA `20 %` -> **`80,00 € HT`**), avec **`36,00 €`** de coût variable direct et **`5,0 %`** de commissions (`4,00 €` -> **`40,00 €`** de coût variable total).

| Indicateur Clé (2026) | Valeur Calculée | Lecture Financière |
| :--- | :--- | :--- |
| **Marge sur Coût Variable (`MCV`)** | **`40,00 €`** (`50,0 %` taux MCV) | `80,00 € − (36,00 € + 4,00 €)` par unité HT |
| **Seuil de Rentabilité Comptable** | **`400` unités** / **`32 000 € HT`** | `16 000 € ÷ 40,00 €` (ou `16 000 € ÷ 0,50`) |
| **Objectif de Résultat (`8 000 €/mois`)** | **`600` unités** / **`48 000 € HT`** | `(16 000 € + 8 000 €) ÷ 40,00 €` |
| **Activité Actuelle (`550` unités/mois)** | **`6 000 €` EBIT** (`27,3 %` sécurité) | Chute tolérée de `150` unités (`12 000 € HT`) avant perte |
| **Levier Opérationnel (`DOL`)** | **`3,67×`** | Une hausse de `+10 %` des ventes accroît le résultat de `+36,7 %` |
| **Piège d'une Remise `-10 %`** | **`+23,46 %` d'unités (`494` unités)** | Concéder `-10 %` impose `94` ventes en plus au point mort |
| **Seuil de Trésorerie (`+2 200 €` capital, `+600 €` CapEx)** | **`430` unités** / **`34 400 € HT`** | Décaissements fixes = `17 200 €` (`+30` unités vs comptable) |

En ajoutant un Pack Premium (`150 € HT`, `52,50 €` coût variable, `30 %` du CA) à l'Offre Standard (`55 %`) et un Accessoire (`15 %`), le **taux de MCV pondéré** grimpe à **`53,75 %`**, abaissant le seuil composite à **`29 767,44 € HT`**.

## Calculatrices Entreprise, Tarification et Finance Associées

Optimisez vos grilles tarifaires avec notre [Calculatrice de Marge](/fr/calculatrices/calculatrice-de-marge), vérifiez vos conversions HT/TTC sur le [Calculateur de TVA](/fr/calculatrices/calculateur-tva) et la [Calculatrice Taxe de Vente](/fr/calculatrices/calculatrice-taxe-de-vente), et chiffrez vos rémunérations commerciales dans le [Calculateur de Commission](/fr/calculatrices/calculateur-de-commission).

Pour financer votre besoin en fonds de roulement ou vos équipements, comparez les coûts via le [Calculateur de Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel), la [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret), la [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement), le [Calculateur TAEG](/fr/calculatrices/calculateur-taeg) et la [Calculatrice Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet).

Pilotez la rentabilité de vos investissements avec le [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi), la [Calculatrice TRI](/fr/calculatrices/calculatrice-tri), le [Calculateur CAGR](/fr/calculatrices/calculateur-de-cagr), le [Calculateur d'Amortissement](/fr/calculatrices/calculateur-amortissement), la [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere) et le [Calculateur de Budget](/fr/calculatrices/calculateur-budget). Mesurez enfin masse salariale, fiscalité et patrimoine via la [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire), la [Calculatrice Salaire Horaire en Annuel](/fr/calculatrices/calculatrice-de-salaire-horaire-en-annuel), la [Calculatrice Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu), la [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation), le [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises), la [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) et le [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

## Questions Fréquentes

### Qu'est-ce que la marge sur coût variable (MCV) et pourquoi fixe-t-elle le seuil de rentabilité ?
La marge sur coût variable unitaire égale le prix de vente HT diminué du coût variable total par unité (achats, logistique et commissions de paiement). Elle indique combien chaque vente contribue à couvrir les charges fixes. Avec `80,00 € HT` et `40,00 €` de coût variable, chaque unité dégage `40,00 €` (taux de MCV de `50,0 %`), soit `400` unités pour absorber `16 000 €` de charges fixes.

### Pourquoi faut-il toujours calculer le seuil de rentabilité en prix HT (hors TVA 20 %) ?
La TVA collectée auprès des clients est reversée à l'État et ne constitue jamais un produit d'exploitation. Intégrer un prix TTC de `96,00 €` (dont `16,00 €` de TVA à `20 %`) fausse la marge unitaire et sous-estime gravement le chiffre d'affaires minimal requis.

### Que se passe-t-il si le prix de vente HT est inférieur ou égal au coût variable unitaire ?
Le seuil de rentabilité devient mathématiquement inatteignable : chaque unité supplémentaire vendue aggrave le déficit au lieu de couvrir les charges fixes. Il faut impérativement relever le prix HT ou réduire les coûts directs avant d'augmenter le volume.

### Comment déterminer le seuil de rentabilité d'une entreprise multi-produits ?
Calculez le taux de marge sur coût variable pondéré en additionnant le taux de MCV de chaque produit multiplié par sa part dans le chiffre d'affaires HT, puis divisez les charges fixes par ce taux pondéré. Avec un taux pondéré de `53,75 %`, `16 000 €` de charges fixes s'équilibrent à `29 767,44 €` de CA HT.

### Pourquoi une remise commerciale de 10 % exige-t-elle beaucoup plus de ventes ?
Une remise de `10 %` ampute presque intégralement la marge sur coût variable alors que le coût d'achat reste identique. Sur notre profil français (`80 € HT`, `36 €` coût direct, `5 %` commission), baisser le prix de `10 %` impose de vendre `23,46 %` d'unités supplémentaires rien que pour retrouver l'équilibre.

### Quelle différence sépare le seuil de rentabilité comptable du seuil de trésorerie ?
Le seuil comptable (résultat d'exploitation nul) inclut des dotations aux amortissements non décaissées mais ignore le remboursement du capital des emprunts et les investissements de maintien. Le seuil de trésorerie retire les amortissements et ajoute capital + CapEx, exigeant `430` unités contre `400` en comptabilité (`+30` unités).

### À quoi sert le levier opérationnel (DOL) dans le pilotage financier ?
Le levier opérationnel rapporte la marge sur coût variable totale au résultat d'exploitation. Un levier de `3,67×` à `550` unités signifie qu'une hausse de `10 %` du volume fait bondir le résultat de `36,7 %`, mais qu'une baisse de `10 %` le contracte dans la même proportion.

### Quel niveau de marge de sécurité viser en 2026 ?
La marge de sécurité mesure la baisse de chiffre d'affaires supportable avant de basculer en perte. Un coussin de `20 %` à `30 %` convient aux activités récurrentes (SaaS, conseil), tandis que le commerce, l'e-commerce et la restauration ciblent plutôt `25 %` à `40 %`.
