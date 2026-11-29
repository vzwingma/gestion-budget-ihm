# Brief A — Plan IHM 010, T1.5 : documentation et clôture

> À coller dans une session ouverte dans le checkout principal `gestion-budget-ihm`.
> Rôle : 🟣 DOCly, ou MAINa qui délègue à DOCly. Les commits sont faits par la session, avec des `git add` sur des chemins explicites.

## Contexte
- Plan : `.claude/plans/010_gestion_401_auth_oidc_backend.plan.md` (session et erreurs HTTP, ex-plan 008, renuméroté).
- Le code est mergé (PR **#739**), les tests aussi (PR **#741**). Le 👤 a validé le **Gate #3 par le merge de #741**.
- Preuves T1.4 :
  - 1171/1171 tests (109 fichiers) ;
  - couverture 98,05 % des lignes et 89,06 % des branches ; fichiers du plan ≥ 89 % ;
  - lint : 0 erreur ; build OK ;
  - régression prouvée : en neutralisant la garde anti-réentrance, le test « 3×401 en parallèle » passe au rouge.
- ADR : `docs/adr/008-gestion-erreurs-http-et-session.md`.

## Branche
`docs/ihm-010-cloture`, déjà créée depuis `origin/master` (5899031), sans upstream. Vérifier avec `git branch --show-current` et `git status --short` (arbre propre attendu).

## À lire avant d'écrire
- `.claude/CLAUDE.md` et le skill `conventions-doc` ;
- le plan 010 et `.claude/plans/010_reports/PHASE_1_TESTS_REPORT.md` ;
- l'ADR 008 et `docs/ARCHITECTURE.md` ;
- le code mergé : `src/main/Services/HttpError.ts`, `ClientHTTP.service.ts`, `CallAndNotify.service.ts`, `src/main/hooks/useAuthTokenSync.ts`, `useFetch.ts`, `Components/mainpages/MainPage.component.tsx`, `Components/infos/Infos.component.tsx`, `Components/analyses/*`.

Chaque affirmation de la doc doit être vérifiée dans le code.

## Tâches

### 1. `docs/ARCHITECTURE.md`
Remplacer la règle « 403 → logout » par la gestion actuelle :
- Erreur typée **`HttpError`** (`status`, `statusText`, `body`, `cause`, `isSessionInvalide`) pour toute réponse non-2xx. Une erreur réseau donne une `HttpError` sans statut, avec `cause`.
- 401/403 **avec jeton**, quand le jeton envoyé est encore `getOAuthToken()` : **déconnexion unique**. Garde anti-réentrance non réarmée, gestionnaire enregistré par `useAuthTokenSync` (drapeau sessionStorage, `auth.removeUser()`, puis `location.href = "/"`). Ensuite, toast « Session expirée, reconnectez-vous » sur la page Infos, qui a son propre `ToastContainer`.
- 401/403 **sans jeton**, ou avec un **jeton renouvelé** entre l'envoi et la réponse : simple `HttpError`, sans déconnexion.
- Aucun en-tête `Authorization` sans jeton (plus de `Bearer null`).
- `callAndNotify` / `callWithNotify` / `notifierErreur` (exporté) :
  - aucun toast sur 401/403 ;
  - messages techniques : 503 « Service momentanément indisponible, réessayez », 500 « Erreur interne du serveur, réessayez plus tard », réseau « Serveur injoignable, vérifiez votre connexion » ;
  - surcharge par appel avec `messagesParStatut` ;
  - le libellé du backend ne va que dans la console.
- Analyses : les toasts d'erreur passent par `notifierErreur`.
- `useFetch` accepte l'option `{ enabled }`. `MainPage` attend `auth.isAuthenticated` avant ses appels (cas du F5).

**3 nuances à écrire explicitement :**
1. Un 2xx dont le corps n'est pas du JSON (204 compris) est **rejeté** en `HttpError` : la règle 204 a été retirée.
2. Le repli `logOut()`, utilisé quand aucun gestionnaire n'est enregistré, **n'appelle pas `removeUser`**. L'utilisateur OIDC est resynchronisé par `useAuthTokenSync` après rechargement.
3. Sur 401/403, `notifierErreur` ne logue rien. La trace `console.warn` est émise par `ClientHTTP.call`.

Liens et index :
- Lien vers l'ADR IHM 008. Les ADR serverless 005 (quarkus-oidc) et 008 (`/_info` public) sont cités en texte.
- Index des ADR : ajouter l'**ADR 007** manquant (`007-migration-s3-deploy-aws-cli.md`, statut à lire dans le fichier) et l'ADR 008 (`Acceptée`).
- Section Ressources : corriger le lien **`.github/plans/` → `.claude/plans/`**.

### 2. ADR IHM 008
- Vérifier que le statut est `Acceptée`.
- Ajouter une **note de mise en œuvre** : PR #739 (code) et #741 (tests).
- Lister les évolutions décidées au Gate #2 :
  - déconnexion seulement si la requête portait un jeton, et si c'est encore le jeton courant ;
  - règle 204 retirée ;
  - garde de déconnexion non réarmée ;
  - `MainPage` attend l'authentification ;
  - toasts Analyses passés par `notifierErreur` ;
  - export réservé aux tests retiré (`vi.resetModules`).

### 3. Plan 010 et index des plans
- Journal du plan 010 : ajouter
  - `| #3 | 2026-11-16 | Validation tests T1.4 | ✅ GO (par merge PR #741) | 1171/1171 (109 fichiers), couverture 98,05 % l. / 89,06 % br., fichiers du plan ≥ 89 %, régression prouvée (garde anti-réentrance) |`
  - puis une ligne « T1.5 documentation réalisée, Gate #4 en attente ».
- Marquer **T1.5 réalisée** (avec la liste des fichiers).
- **Section Dette**, ajouter « worktrees imbriqués » :
  - `vite.config.ts` n'exclut pas `.claude/worktrees/` des tests. En local, depuis le checkout principal, vitest compte donc les tests des worktrees (341 fichiers au lieu de 109).
  - `tsconfig.json` inclut `**/*.ts` sans exclusion : les `node_modules` des worktrees provoquent des erreurs TS2428.
  - La CI n'est pas concernée.
  - Le correctif est planifié dans le plan 011 (T0.1).
- `.claude/plans/README.md` : passer le plan 010 à « T1.5 réalisée, Gate #4 en attente ». Le plan 011 reste « Gate #1 GO, en cours ».

### 4. Wiki IHM (dépôt séparé `../gestion-budget-ihm.wiki`)
- Lancer `git -C ../gestion-budget-ihm.wiki status --short` et signaler toute modification non commitée existante.
- `Historique-de-l'Architecture.md`, section v24+ : ajouter **à la fin** des puces existantes une puce « Session et erreurs HTTP (plan IHM 010) » : `HttpError`, déconnexion unique, toast « Session expirée », messages techniques, F5. Mettre à jour la puce qui décrit le plan 011 si elle dit « en attente » (il est en cours, Gate #1 GO).
- **Ne pas commiter le wiki** : c'est le 👤 qui le fait.

## Commits sur `docs/ihm-010-cloture`
1. `docs(architecture): gestion des erreurs HTTP et de la session, index ADR 007/008, lien plans (IHM AP010 T1.5)`
2. `docs(adr): ADR 008 note de mise en œuvre #739/#741 (IHM AP010)`
3. `docs(plans): plan 010 Gate #3 par merge #741, T1.5 réalisée, dette worktrees (IHM)`

Chaque message se termine par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Les `git add` se font sur des chemins explicites.

## Règles du projet (absolues)
- ⛔ Aucune suppression de fichier ou de répertoire.
- ⛔ Aucune commande git irréversible : `reset --hard`, `clean`, `push --force`, `branch -D`, `stash drop`, `checkout --`, `restore`.
- ⛔ **Pas de push ni de merge** sans l'accord du 👤.
- ⛔ Aucun fichier hors périmètre : ni code, ni tests, ni `.env*`, ni `.claude/worktrees/`.
- Ne pas toucher à la pile de stash. Le stash `38ba4e86…` reste à la charge du 👤.

## Livrable
Un bloc handoff YAML contenant :
- les SHA des commits et les fichiers modifiés ;
- les écarts entre la doc et le code ;
- l'état du wiki (modifié, non commité) ;
- les questions ;
- la suite : Gate #4 du plan 010.
