---
title: "Calculateur TAEG & APR"
description: "Calculez le TAEG réglementaire (Code de la consommation) et l'APR nominal en intégrant frais de dossier, garantie, assurance emprunteur mensuelle, revente anticipée et comparatif Offre A vs B."
metaTitle: "Calculateur TAEG & APR 2026 — Taux Réel Crédit"
metaDescription: "Calculateur TAEG 2026 : simulez TAEG officiel et APR avec frais de dossier, garantie, assurance emprunteur, revente anticipée, Offre A vs B & CSV."
faqs:
  - question: "Quelle est la différence entre le taux nominal débiteur et le TAEG ?"
    answer: "Le taux nominal sert uniquement à calculer les intérêts mensuels sur le capital emprunté. Le TAEG (Taux Annuel Effectif Global, régi par le Code de la consommation) agrège les intérêts, les frais de dossier, les frais de garantie (caution/hypothèque), les frais de courtage et l'assurance emprunteur obligatoire en un seul taux annuel comparable."
  - question: "En quoi le TAEG européen diffère-t-il de l'APR américain ?"
    answer: "Les deux méthodes résolvent exactement le même taux actuariel mensuel (`r_m`) égalisant le capital net perçu et la valeur actuelle des mensualités. L'APR américain utilise une méthode proportionnelle (`r_m × 12`), tandis que le TAEG français et européen utilise la méthode équivalente composée (`(1 + r_m)^12 - 1`)."
  - question: "Comment le TAEG sert-il de plafond légal face au taux d'usure de la Banque de France ?"
    answer: "En France, une banque n'a légalement pas le droit d'accorder un crédit dont le TAEG dépasse le taux d'usure publié trimestriellement par la Banque de France pour la catégorie et la durée du prêt concerné — frais de garantie et assurance emprunteur inclus."
  - question: "Un crédit à 0 % avec frais de dossier a-t-il vraiment un TAEG nul ?"
    answer: "Non. Emprunter 20 000 € sur 36 mois à 0,00 % nominal (555,56 €/mois) avec 1 000 € de frais de dossier retenus au départ ramène le capital net à 19 000 €, ce qui génère un TAEG réel de 3,411 % (APR nominal de 3,359 %)."
  - question: "Pourquoi comparer deux offres de prêt selon la durée de détention prévue ?"
    answer: "Sur 220 000 € sur 20 ans, une Offre A à 3,60 % avec 3 200 € de frais et 55 €/mois d'assurance (TAEG 4,331 %) coûte moins cher à terme qu'une Offre B à 3,95 % avec 1 000 € de frais et 35 €/mois d'assurance (TAEG 4,389 %) — mais seulement après le 54e mois (4,5 ans)."
  - question: "Intégrer les frais de dossier et de garantie au prêt modifie-t-il le TAEG ?"
    answer: "Intégrer 3 200 € de frais dans le capital emprunté sur 220 000 € à 3,60 % porte la mensualité de 1 342,25 € à 1 360,97 €, tout en conservant un TAEG quasi identique (4,322 % vs 4,331 %) car les frais financés génèrent eux-mêmes des intérêts."
  - question: "Comment convertir un taux nominal annuel (APR) de 24 % en taux effectif annuel ?"
    answer: "Un taux nominal de 24,000 % capitalisé mensuellement (`m = 12`) correspond à un taux effectif annuel de 26,824 %. En capitalisation journalière (`m = 365`, fréquente sur les cartes bancaires US), le taux effectif grimpe à 27,115 %."
  - question: "Quels frais doivent obligatoirement figurer dans le calcul du TAEG en France ?"
    answer: "L'article L314-1 du Code de la consommation inclut les intérêts, frais de dossier, frais de garantie (caution Crédit Logement, hypothèque ou PPD), honoraires de courtier, ouverture de compte imposée et assurance emprunteur exigée par le prêteur. Les frais de notaire d'acquisition du bien en sont exclus."
---

Un taux nominal attractif affiché sur une simulation bancaire masque souvent l'essentiel du coût réel d'un emprunt : frais de dossier, caution bancaire ou hypothèque, honoraires de courtage et **assurance emprunteur mensuelle**. En France et dans l'Union européenne, le **TAEG (Taux Annuel Effectif Global)** constitue l'unique référence légale permettant à la fois de comparer objectivement deux offres sur la fiche **FISE** et de vérifier le respect du **taux d'usure** publié par la Banque de France.

Notre **Calculateur TAEG & APR 2026** utilise un algorithme actuariel par bissection bornée (fiable même à `0 %` nominal) pour afficher simultanément le **TAEG composé européen** et l'**APR nominal américain**, tracer la **courbe du TAEG réel en cas de revente anticipée**, arbitrer **Offre A vs Offre B** au mois près et convertir **Taux Nominal ↔ TAEG / APY**. Croisez vos résultats avec la [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) et le [Calculateur de Rachat de Crédit Immobilier](/fr/calculatrices/calculateur-de-rachat-de-credit-immobilier).

## Formule Actuarielle du TAEG (Code de la Consommation) & APR

À partir du capital net réellement mis à disposition `P_net`, de la mensualité globale `M` (échéance + assurance emprunteur obligatoire) et du capital restant dû `B_H` en cas de solde anticipé au mois `H`, notre moteur résout le taux actuariel mensuel exact `r_m` :

$$
P_{\text{net}} = \sum_{t=1}^{H} \frac{M}{(1 + r_m)^t} + \frac{B_H}{(1 + r_m)^H}, \qquad \text{TAEG} = (1 + r_m)^{12} - 1, \qquad \text{APR}_{\text{US}} = 12 r_m
$$

- **Méthode Équivalente (TAEG) vs Proportionnelle (APR) :** Même avec `0 €` de frais et sans assurance, un crédit à `3,60 %` nominal affiche un **TAEG de `3,660 %`** en raison de la capitalisation mensuelle (`(1 + 0,036/12)^12 - 1`). Comparez taux nominal et intérêts composés sur la [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet).
- **Poids de l'Assurance Emprunteur :** Sur un prêt immobilier de 20 ans, une assurance à `55 €/mois` représente `13 200 €` cumulés et majore le TAEG d'environ `+0,52` point à elle seule — d'où l'intérêt majeur de la délégation d'assurance (Loi Lemoine).

## Exemple Chiffré 2026 : Prêt Immobilier `220 000 €` (`3,60 %` vs `3,95 %`)

Comparons deux propositions immobilières de **`220 000 €`** sur **20 ans (`240` mois)** pour une durée de détention prévue de **7 ans** :

1. **Offre A (`3,60 %`, `3 200 €` dossier/garantie + `55 €/mois` assurance) :** La mensualité totale atteint **`1 342,25 €`**, le capital net perçu est **`216 800 €`**, les intérêts totalisent **`88 938,85 €`** et les frais + assurances s'élèvent à **`16 400 €`** (coût total **`105 338,85 €`**). Le **TAEG réglementaire s'établit à `4,331 %`** (APR nominal `4,248 %`, `+65` points de base au-dessus du taux nominal).
2. **Offre B (`3,95 %`, `1 000 €` frais réduits + `35 €/mois` assurance déléguée) :** La mensualité ressort à **`1 362,37 €`**, le **TAEG atteint `4,389 %`** et le coût total grimpe à **`107 968 €`**.
3. **Seuil de Rentabilité (Point Mort) :** L'Offre A absorbe ses `2 200 €` de frais initiaux supplémentaires au **54e mois** (`4,5` ans). Si vous conservez le bien 7 ans ou plus, l'Offre A l'emporte ; si vous revendez sous 4 ans, l'Offre B limite votre coût réel.
4. **Piège du Crédit `0 %` avec Frais (`20 000 €` / 36 mois + `1 000 €` dossier) :** Mensualité **`555,56 €`**, mais **TAEG réel de `3,411 %`** (`3,359 %` APR).

## Benchmarks Comparatifs TAEG, TAE, PAngV & APR

| Scénario de Crédit | Taux Nominal / Durée | Frais Init. / Mens. | Mensualité | APR Nominal | TAEG / TAE / PAngV | Taux Réel Horizon |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **FR Immobilier (`220k €`)** | 3,60 % / 20 ans | `3 200 €` / `55 €` | `1 342,25 €` | 4,248 % | **4,331 % (TAEG)** | 4,298 % (7a TAEG) |
| **Crédit 0 % (`20k €`)** | 0,00 % / 36 mois | `1 000 €` / `0 €` | `555,56 €` | 3,359 % | **3,411 % (TAEG)** | 3,411 % (3a TAEG) |
| **ES Hipoteca (`200k €`)** | 3,50 % / 20 ans | `4 000 €` / `35 €` | `1 194,92 €` | 4,070 % | **4,146 % (TAE)** | 4,194 % (7a TAE) |
| **DE Darlehen (`100k €`)** | 5,00 % / 10 ans | `2 500 €` / `0 €` | `1 060,66 €` | 5,552 % | **5,696 % (PAngV)** | 5,869 % (5a PAngV) |
| **US Mortgage (`$300k`)** | 6,25 % / 30 ans | `$6,500` / `$0` | `$1,847.15` | **6,459 %** | 6,653 % | 6,655 % (7a APR) |

## Conseils Pratiques & Avertissement

- **Optimisez votre TAEG grâce à la Loi Lemoine :** En substituant une assurance emprunteur groupe (`55 €/mois`) par une délégation externe (`35 €/mois`), vous abaissez instantanément votre TAEG sans changer de banque ni payer de frais de dossier.
- **Surveillez les Crédits Renouvelables :** Un taux nominal de `24,000 %` capitalisé mensuellement produit **`26,824 %`** de taux effectif (`27,115 %` en journalier) — simulez un plan de désendettement avec le [Calculateur de Remboursement de Cartes de Crédit](/fr/calculatrices/remboursement-cartes-de-credit) ou le [Calculateur de Consolidation de Dettes](/fr/calculatrices/calculateur-de-consolidation-de-dettes).
- **Avertissement :** Ces calculs appliquent les équations actuarielles officielles (Directive Crédit UE / CFPB Reg Z) à titre indicatif et ne remplacent pas la Fiche d'Information Standardisée Européenne (FISE) de votre banque.

## Foire Aux Questions

### Quelle est la différence entre le taux nominal débiteur et le TAEG ?
Le taux nominal sert uniquement à calculer les intérêts mensuels sur le capital emprunté. Le TAEG (Taux Annuel Effectif Global, régi par le Code de la consommation) agrège les intérêts, les frais de dossier, les frais de garantie (caution/hypothèque), les frais de courtage et l'assurance emprunteur obligatoire en un seul taux annuel comparable.

### En quoi le TAEG européen diffère-t-il de l'APR américain ?
Les deux méthodes résolvent exactement le même taux actuariel mensuel (`r_m`) égalisant le capital net perçu et la valeur actuelle des mensualités. L'APR américain utilise une méthode proportionnelle (`r_m × 12`), tandis que le TAEG français et européen utilise la méthode équivalente composée (`(1 + r_m)^12 - 1`).

### Comment le TAEG sert-il de plafond légal face au taux d'usure de la Banque de France ?
En France, une banque n'a légalement pas le droit d'accorder un crédit dont le TAEG dépasse le taux d'usure publié trimestriellement par la Banque de France pour la catégorie et la durée du prêt concerné — frais de garantie et assurance emprunteur inclus.

### Un crédit à 0 % avec frais de dossier a-t-il vraiment un TAEG nul ?
Non. Emprunter 20 000 € sur 36 mois à 0,00 % nominal (555,56 €/mois) avec 1 000 € de frais de dossier retenus au départ ramène le capital net à 19 000 €, ce qui génère un TAEG réel de 3,411 % (APR nominal de 3,359 %).

### Pourquoi comparer deux offres de prêt selon la durée de détention prévue ?
Sur 220 000 € sur 20 ans, une Offre A à 3,60 % avec 3 200 € de frais et 55 €/mois d'assurance (TAEG 4,331 %) coûte moins cher à terme qu'une Offre B à 3,95 % avec 1 000 € de frais et 35 €/mois d'assurance (TAEG 4,389 %) — mais seulement après le 54e mois (4,5 ans).

### Intégrer les frais de dossier et de garantie au prêt modifie-t-il le TAEG ?
Intégrer 3 200 € de frais dans le capital emprunté sur 220 000 € à 3,60 % porte la mensualité de 1 342,25 € à 1 360,97 €, tout en conservant un TAEG quasi identique (4,322 % vs 4,331 %) car les frais financés génèrent eux-mêmes des intérêts.

### Comment convertir un taux nominal annuel (APR) de 24 % en taux effectif annuel ?
Un taux nominal de 24,000 % capitalisé mensuellement (`m = 12`) correspond à un taux effectif annuel de 26,824 %. En capitalisation journalière (`m = 365`, fréquente sur les cartes bancaires US), le taux effectif grimpe à 27,115 %.

### Quels frais doivent obligatoirement figurer dans le calcul du TAEG en France ?
L'article L314-1 du Code de la consommation inclut les intérêts, frais de dossier, frais de garantie (caution Crédit Logement, hypothèque ou PPD), honoraires de courtier, ouverture de compte imposée et assurance emprunteur exigée par le prêteur. Les frais de notaire d'acquisition du bien en sont exclus.

## Calculateurs de Crédits, Taux et Immobilier Associés

Comparez vos financements, tableaux d'amortissement et taux effectifs grâce à nos outils complémentaires :

- **Taux et Calculs Financiers :** [Calculatrice de Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet), [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets), [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) et [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere).
- **Crédits Conso, Auto et Pro :** [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret), [Calculateur de Prêt Personnel](/fr/calculatrices/calculateur-pret-personnel), [Calculatrice de Prêt Auto](/fr/calculatrices/calculatrice-pret-auto), [Calculatrice de Prêt Auto d'Occasion](/fr/calculatrices/calculatrice-de-pret-auto-d-occasion), [Calculateur de Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel), [Calculatrice de Prêt Étudiant](/fr/calculatrices/calculatrice-pret-etudiant), [Calculatrice de Paiement](/fr/calculatrices/calculatrice-de-paiement), [Calculatrice de Location](/fr/calculatrices/calculatrice-de-location), [Calculateur de Consolidation de Dettes](/fr/calculatrices/calculateur-de-consolidation-de-dettes) et [Calculateur de Remboursement de Cartes de Crédit](/fr/calculatrices/remboursement-cartes-de-credit).
- **Immobilier et Amortissement :** [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire), [Calculatrice Hypothécaire 30 Ans](/fr/calculatrices/calculatrice-hypothecaire-30-ans), [Calculatrice Hypothécaire 15 Ans](/fr/calculatrices/calculatrice-hypothecaire-15-ans), [Calculateur de Rachat de Crédit Immobilier](/fr/calculatrices/calculateur-de-rachat-de-credit-immobilier), [Calculateur d'Amortissement Hypothécaire](/fr/calculatrices/calculateur-amortissement-hypothecaire), [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) et [Calculateur HELOC](/fr/calculatrices/calculateur-heloc).
