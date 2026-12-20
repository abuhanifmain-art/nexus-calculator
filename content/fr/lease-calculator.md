---
title: "Calculatrice de Leasing Auto (LOA / LLD)"
metaTitle: "Calculatrice Leasing Auto 2026 — LOA, LLD & Taux"
description: "Estimez votre loyer mensuel LOA/LLD, calculez la valeur résiduelle sur prix catalogue, convertissez Money Factor et comparez Leasing vs. Crédit Auto."
metaDescription: "Calculatrice leasing auto 2026 (LOA/LLD) : loyer mensuel, valeur résiduelle, Money Factor, indice Leasingfaktor, comparatif Leasing vs. Crédit et CSV."
metaKeywords: "calculatrice leasing auto 2026, simulateur loa lld, valeur residuelle, money factor taeg, leasing vs credit auto, leasingfaktor"
faqs:
  - question: "Pourquoi la valeur résiduelle se calcule-t-elle toujours sur le prix catalogue (PDSF) ?"
    answer: "Les sociétés de financement fixent le pourcentage de valeur résiduelle exclusivement sur le prix catalogue neuf (PDSF / MSRP), jamais sur le prix remisé. Sur un SUV affiché 40 000 $ négocié à 38 000 $ avec 58 % de résiduel, la valeur résiduelle vaut 23 200 $ (40 000 × 58 %), et chaque remise obtenue réduit directement la dépréciation mensuelle."
  - question: "Comment convertir un Money Factor en taux annuel (TAEG / APR) ?"
    answer: "Multipliez le Money Factor par 2 400 pour obtenir le taux annuel équivalent, ou divisez le taux annuel par 2 400 pour trouver le Money Factor. Un Money Factor de 0,00200 correspond exactement à 4,80 % annuel."
  - question: "Faut-il verser un premier loyer majoré (apport) élevé en LOA ou LLD ?"
    answer: "En général, non. Contrairement à un crédit auto, un premier loyer majoré ne crée aucun capital : il abaisse artificiellement la mensualité faciale mais reste définitivement perdu en cas de vol ou sinistre total au début du contrat. Comparez toujours vos offres à l'aide du loyer mensuel lissé."
  - question: "Quelle différence entre LOA (Location avec Option d'Achat) et LLD (Location Longue Durée) ?"
    answer: "La LOA inclut une option d'achat fixée dès la signature égale à la valeur résiduelle, vous permettant de devenir propriétaire en fin de contrat. La LLD prévoit la restitution obligatoire du véhicule au terme et regroupe souvent entretien et assistance dans le loyer mensuel."
  - question: "Comment la TVA à 20 % s'applique-t-elle en Europe par rapport aux taxes nord-américaines ?"
    answer: "En France et en Union européenne, les offres LOA/LLD pour particuliers sont affichées TTC (TVA 20 % déjà intégrée dans le prix catalogue et le loyer) : utilisez le mode TVA incluse. En Amérique du Nord (États-Unis et Canada), la taxe de vente s'ajoute généralement sur chaque loyer mensuel hors taxe."
  - question: "Qu'est-ce que l'indice Leasingfaktor (LF) européen et comment interpréter le score ?"
    answer: "Le Leasingfaktor rapporte la mensualité au prix catalogue neuf : LF = (Loyer ÷ Prix catalogue) × 100. L'indice effectif intègre aussi le premier loyer majoré et les frais de mise à la route : en dessous de 0,75 il s'agit d'une excellente affaire, entre 0,75 et 1,00 d'un bon tarif, entre 1,00 et 1,30 de la moyenne du marché et au-delà de 1,30 d'une offre coûteuse."
  - question: "Quels frais de fin de contrat faut-il anticiper avant de signer un leasing ?"
    answer: "Vérifiez trois postes clés : les frais de dossier / mise à la route initiaux (500 à 1 000 €), les frais de restitution si vous rendez le véhicule sans rachat (350 à 500 €) et les pénalités de kilomètres excédentaires (0,10 à 0,25 €/km au-delà du forfait annuel)."
  - question: "Quand le leasing revient-il moins cher que l'achat à crédit auto sur 60 mois ?"
    answer: "Sur un cycle court de 36 mois, le leasing peut réduire à la fois la mensualité et le coût patrimonial net lorsque le taux constructeur est subventionné (ex. 4,8 % contre 6,0 % à crédit) et la valeur résiduelle élevée (58 %+). Sur 6 à 10 ans de détention, l'achat à crédit reste nettement plus rentable."
---

Comparer une offre de **LOA (Location avec Option d'Achat)**, de **LLD** ou de leasing nord-américain exige de distinguer **prix catalogue**, **prix négocié**, **valeur résiduelle**, **premier loyer majoré** et **coût du financement**. Cette **Calculatrice de Leasing Auto 2026** réunit trois modules transparents :

1. **Simulateur de Loyer Leasing (LOA / LLD) :** Sépare strictement **prix catalogue (PDSF)** et **prix négocié**, bascule entre **TAEG % et Money Factor (`× 2 400`)**, intègre **frais initiaux**, **frais de restitution**, **kilomètres excédentaires**, **TVA incluse TTC ou taxe mensuelle**, **loyer lissé** et **indice Leasingfaktor**, avec tableau `24 à 60` mois.
2. **Comparatif Leasing vs. Crédit Auto :** Simule l'amortissement mensuel exact d'un crédit auto sur la même durée (`36` mois) afin de comparer trésorerie mensuelle, capital restant dû, valeur nette possédée et **coût patrimonial net**, avec export CSV.
3. **Convertisseur Money Factor ↔ TAEG & Indice Leasingfaktor :** Convertit immédiatement tout Money Factor et note toute offre européenne (apport et mise à la route compris).

---

## 1. Formule Actuarielle du Loyer Mensuel de Leasing

$$\text{Capital Net Financé} = \text{Prix Négocié} + \text{Frais Financés} - \text{Apport} - \text{Reprise}$$

$$\text{Valeur Résiduelle} = \text{Prix Catalogue} \times \%\text{Résiduel}, \qquad \text{Money Factor} = \frac{\text{TAEG}}{2\,400}$$

$$\text{Dépréciation Mensuelle} = \frac{\text{Capital Net} - \text{Valeur Résiduelle}}{\text{Durée (Mois)}}, \qquad \text{Frais Financiers} = (\text{Capital Net} + \text{Valeur Résiduelle}) \times \text{MF}$$

### Exemple Chiffré : SUV 40 000 $ Catalogue Négocié à 38 000 $

* **Paramètres :** Prix catalogue `40 000 $`, prix négocié `38 000 $`, apport `2 000 $`, `36` mois, `4,80 %` (`MF = 0,00200`), valeur résiduelle `58 %` du catalogue, taxe mensuelle `7 %`.
* **Capital net financé :** `38 000 − 2 000` = **`36 000,00 $`**.
* **Valeur résiduelle exacte (`58 %` de `40 000 $`) :** **`23 200,00 $`**.
* **Dépréciation mensuelle :** `(36 000 − 23 200) ÷ 36` = **`355,56 $/mois`**.
* **Frais financiers mensuels :** `(36 000 + 23 200) × 0,00200` = **`118,40 $/mois`**.
* **Loyer mensuel TTC (`+7 %` taxe = `33,18 $`) :** **`507,13 $/mois`**.
* **Coût total sur 36 mois (apport compris) :** **`20 256,77 $`** (**loyer lissé : `562,69 $/mois`**).

---

## 2. Comparatif Leasing (36 Mois) vs. Crédit Auto (60 Mois à 6,0 %)

| Indicateur au Mois 36 | Leasing 36 Mois (`4,8 %`) | Crédit Auto 60 Mois (`6,0 %`) | Écart |
| :--- | ---: | ---: | ---: |
| **Mensualité** | **507,13 $** | 747,41 $ | Leasing économise **`240,27 $/mois`** |
| **Décaissement total (36 m)** | 20 256,77 $ | 28 906,62 $ | Trésorerie préservée : `8 649,85 $` |
| **Capital restant dû** | 0,00 $ | 16 863,62 $ | — |
| **Valeur nette détenue** | 0,00 $ | **6 336,38 $** | Équité acheteur |
| **Coût patrimonial net (36 m)** | **20 256,77 $** | 22 570,24 $ | **Leasing économise `2 313,48 $`** |

Comparez l'échéancier complet d'un financement classique sur notre [Calculatrice Prêt Auto](/fr/calculatrices/calculatrice-pret-auto), la [Calculatrice Prêt Auto Neuve](/fr/calculatrices/calculatrice-de-pret-auto-neuve) et [Remise vs. Taux Bas](/fr/calculatrices/calculatrice-remise-en-argent-ou-taux-bas).

---

## 3. Indice Leasingfaktor Européen & Table Money Factor

Sur une offre européenne à **`45 000 €` TTC catalogue**, **`349 €/mois`**, **`2 000 €` de 1er loyer** et **`990 €` de mise à la route** sur `36` mois : le **Leasingfaktor facial vaut `0,78`**, tandis que le **loyer lissé ressort à `432,06 €/mois`** (`15 554 €` au total), donnant un **Leasingfaktor effectif de `0,96` (Bon tarif)**.

| Taux Annuel (TAEG) | Money Factor (`÷ 2 400`) | Leasingfaktor Effectif (`Loyer lissé ÷ Catalogue × 100`) | Appréciation |
| :--- | ---: | :--- | :--- |
| **2,40 %** | `0,00100` | **`< 0,75`** | Excellente affaire |
| **3,60 %** | `0,00150` | **`0,75 – 1,00`** | Bon tarif |
| **4,80 %** | `0,00200` | **`1,00 – 1,30`** | Moyenne du marché |
| **6,00 %** | `0,00250` | **`> 1,30`** | Coûteux — à renégocier |

---

## Calculatrices Auto, Crédit et Budget Associées

- **Financement Véhicules :** [Calculatrice Prêt Auto](/fr/calculatrices/calculatrice-pret-auto) · [Prêt Auto Neuve](/fr/calculatrices/calculatrice-de-pret-auto-neuve) · [Prêt Auto Occasion](/fr/calculatrices/calculatrice-de-pret-auto-d-occasion) · [Prêt Moto](/fr/calculatrices/calculatrice-de-pret-moto) · [Prêt Camping-Car](/fr/calculatrices/calculatrice-de-pret-camping-car) · [Prêt Bateau](/fr/calculatrices/calculateur-pret-bateau) · [Remise vs. Taux Bas](/fr/calculatrices/calculatrice-remise-en-argent-ou-taux-bas)
- **Prêts, Taux & Amortissement :** [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) · [Prêt Personnel](/fr/calculatrices/calculateur-pret-personnel) · [Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel) · [Calculateur TAEG](/fr/calculatrices/calculateur-taeg) · [Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet) · [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) · [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement) · [Calculateur de Dépréciation](/fr/calculatrices/calculateur-amortissement)
- **Fiscalité, Budget & Kilométrage :** [Taxe de Vente](/fr/calculatrices/calculatrice-taxe-de-vente) · [Calculateur de TVA](/fr/calculatrices/calculateur-tva) · [Calculateur de Budget](/fr/calculatrices/calculateur-budget) · [Ratio d'Endettement](/fr/calculatrices/calculateur-ratio-endettement) · [Consolidation de Dettes](/fr/calculatrices/calculateur-de-consolidation-de-dettes) · [Calculatrice de Marge](/fr/calculatrices/calculatrice-de-marge) · [Kilomètres en Miles](/fr/calculatrices/km-en-miles)
