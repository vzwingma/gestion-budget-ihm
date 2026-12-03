# Rapport de phase 1 — Plan 013 (Gestion des conflits de budget et du 503 d'authentification)

**Plan :** `.claude/plans/013_gestion-conflits-budget.plan.md` — Phase 1 « Implémentation » (🔵 DEVon)
**Nature du rapport :** rédigé **a posteriori** le 2026-12-03 (décision 👤), après merge du code et GO des Gates #2 à #4. Il consolide des preuves historiques (2026-11-29, citées du plan) et des preuves rejouées le 2026-12-03 sur la branche `docs/ihm-013-cloture` (= `origin/master` f79b25a).
**Statut de phase :** ✅ DONE (code mergé, Gate #2 GO 👤 2026-12-03) — réserves en fin de rapport.

---

## 1. PR concernées et diff de phase

Le découpage réel des PR **ne correspond pas** à « #777 = phase 1 seule » :

| PR | Titre (abrégé) | Merge | Contenu |
|---|---|---|---|
| #777 | Feat/013 issue 776 | 39f4ab5 (2026-11-29 13:51Z) | Plan 013 + code phase 1 + tests phase 2 + doc phase 3 (`docs/ARCHITECTURE.md`) en une seule PR (3 commits : f61b1c7 plan, a59bea1 code + tests, 26bd600 compléments + doc) |
| #779 | improve error handling and type safety in budget recovery | 5c9cd0f (14:01Z) | Correctif de typage/erreurs : `VirementRecovery.component.tsx`, `useBudgetPageData.ts`, `TransferRecovery.service.ts` (+5/-4) |
| #781 | enhance error handling in HTTP responses and improve token expiry | 65c7ecb (17:11Z) | `Auth.service.ts`, `ClientHTTP.service.ts` (+23/-19), `HttpError.ts`, `Budget.utils.test.ts` |

Les deux dernières PR portent des retouches au code de phase 1 (classification HTTP) ; #781 touche aussi la gestion d'expiration de jeton, au-delà du périmètre strict du plan (non vérifié en détail ici).

**Diff de phase** — `git diff --shortstat 39f4ab5^1 39f4ab5` (merge #777) : **23 fichiers, +874 / -16**, dont `src/` : **19 fichiers, +700 / -15** (code + tests ; le reste : plan, `.gitkeep`, README plans, `docs/ARCHITECTURE.md`). Cumul #777 → #781 (`git diff --shortstat 39f4ab5^1 65c7ecb -- src`) : 22 fichiers, +735 / -57.

Fichiers de code (hors tests) ajoutés ou modifiés par #777 :
- Nouveaux : `src/main/Services/BudgetConflict.service.ts` (+25), `src/main/Services/TransferRecovery.service.ts` (+108), `src/main/Components/budgets/shared/VirementRecovery.component.tsx` (+102).
- Modifiés : `Services/HttpError.ts` (+22), `Services/CallAndNotify.service.ts` (+7/-2), `Components/budgets/shared/useBudgetPageData.ts` (+44/-1), `shared/BudgetPageShell.component.tsx` (+15/-1), `operations/courantes/detail/OperationDetailPage.extservices.ts` (+19/-5), `budget/actions/BudgetActionsButtonGroup.extservices.ts` (+9/-2), `budget/Budget.component.tsx`, `recurrents/Recurrents.component.tsx` (+5/-1 chacun).

Écart au plan : T1.1 cite `ClientHTTP.service.ts` ; il n'est pas modifié par #777 (corps déjà conservé par `HttpError`), seulement par #781. Les fichiers `useOperationEditForm.ts`, `Budget.extservices.ts` et `hooks/useFetch.ts`, cités aux T1.2/T1.3, ne sont pas modifiés par #777 (aucun changement nécessaire constaté dans le diff).

---

## 2. Tâches

### T1.1 — Classifier les erreurs et préserver leur propagation

**Statut :** ✅ DONE

- `src/main/Services/HttpError.ts:37` type `ConflitBudget = "concurrent" | "collision" | "inconnu"` ; `classifierConflitBudget` (`HttpError.ts:58`) distingue par **message**, jamais par statut seul : concurrence (texte exact), collision (préfixe/suffixe du message), repli `"inconnu"` pour tout autre 409 y compris sans corps.
- `HttpError.ts:39` `ProtectionVirementError` (blocage de virement, hors réseau).
- `src/main/Services/CallAndNotify.service.ts:29-32` : messages utilisateur maîtrisés par l'IHM (« Le budget a été modifié par ailleurs, rechargez puis réessayez » ; repli « Conflit lors de l'opération : rechargez le budget avant de continuer »), sans exposition du corps brut.
- 401/403 : traitement inchangé dans `src/main/Services/ClientHTTP.service.ts:115-122` (gestionnaire de déconnexion) ; tout autre statut non 2xx lève `HttpError(status, statusText, corps)` (`ClientHTTP.service.ts:132`), donc 503 `text/plain` ne déconnecte pas.
- Note : le message dédié au 503 d'authentification (`isAuthentificationIndisponible`, `HttpError.ts:53`) relève de la tâche C1 (ajout 2026-12-01), pas de la phase 1.
- Tests associés (QALvin, phase 2) : `ClientHTTP.service.test.ts` (+23), `CallAndNotify.service.test.ts` (+10).

### T1.2 — Relier les écritures et le rechargement de budget

**Statut :** ✅ DONE

- `OperationDetailPage.extservices.ts:34-37` : création/modification/suppression d'opération → `signalerConflitBudget(e, budget.id)` sur échec (aucune relance automatique, rien n'est commité sur échec).
- `BudgetActionsButtonGroup.extservices.ts:29-30` (réinitialisation) et `:55-56` (changement d'état/clôture-réouverture) : même signalement.
- `src/main/Services/BudgetConflict.service.ts:7-21` : registre de conflit par budget avec version (`signalerConflitBudget`, `budgetEnConflit`, `versionConflitBudget`, `effacerConflitBudget(id, version)`) et événement `BUDGET_CONFLICT_CHANGED`.
- `useBudgetPageData.ts:66` charge via `useFetch` ; `:80-94` lève le conflit seulement si la version signalée est inchangée après un rechargement réussi (réponse tardive ou changement compte/mois n'efface pas le conflit) ; `:110` le budget chargé est injecté une seule fois par budget reçu (l'ancienne donnée conservée par `useFetch` n'est pas prise pour une réponse fraîche) ; échec du GET visible, rechargement de nouveau disponible (`refetchBudget`, `:137`).
- Pages budget et récurrents : `Budget.component.tsx`, `Recurrents.component.tsx` et `BudgetPageShell.component.tsx` branchent l'état de conflit et l'action de rechargement.

### T1.3 — Sécuriser la récupération d'un virement incertain

**Statut :** ✅ DONE

- `OperationDetailPage.extservices.ts:84` : le virement passe par `lancerVirementProtege(budget.id, idCompteCible, () => call(...))` ; `:88` signale aussi le conflit.
- `src/main/Services/TransferRecovery.service.ts` : `lancerVirementProtege` (`:52`), `lireVirementIncertain` (`:23`), `rechargerVirement` (`:76`, source et cible, retourne les deux budgets), `confirmerExamenVirement` (`:99`). État minimal en `localStorage` (clé `STORAGE_KEY`, `:24/58/66/105`), pas de jeton, montant ni brouillon ; verrou `navigator.locks` (`:40-41`) qui lève `ProtectionVirementError` si indisponible (erreur de stockage non traitée comme récupération).
- `VirementRecovery.component.tsx` (+102) : interface d'examen et de confirmation explicite, intégrée via `BudgetPageShell.component.tsx`.
- Hypothèse de persistance du Gate #1 appliquée (navigateur courant, entre onglets) ; aucune garantie inter-navigateurs.

### T1.4 — Contrôler le périmètre et fournir les preuves

**Statut :** ✅ DONE (le présent rapport en est le livrable ; build : preuve historique uniquement, voir § 4)

**Points d'entrée couverts** (écriture vers le backend) :

| Point d'entrée | Fichier | Couvert |
|---|---|---|
| Création / modification / suppression d'opération (courantes et récurrentes, même `call` POST/DELETE) | `OperationDetailPage.extservices.ts:34-37` | oui |
| Virement interne | `OperationDetailPage.extservices.ts:84-88` (+ `TransferRecovery.service.ts`) | oui, protégé |
| Réinitialisation du budget | `BudgetActionsButtonGroup.extservices.ts:29-30` | oui |
| Changement d'état du budget (clôture/réouverture) | `BudgetActionsButtonGroup.extservices.ts:55-56` | oui (409 clôture/réouverture corrigé après revue automatique, cf. plan) |
| GET de budget (`fetchBudget`) | `useBudgetPageData.ts:66` | rechargement ; non présenté comme lecture garantie sans effet |

**`overrideLibelles`** — revérifié le 2026-12-03 :
- Commande : recherche ripgrep `overrideLibelles` dans `src/` (outil Grep, branche `docs/ihm-013-cloture`, f79b25a).
- Résultat : **0 occurrence, 0 fichier**. Aucun appel IHM identifié ; aucune interface d'administration créée ; aucun traitement de mises à jour partielles à intégrer.

---

## 3. Critères de phase 1

| # | Critère | Statut | Preuve |
|---|---|---|---|
| 1 | Concurrence / collision / 409 inconnu distingués ; aucune écriture relancée automatiquement | ✅ | `HttpError.ts:58` ; `CallAndNotify.service.ts:29-32` ; aucun retry dans les `*.extservices.ts` listés ; tests `ClientHTTP.service.test.ts`, `CallAndNotify.service.test.ts` |
| 2 | Rechargement : succès, attente, échec ; pas de donnée périmée validée, brouillon non perdu | ✅ | `useBudgetPageData.ts:66-137`, `BudgetConflict.service.ts:21` (levée conditionnée à la version) ; `useBudgetPageData.test.tsx` (+39) ; brouillon : aucun commit sur échec (`OperationDetailPage.extservices.ts:34-37`) |
| 3 | Virement incertain non retentable avant deux rechargements réussis + confirmation | ✅ | `TransferRecovery.service.ts:52-105` ; `VirementRecovery.component.tsx` ; mutation de la garde → test rouge, restaurée (historique 2026-11-29) |
| 4 | 503 texte sans déconnexion ; 401/403 et erreurs métier inchangés | ✅ | `ClientHTTP.service.ts:115-132` ; tests `ClientHTTP.service.test.ts` |
| 5 | Build, lint, typecheck, tests existants ; revue automatique avant Gate #2 | ⚠️ partiel | Historique 2026-11-29 : tous verts + revue automatique ; rejeu 2026-12-03 : lint et tests verts, typecheck en erreur hors `src/` (désynchronisation locale), build non relancé — voir § 4 et § 5 |

---

## 4. Résultats des commandes

### 4.1 Historique (consigné au plan, 2026-11-29, avant les gates) — non rejoué tel quel

- `npm run typecheck`, `npm run build` : passent. `npm run lint` : 0 erreur, 491 avertissements. `npx vitest run` : 1 284 tests verts ; 78 tests ciblés après ajout de cas limites.
- `npm run test:coverage` : 97,3 % instructions, 97,98 % lignes (global) ; `VirementRecovery.component.tsx` 80,85 % instr. / 84,09 % lignes / 60,71 % branches ; `TransferRecovery.service.ts` 84,48 % instr. / 86 % lignes.
- Mutation temporaire de la garde de virement : test de protection rouge ; garde restaurée, test vert.
- Revue automatique : 409 clôture/réouverture signalé, corrigé et testé.
- Complément de validation : messages de virement sur 409 concurrent, 500, 503 adaptés (risque d'écriture partielle, pas d'incitation à relancer) ; typecheck, lint, build repassés ; 96 tests ciblés verts.
- Avertissement de build : chunk > 500 kB.

### 4.2 Rejeu du 2026-12-03 (branche `docs/ihm-013-cloture`, HEAD f79b25a)

| Commande | Résultat |
|---|---|
| `npm run lint` | **0 erreur, 493 avertissements** (31 corrigibles par `--fix`) ; +2 vs l'historique, dû aux évolutions postérieures (C1 notamment) |
| `npx vitest run` | **116 fichiers passés / 116 ; 1 335 tests passés / 1 335** (durée 323 s) |
| `npm run typecheck` (`tsc --noEmit`) | **3 erreurs TS2428** (« All declarations of 'Assertion' must have identical type parameters »), toutes dans `node_modules` : `@testing-library/jest-dom/types/vitest.d.ts(5,13)`, `vitest/dist/chunks/config.d.QBNYCgFU.d.ts(1710,11)`, `vitest/dist/chunks/task-utils.d.PFh2BV6Q.d.ts(40,12)`. Aucune erreur dans `src/`. Noté tel quel : cohérent avec la réserve déjà consignée au plan pour C1 (`node_modules` local désynchronisé du `package-lock`) ; `npm ci` non lancé (consigne), la CI fait foi. |
| `npm run build` | **non relancé** (consigne : éviter de vider `dist/`) ; preuve historique uniquement |

Recherche `overrideLibelles` : voir § 2, T1.4.

---

## 5. Écarts et réserves

1. **Découpage des PR** : la phase 1 n'est pas isolée en PR ; #777 mêle plan, code (phase 1), tests (phase 2) et doc d'architecture (phase 3) ; #779 et #781 retouchent le code de phase 1. Le « diff de phase » ci-dessus est donc le diff de #777, non un diff phase 1 pur.
2. **Rapport rédigé a posteriori** (décision 👤, 2026-12-03) : il n'a pas été tenu en temps réel pendant l'exécution comme le prévoit `plan-phase-execution` ; les preuves du 2026-11-29 sont reprises du plan, non rejouées à l'identique.
3. **typecheck rouge en local** (3 × TS2428 dans `node_modules`, hors `src/`) : attribué à un `node_modules` désynchronisé, hypothèse déjà documentée au plan, non réparée ici (`npm ci` interdit par la consigne). Les critères « typecheck vert » de T1.4 reposent donc sur la preuve historique et la CI.
4. **`npm run build` non rejoué** le 2026-12-03 ; avertissement de chunk > 500 kB historique inchangé.
5. **Aucun essai en navigateur réel** : la protection des virements dépend de `navigator.locks` et de `localStorage` (Web Locks et stockage requis) ; comportement entre onglets validé uniquement par tests automatisés.
6. **Limites de garantie** : protection locale au navigateur (autre navigateur, autre installation ou stockage effacé non protégés) ; l'IHM ne peut pas déduire l'état d'une compensation backend échouée ; un rechargement n'est jamais présenté comme réparation.
7. **Couverture** : `VirementRecovery.component.tsx` à 60,71 % de branches (instructions ≥ 80 %), signalé à QALvin en phase 2.
8. **Hors périmètre phase 1** : C1 (message 503 d'authentification, commits b32edf0 / 79e259c / 653f6ef) est documenté dans le plan et dans `C1_TESTS_REPORT.md`, pas ici.

## 📊 Synthèse de phase

**Tâches complétées :** 4/4 ✅ (T1.1–T1.4)
**Critères atteints :** 4/5 pleinement ; critère 5 partiel (typecheck local rouge hors `src/`, build non rejoué — preuves historiques vertes)
**Bloqueurs :** aucun
**Suite :** Phase 2 (tests, Gate #3 GO) et Phase 3 (doc, Gate #4 GO) déjà tenues ; reste le rapport `PHASE_3_COMPLETION_REPORT.md` (T3.2) pour lever la suspension de clôture.
