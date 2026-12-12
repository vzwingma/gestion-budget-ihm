# Plan 017 — Phase 1 : spike génération types TS (T1.1 / T1.2 / T1.3)

**Date :** 2026-12-12 · **Statut :** partiel — génération réelle bloquée (schéma backend non exportable ici : JDK 25 absent de l'env cloud, dépend aussi du plan 014 phase 2).

## T1.1 — Choix d'outil
- `openapi-typescript` 7.13.0 : types seuls, aucun runtime, CLI simple → **retenu**.
- ⚠️ `peerDependencies: typescript ^5.x` alors que l'IHM est en TS `^6` (AP 003 : TS v7 / typescript-eslint déjà bloqués npm). Le peer est probablement non bloquant en `devDependency` avec `--legacy-peer-deps`/override, **à valider en phase 2** ; alternative : `@hey-api/openapi-ts` (types seuls) ou `dtsgen`.
- Client généré (openapi-fetch, etc.) exclu : doublon avec `ClientHTTP`/`callWithNotify` (ADR 008).

## T1.3 — Écarts anticipés vs modèles manuels (`Models/budgets`)
1. **Dates** : modèles IHM en `Date` (conversion faite à la désérialisation) ; types générés = `string`. → couche d'adaptation mince DTO généré → modèle (ou type `Dto` + conversion existante) ; pas de remplacement brut.
2. **Enums** : 11 enums TS (`AppBusinessEnums.constants.ts`, `OperationEnumContract.test.ts`) ; le schéma génère des unions de littéraux → test de contrat à garder, comparant enums IHM ↔ union générée (apport immédiat : détection de valeur d'enum ajoutée côté backend).
3. **Classes avec logique** (`OperationModel`, `AutresInfos`, clone) : restent ; seuls leurs *champs* dérivent du type généré.
4. **Nullabilité** : dépend de `requiredMode` backend (plan 014 T2.1) sinon tout optionnel.

## Conclusion / proposition
Approche viable en 2 temps : (a) types DTO générés + test de contrat enums/champs (gain de détection, sans toucher au runtime), (b) migration optionnelle des modèles. Phase 2 IHM démarre après publication du schéma backend (plan 014 phase 2).
