---
title: "Calculateur RMD & FERR (Retrait Minimal)"
metaTitle: "Calculateur RMD 2026 : Tables IRS & FERR"
description: "Calculez votre Distribution Minimale Requise (RMD) 2026 selon les tables IRS III et II (SECURE 2.0) ou le retrait minimal d'un FERR canadien, avec projection à 100 ans et plafond QCD 111 000 $."
metaDescription: "Calculateur RMD & FERR 2026 gratuit : tables IRS III & II (conjoint plus jeune), SECURE 2.0 (73/75 ans), FERR Canada, piège du 1er avril, QCD 111 000 $ et CSV."
metaKeywords: "calculateur rmd 2026, distribution minimale requise irs, retrait minimal ferr canada, table irs uniform lifetime, secure act 2.0 age 73 75, qcd 111000"
faqs:
  - question: "À quel âge débutent les RMD américains (SECURE 2.0) et le FERR canadien en 2026 ?"
    answer: "Aux États-Unis (loi SECURE 2.0), l'âge légal dépend de votre année de naissance : 73 ans pour les personnes nées entre 1951 et 1959 (les natifs de 1953 entament leur premier RMD en 2026) et 75 ans pour celles nées en 1960 ou après. Au Canada, la conversion du REER en FERR est obligatoire au plus tard le 31 décembre de l'année des 71 ans, avec un premier retrait minimal obligatoire à 72 ans."
  - question: "Quel solde sert de base au calcul du RMD ou du retrait minimal FERR ?"
    answer: "L'IRS comme l'ARC (Canada) exigent le solde exact arrêté au 31 décembre de l'année civile précédente (soit le 31 décembre 2025 pour votre obligation 2026). Les fluctuations boursières en cours d'année ne modifient pas le minimum exigible cette année-là."
  - question: "Quand puis-je utiliser la Table II de l'IRS (Conjoint plus jeune) ?"
    answer: "La Table II (Joint Life & Last Survivor) s'applique exclusivement lorsque votre conjoint est l'unique bénéficiaire primaire toute l'année ET qu'il a plus de 10 ans de moins que vous. Pour un titulaire de 74 ans avec conjoint de 60 ans sur 750 000 $, le diviseur passe de 25,5 à 28,8, réduisant le retrait obligatoire de 3 370 $/an."
  - question: "Quelle est la pénalité de l'IRS en cas d'oubli de RMD en 2026 ?"
    answer: "Depuis SECURE 2.0, la pénalité d'accise est de 25 % sur l'insuffisance de retrait (contre 50 % auparavant). Elle tombe à 10 % si vous régularisez rapidement le retrait manquant dans les deux ans en joignant le formulaire IRS 5329."
  - question: "Quel est le plafond 2026 d'une Distribution Caritative Qualifiée (QCD) ?"
    answer: "En 2026, tout détenteur d'un Traditional IRA âgé de 70½ ans ou plus peut transférer directement jusqu'à 111 000 $ par personne (222 000 $ par couple avec IRA distincts) vers un organisme 501(c)(3). Ce transfert acquitte le RMD euro pour euro sans augmenter votre revenu imposable (AGI)."
  - question: "Pourquoi le report du premier RMD au 1er avril est-il souvent un piège fiscal ?"
    answer: "Reporter votre premier RMD jusqu'au 1er avril de l'année suivante vous oblige à encaisser DEUX RMD au cours de la même année fiscale. Sur un portefeuille de 500 000 $ à 73 ans, ce cumul porte le retrait imposable à 39 554 $ et peut coûter +1 429 $ d'impôt supplémentaire par changement de tranche."
  - question: "Les comptes Roth IRA et Roth 401(k) subissent-ils des RMD en 2026 ?"
    answer: "Non. Les Roth IRA ont toujours été exonérés de RMD du vivant du titulaire, et depuis 2024 la loi SECURE 2.0 a définitivement supprimé les RMD en vie sur les plans d'entreprise Roth 401(k) et Roth 403(b)."
  - question: "Peut-on regrouper le RMD d'un 401(k) et celui d'un Traditional IRA ?"
    answer: "Non. Vous pouvez additionner les RMD de plusieurs Traditional IRA et tout prélever sur un seul IRA, mais chaque plan 401(k) doit obligatoirement faire l'objet d'un retrait distinct depuis son propre compte."
---

## Guide Complet 2026 : RMD Américain (IRS SECURE 2.0) & Retrait Minimal FERR (Canada)

Les régimes de retraite à impôt différé — **Traditional IRA**, **401(k)**, **403(b)** aux États-Unis et **FERR** (issu du REER) au Canada — diffèrent l'impôt pendant la phase d'accumulation, mais déclenchent un décaissement annuel obligatoire à la retraite. Aux États-Unis, la loi **SECURE 2.0** fixe cet âge à **`73` ans** (nés en `1951–1959`) ou **`75` ans** (nés en `1960+`), tandis qu'au Canada les retraits minimums d'un **FERR** débutent dès **`72` ans**.

Notre **Calculateur RMD & FERR 2026** intègre les **Tables III et II de la publication 590-B de l'IRS**, le **barème légal FERR de l'ARC (Canada)**, une projection complète jusqu'à **`100` ans**, le plafond **QCD 2026 (`$111,000`)**, le simulateur du **Piège du 1er Avril** et l'optimiseur de **Conversion Roth**.

---

## Formule Officielle du RMD (IRS)

Chaque année, le retrait minimal obligatoire (`RMD_t`) divise le solde du compte au 31 décembre précédent par le facteur d'espérance de vie publié par l'IRS :

$$\text{RMD}_t = \frac{S_{31/12,\, t-1}}{F_{\text{âge}}}$$

- **Table III (Uniform Lifetime) :** Table universelle par défaut (`26,5` à `73` ans, soit `3,77 %`).
- **Table II (Joint Life & Last Survivor) :** Applicable si votre conjoint est unique bénéficiaire primaire et a **plus de 10 ans de moins**, augmentant le diviseur et réduisant l'impôt annuel.
- **FERR Canada (Règlement 7308) :** Pourcentage minimal croissant directement appliqué au solde du 1er janvier (`5,53 %` à `73` ans, `6,82 %` à `80` ans, `11,92 %` à `90` ans, plafonné à `20,00 %` dès `95` ans).

---

## Exemples Chiffrés Vérifiés 2026

### Cas 1 : Comparaison Directe à 73 ans — FERR Canada (`CA$500,000`) vs. IRS Table III (`$500,000`)
- **Canada FERR (`CA$500,000`, taux `5,53 %`, rendement `5,0 %`, impôt `26 %`) :**
  - Retrait minimal obligatoire à `73` ans : **`CA$27,650.00`** (`CA$7,189.00` d'impôt estimé ; **`CA$20,461.00`** nets).
  - À `95` ans : retraits cumulés **`CA$757,897.26`**, solde résiduel **`CA$144,964.01`**.
- **USA IRS Table III (`$500,000`, facteur `26,5` = `3,77 %`, rendement `5,5 %`, impôt `24 %`) :**
  - RMD `2026` à `73` ans : **`$18,867.92`** (`$4,528.30` d'impôt ; **`$14,339.62`** nets ; solde fin d'année **`$507,594.34`**).
  - Piège du 1er avril : différer la 1re année cumule **`$39,554.20`** en année 2, coûtant **`+$1,428.52`** d'impôt supplémentaire en cas de saut de tranche (`+6 %`).

### Cas 2 : USA Table II (Conjoint de 60 ans) + Don QCD `$10,000` (`$750,000`, Titulaire 74 ans)
- **Facteur Table II (`74 / 60`) :** **`28,8`** (`3,47 %`) au lieu de `25,5` en Table III.
- **RMD 2026 :** **`$26,041.67`** — soit **`$3,370.10/an`** de retrait forcé en moins qu'avec la Table III (`$29,411.76`).
- **Don QCD (`$10,000` sur le plafond 2026 de `$111,000`) :** Ramène la base imposable à **`$16,041.67`**, économisant **`$2,400.00`** d'impôt immédiat.

---

## Tableau de Référence 2026 : Table III IRS vs. Barème FERR Canada

| Âge | Facteur IRS (Table III) | Taux RMD IRS | RMD USA (`$500k`) | Taux FERR (Canada) | Retrait FERR (`CA$500k`) |
| :---: | :---: | :---: | ---: | :---: | ---: |
| **73 ans** | `26,5` | `3,77 %` | `$18,867.92` | `5,53 %` | `CA$27,650.00` |
| **74 ans** | `25,5` | `3,92 %` | `$19,607.84` | `5,67 %` | `CA$28,350.00` |
| **75 ans** | `24,6` | `4,07 %` | `$20,325.20` | `5,82 %` | `CA$29,100.00` |
| **80 ans** | `20,2` | `4,95 %` | `$24,752.48` | `6,82 %` | `CA$34,100.00` |
| **85 ans** | `16,0` | `6,25 %` | `$31,250.00` | `8,51 %` | `CA$42,550.00` |
| **90 ans** | `12,2` | `8,20 %` | `$40,983.61` | `11,92 %` | `CA$59,600.00` |
| **95 ans** | `8,9` | `11,24 %` | `$56,179.78` | `20,00 %` | `CA$100,000.00` |

---

## 3 Leviers pour Optimiser Vos Retraits Obligatoires

1. **Conversions Roth Progressives (60–72 ans) :** Convertir `$40,000/an` pendant `5` ans (`$200,000`) à `18 %` plutôt que subir `24 %` plus tard réduit les RMD cumulés de **`$292,493.62`** pour un gain fiscal net de **`+$34,198.47`**.
2. **Don Caritatif QCD (jusqu'à `$111,000` en 2026) :** Réduit l'AGI imposable tout en remplissant intégralement l'obligation RMD.
3. **Conventions Fiscales Transfrontalières :** Pour les résidents français ou européens détenant un 401(k)/IRA américain, vérifiez l'article `18` de la convention fiscale bilatérale et mettez à jour le formulaire **W-8BEN** avant le premier retrait.

---

## Calculatrices Associées : Retraite, Fiscalité & Épargne

- **Retraite et Rentes :** [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), [Calculateur 401(k)](/fr/calculatrices/calculateur-401k), [Calculateur Roth IRA](/fr/calculatrices/calculatrice-roth-ira), [Calculateur de Rente](/fr/calculatrices/calculateur-rente), [Calculateur de Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente), [Calculateur de Sécurité Sociale](/fr/calculatrices/calculateur-de-securite-sociale)
- **Impôts et Succession :** [Calculatrice d'Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu), [Calculateur d'Impôt Mariage & PACS](/fr/calculatrices/calculateur-impot-mariage), [Calculateur de Droits de Succession](/fr/calculatrices/calculateur-droits-de-succession)
- **Investissement et Rendement :** [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), [Fonds Communs de Placement](/fr/calculatrices/calculateur-fonds-communs), [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations), [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr)
- **Épargne, Inflation & Patrimoine :** [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), [Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation), [Valeur Future](/fr/calculatrices/calculateur-valeur-future), [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), [Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net), [Calculateur de Budget](/fr/calculatrices/calculateur-budget)
