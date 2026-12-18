---
title: "Calculatrice de TVA"
description: "Calculez gratuitement la TVA (20 %, 10 %, 5,5 %, 8,1 %) : conversion HT vers TTC, calcul inversé TTC vers HT, extraction depuis la TVA et facture multi-taux."
metaTitle: "Calculatrice TVA 2026 — Calcul HT vers TTC & Inverse"
metaDescription: "Calculez la TVA (20 %, 10 %, 5,5 %, 8,1 %) : conversion HT ↔ TTC, extraction TVA inversée et facture multi-taux pour France, Belgique, Suisse & UE."
metaKeywords: "calculatrice tva, calcul tva ht ttc, passer ttc en ht, taux tva france 2026, calcul tva suisse 8.1, tva belgique 21, facture multi taux tva"
faqs:
  - question: "Comment passer du prix HT au prix TTC avec une TVA à 20 % ?"
    answer: "Multipliez le prix Hors Taxes (HT) par 1,20. Par exemple, 500 € HT × 1,20 = 600 € TTC, soit 100 € de TVA. Pour un taux réduit de 10 % ou 5,5 %, multipliez respectivement par 1,10 ou 1,055."
  - question: "Comment calculer un prix HT à partir d'un prix TTC (TVA inversée) ?"
    answer: "Divisez le montant TTC par (1 + taux / 100) — ne soustrayez jamais directement le pourcentage du TTC. À 20 %, 600 € TTC ÷ 1,20 = 500 € HT et 100 € de TVA (exactement 1/6, soit 16,67 % du TTC). Soustraire 20 % donnerait 480 €, soit 20 € d'erreur."
  - question: "Comment retrouver le HT et le TTC à partir du seul montant de TVA ?"
    answer: "Divisez le montant de TVA par le taux décimal (taux / 100) pour obtenir le HT, puis additionnez la TVA pour le TTC. Par exemple, avec 40 € de TVA à 20 %, HT = 40 ÷ 0,20 = 200 € et TTC = 240 €. Sélectionnez le mode 'Depuis la TVA' ci-dessus."
  - question: "Quels sont les 4 taux de TVA applicables en France en 2026 ?"
    answer: "La France applique quatre taux en métropole : le taux normal de 20 % (majorité des biens et services), le taux intermédiaire de 10 % (restauration, transports, travaux de rénovation), le taux réduit de 5,5 % (alimentation, livres, abonnements énergie) et le taux particulier de 2,1 % (médicaments remboursés, presse)."
  - question: "Quels sont les taux de TVA 2025/2026 en Belgique, Suisse, Luxembourg et UE ?"
    answer: "Les taux normaux en vigueur sont de 21 % en Belgique (12 % / 6 %), 8,1 % en Suisse (3,8 % / 2,6 %), 17 % au Luxembourg, 19 % en Allemagne, 20 % au Royaume-Uni, 21 % en Espagne et aux Pays-Bas, 22 % en Italie, 25,5 % en Finlande, 24 % en Estonie et 23 % en Slovaquie."
  - question: "Une remise commerciale s'applique-t-elle avant ou après la TVA ?"
    answer: "En comptabilité française et européenne, les remises et rabais commerciaux s'appliquent toujours sur la base Hors Taxes (HT) avant le calcul de la TVA."
  - question: "Comment ventiler une facture comportant plusieurs taux de TVA (CA3) ?"
    answer: "Pour une déclaration de TVA (CA3), chaque ligne de facture doit porter son propre taux (20 %, 10 %, 5,5 %, 0 %) et le pied de facture doit récapituler les sous-totaux HT, TVA et TTC par taux. L'onglet 'Facture Multi-Taux TVA' effectue cette ventilation automatiquement avec export CSV."
  - question: "Comment fonctionne la détaxe TVA pour les voyageurs non-résidents de l'UE ?"
    answer: "Les visiteurs résidant hors Union européenne peuvent obtenir un remboursement partiel de la TVA sur leurs achats physiques en France et dans l'UE via un bordereau de détaxe validé aux bornes douanières (PABLO en France) avant le départ. Les services consommés sur place ne sont pas éligibles, et la Grande-Bretagne a supprimé la détaxe aéroportuaire depuis 2021."
---

## Guide Complet du Calcul de TVA (HT ↔ TTC) et Ventilation Multi-Taux 2026

La **Taxe sur la Valeur Ajoutée (TVA)** est au cœur de la facturation en France, en Belgique, en Suisse, au Luxembourg et dans toute l'Union européenne. Notre **Calculatrice de TVA** couvre **3 modes de calcul** (`HT → TTC`, `TTC → HT` et `Depuis la TVA`), **35 grilles nationales 2025/2026**, les remises commerciales avant taxe et un **générateur de facture multi-taux** avec export CSV comptable.

### Les 3 Équations Essentielles de la TVA

| Objectif | Formule Exacte | Exemple (TVA 20 % France) |
| :--- | :--- | :--- |
| **HT → TTC (Ajouter la TVA)** | $\text{TTC} = \text{HT} \times \left(1 + \frac{t}{100}\right)$ | $500\,€ \times 1,20 = 600\,€$ (`100 €` TVA) |
| **TTC → HT (Extraire la TVA)** | $\text{HT} = \frac{\text{TTC}}{1 + t/100}$ | $600\,€ \div 1,20 = 500\,€$ (`100 €` TVA) |
| **Retrouver le HT depuis la TVA** | $\text{HT} = \frac{\text{TVA}}{t/100}$ | $100\,€ \div 0,20 = 500\,€$ HT (`600 €` TTC) |

### Taux de TVA 2025/2026 (Francophonie & Europe)

| Pays | Taux Normal | Taux Réduits | Devise |
| :--- | :---: | :--- | :---: |
| **France** | **20 %** | 10 %, 5,5 %, 2,1 % | EUR (€) |
| **Belgique** | **21 %** | 12 %, 6 %, 0 % | EUR (€) |
| **Suisse** | **8,1 %** | 3,8 %, 2,6 % | CHF |
| **Luxembourg** | **17 %** | 14 %, 8 %, 3 % | EUR (€) |
| **Allemagne** | **19 %** | 7 %, 0 % | EUR (€) |
| **Espagne / Pays-Bas** | **21 %** | 10 % / 4 % (ES) · 9 % (NL) | EUR (€) |
| **Italie** | **22 %** | 10 %, 5 %, 4 % | EUR (€) |
| **Royaume-Uni** | **20 %** | 5 %, 0 % | GBP (£) |
| **Finlande / Estonie** | **25,5 % / 24 %** | 14 % / 10 % (FI) · 9 % (EE) | EUR (€) |

### Calculatrices Complémentaires de Gestion et Facturation

Affinez vos devis et marges commerciales avec notre [Calculatrice de Marge](/fr/calculatrices/calculatrice-de-marge), [Calculateur de Pourcentage de Réduction](/fr/calculatrices/calculateur-pourcentage-reduction), [Calculatrice de Taxe de Vente](/fr/calculatrices/calculatrice-taxe-de-vente), [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises) et [Calculatrice de Pourcentage](/fr/calculatrices/calculatrice-de-pourcentage).
