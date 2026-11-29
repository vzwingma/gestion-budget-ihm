# Brief B — Plan IHM 011 : impacts de la Phase 1 du backend

> À coller dans une session ouverte dans le checkout principal `gestion-budget-ihm`. Cette session joue ⚫ MAINa : elle orchestre 🔵 DEVon, 🟢 QALvin et 🟣 DOCly, et applique le workflow strict avec un gate humain à chaque phase.
> Le plan détaillé est déjà sur master : `.claude/plans/011_impacts_ihm_phase1_backend.plan.md`. Le lire en entier avant de commencer.

## Statut
- **Gate #0 GO** (2026-11-04) et **Gate #1 GO** (2026-11-16, plan validé tel quel).
- Prérequis mergés sur master :
  - socle `HttpError`, `notifierErreur` exporté, `messagesParStatut` (plan 010, PR #739/#741) ;
  - backend en QUA (plans serverless 004 Phase 1 et 005).
- **Ordre PROD** : la **Phase 1** (F3 + Analyses) passe **avant** la PROD backend. La Phase 2 peut suivre.

## Branche
Après `git fetch origin` : `git switch -c feat/ihm-011-impacts-backend origin/master`, puis `git branch --unset-upstream`. Vérifier que l'arbre est propre au départ.

## Décisions 👤 à respecter
- **C2** : le mois demandé reste affiché, avec le bandeau **« Compte inactif — dernier budget disponible : MM/AAAA »** quand le budget reçu n'est pas celui du mois demandé. On ne recale **pas** la date sélectionnée (`selectedDate` est global).
- **Masquer « Réouvrir »** quand le compte est inactif.
- **Filtre Analyses (I1-bis)** : ignorer tout budget dont (annee, mois) diffère du mois de la boucle. C'est ce qui supprime les opérations en double et les totaux faux.
- **Messages du virement**, via `messagesParStatut` :
  - 406 « Le compte destinataire est clos » ;
  - 400 « Virement vers le même compte impossible » ;
  - 404 « Compte destinataire introuvable » ;
  - 503 « Service momentanément indisponible, réessayez ».
- **Solde du menu pour un compte inactif** : l'aligner si c'est simple, sinon accepter l'écart et le documenter.

## Tâches

### Phase 0 — Dette (petit lot en tête, commit séparé)
- **T0.1 DEVon** : exclure les worktrees imbriqués.
  - `vite.config.ts`, bloc `test` : `exclude: [...configDefaults.exclude, '.claude/**']`, avec `configDefaults` importé depuis `vitest/config`.
  - `tsconfig.json` : `"exclude": [".claude", "node_modules", "dist"]`.
  - **Acceptation** : depuis le checkout principal, `npx vitest run` compte **109 fichiers** (et non 341) et `npm run typecheck` passe sans erreur TS2428, même avec des worktrees qui ont leur propre `node_modules`.

### Phase 1 — F3 et Analyses (avant la PROD backend)
- **T1.1 DEVon**
  - `src/main/Models/budgets/BudgetMensuel.model.ts` : ajouter `mois` et `annee`.
  - Ajouter l'utilitaire `estBudgetDuMois(budget, date)` dans `Utils/`. Il compare (annee, mois) et, à défaut, se rabat sur le **suffixe de l'id `_AAAA_MM`**.
  - Accepter les deux formes de sérialisation de `Month` : `"MARCH"` et numéro. Le 👤 doit confirmer la forme réelle en QUA.
- **T1.2 DEVon**
  - Bandeau C2 dans `Components/budgets/shared/CompteTitre.component.tsx` (couvre Budget et Récurrents).
  - Masquer « Réouvrir » dans `BudgetActionsButtonGroup.component.tsx` si `selectedCompte.actif === false`.
  - Alignement du solde de `CompteItem` pour un compte inactif, si c'est simple.
- **T1.3 DEVon** : filtre dans `Components/analyses/Analyses.controller.ts`.
- **T1.4 QALvin**, tests :
  - utilitaire : champs, repli sur l'id, deux formes de `Month` ;
  - `CompteTitre` : bandeau présent et absent ;
  - « Réouvrir » masqué ;
  - `Analyses.controller` : pas de doublon ;
  - non-régression I2/I2b : budget vierge, solde repris ;
  - preuve de régression : neutraliser le filtre Analyses doit faire passer le test au rouge.
- **Acceptation Phase 1**
  - Le bandeau s'affiche quand le budget reçu ne correspond pas au mois demandé, et rien ne change avec l'ancien backend.
  - Plus aucun doublon dans les Analyses.
  - `npm run lint` (0 erreur), `npm run typecheck`, `npm run build` et `npm run test:coverage` verts ; couverture ≥ 80 % des fichiers modifiés.

### Phase 2 — Erreurs (après la Phase 1, peut suivre la PROD backend)
- **T2.1 DEVon**
  - `hooks/useBudgetPageData.ts` : exposer `error` et `refetch`.
  - `Budget.component.tsx` et `BudgetPageShell.component.tsx` : fermer le Backdrop en cas d'erreur, afficher un état d'erreur avec un bouton « Réessayer », et distinguer le 503 du 404 dans le message.
  - Adapter `Budget.extservices.ts` et `Analyses.extservices.ts` en conséquence.
- **T2.2 DEVon** : `CompteItem.component.tsx` affiche un état « indisponible » au lieu d'un spinner infini quand `/soldes` est en erreur.
- **T2.3 DEVon** : `OperationDetailPage.extservices.ts` passe `messagesParStatut` (406, 400, 404, 503) pour le virement.
- **T2.4 QALvin**, tests :
  - `useBudgetPageData` ;
  - `CompteItem` ;
  - virement : 406, 400, 404 et 503 donnent le bon message, sans déconnexion, et le brouillon est conservé.
- **Acceptation Phase 2** : plus d'écran bloqué ni de spinner infini sur une erreur backend ; messages du virement corrects ; mêmes commandes vertes et même seuil de couverture qu'en Phase 1.

### Phase 3 — Documentation (DOCly)
- `docs/ARCHITECTURE.md` : table statut HTTP → message, bandeau F3, filtre Analyses.
- Plan 011 : journal et statut. Index `.claude/plans/README.md`.
- Wiki IHM `Historique-de-l'Architecture.md` : à modifier sans commit (le 👤 commite).
- Pas d'ADR : C2 est une décision d'interface locale.

## Ordre et gates
```
T0.1 → Phase 1 (T1.1 → T1.2 ∥ T1.3) → revue (code-review + security-review) → Gate #2 → T1.4 → Gate #3
     → [PR + merge 👤, PROD IHM avant PROD backend]
     → Phase 2 (T2.1 ∥ T2.2 ∥ T2.3) → revue → Gate #2 → T2.4 → Gate #3 → Phase 3 → Gate #4
```
Chaque gate se décide par le 👤 (GO / AJUSTER / STOP), avec les preuves des commandes et le `git diff --stat`. Chaque décision est consignée dans le journal du plan 011.

## Conventions et règles du projet
- Lire `.claude/CLAUDE.md` et les skills `conventions-dev` / `conventions-qa` / `conventions-doc` :
  - composants fonctionnels typés `React.FC<Props>` ;
  - MUI comme seule bibliothèque d'UI ;
  - appels HTTP uniquement via `ClientHTTP` et `callAndNotify` ;
  - logs avec `debug()` (pas de `console.log`).
- Commits en Conventional Commits, avec `git add` sur des chemins explicites. Chaque message se termine par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- ⛔ Aucune suppression de fichier ou de répertoire.
- ⛔ Aucune commande git irréversible : `reset --hard`, `clean`, `push --force`, `branch -D`, `stash drop`, `checkout --`, `restore`.
- ⛔ **Pas de push ni de merge** sans l'accord du 👤. Une PR vers master déclenche tests, Sonar et un **déploiement QUA automatique** si tout est vert.
- ⛔ Ne pas toucher aux `.env*`, à `external-ressources/conf/.env.oidc`, ni à `.claude/worktrees/`.
- Ne pas toucher à la pile de stash. Le stash `38ba4e86…` est à supprimer par le 👤.

## Livrables par gate
Un bloc handoff YAML : SHA des commits, fichiers, preuves (lint, typecheck, build, tests, couverture), risques, questions pour le 👤.
