# Plan 017 — Phase 2 : implémentation

**Date :** 2026-12-12 · Dépend : plan backend 014 (schémas `docs/openapi/<service>.json`, PR backend #280).

## Livré
- `openapi-typescript` 7.13 en devDependency ; `package.json` → `overrides: { "openapi-typescript": { "typescript": "$typescript" } }` (peer `typescript ^5.x` vs TS 6 : levé par override, typecheck/lint verts).
- `scripts/gen-api.mjs` + `npm run gen:api` : lit `docs/openapi/*.json` du backend (`OPENAPI_REF`, défaut `master` ; `OPENAPI_DIR` pour un dossier local) → `src/main/Models/api/<service>.api.ts` (types seuls, versionnés).
- `src/main/Models/api/ApiContract.test.ts` : contrat vérifié à la compilation (`npm run typecheck`) — toute valeur d'enum de l'API absente de l'IHM, ou tout champ de `LigneOperation` absent d'`OperationModel`, fait échouer le typecheck (échec provoqué vérifié).
- CI (`build-on-all.yml`) : étape « Contrôle de dérive du contrat API » (`gen:api` puis `git diff --exit-code`).

## Constats
- Contrat actuel cohérent : enums API ⊆ enums IHM (IHM garde `SUPPRIMEE` et les valeurs legacy) ; champs de `LigneOperation` ⊆ `OperationModel`.
- Dates : `LocalDateTime`/`LocalDate` → `string` (format `date-time`/`date`) ; modèles IHM en `Date` → conversion existante conservée, pas de remplacement des modèles (migration optionnelle, hors Phase 2).
- Champs requis (`required` backend) correctement propagés (`BudgetMensuel`, `LigneOperation`).
- `package-lock.json` : npm 10 local réécrit des champs (`libc`, `devOptional`) → bruit de diff, sans effet fonctionnel.

## Ordre de merge
1. PR backend #280 (publie `docs/openapi` sur master) ; 2. PR IHM (le contrôle de dérive lit `master`).

## Reste
Gate #2 (code), Phase 3 tests (tests de modèles inchangés), Phase 4 doc (`docs/ARCHITECTURE.md`, README, ADR 011 → Acceptée).
