# Plan d'Action 016 — Réserves de budget (issue #215), volet IHM

**Date création :** 2026-12-08
**Statut :** ✅ Clos (Gates #3 et #4 GO le 2026-12-08) — PR #815, #816, #817 + retrait du bandeau
**Porteur :** ⚫ MAINa
**Origine :** issue #215 (dépôt `gestion-budget-serverless`) « intégrer la notion de réserve (avec maj auto du décompte) ».
**Plan jumeau backend :** `gestion-budget-serverless/.claude/plans/013_reserves_budget.plan.md`
**ADR :** décision d'architecture portée par l'ADR-014 backend (`Acceptée`, Gate #1). ADR IHM seulement si un choix UI structurant apparaît (ex. écran dédié).

---

## 🎯 Besoin (cadrage 👤, 2026-12-08, complété après Gate #0)

- La réserve est illustrée comme une **opération « spéciale »** : fond grisé ou **hachurage** distinctif dans la liste (et le détail), sans reposer sur la seule couleur.
- Elle **n'a pas d'actions d'état** (pas de « à valider », « validé », « à reporter ») : ces boutons/menus sont masqués ou désactivés pour une réserve. Elle compte dans les soldes de fin de mois comme une opération prévue (calcul côté API).
- Création et modification **comme une opération normale** (libellé, montant de réserve) ; le **restant est calculé par l'API**, jamais par l'IHM.
- **Bloc « Réserves »** dans la page budget : affiche **restant / prévu** par réserve. Pas d'écran dédié.
- **Alerte** quand les opérations de la sous-catégorie dépassent la réserve : le restant est alors affiché à **0** (pas de négatif). La saisie n'est jamais bloquée.
- Une seule réserve par sous-catégorie et par mois ; sous-catégories concernées initialement : « Supermarché / Epicerie » (Alimentation & Restau), « Carburant » et « Recharge » (Transport). La reconduction du mois suivant est gérée par le backend (montant repris tel quel).
- Remplace le geste actuel : opération « Courses - Prévision (300€) » ajustée à la main.

## 🔎 Impact IHM (état des lieux)

- `Models/budgets/Operation.model.ts` : ajouter le sous-objet optionnel `reserve` (+ `restant`, dépassement) ; compatibilité ascendante (absent = opération normale).
- `Components/budgets/operations/` : ligne de liste (`React.memo`) → badge restant/prévu + alerte ; édition via `useOperationEditForm` (état immuable, commit au succès uniquement) et `OperationDetailPage.controller.ts`.
- `Components/budgets/budget/` et `shared/useBudgetPageData` : récapitulatif des réserves, projection de solde (affichage du total fourni par l'API).
- Mapping API → modèle dans `Services/*.extservices.ts` ; clonage `Operation.clone` à étendre au nouveau champ.
- Aucune nouvelle lib ; MUI 9 uniquement ; pas de `eval` pour le montant (`evaluateEquation`).

## ❓ Points ouverts (à trancher aux Gates)

1. Création : case « Réserve » dans le formulaire, limitée aux sous-catégories autorisées renvoyées par l'API (configurées en base côté backend, sans écran), ou action « Ajouter une réserve » dans le bloc ?
2. Hachurage vs fond grisé : maquette légère à valider (thème clair/sombre, contraste).
3. Absence d'état : recommandation sous-objet `reserve` + état figé `PREVUE` (ADR-014) — aucun impact sur filtres et tri existants.

Décidé : **pré-alerte à 80 %** en plus du dépassement (valeur `alerte` fournie par l'API : aucune / pré-alerte / dépassement) ; règle de solde validée.

---

## Phase 0 — Alignement contrat (🟠 ARCos / ⚫ MAINa) → **Gate #0 groupé avec backend**
- T0.1 Valider les champs du contrat avec le plan 013 (noms, optionnalité, `restant`, `alerte`).
- T0.2 Forme UI actée : bloc « Réserves » dans la page budget (pas d'écran).

## Phase 1 — Plan → **Gate #1**
- T1.1 Figer ce plan selon les décisions ; mise à jour de l'index.

## Phase 2 — Implémentation (🔵 DEVon) → **Gate #2** (après livraison backend en QUA)
- T2.1 Modèle + mapping + clone (champ optionnel).
- T2.2 Rendu « opération spéciale » (hachurage/fond grisé) et masquage des actions d'état pour une réserve (`React.memo`, handlers `useCallback`).
- T2.3 Pré-alerte (80 %) et alerte de dépassement (couleur + icône + texte alternatif), d'après le champ `alerte` de l'API.
- T2.4 Marquage / édition de la réserve dans `useOperationEditForm` (immuable, commit au succès).
- T2.5 Bloc « Réserves » (restant/prévu) dans la page budget via `useBudgetPageData` ; affichage des soldes fournis par l'API.
- **Preuves :** `npm run lint`, `npm run build`, tests existants verts, revue code + sécurité.

## Phase 3 — Tests (🟢 QALvin) → **Gate #3**
- Nominal : affichage restant/prévu, projection.
- Erreurs : champ absent (opération normale), réponse API partielle.
- Limites : dépassement (restant 0 + alerte), réserve sans action d'état, montants décimaux, clonage, édition annulée (aucune mutation du contexte).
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
| #0 | 2026-12-08 | GO | Option A (réserve = ligne d'opération + sous-objet `reserve`, état figé « prévue »), règle de solde validée, config en base, pré-alerte 80 % |
| #1 | 2026-12-08 | GO | Plan validé ; dev IHM lancé par le 👤 pendant la CI de la PR backend #274 |
| #2 | 2026-12-08 | GO | Rapport : `016_reports/PHASE_2_implementation.md` |
| #3 | 2026-12-08 | GO | Tests : 18 tests IHM dédiés (suite : 1405 verts) (renderer, bloc, liste, actions, case, controller) ; suite complète verte |
| #4 | 2026-12-08 | GO (clôture) | Doc : ARCHITECTURE, CLAUDE.md. Contrôle visuel QUA : hachurage OK ; retouches #816/#817 (case « Réserve », état/date masqués, groupe « Réserve ») ; bandeau « Réserves » retiré (redondant ; composant `ReservesBlock` et son test supprimés par le 👤) |
