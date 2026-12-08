# Plan d'Action 016 — Réserves de budget (issue #215), volet IHM

**Date création :** 2026-12-08
**Statut :** 📝 Proposé — dépend du Gate #0/#1 du plan backend 013
**Porteur :** ⚫ MAINa
**Origine :** issue #215 (dépôt `gestion-budget-serverless`) « intégrer la notion de réserve (avec maj auto du décompte) ».
**Plan jumeau backend :** `gestion-budget-serverless/.claude/plans/013_reserves_budget.plan.md`
**ADR :** décision d'architecture portée par l'ADR-014 backend (`Proposée`). ADR IHM seulement si un choix UI structurant apparaît (ex. écran dédié).

---

## 🎯 Besoin (cadrage 👤, 2026-12-08)

- Voir pour chaque réserve (enveloppe mensuelle par sous-catégorie, ex. Courses) un indicateur **restant / prévu**.
- **Alerte** visible quand la réserve est dépassée (restant négatif, la saisie n'est jamais bloquée).
- Remplacer le geste actuel : opération « Courses - Prévision (300€) » ajustée à la main.
- Écran de gestion dédié **seulement si nécessaire** : privilégier une solution très rapide (création/édition d'une réserve depuis la liste et le détail d'opération existants).
- Décompte calculé par le backend (opérations réalisées) : l'IHM affiche, ne recalcule pas.

## 🔎 Impact IHM (état des lieux)

- `Models/budgets/Operation.model.ts` : ajouter le sous-objet optionnel `reserve` (+ `restant`, dépassement) ; compatibilité ascendante (absent = opération normale).
- `Components/budgets/operations/` : ligne de liste (`React.memo`) → badge restant/prévu + alerte ; édition via `useOperationEditForm` (état immuable, commit au succès uniquement) et `OperationDetailPage.controller.ts`.
- `Components/budgets/budget/` et `shared/useBudgetPageData` : récapitulatif des réserves, projection de solde (affichage du total fourni par l'API).
- Mapping API → modèle dans `Services/*.extservices.ts` ; clonage `Operation.clone` à étendre au nouveau champ.
- Aucune nouvelle lib ; MUI 9 uniquement ; pas de `eval` pour le montant (`evaluateEquation`).

## ❓ Points ouverts (à trancher aux Gates)

1. Écran dédié ou simple bloc « Réserves » dans la page budget ?
2. Où marquer une opération comme réserve : case/type dans le formulaire de détail ?
3. Représentation de l'alerte : couleur + icône (accessibilité, pas la couleur seule), seuil unique (dépassé) ou aussi pré-alerte (ex. > 80 %) ?
4. Réajustement mensuel : édition du montant prévu depuis la liste suffit-elle ?

---

## Phase 0 — Alignement contrat (🟠 ARCos / ⚫ MAINa) → **Gate #0 groupé avec backend**
- T0.1 Valider les champs du contrat avec le plan 013 (noms, optionnalité, `restant`, `alerte`).
- T0.2 Choisir la forme UI minimale (bloc dans page budget vs écran).

## Phase 1 — Plan → **Gate #1**
- T1.1 Figer ce plan selon les décisions ; mise à jour de l'index.

## Phase 2 — Implémentation (🔵 DEVon) → **Gate #2** (après livraison backend en QUA)
- T2.1 Modèle + mapping + clone (champ optionnel).
- T2.2 Indicateur restant/prévu dans la ligne d'opération et le détail (`React.memo`, handlers `useCallback`).
- T2.3 Alerte dépassement (couleur + icône + texte alternatif).
- T2.4 Marquage / édition de la réserve dans `useOperationEditForm` (immuable, commit au succès).
- T2.5 Récapitulatif réserves + projection de solde dans la page budget (via `useBudgetPageData`).
- **Preuves :** `npm run lint`, `npm run build`, tests existants verts, revue code + sécurité.

## Phase 3 — Tests (🟢 QALvin) → **Gate #3**
- Nominal : affichage restant/prévu, projection.
- Erreurs : champ absent (opération normale), réponse API partielle.
- Limites : restant négatif, 0, montants décimaux, clonage, édition annulée (aucune mutation du contexte).
- Couverture ≥ 80 % ; e2e QUA (gate plan 014) si scénario adapté.

## Phase 4 — Documentation (🟣 DOCly) → **Gate #4 (clôture)**
- `docs/ARCHITECTURE.md`, README, index plans.

## ⚠️ Risques
- Dérive de contrat avec le backend (mitigé : Phase 0 commune, champs optionnels).
- Ordre de déploiement : backend d'abord, IHM ensuite.
- Alerte non accessible (couleur seule).

## 📒 Journal des gates
| Gate | Date | Décision 👤 | Notes |
|---|---|---|---|
| #0 | — | — | — |
| #1 | — | — | — |
| #2 | — | — | — |
| #3 | — | — | — |
| #4 | — | — | — |
