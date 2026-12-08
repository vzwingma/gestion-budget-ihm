# Plan 016 — Rapport Phases 3 et 4 (tests IHM et documentation) — Gates #3 et #4

**Date :** 2026-12-08

## Tests (18 dédiés, suite complète verte : 123 fichiers, 1405 tests)
- `Reserve.renderer.test.tsx` (5) : helpers prévu / restant / formatage, libellés et icône d'alerte accessibles.
- ~~`ReservesBlock.component.test.tsx` (2)~~ (supprimé avec le composant) : masqué sans réserve ; restant / prévu, alerte, réserve supprimée ignorée, clic.
- `OperationsListItem.reserve.test.tsx` (3) : classe spéciale, restant / prévu, alerte, opération normale inchangée.
- `OperationDetailActions.reserve.test.tsx` (2) : suppression seule en édition, aucune action d'état en création.
- `OperationDetailEtatSection.reserve.test.tsx` (2) : case active à la création (saisie `RESERVE`), figée ensuite.
- `OperationDetailPage.controller.reserve.test.ts` (4) : clones, cocher / décocher sans muter l'original, état prévue et ponctuelle.
- Résultat : voir le journal du plan (suite complète, lint 0 erreur, build OK).

## Documentation
`docs/ARCHITECTURE.md` (section Réserves mensuelles), `.claude/CLAUDE.md` (règle : restant calculé par l'API, état figé), index et plan 016.

## Limites
- Pas de test visuel du hachurage ni d'e2e : à vérifier sur QUA.
- PR IHM non ouverte : à ouvrir une fois le backend (PR #274) déployé en QUA.
