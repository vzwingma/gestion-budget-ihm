# Plan d'Action 017 — Types TS générés depuis l'OpenAPI du backend

**Date création :** 2026-12-12
**Statut :** ✅ Clos côté IHM (2026-12-12) — Phases 1-4 livrées, PR #826 fusionnée ; PR doc backend #281 fusionnée, plan jumeau 014 clôturé
**Porteur :** ⚫ MAINa
**Origine :** étude Protobuf vs OpenAPI (Gate #0 : option 2). Plan jumeau backend : 014 (prérequis : schéma publié).
**ADR :** [ADR 011](../../docs/adr/011-types-ts-generes-depuis-openapi.md) `Acceptée`.

## Objectif
Remplacer progressivement les modèles TS écrits à la main par des types générés, pour détecter les décalages IHM/API en CI.

## Critères d'acceptation
- `npm run gen:api` génère les types depuis les 4 schémas ; check de dérive en CI.
- Modèles `Models/budgets` (Operation, BudgetMensuel, CompteBancaire, catégories) dérivés des types générés ; aucun changement de comportement.
- `ClientHTTP.service.ts` / `callWithNotify` inchangés ; lint, tests et Sonar verts ; e2e Playwright inchangés et verts.

## Phases
| Phase | Agent | Tâches |
|---|---|---|
| 1 Spike | 🟠 ARCos / 🔵 DEVon | T1.1 choix outil (`openapi-typescript` vs alternatives, compat TS 6/Vite 8) ; T1.2 génération sur 1 service ; T1.3 écarts vs modèles manuels |
| 2 Implémentation | 🔵 DEVon | T2.1 script + config ; T2.2 migration modèles (comptes, params, utilisateurs, operations) ; T2.3 job CI de dérive |
| 3 Tests | 🟢 QALvin | T3.1 tests de modèles/clone adaptés (`Operation.clone.test.ts`, `OperationEnumContract`) ; T3.2 e2e inchangés |
| 4 Doc | 🟣 DOCly | T4.1 `docs/ARCHITECTURE.md`, README, ADR 011 → `Acceptée`, index plans |

Gates : #1 plan → #2 code → #3 tests → #4 doc/clôture.

## Risques
- Schéma backend incomplet : phase 1 dépend du plan 014 (T2.2 backend).
- Types générés trop larges (champs optionnels) : adaptateurs minces conservés.
- Hors périmètre : transport, Protobuf, client généré.

## Journal des gates
| Gate | Date | Décision | Commentaire |
|---|---|---|---|
| #0 | 2026-12-12 | ✅ GO | 👤 : « Plan 2 » |
| #1 | 2026-12-12 | ✅ GO | 👤 : « Go pour les Plans » |
| #1bis | 2026-12-12 | ✅ GO Phase 2 | 👤 « Go » ; implémentation : [`017_reports/PHASE_2_implementation.md`](./017_reports/PHASE_2_implementation.md) |
| #2 | 2026-12-12 | ✅ GO | 👤 « Go » ; CI verte (build + dérive, lint, tests, Sonar) |
| #3 | 2026-12-12 | ✅ (CI) | test de contrat compilé (`ApiContract.test.ts`, échec provoqué vérifié) ; tests de modèles inchangés |
| #4 | 2026-12-13 | ✅ GO | 👤 « Oui » ; doc livrée (`docs/ARCHITECTURE.md`, ADR 011 `Acceptée`), #826 et backend #281 fusionnées |
| (ancien #1bis) | — | ⏳ | Phase 1 (spike partiel) : [`017_reports/PHASE_1_spike.md`](./017_reports/PHASE_1_spike.md) — attente GO Phase 2 (après schéma backend) |
