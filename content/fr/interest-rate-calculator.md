---
title: "Calculatrice de Taux d'Intérêt"
metaTitle: "Calculatrice Taux d'Intérêt 2026 — TAEG & TCAC"
description: "Retrouvez le taux nominal et le TAEG d'un prêt à partir de la mensualité, calculez le taux composé requis (TCAC) avec versements mensuels ou convertissez nominal en effectif."
metaDescription: "Calculatrice taux d'intérêt 2026 : retrouvez le taux nominal et TAEG d'un prêt, calculez le TCAC requis avec versements, convertissez nominal/effectif et CSV."
metaKeywords: "calculatrice taux d'interet 2026, calculer taeg pret, taux nominal effectif, tcac requis, rendement annuel compose, regle de 72"
faqs:
  - question: "Comment retrouver le taux d'intérêt nominal et le TAEG d'un prêt à partir de la mensualité ?"
    answer: "Dans l'onglet Taux d'Emprunt, renseignez le capital emprunté, la mensualité annoncée, la durée et les éventuels frais de dossier. L'équation d'amortissement n'ayant pas d'inversion algébrique fermée, notre moteur résout numériquement le taux périodique mensuel par méthode de Newton-Raphson et restitue le taux nominal annuel, le taux effectif annuel et le TAEG frais inclus."
  - question: "Quel est l'impact des frais de dossier sur le TAEG d'un crédit auto ou personnel ?"
    answer: "Pour un prêt de 20 000 € remboursé 390 €/mois sur 60 mois, le coût total des intérêts est exactement de 3 400,00 €, correspondant à un taux nominal de 6,36 % (taux effectif hors frais de 6,55 %). L'ajout de 400 € de frais de dossier abaisse le capital net perçu à 19 600 € et porte le TAEG actuariel réel à 7,45 %."
  - question: "Comment fonctionne la capitalisation semestrielle pour un prêt hypothécaire au Canada ?"
    answer: "La loi fédérale canadienne impose aux prêts hypothécaires à taux fixe une capitalisation semestrielle plutôt que mensuelle. À mensualité identique, le taux nominal canadien se déduit du taux mensuel périodique r_m via i_semi = 2 × ((1 + r_m)^6 − 1). Sélectionnez l'option Semestrielle (Canada) dans l'onglet Emprunt pour retrouver le taux affiché par les banques canadiennes."
  - question: "La calculatrice résout-elle le taux de rendement requis avec des versements mensuels ?"
    answer: "Oui. Dans l'onglet Taux de Placement (TCAC), saisissez votre capital initial, votre objectif final, l'horizon et votre épargne mensuelle. Pour un versement unique, elle applique r = (VF / VA)^(1/n) − 1 ; avec versements mensuels, elle résout le taux de rendement interne périodique exact. Ainsi, passer de 10 000 € + 250 €/mois à 100 000 € en 15 ans exige 6,46 % effectif annuel (6,27 % nominal mensuel)."
  - question: "Quelle est la différence entre le TCAC d'un placement et le TAEG d'un crédit ?"
    answer: "Le TCAC (taux de croissance annuel composé) mesure le rendement géométrique annuel moyen nécessaire pour faire croître une épargne jusqu'à une cible. Le TAEG (Taux Annuel Effectif Global), encadré en France et en Union européenne, mesure le coût global d'un emprunt en intégrant le taux débiteur nominal, les frais de dossier et les garanties obligatoires."
  - question: "Comment intégrer l'inflation et le PFU de 30 % dans le taux brut à viser ?"
    answer: "Pour préserver le pouvoir d'achat face à une inflation annuelle π, appliquez l'équation de Fisher : r_nom = (1 + r_réel) × (1 + π) − 1 (7,18 % réel sous 2 % d'inflation exige 9,32 % nominal). En France, sous le Prélèvement Forfaitaire Unique (PFU de 30 %) prélevé chaque année, un rendement net cible r_net demande un taux brut r_brut = r_net / (1 − 0,30)."
  - question: "Pourquoi une capitalisation mensuelle ou quotidienne produit-elle un taux effectif supérieur au taux nominal ?"
    answer: "Lorsque les intérêts sont capitalisés plusieurs fois par an, ils produisent eux-mêmes des intérêts dès la période suivante. Un taux nominal de 20,00 % capitalisé quotidiennement (m = 365) atteint ainsi un taux effectif annuel exact de 22,13 % (+213 points de base)."
  - question: "Pourquoi des frais fixes sur un crédit à très court terme cachent-ils un taux annualisé extrême ?"
    answer: "Avancer 500 € pendant 14 jours moyennant 75 € de frais fixes coûte 15,00 % en deux semaines. Rapporté à 365/14 = 26,07 cycles par an, cela représente un taux nominal annualisé de 391,07 % et un taux effectif composé de 3 723,66 % en cas de reconduction annuelle."
---

Que vous cherchiez à **vérifier le véritable taux nominal et le TAEG** cachés derrière une offre de crédit auto ou immobilier, à **calculer le taux composé annuel (TCAC)** nécessaire pour atteindre un objectif patrimonial avec ou sans versements mensuels, ou à **convertir un taux nominal en taux effectif annuel**, cette **Calculatrice de Taux d'Intérêt 2026** réunit trois moteurs actuariels dans un seul outil transparent :

1. **Taux d'Emprunt (TAEG) :** Résout le **taux nominal**, le **taux effectif annuel (TEA)** et le **TAEG actuariel frais inclus** à partir du capital, de la mensualité et de la durée (norme mensuelle UE/USA ou semestrielle canadienne), avec **comparatif des durées** et export CSV.
2. **Taux de Placement (TCAC / Épargne) :** Extrait le **taux effectif annuel requis** et le **taux nominal équivalent** selon 6 fréquences de capitalisation, avec versements mensuels optionnels, **ajustement inflation (Fisher)** et **rendement brut avant fiscalité (PFU 30 %)**.
3. **Convertisseur Nominal ↔ Effectif & Frais Fixes :** Convertit tout taux entre capitalisation annuelle, trimestrielle, mensuelle, quotidienne ou continue et expose le taux annualisé réel des crédits à frais fixes.

---

## 1. Retrouver le Taux Nominal et le TAEG d'un Prêt à Partir de la Mensualité

Pour un crédit amortissable à échéances constantes, la mensualité $M$, le capital $P$, le taux mensuel périodique $r_m$ et le nombre de mois $n$ vérifient :

$$M = P \cdot \frac{r_m (1 + r_m)^n}{(1 + r_m)^n - 1}$$

Notre solveur résout $r_m$ par méthode de Newton-Raphson sécurisée (`< 10⁻¹²`) et calcule :

* **Taux nominal mensuel (France / UE / USA) :** $r_{\text{nom}} = 12 \cdot r_m$
* **Taux nominal canadien (capitalisation semestrielle) :** $r_{\text{CA}} = 2 \cdot \left[(1 + r_m)^6 - 1\right]$
* **Taux effectif annuel hors frais :** $\text{TEA} = (1 + r_m)^{12} - 1$
* **TAEG actuariel frais de dossier inclus :** Remplace $P$ par le capital net versé $P_{\text{net}} = P - \text{Frais initiaux}$.

### Exemple Chiffré : Crédit Auto de 20 000 € à 390 €/mois sur 60 Mois

Un concessionnaire vous propose **20 000 €** remboursables en **60 mensualités de 390,00 €**, assortis de **400 € de frais de dossier** :

* **Total versé en échéances :** `390 × 60 = 23 400,00 €` (**`3 400,00 €`** d'intérêts purs, soit `17,0 %` du capital).
* **Taux nominal implicite :** **`6,36 %`** (`0,530 %` par mois).
* **Taux effectif hors frais :** **`6,55 %`**.
* **TAEG actuariel réel (avec 400 € de frais) :** Le capital net perçu tombe à `19 600 €`, ce qui élève le **TAEG réel à `7,45 %`** (`7,20 %` nominal équivalent).

Comparez les échéanciers détaillés et le coût global de vos financements avec notre [Calculateur TAEG](/fr/calculatrices/calculateur-taeg), la [Calculatrice Prêt Auto](/fr/calculatrices/calculatrice-pret-auto) et la [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement).

---

## 2. Calculer le Taux Composé Requis (TCAC) pour un Objectif d'Épargne

Pour déterminer la performance annuelle exigée par un projet patrimonial :

* **Versement unique ($PMT = 0$) :**
  $$r_{\text{eff}} = \left(\frac{VF}{VA}\right)^{\frac{1}{n}} - 1, \qquad r_{\text{nom}, m} = m \left[(1 + r_{\text{eff}})^{\frac{1}{m}} - 1\right]$$
* **Versements mensuels réguliers ($PMT > 0$) :** Résolution numérique de $r_m$ dans :
  $$VF = VA(1 + r_m)^{12n} + PMT \cdot \frac{(1 + r_m)^{12n} - 1}{r_m}$$
* **Correction inflation (Fisher) et fiscalité :**
  $$r_{\text{nom, Fisher}} = (1 + r_{\text{eff}})(1 + \pi) - 1, \qquad r_{\text{brut}} = \frac{r_{\text{eff}}}{1 - \tau}$$

### Exemples Chiffrés Pas à Pas

1. **Doubler 25 000 € en 10 ans (versement unique) :**
   * Rapport $VF / VA = 2{,}00$ → **`7,18 %` effectif annuel** (règle de 72 : `72 / 10 = 7,2 %`).
   * À mi-parcours (année 5), le capital atteint **`35 355,34 €`** (`41,4 %` du gain) ; les 5 dernières années produisent `14 644,66 €` (`58,6 %`).
   * Sous **`2,00 %` d'inflation**, le taux nominal requis grimpe à **`9,32 %`**.
2. **Épargne progressive : 10 000 € + 250 €/mois → 100 000 € en 15 ans :**
   * Total versé de votre poche : **`55 000 €`** ; intérêts à générer : **`45 000 €`** (multiple `×1,82`).
   * **Taux annuel effectif requis :** **`6,46 %`** (`6,27 %` nominal mensuel).

### Matrice de Référence : TCAC Requis Selon l'Horizon et le Multiple

| Horizon | ×1,5 (+50 %) | ×2,0 (Doublement) | ×3,0 (Triplement) | ×4,0 | ×5,0 |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **5 ans** | 8,45 % | 14,87 % | 24,57 % | 31,95 % | 37,97 % |
| **10 ans** | 4,14 % | 7,18 % | 11,61 % | 14,87 % | 17,46 % |
| **15 ans** | 2,74 % | 4,73 % | 7,60 % | 9,68 % | 11,33 % |
| **20 ans** | 2,05 % | 3,53 % | 5,65 % | 7,18 % | 8,38 % |
| **30 ans** | 1,36 % | 2,34 % | 3,73 % | 4,73 % | 5,51 % |

Affinez vos projections patrimoniales avec notre [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), notre [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future) et notre [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement).

---

## 3. Taux Nominal vs. Effectif & Révélateur de Frais Fixes

* **Carte de crédit ou découvert à `20,00 %` nominal journalier (`m = 365`) :** Produit un taux effectif annuel exact de **`22,13 %`** (`+213` points de base).
* **Crédit court terme à frais fixes (`500 €` avancés, `75 €` de frais sur `14` jours) :** Coûte `15,00 %` par quinzaine sur `26,07` cycles/an (`365/14`), soit **`391,07 %` en taux nominal annualisé** et **`3 723,66 %` en taux effectif composé** sur un an.

Si vous remboursez plusieurs crédits renouvelables coûteux, évaluez le coût des paiements minimums via la [Calculatrice de Paiement Minimum Carte de Crédit](/fr/calculatrices/calculatrice-de-paiement-minimum-carte-de-credit) ou simulez un regroupement avec le [Calculateur de Consolidation de Dettes](/fr/calculatrices/calculateur-de-consolidation-de-dettes).

---

## Calculatrices Financières Associées

- **Intérêts & Épargne :** [Calculatrice d'Intérêts](/fr/calculatrices/calculatrice-interets) · [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes) · [Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) · [Épargne Haut Rendement (HYSA)](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement) · [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) · [Compte à Terme (CD)](/fr/calculatrices/calculateur-de-compte-de-depot) · [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations)
- **Crédits & Dettes :** [Calculateur TAEG](/fr/calculatrices/calculateur-taeg) · [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret) · [Calculatrice d'Amortissement](/fr/calculatrices/calculatrice-amortissement) · [Calculatrice Prêt Auto](/fr/calculatrices/calculatrice-pret-auto) · [Prêt Personnel](/fr/calculatrices/calculateur-pret-personnel) · [Consolidation de Dettes](/fr/calculatrices/calculateur-de-consolidation-de-dettes) · [Paiement Minimum Carte](/fr/calculatrices/calculatrice-de-paiement-minimum-carte-de-credit)
- **Immobilier & Placements :** [Calculatrice Hypothécaire](/fr/calculatrices/calculatrice-hypothecaire) · [Amortissement Hypothécaire](/fr/calculatrices/calculateur-amortissement-hypothecaire) · [Remboursement Hypothécaire](/fr/calculatrices/calculateur-remboursement-hypothecaire) · [Hypothèque Canadienne](/fr/calculatrices/calculatrice-hypothecaire-canadienne) · [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) · [Valeur Future](/fr/calculatrices/calculateur-valeur-future) · [Calculatrice TRI](/fr/calculatrices/calculatrice-tri) · [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation)
