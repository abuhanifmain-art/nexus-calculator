---
title: "Calculateur d'Amortissement Comptable & Fiscal — 2026"
metaTitle: "Calculateur Amortissement 2026 : Linéaire & VNC"
description: "Simulez vos amortissements 2026 : linéaire, dégressif CGI (1,25/1,75/2,25) avec bascule automatique, prorata temporis, VNC, VAN bouclier IS et CSV."
metaDescription: "Simulez vos amortissements 2026 : linéaire, dégressif CGI (1,25/1,75/2,25) avec bascule automatique, prorata temporis, VNC, VAN bouclier IS et CSV."
metaKeywords: "calculateur amortissement 2026, amortissement lineaire degressif cgi 39a, tableau amortissement vnc, prorata temporis, bascule lineaire"
lastUpdated: "2026-12-25"
faqs:
  - question: "Quelle est la formule exacte de l'amortissement linéaire, dégressif CGI et de la VAN fiscale ?"
    answer: "L'amortissement linéaire divise (Coût HT moins Valeur Résiduelle) par la durée d'usage. L'amortissement dégressif français (CGI Art. 39 A) applique (Coefficient / Durée) à la VNC de début d'exercice puis bascule automatiquement en linéaire dès que le taux linéaire restant devient supérieur. La VAN du bouclier fiscal actualise chaque économie d'IS (Dotation fois Taux IS) au taux d'actualisation."
  - question: "Quels sont les coefficients officiels de l'amortissement dégressif en France en 2026 ?"
    answer: "Selon l'article 39 A du Code Général des Impôts (CGI), les coefficients multiplicateurs applicables aux biens d'équipement neufs sont de 1,25 pour une durée de 3 ou 4 ans, 1,75 pour 5 ou 6 ans, et 2,25 au-delà de 6 ans."
  - question: "Comment fonctionne la bascule automatique du dégressif vers le linéaire ?"
    answer: "Chaque année, l'entreprise compare le taux dégressif fixe au taux linéaire sur les années restantes (100% / années restantes). Sur un bien de 50 000 € amorti sur 5 ans (taux dégressif 35% = 20% fois 1,75), la bascule s'opère exactement en Année 4 (50% linéaire > 35%), soldant la VNC à 0,00 € en Année 5."
  - question: "Comment calculer le prorata temporis pour un achat en cours d'exercice ?"
    answer: "En sélectionnant votre mois d'acquisition (1 à 12), la première annuité est proratisée sur (13 moins mois d'achat) / 12 mois, et le reliquat de mois est reporté sur l'exercice N+1 afin d'amortir 100% de la base."
  - question: "Quel avantage de trésorerie (VAN) procure le dégressif par rapport au linéaire ?"
    answer: "Sur un matériel de 50 000 € amorti sur 5 ans (IS à 25%, actualisation 6%), l'amortissement dégressif CGI fait passer la dotation de l'An 1 de 10 000 € à 17 500 € (+1 875 € d'économie d'IS immédiate) et porte la VAN du bouclier fiscal de 10 531 € à 10 852 €."
  - question: "Quels biens sont éligibles à l'amortissement dégressif fiscal en France ?"
    answer: "Sont éligibles les biens d'équipement acquis neufs d'une durée d'utilisation d'au moins 3 ans : matériels industriels, machines de manutention, équipements informatiques et bureautiques, installations de sécurité ou de stockage. Les véhicules de tourisme et biens d'occasion en sont exclus."
  - question: "Quand utiliser l'amortissement par unités d'œuvre (PCG) ?"
    answer: "Le Plan Comptable Général privilégie les unités d'œuvre (heures machine, kilomètres, pièces produites) dès que la consommation réelle des avantages économiques dépend directement du niveau d'activité plutôt que du temps écoulé."
  - question: "Quelle est la différence entre amortissement comptable et amortissement dérogatoire ?"
    answer: "Si l'entreprise retient le linéaire en comptabilité mais applique le dégressif fiscalement, l'excédent d'amortissement fiscal constitue une provision réglementée appelée amortissement dérogatoire, permettant de capter l'économie d'IS dès les premières années."
---

## Comment fonctionne le Calculateur d'Amortissement 2026

L'**amortissement d'une immobilisation** traduit la perte de valeur économique d'un actif (machine, parc informatique, véhicule, bâtiment) tout en réduisant votre résultat imposable à l'Impôt sur les Sociétés (`25%` taux normal en France).

Ce **Calculateur d'Amortissement 2026** gère nativement le **prorata temporis**, l'**amortissement dégressif officiel CGI Art. 39 A (`1,25 / 1,75 / 2,25`) avec bascule automatique en linéaire**, le calcul de la **VNC (Valeur Nette Comptable)**, la **VAN du bouclier fiscal IS** et l'export comptable CSV.

### Formule Linéaire, Dégressif CGI Art. 39 A et VAN du Bouclier Fiscal

Pour un coût d'acquisition HT `C`, une valeur résiduelle `S`, une durée `L`, un coefficient dégressif `c_CGI` (`1,25 / 1,75 / 2,25`), un taux d'IS `tau` et un taux d'actualisation `k` :

$$D_{\text{lin}} = \frac{C - S}{L}, \qquad D_{\text{dég},t} = \max\!\left(\frac{c_{\text{CGI}}}{L}\,\text{VNC}_{t-1},\;\frac{\text{VNC}_{t-1}}{L - t + 1}\right), \qquad \text{VAN}_{\text{IS}} = \sum_{t=1}^{N} \frac{\tau\,D_t}{(1 + k)^t}$$

Intégrez vos dotations dans vos plans de financement grâce à notre [Calculatrice TRI](/fr/calculatrices/calculatrice-tri), [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle) et [Calculateur Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel).

---

## Exemple Chiffré France 2026 (`50 000 €` HT sur 5 Ans — Coeff. `1,75`)

Sur notre **scénario France 2026 par défaut** — matériel neuf de `50 000 €` HT, durée d'usage `5` ans (`20%` linéaire × `1,75` = **`35,0%` dégressif CGI**), achat en janvier, IS à `25%` et taux d'actualisation `6,0%` — voici le plan d'amortissement dégressif avec bascule automatique :

| Année | VNC Début | Taux Appliqué | Dotation Annuelle | Amort. Cumulé | VNC Fin | Économie IS (`25%`) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **An 1** | `50 000,00 €` | `35,0%` Dégressif | **`17 500,00 €`** | `17 500,00 €` | `32 500,00 €` | **`4 375,00 €`** |
| **An 2** | `32 500,00 €` | `35,0%` Dégressif | `11 375,00 €` | `28 875,00 €` | `21 125,00 €` | `2 843,75 €` |
| **An 3** | `21 125,00 €` | `35,0%` Dégressif | `7 393,75 €` | `36 268,75 €` | `13 731,25 €` | `1 848,44 €` |
| **An 4** | `13 731,25 €` | **`50,0%` Bascule Lin.** | **`6 865,63 €`** | `43 134,38 €` | `6 865,63 €` | `1 716,41 €` |
| **An 5** | `6 865,63 €` | `100%` Linéaire | `6 865,63 €` | `50 000,00 €` | **`0,00 €`** | `1 716,41 €` |

### Comparatif de 4 Méthodes et VAN Fiscale (`50 000 €`, 5 Ans, IS `25%`, WACC `6%`)

| Méthode | Dotation An 1 | 3 Premiers Ans | VAN Bouclier IS | Année Bascule |
| :--- | :---: | :---: | :---: | :---: |
| **Linéaire (`20%`)** | `10 000 €` | `30 000 €` | `10 531 €` | Aucune |
| **Dégressif CGI France (`35%`)** | **`17 500 €`** | **`36 269 €`** | **`10 852 €`** | **An `4`** |
| **Somme des Années (SYD)** | `16 667 €` | `40 000 €` | `10 939 €` | Aucune |
| **Double Dégressif (`40%`)** | `20 000 €` | `39 200 €` | `10 976 €` | An `4` |

Comparez achat amortissable et crédit-bail sur notre [Calculatrice de Location / Leasing](/fr/calculatrices/calculatrice-de-location), vérifiez la TVA avec le [Calculateur TVA](/fr/calculatrices/calculateur-tva) et votre rentabilité via le [Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite).

---

## Calculatrices Connexes Gestion d'Entreprise & Fiscalité

- **Finance d'Entreprise :** [Prêt Professionnel](/fr/calculatrices/calculateur-pret-professionnel), [Seuil de Rentabilité](/fr/calculatrices/calculateur-de-seuil-de-rentabilite), [Calculatrice de Marge](/fr/calculatrices/calculatrice-de-marge), [Calculatrice TRI](/fr/calculatrices/calculatrice-tri), [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere)
- **Fiscalité :** [Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu), [Calculateur TVA](/fr/calculatrices/calculateur-tva), [Taxe de Vente](/fr/calculatrices/calculatrice-taxe-de-vente)
- **Actualisation & Capital :** [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), [Valeur Future](/fr/calculatrices/calculateur-valeur-future), [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Investissement](/fr/calculatrices/calculatrice-investissement), [Inflation](/fr/calculatrices/calculatrice-inflation), [Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net)
- **Véhicules, Leasing & Immobilier :** [Location / Leasing](/fr/calculatrices/calculatrice-de-location), [Prêt Auto](/fr/calculatrices/calculatrice-pret-auto), [Auto d'Occasion](/fr/calculatrices/calculatrice-de-pret-auto-d-occasion), [Calculatrice Immobilier](/fr/calculatrices/calculatrice-immobilier), [Propriété Locative](/fr/calculatrices/calculateur-propriete-locative), [Taux de Capitalisation](/fr/calculatrices/calculateur-de-taux-de-capitalisation), [Amortissement Emprunt](/fr/calculatrices/calculatrice-amortissement), [Calculatrice de Prêt](/fr/calculatrices/calculatrice-de-pret)

---

## Foire Aux Questions

### Quelle est la formule exacte de l'amortissement linéaire, dégressif CGI et de la VAN fiscale ?
L'amortissement linéaire divise `(Coût HT - Valeur Résiduelle) / Durée`. L'amortissement dégressif français (CGI Art. 39 A) applique `(Coefficient / Durée)` à la VNC de début d'exercice puis bascule automatiquement en linéaire dès que le taux linéaire restant devient supérieur. La VAN du bouclier fiscal actualise chaque économie d'IS `(Dotation × Taux IS)` au taux d'actualisation.

### Quels sont les coefficients officiels de l'amortissement dégressif en France en 2026 ?
Selon l'article 39 A du Code Général des Impôts (CGI), les coefficients multiplicateurs applicables aux biens d'équipement neufs sont de **`1,25`** pour une durée de `3` ou `4` ans, **`1,75`** pour `5` ou `6` ans, et **`2,25`** au-delà de `6` ans.

### Comment fonctionne la bascule automatique du dégressif vers le linéaire ?
Chaque année, l'entreprise compare le taux dégressif fixe au taux linéaire sur les années restantes (`100% / années restantes`). Sur un bien de `50 000 €` amorti sur `5` ans (taux dégressif `35% = 20% × 1,75`), la bascule s'opère exactement en **Année `4`** (`50%` linéaire > `35%`), soldant la VNC à `0,00 €` en Année `5`.

### Comment calculer le prorata temporis pour un achat en cours d'exercice ?
En sélectionnant votre mois d'acquisition (`1` à `12`), la première annuité est proratisée sur `(13 - mois d'achat) / 12` mois, et le reliquat de mois est reporté sur l'exercice `N+1` afin d'amortir `100%` de la base.

### Quel avantage de trésorerie (VAN) procure le dégressif par rapport au linéaire ?
Sur un matériel de `50 000 €` amorti sur `5` ans (IS à `25%`, actualisation `6%`), l'amortissement dégressif CGI fait passer la dotation de l'An 1 de `10 000 €` à **`17 500 €`** (`+1 875 €` d'économie d'IS immédiate) et porte la VAN du bouclier fiscal de `10 531 €` à **`10 852 €`**.

### Quels biens sont éligibles à l'amortissement dégressif fiscal en France ?
Sont éligibles les biens d'équipement acquis neufs d'une durée d'utilisation d'au moins `3` ans : matériels industriels, machines de manutention, équipements informatiques et bureautiques, installations de sécurité ou de stockage. Les véhicules de tourisme et biens d'occasion en sont exclus.

### Quand utiliser l'amortissement par unités d'œuvre (PCG) ?
Le Plan Comptable Général privilégie les unités d'œuvre (heures machine, kilomètres, pièces produites) dès que la consommation réelle des avantages économiques dépend directement du niveau d'activité plutôt que du temps écoulé.

### Quelle est la différence entre amortissement comptable et amortissement dérogatoire ?
Si l'entreprise retient le linéaire en comptabilité mais applique le dégressif fiscalement, l'excédent d'amortissement fiscal constitue une provision réglementée appelée amortissement dérogatoire, permettant de capter l'économie d'IS dès les premières années.
