---
metaTitle: "Calculateur TVA 2026 : HT en TTC, Inverse & Devis"
metaDescription: "Calculateur TVA 2026 (France 20 %, 10 %, 5,5 % et 35 pays) : passez de HT à TTC ou TTC à HT, créez une facture multi-taux et simulez la TVA collectée/déductible."
faqs:
  - question: "Comment passer d'un montant HT en TTC avec une TVA à 20 pour cent en 2026 ?"
    answer: "Multipliez le montant Hors Taxes (HT) par 1,20 (soit 1 + taux/100). Pour une prestation de EUR 1 000,00 HT à 20 pour cent en France, la TVA s'élève à EUR 200,00 et le total Toutes Taxes Comprises (TTC) atteint EUR 1 200,00."
  - question: "Comment convertir un prix TTC en HT sans commettre l'erreur de soustraction ?"
    answer: "Divisez le prix TTC par (1 + taux/100) au lieu de retrancher le pourcentage. Pour extraire la TVA à 20 pour cent de EUR 1 000,00 TTC, divisez par 1,20 : le montant HT est EUR 833,33 et la TVA incluse vaut EUR 166,67 (16,67 pour cent du TTC), évitant une erreur comptable de EUR 33,33."
  - question: "Comment retrouver le montant HT et TTC à partir du seul montant de TVA ?"
    answer: "Divisez la TVA par le taux décimal (taux / 100) pour retrouver le HT, puis ajoutez la TVA pour obtenir le TTC. Une TVA de EUR 200,00 au taux de 20 pour cent correspond exactement à EUR 1 000,00 HT et EUR 1 200,00 TTC."
  - question: "Quels sont les taux de TVA en France et en Europe en 2026 ?"
    answer: "La France applique 20 pour cent (taux normal), 10 pour cent (intermédiaire), 5,5 pour cent (réduit) et 2,1 pour cent (super-réduit). En 2026, les taux normaux voisins sont de 19 pour cent en Allemagne, 21 pour cent en Espagne et Belgique, 8,1 pour cent en Suisse, 25,5 pour cent en Finlande et 27 pour cent en Hongrie."
  - question: "Comment s'applique une remise commerciale avant TVA sur une facture ?"
    answer: "En droit fiscal français et européen, une remise commerciale accordée sur facture réduit la base imposable HT avant le calcul de la TVA. Sur EUR 1 000 HT remisés de 10 pour cent (EUR 900 HT), la TVA à 20 pour cent est de EUR 180,00 pour un TTC de EUR 1 080,00."
  - question: "Comment gérer un devis ou une facture multi-taux (20 %, 10 %, 5,5 % et 0 %) ?"
    answer: "Chaque ligne doit afficher son taux légal puis être regroupée par taux dans un récapitulatif de TVA pour la déclaration CA3. Sur EUR 500 à 20 pour cent, EUR 120 à 5 pour cent et EUR 80 à 0 pour cent, le total HT est EUR 700,00, la TVA EUR 106,00 et le taux moyen effectif 15,14 pour cent."
  - question: "Comment calculer la TVA nette à décaisser ou un crédit de TVA (déclaration CA3) ?"
    answer: "Soustrayez la TVA déductible payée sur vos achats professionnels de la TVA collectée sur vos ventes. Avec EUR 50 000 de ventes HT (EUR 10 000 collectés à 20 pour cent) et EUR 22 000 d'achats HT (EUR 4 400 déductibles), la TVA nette à reverser est de EUR 5 600,00 ; si la déductible dépasse la collectée, vous obtenez un crédit de TVA."
  - question: "Comment fonctionne l'autoliquidation de TVA B2B intracommunautaire ?"
    answer: "Lors d'achats B2B auprès d'un fournisseur établi dans un autre État membre de l'UE, la facture est émise hors taxes (0 pour cent) et l'acheteur déclare simultanément TVA collectée et déductible. Sur EUR 10 000 d'achats à 20 pour cent, l'autoliquidation évite d'avancer EUR 2 000,00 de trésorerie."
---

# Calculateur TVA 2026 : Convertir HT en TTC, TVA Inverse, Devis & Déclaration B2B

La Taxe sur la Valeur Ajoutée (**TVA** en France et Belgique, **MwSt** en Allemagne et Suisse, **IVA** en Espagne et **VAT** au Royaume-Uni) structure la facturation et la trésorerie de toutes les entreprises européennes. Contrairement à la taxe de vente américaine simulée dans notre [Calculatrice Taxe de Vente](/fr/calculatrices/calculatrice-taxe-de-vente), la TVA est incluse dans les prix TTC grand public et neutralisée en B2B via le mécanisme de déduction.

Utilisez ce calculateur avec notre [Calculatrice de Marge](/fr/calculatrices/calculatrice-de-marge), le [Pourcentage de Réduction](/fr/calculatrices/calculateur-pourcentage-reduction) et la [Calculatrice de Pourcentage](/fr/calculatrices/calculatrice-de-pourcentage) pour sécuriser vos devis et déclarations CA3.

## Formule de Conversion TTC vers HT et TVA Nette à Décaisser

Pour ajouter la TVA, multipliez le HT par `(1 + r/100)`. Pour **extraire la TVA d'un montant TTC** sans erreur, divisez par le coefficient multiplicateur ; en comptabilité B2B, seule la différence entre TVA collectée et TVA déductible est reversée au Trésor Public :

$$\text{HT} = \frac{\text{TTC}}{1 + r/100}, \qquad \text{TVA}_{\text{incluse}} = \text{TTC} \times \frac{r}{100 + r}, \qquad \text{TVA}_{\text{à décaisser}} = \text{TVA}_{\text{collectée}} - \text{TVA}_{\text{déductible}}$$

## Barème 2026 : Extraction Inverse de TVA pour `1 000` TTC

| Pays (Taux Normal 2026) | Taux Normal | Coefficient | Montant HT Réel | TVA Incluse | Part du TTC | Erreur de Soustraction Naive |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Suisse (MwSt)** | 8,1% | 1,081 | 925,07 | 74,93 | 7,49% | **6,07** |
| **Australie (GST)** | 10,0% | 1,100 | 909,09 | 90,91 | 9,09% | **9,09** |
| **Allemagne (MwSt)** | 19,0% | 1,190 | 840,34 | 159,66 | 15,97% | **30,34** |
| **France / Royaume-Uni** | 20,0% | 1,200 | 833,33 | 166,67 | 16,67% | **33,33** |
| **Espagne / Belgique / Pays-Bas** | 21,0% | 1,210 | 826,45 | 173,55 | 17,36% | **36,45** |
| **Finlande (2026)** | 25,5% | 1,255 | 796,81 | 203,19 | 20,32% | **51,81** |

## Simulations Déclaration TVA B2B (CA3 / Autoliquidation)

| Scénario B2B (Ventes HT `50 000` · Achats `22 000`) | Taux TVA | TVA Collectée | TVA Déductible | Solde Déclaration | Trésorerie Préservée (`10k`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **France / Royaume-Uni (Taux Normal)** | 20% | 10 000,00 | -4 400,00 | **5 600,00 à Décaisser** | 2 000,00 |
| **Allemagne (USt-Voranmeldung)** | 19% | 9 500,00 | -4 180,00 | **5 320,00 à Décaisser** | 1 900,00 |
| **Espagne / Belgique (Taux Normal)** | 21% | 10 500,00 | -4 620,00 | **5 880,00 à Décaisser** | 2 100,00 |
| **Trimestre Investissement (Ventes `15k`, Achats `25k`)** | 20% | 3 000,00 | -5 000,00 | **2 000,00 Crédit TVA** | 0,00 |

## Relier la TVA à Votre Rentabilité et Trésorerie d'Entreprise

- **Tarification et Rentabilité :** Vérifiez votre marge nette après remise et commissions via le [Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite), le [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi), le [Calculateur de Commission](/fr/calculatrices/calculateur-de-commission) et le [Calculateur de Pourboire](/fr/calculatrices/calculateur-de-pourboire).
- **Commerce International et Actifs :** Convertissez vos factures étrangères avec le [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises), financez vos équipements via le [Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel) et la [Location / Leasing](/fr/calculatrices/calculatrice-de-location), et planifiez l'[Amortissement](/fr/calculatrices/calculateur-amortissement).
- **Trésorerie Fiscale et Revenus :** Placez la TVA collectée en attente de reversement grâce à la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), le [Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot), les [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes) et le [Budget](/fr/calculatrices/calculateur-budget), tout en pilotant impôts et rémunérations avec l'[Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu), la [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire), [Salaire Annuel en Horaire](/fr/calculatrices/calculatrice-de-salaire-annuel-en-horaire), [Salaire Brut Net](/fr/calculatrices/calculateur-salaire-brut-net), [Inflation](/fr/calculatrices/calculatrice-inflation) et [Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

## Questions Fréquentes

### Comment passer d'un montant HT en TTC avec une TVA à 20 pour cent en 2026 ?

Multipliez le montant Hors Taxes (HT) par `1,20` (soit `1 + taux/100`). Pour une prestation de `EUR 1 000,00` HT à `20%` en France, la TVA s'élève à `EUR 200,00` et le total Toutes Taxes Comprises (TTC) atteint `EUR 1 200,00`.

### Comment convertir un prix TTC en HT sans commettre l'erreur de soustraction ?

Divisez le prix TTC par `(1 + taux/100)` au lieu de retrancher le pourcentage. Pour extraire la TVA à `20%` de `EUR 1 000,00` TTC, divisez par `1,20` : le montant HT est `EUR 833,33` et la TVA incluse vaut `EUR 166,67` (`16,67%` du TTC), évitant une erreur comptable de `EUR 33,33`.

### Comment retrouver le montant HT et TTC à partir du seul montant de TVA ?

Divisez la TVA par le taux décimal (`taux / 100`) pour retrouver le HT, puis ajoutez la TVA pour obtenir le TTC. Une TVA de `EUR 200,00` au taux de `20%` correspond exactement à `EUR 1 000,00` HT et `EUR 1 200,00` TTC.

### Quels sont les taux de TVA en France et en Europe en 2026 ?

La France applique `20%` (taux normal), `10%` (intermédiaire), `5,5%` (réduit) et `2,1%` (super-réduit). En 2026, les taux normaux voisins sont de `19%` en Allemagne, `21%` en Espagne et Belgique, `8,1%` en Suisse, `25,5%` en Finlande et `27%` en Hongrie.

### Comment s'applique une remise commerciale avant TVA sur une facture ?

En droit fiscal français et européen, une remise commerciale accordée sur facture réduit la base imposable HT avant le calcul de la TVA. Sur `EUR 1 000` HT remisés de `10%` (`EUR 900` HT), la TVA à `20%` est de `EUR 180,00` pour un TTC de `EUR 1 080,00`.

### Comment gérer un devis ou une facture multi-taux (20 %, 10 %, 5,5 % et 0 %) ?

Chaque ligne doit afficher son taux légal puis être regroupée par taux dans un récapitulatif de TVA pour la déclaration CA3. Sur `EUR 500` à `20%`, `EUR 120` à `5%` et `EUR 80` à `0%`, le total HT est `EUR 700,00`, la TVA `EUR 106,00` et le taux moyen effectif `15,14%`.

### Comment calculer la TVA nette à décaisser ou un crédit de TVA (déclaration CA3) ?

Soustrayez la TVA déductible payée sur vos achats professionnels de la TVA collectée sur vos ventes. Avec `EUR 50 000` de ventes HT (`EUR 10 000` collectés à `20%`) et `EUR 22 000` d'achats HT (`EUR 4 400` déductibles), la TVA nette à reverser est de `EUR 5 600,00` ; si la déductible dépasse la collectée, vous obtenez un crédit de TVA.

### Comment fonctionne l'autoliquidation de TVA B2B intracommunautaire ?

Lors d'achats B2B auprès d'un fournisseur établi dans un autre État membre de l'UE, la facture est émise hors taxes (`0%`) et l'acheteur déclare simultanément TVA collectée et déductible. Sur `EUR 10 000` d'achats à `20%`, l'autoliquidation évite d'avancer `EUR 2 000,00` de trésorerie.
