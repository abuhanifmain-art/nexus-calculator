---
slug: tip-calculator
title: "Calculateur de Pourboire (2026) : Hors Taxes, Partage & Arrondi Exact"
metaTitle: "Calculateur de Pourboire 2026 — Taxes & Partage"
metaDescription: "Calculez un pourboire 2026 avant ou après taxes (10%, 15%, 18%, 20%), partagez l'addition par convive selon sa commande et copiez le récapitulatif."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "Faut-il calculer le pourboire avant taxes (HT) ou après taxes (TTC) ?"
    answer: "L'usage — et la loi au Québec — impose de calculer le pourboire sur le sous-total hors taxes (avant TPS/TVQ ou taxe de vente). Sur un repas américain de 120,00 USD avec 8,875 % de taxe (10,65 USD), 20 % avant taxes donnent 24,00 USD (total 154,65 USD), contre 26,13 USD après taxes (+2,13 USD payés en trop)."
  - question: "Comment partager équitablement une addition quand les commandes sont inégales ?"
    answer: "Additionnez les plats propres à chaque convive et sa part égale des entrées partagées, puis répartissez taxes et pourboire au prorata exact. Sur 112,00 USD (Alex 42, Sam 28, Jordan 18 + 24 partagés) avec 8,5 % de taxe et 20 % de pourboire (143,92 USD total), Alex doit 64,25 USD, Sam 46,26 USD et Jordan 33,41 USD au centime près."
  - question: "Comment calculer un pourboire lorsqu'un bon de réduction s'applique ?"
    answer: "L'étiquette calcule la taxe sur le sous-total remisé, mais maintient le pourboire sur le montant initial avant remise afin de rémunérer le service complet. Sur 200,00 USD avec 20,00 USD de réduction, la taxe porte sur 180,00 USD tandis que 15 % de pourboire restent calculés sur 200,00 USD (30,00 USD)."
  - question: "Quand l'alerte de double pourboire (frais de service inclus) se déclenche-t-elle ?"
    answer: "De nombreux restaurants facturent automatiquement 18 %–20 % pour les groupes (ou 12,5 % au Royaume-Uni) tout en proposant encore un pourboire sur le terminal. L'outil déclenche une alerte dès que des frais de service >= 10 % se cumulent avec un pourboire >= 10 %."
  - question: "Comment extraire la TVA sur une addition européenne TTC avant de calculer le pourboire ?"
    answer: "Sur une note TTC de 100,00 EUR incluant 19 % de TVA, le montant hors taxes vaut 100 / 1,19 = 84,03 EUR (TVA 15,97 EUR). Un pourboire de 10 % HT ressort à 8,40 EUR, porté proprement à 9,00 EUR (10,71 % effectif) lorsqu'on arrondit l'addition à 109,00 EUR."
  - question: "Comment l'arrondi fonctionne-t-il sans casser la somme du ticket ?"
    answer: "L'arrondi ajuste exclusivement la ligne pourboire de l'écart exact afin que Sous-total net + Taxes + Service + Pourboire reste toujours strictement égal au Total général."
  - question: "Quels sont les usages de pourboire en France, au Québec, aux États-Unis et en Europe en 2026 ?"
    answer: "Au Québec et aux États-Unis, 15 %–20 % avant taxes est la norme au restaurant. En France, le service compris (15 %) est inclus dans les prix affichés et 5 %–10 % récompensent un excellent accueil ; en Allemagne et en Espagne, on laisse 5 %–10 % ou l'arrondi ; au Japon, le pourboire ne se pratique pas."
  - question: "Comment la méthode des plus forts restes évite-t-elle les écarts de centimes ?"
    answer: "Lors d'un partage proportionnel, les fractions de centimes sont réattribuées aux convives présentant le plus grand reste décimal, assurant une somme rigoureusement égale au total final."
---

Les terminaux de paiement modernes gonflent fréquemment la note en proposant des pourboires de 20 % à 30 % calculés **sur le montant TTC**, ou en oubliant de signaler des **frais de service déjà inclus**. Que vous partagiez un repas au Québec (où la loi impose le calcul hors taxes), aux États-Unis ou en Europe, disposer d'un partage rigoureux au centime près évite les mauvaises surprises.

Notre **Calculateur de Pourboire 2026** combine partage égal et **partage détaillé par convive** (avec plats partagés), calcul avant ou après taxes, **extraction automatique de la TVA incluse**, gestion des bons de réduction, **détecteur de double pourboire**, arrondi cohérent, 10 devises et texte prêt à copier pour WhatsApp ou Lydia/Interac.

## Formule Strictement Additive de l'Addition

Chaque calcul respecte l'identité comptable exacte au centime :

$$T_{\text{total}} = B_{\text{net}} + \text{Tax} + S_{\text{charge}} + \left(B_{\text{tip}} \times \frac{p}{100}\right)$$

Ici `B_net` représente le sous-total net après remise, `Tax` les taxes ou la TVA extraite, `S_charge` d'éventuels frais de service automatiques, `B_tip` la base de pourboire choisie (hors taxes par défaut) et `p` le taux appliqué. Vérifiez séparément taxes, TVA et remises avec notre [Calculatrice Taxe de Vente](/fr/calculatrices/calculatrice-taxe-de-vente), le [Calculateur TVA](/fr/calculatrices/calculateur-tva), le [Calculateur Pourcentage Réduction](/fr/calculatrices/calculateur-pourcentage-reduction) et la [Calculatrice de Pourcentage](/fr/calculatrices/calculatrice-de-pourcentage).

## Repères Vérifiés de Pourboire et Partage 2026

Le tableau ci-dessous regroupe cinq calculs exacts produits par notre moteur :

| Scénario d'Addition 2026 | Sous-Total Net | Taxes / Service | Pourboire (% Eff.) | Total Général | Partage par Convive |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dîner US (120 USD, 8,875 %, 20 % HT)** | 120,00 USD | 10,65 / 0,00 USD | 24,00 USD (20,0 %) | 154,65 USD | 4 pers. × **38,66 USD** (6,00 pourb.) |
| **Dîner US (120 USD, 20 % TTC TPE)** | 120,00 USD | 10,65 / 0,00 USD | 26,13 USD (20,0 %) | 156,78 USD | 4 pers. × **39,20 USD** (+2,13 en trop) |
| **Europe TTC (100 EUR, TVA 19 %, 10 % Arr.)** | 84,03 EUR | 15,97 / 0,00 EUR | 9,00 EUR (10,71 %) | 109,00 EUR | 2 pers. × **54,50 EUR** (+0,60 arr.) |
| **Alerte Double Pourboire (200 USD, -20, 18 %+15 %)** | 180,00 USD | 18,00 / 32,40 USD | 30,00 USD (15,0 %) | 260,40 USD | 5 pers. × **52,08 USD** (Alerte ON) |
| **Détaillé 3 Convives + 24 USD Partagés (20 %)** | 112,00 USD | 9,52 / 0,00 USD | 22,40 USD (20,0 %) | 143,92 USD | Alex **64,25** / Sam **46,26** / Jordan **33,41** |

En mode détaillé (Alex 42 USD, Sam 28 USD, Jordan 18 USD + 24 USD d'entrées partagées à 8 USD chacun, taxe 8,5 %, pourboire 20 % HT), chaque convive règle sa quote-part exacte : Alex (44,6 %) **64,25 USD**, Sam (32,1 %) **46,26 USD** et Jordan (23,2 %) **33,41 USD**, soit **143,92 USD** tout rond.

## Voyages, Budget Sorties et Revenus de la Restauration

En voyage à l'étranger, contrôlez les taux de change via le [Convertisseur de Devises](/fr/calculatrices/convertisseur-de-devises) et maîtrisez votre poste sorties grâce au [Calculateur de Budget](/fr/calculatrices/calculateur-budget), à la [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), à la [Calculatrice de Compte d'Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), à la [Calculatrice de Paiement Minimum Carte de Crédit](/fr/calculatrices/calculatrice-de-paiement-minimum-carte-de-credit), au [Calculateur de Remboursement de Dette](/fr/calculatrices/calculateur-remboursement-dette) et à la [Calculatrice Inflation](/fr/calculatrices/calculatrice-inflation).

Les professionnels de la restauration peuvent convertir leurs pourboires en revenu annuel et salaire net sur la [Calculatrice de Salaire](/fr/calculatrices/calculatrice-de-salaire), la [Calculatrice de Salaire Horaire en Annuel](/fr/calculatrices/calculatrice-de-salaire-horaire-en-annuel), la [Calculatrice de Salaire Annuel en Horaire](/fr/calculatrices/calculatrice-de-salaire-annuel-en-horaire), la [Calculatrice de Salaire Bihebdomadaire](/fr/calculatrices/calculatrice-de-salaire-bihebdomadaire), le [Calculateur Salaire Brut/Net](/fr/calculatrices/calculateur-salaire-brut-net), le [Calculateur Heures Supplémentaires](/fr/calculatrices/calculateur-heures-supplementaires), le [Calculateur de Commission](/fr/calculatrices/calculateur-de-commission) et la [Calculatrice Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu). Les restaurateurs complètent leurs analyses tarifaires avec la [Calculatrice de Marge](/fr/calculatrices/calculatrice-de-marge), le [Calculateur d'Intérêt Simple](/fr/calculatrices/calculateur-d-interet-simple) et la [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere).

## Foire Aux Questions

### Faut-il calculer le pourboire avant taxes (HT) ou après taxes (TTC) ?

L'usage — et la loi au Québec — impose de calculer le pourboire sur le sous-total hors taxes (avant TPS/TVQ ou taxe de vente). Sur un repas américain de 120,00 USD avec 8,875 % de taxe (10,65 USD), 20 % avant taxes donnent 24,00 USD (total 154,65 USD), contre 26,13 USD après taxes (+2,13 USD payés en trop).

### Comment partager équitablement une addition quand les commandes sont inégales ?

Additionnez les plats propres à chaque convive et sa part égale des entrées partagées, puis répartissez taxes et pourboire au prorata exact. Sur 112,00 USD (Alex 42, Sam 28, Jordan 18 + 24 partagés) avec 8,5 % de taxe et 20 % de pourboire (143,92 USD total), Alex doit 64,25 USD, Sam 46,26 USD et Jordan 33,41 USD au centime près.

### Comment calculer un pourboire lorsqu'un bon de réduction s'applique ?

L'étiquette calcule la taxe sur le sous-total remisé, mais maintient le pourboire sur le montant initial avant remise afin de rémunérer le service complet. Sur 200,00 USD avec 20,00 USD de réduction, la taxe porte sur 180,00 USD tandis que 15 % de pourboire restent calculés sur 200,00 USD (30,00 USD).

### Quand l'alerte de double pourboire (frais de service inclus) se déclenche-t-elle ?

De nombreux restaurants facturent automatiquement 18 %–20 % pour les groupes (ou 12,5 % au Royaume-Uni) tout en proposant encore un pourboire sur le terminal. L'outil déclenche une alerte dès que des frais de service >= 10 % se cumulent avec un pourboire >= 10 %.

### Comment extraire la TVA sur une addition européenne TTC avant de calculer le pourboire ?

Sur une note TTC de 100,00 EUR incluant 19 % de TVA, le montant hors taxes vaut 100 / 1,19 = 84,03 EUR (TVA 15,97 EUR). Un pourboire de 10 % HT ressort à 8,40 EUR, porté proprement à 9,00 EUR (10,71 % effectif) lorsqu'on arrondit l'addition à 109,00 EUR.

### Comment l'arrondi fonctionne-t-il sans casser la somme du ticket ?

L'arrondi ajuste exclusivement la ligne pourboire de l'écart exact afin que Sous-total net + Taxes + Service + Pourboire reste toujours strictement égal au Total général.

### Quels sont les usages de pourboire en France, au Québec, aux États-Unis et en Europe en 2026 ?

Au Québec et aux États-Unis, 15 %–20 % avant taxes est la norme au restaurant. En France, le service compris (15 %) est inclus dans les prix affichés et 5 %–10 % récompensent un excellent accueil ; en Allemagne et en Espagne, on laisse 5 %–10 % ou l'arrondi ; au Japon, le pourboire ne se pratique pas.

### Comment la méthode des plus forts restes évite-t-elle les écarts de centimes ?

Lors d'un partage proportionnel, les fractions de centimes sont réattribuées aux convives présentant le plus grand reste décimal, assurant une somme rigoureusement égale au total final.
