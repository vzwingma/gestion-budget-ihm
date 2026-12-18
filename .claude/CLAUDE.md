# Instructions Claude — gestion-budget-ihm

> Config Claude Code (claude.ai/code, CLI, IDEs) — dev orchestré via 5 agents spécialisés.
> Frontend **React/TypeScript** app Budget Management. Backend : repo compagnon [`gestion-budget-serverless`](../gestion-budget-serverless) (microservices Quarkus sur AWS Lambda).
> Harnais générique : plugin `prisme` (gabarit `CLAUDE.template.md` du plugin) + contenu projet. Agents et skills
> génériques **uniquement** fournis par le plugin ; restent dans le dépôt : ce fichier, `PLANS.md`, `settings.json`,
> `hooks/role-boundaries.conf`, `plans/` et les skills projet `conventions-<rôle>`. Audit : `/prisme:update-harness`.

## 🗿 Mode communication

Mode caveman **full** actif par défaut pour toute session. Règles :
- Supprimer : articles, remplissage (just/really/basically/actually/simplement), formules de politesse, hedging
- Fragments OK. Synonymes courts. Termes techniques exacts. Blocs de code inchangés.
- Désactiver uniquement sur demande explicite : `stop caveman` ou `normal mode`

---

## Règle obligatoire MAINa — Plan + ADR

Toute initiative architecturale ou infrastructure (nouvelle fonctionnalité, migration, changement de composant) doit produire **avant** de marquer la tâche terminée :
1. Un fichier `Plan d'Action` dans `.claude/plans/NNN_nom.plan.md` (incrémenter le numéro)
2. Un ADR dans `docs/adr/NNN-titre-court.md` si décision architecturale majeure (`Proposée` avant Gate #1, `Acceptée` au `GO`)
3. Une mise à jour de l'index `.claude/plans/README.md`

Ces livrables sont créés dans le même lot que l'implémentation, pas après coup.

> ⚠️ **Emplacement plans projet = `.claude/plans/`** (plans 001→004 existants). Prioritaire sur le défaut
> `.claude/plans/` des skills génériques (`plan-creation`, `gate-protocol`, `.claude/PLANS.md`) : partout où ils
> citent `.claude/plans/`, lire `.claude/plans/`.

---

## 👋 Agents

Projet **gestion-budget-ihm** : architecture multi-agents orchestrée par le **👤 Développeur humain**, via des
**Plans d'Action (AP)** et des gates humains stricts.

| Agent | Rôle | Livrable |
|---|---|---|
| ⚫ **MAINa** | Maître orchestrateur : cadre, consulte ARCos, crée le Plan d'Action, délègue, tient les gates | Plan d'Action validé + orchestration traçable |
| 🟠 **ARCos** | Architecte en lecture seule, consulté par MAINa | ≥ 2 options comparées + recommandation, contenu ADR |
| 🔵 **DEVon** | Implémentation dans le périmètre du plan | Code + preuves (build, lint, tests existants) |
| 🟢 **QALvin** | Tests nominal / erreurs / limites | Tests verts, couverture ≥ 80 %, détection de régression |
| 🟣 **DOCly** | Documentation | README, `docs/`, `docs/ARCHITECTURE.md`, ADR à jour |

Détails et configuration : agents du plugin `prisme` (dépôt `vzwingma/prisme`) · spécificités projet par rôle : skills `conventions-<rôle>` · historique : `.claude/CHANGELOG.md`.
Les sous-agents ne s'adressent pas au 👤 : questions + bloc `handoff` rendus à MAINa, qui les pose au gate.

---

## 🔄 Workflow strict

1. **Cadrage** (👤) → besoin + critères d'acceptation
2. **Analyse solutions** (🟠 ARCos) → ≥ 2 options + recommandation → **Gate #0** (choix solution)
3. **Plan d'Action** (⚫ MAINa) + ADR `Proposée` → **Gate #1** (validation plan)
4. **Implémentation** (🔵 DEVon) → revue auto code + sécurité → **Gate #2** (validation code)
5. **Tests** (🟢 QALvin) → **Gate #3** (validation tests)
6. **Documentation** (🟣 DOCly) → **Gate #4** (validation doc + clôture)

Gates : skill `gate-protocol` (preuves, `GO` / `AJUSTER` / `STOP`, journal des gates dans le plan).
Pas de parallélisation entre phases séparées par un gate ; possible *au sein* d'une phase (skill `parallel-guide`).

🚀 **Lancement** : `claude --agent prisme:MAINa` (MAINa agent principal, gates interactifs) ou `/prisme:maina <besoin>`.
Travail ciblé : `/prisme:arcos`, `/prisme:devon`, `/prisme:qalvin`, `/prisme:docly` `<demande>` · aide : `/prisme:maina-help`.

---

## 📋 Plans d'Action

- **Plan** : `.claude/plans/<NO>_<slug>.plan.md` · **Rapports** : `.claude/plans/<NO>_reports/PHASE_N_*.md`
- **Index** (plans + statut global uniquement) : `.claude/plans/README.md` · **Guide** : `.claude/PLANS.md`

> Note historique : plan `002_documentation_architecture` archivé dans `.github/plans/` (ancienne structure, non migré — voir `.claude/plans/README.md`).

---

## 📐 Conventions par rôle

Conventions détaillées projet (stack, commandes, nommage, tests, doc) : skills **`conventions-<rôle>`**
(`.claude/skills/conventions-{orchestrator,architect,dev,qa,doc}/SKILL.md`), préchargés par chaque agent —
seule source de vérité.

Anciens fichiers `.claude/instructions/<rôle>.instructions.md` : repris dans les skills (ancien format, retrait
possible sur décision 👤). En cas d'écart, les skills `conventions-<rôle>` priment.

Ce fichier ne garde que le contexte global.

---

## 🔌 Connecteurs MCP (AWS, MongoDB Atlas)

Usage **ponctuel** pendant les travaux (analyse de logs, déploiement QUA, tests e2e) — **pas de supervision continue**.

- **Périmètre : QUA uniquement. PROD exclue**, sans exception. Lecture seule sauf autorisation expresse du 👤.
- **AWS** (MCP `AWS_MCP`) : passer par `run_script` du MCP, jamais l'AWS CLI en Bash. QUA : Lambdas `Utilisateurs`,
  `Paramétrages`, `Comptes`, `Opérations` ; API Gateway `budget-app-QUA`. Usages : logs CloudWatch, config/état Lambda,
  vérif déploiement SAM. Écriture (déploiement, update config) = autorisation expresse.
- **MongoDB Atlas** (MCP `MongoDB_Atlas`) : base QUA = projet « DEV DBs » / `ClusterDev`. Usages : `find`/`count`/`aggregate`,
  schéma, index, alertes. Jamais d'écriture ni `drop`/`deleteMany({})` ; pas de lecture de secrets ni de données perso hors besoin.
- **SonarCloud** (MCP `sonarqube`, projet `vzwingma_gestion-budget-ihm`, publics) : **lecture seule**. Usages : quality gate, issues (ouvertes, par PR), hotspots, couverture, duplications, dépendances. Remplace/complète les `curl` de « Contrôle SonarCloud à chaque PR » (repli `curl` si MCP absent, ex. session cloud ; jeton jamais dans le dépôt ni les messages). Rôles : ⚫ MAINa / 🔵 DEVon / 🟢 QALvin : vérifier gate + issues avant de déclarer une PR prête, corriger si KO.
- **Anomalie détectée** (erreur Lambda, timeout Mongo, écart de données…) : créer une issue GitHub (preuves : horodatage, extrait de log, requête) **puis agir** (correctif ou proposition au gate).
- Rôles : ⚫ MAINa / 🔵 DEVon / 🟢 QALvin utilisent les connecteurs (diagnostic, vérif QUA, e2e) ; 🟠 ARCos et 🟣 DOCly
  n'en ont pas l'usage (analyse/doc sur preuves rapportées par les autres).
- Accès : MAINa, DEVon, QALvin du plugin `prisme` héritent des outils de la session, donc de ces serveurs MCP (pas de liste `tools` fermée) ; ARCos et DOCly gardent une liste fermée, sans MCP.
- IHM : sert à vérifier les données/endpoints QUA consommés (e2e Playwright, contrats API) ; aucune ressource AWS/Mongo propre à l'IHM (hébergement S3/CloudFront : lecture seule, déploiement via CI).

---

## Présentation du Projet

Frontend web **React 19 / TypeScript / Vite** de l'application de gestion de budget personnel (comptes, budgets
mensuels, opérations, analyses). Authentification Google OIDC ; consomme les microservices Quarkus du backend
`gestion-budget-serverless` via AWS API Gateway. Hébergement statique S3 + CloudFront. Interface en français.

---

## Commandes

Node version pinned via `.nvmrc` (voir fichier version exacte) — `nvm use` avant toute commande.

```bash
# Install dependencies
npm ci --ignore-scripts

# Start with a specific environment
npm run start:dev     # uses .env.dev
npm run start:qua     # uses .env.qua
npm run start:prod    # uses .env.prod

# Build for production
npm run build         # minifies CSS then runs vite build (outputs to dist/)

# Run all tests (Vitest watch mode)
npm run test

# Run tests with coverage (CI mode, no watch)
npm run test:coverage   # vitest run --coverage

# Run a single test file
npx vitest run src/path/to/Component.test.tsx

# Lint
npm run lint
```

Env files (préfixe `VITE_*`, migré depuis `REACT_APP_*` — voir `docs/adr/001-migration-cra-vers-vite.md`) : en local, `.env.{dev,qua,prod}` à la racine (ignorés par git, lus par `start:*`, modèle `.env.model`) ; en CI, `external-ressources/conf/.env.{dev,staging,production}` (versionnés avec placeholders, copiés en `.env` racine). Ils définissent :
- `VITE_CONFIG_URL_COMPTES`, `_OPERATIONS`, `_PARAMS`, `_UTILISATEURS` – URLs microservices
- `VITE_CONFIG_OIDC_*` – credentials Google OIDC
- `VITE_CONFIG_API_KEY` – clé AWS API Gateway envoyée en `X-Api-Key` chaque requête

---

## Architecture

Détail : `docs/ARCHITECTURE.md`.

### Layers
```
src/main/
├── Components/      # React UI components (TSX)
├── hooks/           # Custom hooks (useAuthTokenSync, useBudgetContext, useFetch)
├── Models/          # TypeScript data models + React Context
├── Services/        # HTTP client + auth token management + CallAndNotify
└── Utils/           # Constants, enums, utility functions, Debug.utils (debug())
```

### Data flow
1. **Auth** – `react-oidc-context` gère Google OAuth. `Auth.service.ts` stocke/récupère token. `AuthTokenSync` (monté à la racine dans `Main.tsx`) synchronise token OIDC → localStorage via `useAuthTokenSync`.
2. **HTTP** – Tous appels backend via `ClientHTTP.service.ts`, attache headers `X-Api-Key` + `Authorization: Bearer <token>`. URLs utilisent `{{}}` placeholders positionnels, remplacés via argument array `params`.
3. **State** – État global dans `BudgetContextProvider.tsx` (React Context), scindé en `BudgetSelectionContext` (comptes, compte/date, catégories) et `CurrentBudgetContext` (budget/opération courants) ; hooks ciblés `useBudgetSelection()` / `useCurrentBudget()`, agrégat `useBudgetContext()`. État local UI: `useState`/`useMemo`/`useCallback` composants fonctionnels.
   **Data-fetching** – `useFetch(fetcher, deps)` + variantes Promise `fetch*` des `*.extservices.ts` (enveloppées par `callWithNotify` : log + toast + relance). `callAndNotify` (callback) reste pour les actions/sauvegardes.
4. **Routing** – `HashRouter` de `react-router-dom@7`.

### Component conventions
- Tous composants **fonctionnels**, typing `React.FC<Props>`.
- Props définies à côté du composant (`*.component.tsx`) ou dans un `*.props.ts` voisin si partagées dans une feature (plus de fichier centralisé).
- Feature folders miroir noms domaine: `analyses/`, `budgets/`, `operations/`.
- Sub-composants page dans sous-dossier `subcomponents/`; boutons action dans `actions/`.
- Hooks custom dans `src/main/hooks/`. Lecture de données : `useFetch` + `fetch*` (`callWithNotify`) ; actions/sauvegardes : `callAndNotify` (`Services/CallAndNotify.service.ts`). Contexte budget : préférer `useBudgetSelection()` / `useCurrentBudget()` à `useBudgetContext()` si une seule moitié est lue.
- Pas de `console.log` (ESLint `no-console`, `warn`/`error` OK) : logs debug via `debug()` (`Utils/Debug.utils.ts`, actif si `VITE_CONFIG_DEBUG` défini).
- Édition d'opération : état **immuable** (jamais muter `currentOperation` du contexte ni un state en place — copier) ; logique dans le hook `useOperationEditForm` (dans `detail/`, brouillon `editOperation`) + fonctions pures de `OperationDetailPage.controller.ts` ; le brouillon devient `currentOperation` **uniquement au succès** de la sauvegarde (`saveOperation` → commit).
- Pages budget (`BudgetPage`, `RecurrentsPage`) : données communes via `useBudgetPageData` (`Components/budgets/shared/`) ; `groupOperations` / `prepareBudget` à référence stable.
- Icône de banque (`itemIcon` de l'API) : toujours via `getBanqueIconSrc` (`Utils/Banque.utils.ts`), jamais concaténée dans `<img src>`.
- Saisie de formule (champ Montant) : évaluer via `evaluateEquation` (`Utils/Equation.utils.ts`), jamais `eval` / `new Function`.
- Réserve mensuelle (`operation.reserve`, ADR-014 backend) : restant/alerte calculés par l'API, affichés via `Utils/renderers/Reserve.renderer.tsx` ; état figé « prévue » (aucune action d'état) ; ne jamais recalculer le restant côté IHM.
- Items de liste en `React.memo` + handlers `useCallback`. Routes `MainPage`/`Infos` en `React.lazy` + `Suspense`.
- Material-UI 9 (`@mui/material`) seule lib UI. `Box`/`Grid` layout; `useMediaQuery`/`useTheme` responsive.

### Key enums & constants
- `AppTechEnums.constants.ts` – `API_GW_ENUM` (clé API gateway, refs env var)
- `AppBusinessEnums.constants.ts` – types opération, statuts, périodicités

---

## Conventions transverses

Uniquement ce qui concerne **tous** les agents :
- Dépendances : MAJ pilotées par **Renovate** (`renovate.json`) — PR auto à valider.
- Qualité : gate **SonarCloud** obligatoire (lint + tests + coverage `coverage/lcov.info`).
- **Contrôle SonarCloud à chaque PR** : avant de déclarer une PR prête, lire son quality gate + issues (API publique, sans jeton, projet `vzwingma_gestion-budget-ihm`) et corriger si KO :
  `curl -s "https://sonarcloud.io/api/qualitygates/project_status?projectKey=vzwingma_gestion-budget-ihm&pullRequest=<N>"` puis
  `curl -s "https://sonarcloud.io/api/issues/search?componentKeys=vzwingma_gestion-budget-ihm&pullRequest=<N>&resolved=false"`. L'analyse n'existe qu'après la CI de la PR (attendre).
  Hôte `sonarcloud.io` à autoriser dans l'environnement cloud. Jamais de jeton dans le dépôt ni dans les messages.
- Commits / branches / revue : pas de convention formalisée à date → suivre l'historique git ; ne pas en inventer.

---

## 🕸️ Graphify (graphe de connaissance)

Graphe (code + docs + ADR + plans + images) dans `graphify-out/` (`graph.json`, `GRAPH_REPORT.md`, `graph.html`).
Règles génériques + usage par rôle : skill **`prisme:graphify-usage`** ; valeurs projet (god nodes) : `conventions-<rôle>`.

- Question structurelle (architecture, relations cross-fichiers, impact, liens doc ↔ code) : graphe d'abord
  (`graphify query` / `explain` / `path`). Recherche ciblée simple (« où est défini X ») → `grep`/`Read` direct.
- Graphe = carte, pas vérité : vérifier en source ; arêtes `INFERRED` = hypothèses.
- Graphe ancien ou évolution significative (fin de plan, refonte) : **proposer** `/graphify --update` (incrémental) ou
  `/graphify --force` (après suppressions) ; exécution = décision 👤.
- `graphify-out/` actuellement versionné (exception aux autres projets, qui l'ignorent) : ne pas committer de mise à
  jour sans décision 👤.

---

## 🏛️ Analyse d'architecture (Archify)

Skill `archify` installé localement (`.claude/skills/archify/`, non versionné) ; règles + usage par rôle : skill
**`prisme:archify-usage`** ; valeurs projet (langage `ts`, couches) : `conventions-<rôle>`.

- Santé architecture (couches, cycles d'import, couplage, complexité) → `code-analysis prepare` avec
  `--config .archify/analysis.config.json` (versionné) ; sorties `.archify/analysis-*` locales.
- Diagrammes (architecture, séquence, workflow…) → `finalize`, sur besoin (ADR, doc, gate).
- Signal statique, pas preuve : vérifier en source. Modifier couches/règles = décision 👤.

---

## État du Projet et Points d'Attention

### Environment & Deployment
- CI build env `qua`, deploy bucket S3 (`budget-app-ihm-qua`) + invalidation CloudFront.
- Tags release déclenchent build+deploy `prod`.
- Gate qualité SonarCloud tourne après lint+tests; coverage lu depuis `coverage/lcov.info`.

### Points d'attention
- Projet en évolution, migré CRA → Vite (AP 001, ADR-001) ; migration dépendances TS/Vite partiellement reportée (AP 003 : TS v7 / typescript-eslint bloqués npm).
- Contrats API couplés au backend `gestion-budget-serverless` : toute évolution modèle → vérifier côté backend.
- Ancienne structure `.github/` (agents v2.x, plans) conservée pour référence historique.
- AP 006 (revue architecture React) : **clos** (lots 1 à 6 livrés et mergés). `useFetch` adopté, contexte budget scindé, état d'édition d'opération immuable, `evaluateEquation` (plus de `new Function`), Props co-localisées, `useBudgetPageData` pour les pages budget. T12 non retenu (décision 👤 2026-10-27, ADR 002 Rejetée) ; `logAuth` conservé en debug (risque accepté). Dette mineure résiduelle : voir « Dette restante » de `.claude/plans/006_revue_architecture_react.plan.md`.

---

## 🗜️ Compact instructions

Lors d'un `/compact` (ou compaction automatique) en session de Plan d'Action, conserver en ≤ 200 mots :
plan courant (numéro, titre, statut), phase active + tâches restantes + agent, décisions validées (gates),
questions ouvertes, prochaine action. Supprimer : détail des tâches ✅, confirmations courtes, lectures de
fichiers et sorties de commandes sans résultat durable.

---

## 🔐 Règles absolues

Tous agents respectent, sans exception ni dérogation :

- ⛔ JAMAIS supprimer fichiers/répertoires (`rm`, `rmdir`, `del`, `Remove-Item`…)
- ⛔ JAMAIS commandes SQL destructives (`DROP`, `TRUNCATE`, `DELETE` sans `WHERE`)
- ⛔ JAMAIS commande git irréversible (`git clean`, `git reset --hard`, `push --force`, `branch -D`, `stash drop`, `checkout --`, `restore`)
- ⛔ JAMAIS modifier fichiers hors périmètre de la tâche (ni hors de son rôle)
- ⛔ **Respect ABSOLU `.copilotignore`** : jamais lire, rechercher, écrire, exécuter ni référencer les fichiers listés ; jamais contourner (chemins alternatifs, symlinks, reconstitution)

En cas de doute → demander confirmation au 👤 Développeur humain. Opération voulue mais bloquée → le 👤 l'exécute lui-même.

**Application déterministe** (pas seulement déclarative) :
- `.claude/settings.json` → `permissions.deny` (commandes destructives Bash/PowerShell, fichiers sensibles, chemins `.copilotignore` en `Read()`/`Edit()`) ; `ask` pour `git rm`.
- Hook `PreToolUse` `guard.sh` (fourni par le plugin) → bloque les formes que les règles ne voient pas (`sh -c "rm …"`, `/bin/rm`, `git -C . reset --hard`, SQL), les écritures dans `.copilotignore`, et les **frontières de rôle** (`.claude/hooks/role-boundaries.conf`).

> État : `.claude/settings.json` porte les règles `deny` / `ask` (commandes destructives + fichiers `.env*` sensibles).
> `.claude/settings.json` déclare aussi le plugin `prisme` (marketplace `vzwingma`, dépôt `vzwingma/prisme`). Le hook `guard.sh`
> n'y est **pas** déclaré : il est fourni par le plugin, qui lit `.claude/hooks/role-boundaries.conf` du projet.
> Sans le plugin (ex. session cloud), seules les règles `deny` s'appliquent.
> Pas de `.copilotignore` à date.

---

## 📖 Références

- Agents et skills génériques : plugin `prisme` ([vzwingma/prisme](https://github.com/vzwingma/prisme))
- Conventions projet : [`skills/conventions-<rôle>/`](./skills/)
- [Plans d'Action](./PLANS.md) — Guide complet
