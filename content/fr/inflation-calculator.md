---
title: "Calculatrice d'Inflation"
metaTitle: "Calculatrice d'Inflation 2026 — IPC & Pouvoir"
description: "Calculatrice d'Inflation 2026 : coût futur, perte de pouvoir d'achat, IPC historique 1970–2026 (Zone Euro/US/Suisse), taux réel Fisher après PFU et CSV."
metaDescription: "Calculatrice d'Inflation 2026 : coût futur, perte de pouvoir d'achat, IPC historique 1970–2026 (Zone Euro/US/Suisse), taux réel Fisher après PFU et CSV."
faqs:
  - question: "Quelle différence existe entre le coût futur et le pouvoir d'achat équivalent ?"
    answer: "Le coût futur projette le prix qu'un panier actuel atteindra demain sous l'effet de la hausse composée des prix. Le pouvoir d'achat répond à la question inverse : ce que vaudra réellement en euros d'aujourd'hui une somme laissée sans rendement."
  - question: "Que valent 10 000 € de l'an 2000 en 2026 selon l'IPCH de la Zone Euro ?"
    answer: "D'après l'indice harmonisé européen IPCH (76,2 en 2000 contre 131,6 estimé en 2026), 10 000 € de 2000 représentent un pouvoir d'achat équivalent à 17 270,34 € en 2026, soit +72,70 % d'inflation cumulée (2,12 % par an)."
  - question: "Comment la relation de Fisher intègre-t-elle le PFU (30 %) sur les placements ?"
    answer: "La fiscalité frappe les intérêts nominaux avant l'inflation. Avec un rendement brut de 4,00 % taxé au PFU de 30 %, le taux net tombe à 2,80 % : face à 2,80 % d'inflation, le rendement réel net après impôt est exactement nul (0,00 %)."
  - question: "Quel taux brut faut-il pour préserver son pouvoir d'achat après impôts ?"
    answer: "Divisez le taux d'inflation par (1 − taux fiscal). Avec 2,80 % d'inflation et 30 % de PFU, un placement imposable doit rapporter au moins 4,00 % brut pour préserver intégralement le pouvoir d'achat."
  - question: "Comment la règle de 72 estime-t-elle la division par deux du pouvoir d'achat ?"
    answer: "Divisez 72 par le taux d'inflation annuel en pourcentage : à 2 %, le pouvoir d'achat est divisé par deux en ~35–36 ans ; à 3 %, en ~23,4 ans ; et à 5 %, en ~14,2 ans."
  - question: "Quels indices officiels sont intégrés dans le Mode 2 historique ?"
    answer: "Le Mode 2 intègre l'IPCH Zone Euro (1996–2026), le CPI-U américain du BLS (1970–2026), le CPI britannique ONS (1988–2026) et l'IPC suisse OFS (1990–2026)."
  - question: "Pourquoi mon inflation ressentie dépasse-t-elle souvent l'IPC officiel ?"
    answer: "L'IPC reflète le panier moyen national. Si le logement, l'alimentation ou l'énergie pèsent plus lourd dans votre budget mensuel, votre inflation personnelle peut dépasser la moyenne INSEE ou Eurostat."
  - question: "Faut-il additionner les taux d'inflation annuels successifs ?"
    answer: "Non : l'inflation se compose géométriquement. Deux années à 5 % puis 2 % produisent (1,05 × 1,02) − 1 = 7,10 % d'inflation cumulée, et non 7,00 %."
---

L'**inflation composée** rogne silencieusement toute liquidité dormante : même à `2,8 %` par an, un capital de `50 000 €` laissé sans rendement perd un tiers de son pouvoir d'achat en quinze ans. Distinguer capital nominal et pouvoir d'achat réel après impôts est indispensable pour arbitrer livrets, placements et revalorisations salariales.

Cette **Calculatrice d'Inflation 2026** réunit trois modules spécialisés : le **Mode 1** projette coût futur et pouvoir d'achat (vers le futur ou le passé) avec temps exact de doublement et export CSV ; le **Mode 2** exploite les **Indices IPC Historiques (`1970–2026`)** pour la Zone Euro, les États-Unis, le Royaume-Uni et la Suisse ; et le **Mode 3** calcule le **rendement réel net de Fisher après PFU/impôt** ainsi que le **taux brut d'équilibre**.

## Formules de l'inflation composée, de l'IPC et de Fisher après impôt

Projection composée, conversion par indice officiel des prix et taux réel net fiscal s'appuient sur trois relations exactes :

$$C_f = C_0 \cdot (1 + i)^n \qquad\Big|\qquad V_{\text{aj}} = V_0 \cdot \frac{\text{IPC}_{\text{fin}}}{\text{IPC}_{\text{début}}} \qquad\Big|\qquad r_{\text{réel,net}} = \frac{1 + r_{\text{nom}}(1 - \tau)}{1 + i} - 1$$

- **Pouvoir d'achat résiduel :** `C_0 ÷ (1 + i)^n` mesure la valeur en euros constants d'aujourd'hui.
- **Taux brut d'équilibre :** `i ÷ (1 − τ)` indique le rendement brut minimal d'un placement fiscalisé (hors Livret A/PEA) pour neutraliser inflation et impôt (vérifiez vos rendements dans notre [Calculatrice d'Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement) et la [Calculatrice d'Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu)).

## Exemples chiffrés vérifiés (2026)

### Mode 1 : Capital de `50 000 €` face à `2,80 %` d'inflation sur `15` ans
1. **Facteur composé (`1,028^15`):** `1,513201` (**`+51,32 %`** d'inflation cumulée).
2. **Coût futur équivalent :** **`75 660,07 €`**.
3. **Pouvoir d'achat conservé sans rendement :** **`33 042,53 €`** (perte réelle de **`16 957,47 €`**, soit **`−33,91 %`**).

### Mode 2 : IPCH Zone Euro (`10 000 €` de `2000` à `2026`)
Entre `2000` (`76,2`) et `2026` (`131,6` est.), `10 000 €` de l'an 2000 équivalent à **`17 270,34 €`** en `2026` (**`+72,70 %`** cumulé ; **`2,12 %/an`**).

### Mode 3 : Effet du PFU (`30 %`) à `4,00 %` brut face à `2,80 %` d'inflation
- **Rendement réel brut (Fisher) :** `+1,17 %/an`.
- **Taux net après PFU (`30 %`) :** `4,00 % × 0,70 = 2,80 %` → **Rendement réel net = `0,00 %`** (`50 000 €` constants inchangés sur 15 ans ; taux brut d'équilibre = **`4,00 %`**).

## Barème comparatif : évolution de `10 000 €` selon l'inflation

| Taux Annuel (`i`) | Doublement | `10` Ans (Coût / Pouvoir) | `20` Ans (Coût / Pouvoir) | `30` Ans (Coût / Pouvoir) |
| :--- | :---: | :---: | :---: | :---: |
| **`2,0 %` (Cible BCE)** | `35,00 ans` | `12 189,94 €` / `8 203,48 €` | `14 859,47 €` / `6 729,71 €` | `18 113,62 €` / `5 520,71 €` |
| **`3,0 %` (Modéré)** | `23,45 ans` | `13 439,16 €` / `7 440,94 €` | `18 061,11 €` / `5 536,76 €` | `24 272,62 €` / `4 119,87 €` |
| **`5,0 %` (Élevé)** | `14,21 ans` | `16 288,95 €` / `6 139,13 €` | `26 532,98 €` / `3 768,89 €` | `43 219,42 €` / `2 313,77 €` |
| **`8,0 %` (Choc)** | `9,01 ans` | `21 589,25 €` / `4 631,93 €` | `46 609,57 €` / `2 145,48 €` | `100 626,57 €` / `993,77 €` |

## Trois réflexes patrimoniaux face à l'inflation

1. **Indexer vos revenus et votre épargne :** Comparez vos augmentations annuelles à l'IPC grâce à notre [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire) et [Salaire Horaire en Annuel](/fr/calculatrices/calculatrice-de-salaire-horaire-en-annuel).
2. **Privilégier les enveloppes défiscalisées et actifs réels :** Simulez l'effet de la capitalisation sur le long terme avec la [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) et les [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes).
3. **Protéger vos rentes de retraite :** Testez l'érosion d'une pension fixe dans notre [Calculateur de Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente) et la [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite).

## Calculatrices d'épargne, d'investissement et de pouvoir d'achat associées

Approfondissez votre planification financière avec nos outils vérifiés :

- **Épargne, Placements & Capitalisation :** [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), [Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), [Réinvestissement de Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations) et [Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot).
- **Valeur Temps, Devises & Rendements :** [Valeur Future](/fr/calculatrices/calculateur-valeur-future), [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere), [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets), [Taux d'Intérêt](/fr/calculatrices/calculatrice-taux-interet), [Calculatrice TRI](/fr/calculatrices/calculatrice-tri) et [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises).
- **Retraite, Salaire, Budget & Impôts :** [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), [Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente), [Calculateur 401(k)](/fr/calculatrices/calculateur-401k), [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira), [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire), [Salaire Horaire en Annuel](/fr/calculatrices/calculatrice-de-salaire-horaire-en-annuel), [Calculateur de Budget](/fr/calculatrices/calculateur-budget) et [Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu).
