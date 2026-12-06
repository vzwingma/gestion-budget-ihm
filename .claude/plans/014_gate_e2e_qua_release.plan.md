# Plan d'Action 014 — Gate e2e Playwright en QUA avant release PROD

**Document :** `.claude/plans/014_gate_e2e_qua_release.plan.md`
**Date de création :** 2026-12-05
**Statut :** ✅ Clos (2026-12-06) — Gates #0 à #5 ✅ GO 👤. Gate e2e QUA bloquant avant PROD, bouton Release, rapports Playwright publiés sur <https://vzwingma.github.io/gestion-budget-ihm/playwright/>
**Objectif prioritaire :** HIGH
**Périmètre :** `gestion-budget-ihm` (ce plan, plan maître) + `gestion-budget-serverless` (plan backend [`009_gate_e2e_api_qua_release.plan.md`](https://github.com/vzwingma/gestion-budget-serverless/blob/master/.claude/plans/009_gate_e2e_api_qua_release.plan.md), volet API)
**ADR associé :** [ADR 010 — Gate e2e QUA avant release PROD](../../docs/adr/010-gate-e2e-qua-avant-release-prod.md) (`Acceptée`) ; côté backend ADR-012 (`Acceptée`)

---

## Objectif global

Aucune mise en PROD sans scénarios automatisés verts sur la QUA. Tests e2e exécutés à chaque déploiement QUA (`master`) et relancés par un bouton **Release** qui calcule la version, crée le tag et déploie en PROD.

### Existant (analyse 2026-12-05)

| Dépôt | `master` | Tag `*` |
|---|---|---|
| IHM | build QUA → tests unitaires + Sonar → S3 `budget-app-ihm-qua` + invalidation CloudFront | rebuild env PROD → tests unitaires → S3 PROD |
| Backend | build natif → SAM deploy QUA | rebuild natif PROD → SAM deploy PROD |

Aucun test e2e ; tags `vX.Y.Z` manuels, versions indépendantes (IHM v27.x, backend v26.x) ; la PROD ignore l'état de la QUA.

### Décisions 👤 (cadrage + Gate #0, 2026-12-05)

| # | Décision |
|---|---|
| D1 | **Option C (hybride)** : IHM = Playwright bout en bout sur la vraie QUA ; backend = tests d'API **Playwright (TypeScript)** sur la QUA. Chaque dépôt a sa suite et son bouton Release. |
| D2 | Authentification : **compte Google dédié** aux tests. |
| D3 | Données QUA : écriture autorisée (lecture → écriture → suppression) ; résidus tolérés en cas d'échec. |
| D4 | Scénarios : connexion, budget du mois, création/édition d'opération, clôture du mois, analyses. |
| D5 | e2e intégrés au pipeline QUA (`master`) **et** bouton Release (`workflow_dispatch`) qui relance les e2e puis crée le tag. |
| D6 | Échec e2e = **bloque** la PROD. |
| D7 | Push manuel d'un tag **conservé**, mais il passe **aussi** par les e2e QUA (contrôle commit = dernier déploiement QUA vert + e2e) avant la PROD. Pas de contournement sans tests. |
| D8 | Version **calculée** : dernier tag `vX.Y.Z` + incrément choisi (majeure / mineure / correctif). |
| D9 | **Approbation manuelle** sur l'environnement GitHub `PROD`, en plus du gate e2e. |

### Réponses 👤 au Gate #1 (2026-12-05)

- **Q1** — Tag manuel : passe quand même par les e2e (D7 révisée).
- **Q2** — Clôture : scénario inversé → revenir sur le mois précédent (clos), **réouvrir** le budget, puis le **reclôturer**. État final identique à l'état initial.
- **Q3** — Même client OAuth QUA/PROD : le compte de test pourra se connecter en PROD (sans données) — accepté.

---

## Conception (option C)

### Authentification du compte Google dédié

Google bloque l'automatisation de son écran de login → pas de login UI en CI.
1. 👤 consentement **manuel unique** du compte de test (scopes `openid email profile`, `access_type=offline`) sur le client OAuth QUA → `refresh_token`. Script d'aide fourni (T1.1).
2. CI : échange `refresh_token` → `id_token` (`POST https://oauth2.googleapis.com/token`, durée 1 h).
3. IHM : injection de l'utilisateur `oidc-client-ts` dans `sessionStorage` (`oidc.user:<authority>:<client_id>`) via `addInitScript` → **aucune modification du code applicatif**.
4. Backend : aucune modification ; `quarkus-oidc` valide déjà l'`id_token` Google (audience = client ID), principal = email → le compte de test doit exister en base QUA avec ses comptes (prérequis P2).

⚠️ Écran de consentement OAuth en mode **« Production »** obligatoire (en « Testing », refresh token expiré après 7 jours). Refresh token révoqué si changement de mot de passe ou 6 mois sans usage → procédure de renouvellement documentée (Phase 4).

### Chaîne CI/CD cible (IHM)

```
master : build → tests unit + Sonar → deploy S3 QUA → e2e-qua (bloquant, rapport en artefact)
Release (bouton, input: majeure|mineure|correctif)
   → vérifie : HEAD master = dernier déploiement QUA vert
   → e2e-qua (relance)
   → calcule vX.Y.Z → crée le tag
   → appelle le workflow PROD (workflow_call) → approbation 👤 env PROD → deploy
Push manuel d'un tag (D7) → contrôle commit = dernier déploiement QUA vert → e2e-qua → workflow PROD (approbation 👤)
```

Un tag créé avec `GITHUB_TOKEN` ne déclenche pas `on: push: tags` → `build-on-tags.yml` devient appelable (`workflow_call` + version en input) ; sur `push: tags` (D7), il exécute d'abord le contrôle de commit et `e2e-qua` (jobs PROD en `needs`).

---

## Prérequis 👤 (avant Phase 1, hors agents)

- **P1** Créer le compte Google de test ; passer l'écran de consentement OAuth en « Production » ; récupérer le refresh token (script T1.1).
- **P2** Créer en base QUA l'utilisateur et au moins un compte bancaire E2E pour ce compte (via l'IHM QUA, connecté avec le compte de test).
- **P3** Secrets / variables environnement GitHub `QUA` (2 dépôts) : `E2E_GOOGLE_REFRESH_TOKEN` (secret), `E2E_BASE_URL` (var, IHM), `E2E_COMPTE_ID` (var).
- **P4** Environnement GitHub `PROD-VALIDATION` (sans secrets) : *required reviewers* = 👤 (D9) — écart validé au Gate #2 : une seule approbation par release (voir rapport Phases 1–2).

---

## Phase 1 — Implémentation suite Playwright IHM — 🔵 DEVon

**Prérequis :** Gate #1 GO.

- **T1.1** Outillage : `@playwright/test` (devDependency), `e2e/playwright.config.ts` (Chromium seul, `baseURL` = `E2E_BASE_URL`, retries 1 en CI, trace/vidéo `on-first-retry`, reporter HTML), script `npm run e2e`. Script d'aide `e2e/tools/obtenir-refresh-token.md|ts` (P1). Exclure `e2e/` de Vitest, ESLint ajusté, exclusion Sonar.
- **T1.2** Fixture d'authentification : `global-setup` échange refresh token → `id_token`, fixture qui injecte la session OIDC ; échec explicite si secret absent ou refus Google.
- **T1.3** Scénarios (`e2e/specs/`), données préfixées `[E2E] <run id>` :
  1. Connexion : profil affiché, pas d'écran d'erreur.
  2. Budget du mois : sélection compte E2E + mois courant, soldes et liste affichés.
  3. Opération : lecture → création → édition → suppression (nettoyage en `afterEach` best effort, D3).
  4. Réouverture/clôture : mois précédent du compte E2E (clos) → réouvrir → reclôturer ; contrôle de l'état à chaque étape (Q2).
  5. Analyses : page chargée, graphique/données présents.
- **Acceptation :** `npm run e2e` vert en local contre la QUA ; build, lint, tests unitaires existants verts.

## Phase 2 — Intégration CI/CD IHM — 🔵 DEVon

- **T2.1** Workflow réutilisable `.github/workflows/e2e-qua.yml` (`workflow_call` + `workflow_dispatch`) : install Playwright Chromium, run, upload rapport HTML + traces.
- **T2.2** `build-on-master.yml` : job `e2e-qua` après `deploy` (attente fin d'invalidation CloudFront), uniquement sur `push` `master`.
- **T2.3** `release.yml` (`workflow_dispatch`, input `increment`) : contrôle HEAD = dernier run QUA vert, `e2e-qua`, calcul version, création tag (`contents: write`), appel PROD.
- **T2.4** `build-on-tags.yml` : ajout `workflow_call` (input `version`) ; sur `push: tags`, jobs `verif-commit-qua` + `e2e-qua` en préalable bloquant (D7) ; job deploy sous `environment: PROD`.
- **Acceptation :** revue auto code + sécurité (secrets jamais loggés, permissions minimales) → **Gate #2**.

## Phase 3 — Tests de la chaîne — 🟢 QALvin

- 3 exécutions consécutives vertes (stabilité, pas de flaky).
- Échec provoqué (scénario volontairement cassé sur une branche) → ni tag ni PROD.
- Release nominale : tag créé, workflow PROD en attente d'approbation.
- Tag manuel (D7) : e2e exécutés et bloquants (échec → pas de PROD).
- Rapport `014_reports/PHASE_3_*.md` → **Gate #3**.

## Phase 4 — Documentation — 🟣 DOCly

README (lancer les e2e, bouton Release, tag manuel), `docs/ARCHITECTURE.md` (section CI/CD), procédure de renouvellement du refresh token, ADR 010 `Acceptée`, index des plans → **Gate #4**.

## Phase 5 — Publication des rapports Playwright (GitHub Pages) — 🔵 DEVon puis 🟢 QALvin

> Ajout 👤 (2026-12-06) : rendre le dernier rapport Playwright consultable sans télécharger d'artefact. Pas d'historique : chaque publication écrase la précédente.

- **T5.1** Job `publier-rapport` dans `e2e-qua.yml`, après le job e2e (`if: always()` → un rapport en échec est aussi publié) : `actions/upload-pages-artifact` (site = `playwright/` ← `playwright-report/`, + `index.html` racine redirigeant vers `playwright/`) puis `actions/deploy-pages` ; `permissions: pages: write, id-token: write` ; environnement `github-pages` ; `concurrency: pages-e2e` (pas d'annulation en cours).
- **T5.2** Déclencheurs de publication : runs `master`, bouton Release et tag uniquement (les runs de PR gardent l'artefact, pour ne pas écraser le rapport de référence) — ✅ 👤 Q5.2.
- **T5.3** Assainissement avant publication (dépôt **public** → site **public**) : retirer les traces (`data/*.zip` : en-têtes `Authorization` + `X-Api-Key` en clair), garder captures et vidéos des échecs (email du compte de test et données QUA visibles) — ✅ 👤 Q5.1 (rapport public accepté).
- **T5.4** Lien du rapport dans le résumé du job (`$GITHUB_STEP_SUMMARY`) et dans `e2e/README.md`. URL : `https://vzwingma.github.io/gestion-budget-ihm/playwright/` (sous-URL demandée 👤).
- **Prérequis 👤** : Settings → Pages → Source = « GitHub Actions » ; règle de déploiement de l'environnement `github-pages` autorisant `master` et les tags `v*`.
- **Acceptation** : rapport consultable après un run master ; un second run l'écrase ; aucune trace ni en-tête sensible dans le site publié (vérifié par recherche de `Bearer`/`X-Api-Key` dans l'artefact Pages) → **Gate #5**.
- Backend : même mécanique dans `gestion-budget-serverless` (plan 009, Phase 5).

**Réalisation (2026-12-06)** : préparation dans le job `e2e-qua` (environnement QUA, accès aux secrets pour le contrôle) via `.github/scripts/preparer-rapport-pages.py` (copie sans `*.zip` ni viewer `trace/`, redirection racine, contrôle jetons JWT + valeurs de secrets y compris dans le rapport embarqué en base64 ; testé sur un vrai rapport Playwright) puis `upload-pages-artifact` ; job `publier-rapport` (`deploy-pages`, `continue-on-error` : une panne Pages ne bloque pas la release). Contrôle par **valeurs** plutôt que par noms d'en-têtes (`Bearer`/`X-Api-Key` apparaissent légitimement dans le code des specs). Appelants : `pages: write` + `id-token: write` (y compris `release.yml` → `build-on-tags.yml`).

**Décisions 👤 (2026-12-06)** : Q5.1 rapport public ✅ (traces retirées) ; Q5.2 master + Release + tags uniquement ✅ ; publication sous `/playwright`.

---

## Risques

| Risque | Mitigation |
|---|---|
| Refresh token expiré/révoqué → release bloquée | consentement « Production », erreur explicite, procédure de renouvellement documentée (pas de contournement : D7) |
| Tests instables (QUA lente, cold start Lambda) | retries 1, timeouts adaptés, warm-up `/_info` avant scénarios |
| Résidus de données QUA | préfixe `[E2E]`, compte dédié, nettoyage best effort (D3) |
| Version QUA ≠ commit releasé | contrôle HEAD = dernier déploiement QUA vert (T2.3) |
| Fuite de secrets via le rapport publié (traces Playwright) | traces retirées avant publication (T5.3), contrôle automatique `Bearer`/`X-Api-Key` |
| Rupture de contrat introduite par une release backend seule | hors périmètre (option C) ; évolution possible : relancer l'e2e IHM après déploiement backend QUA |

---

## Journal des gates

| Gate | Date | Décision | Commentaire |
|---|---|---|---|
| #0 | 2026-12-05 | ✅ GO | Option C, API backend en Playwright, version calculée, approbation PROD, tag manuel conservé |
| #1 | 2026-12-05 | ✅ GO | Q1–Q3 tranchées ; ADR 010 `Acceptée` |
| #2 | 2026-12-05 | ✅ GO | Suites vertes sur QUA (IHM 5/5, API 10/10) après correctifs PR #800 (sélecteur menu en build prod) et backend #262 ; écarts PROD-VALIDATION et contrôle QUA acceptés |
| #3 | 2026-12-06 | ✅ GO | Phase 3 : 3/3 verts, échec provoqué bloquant, release v27.2.2 et tag manuel v27.2.3 en PROD ; correctifs #800/#801 |
| #4 | 2026-12-06 | ✅ GO | Phase 4 : README (Release), `docs/ARCHITECTURE.md` (pipeline, gate e2e, tests, ADR 010), `e2e/README.md` (CI, prérequis, pièges) — PR #804 |
| #5 | 2026-12-06 | ✅ GO | Phase 5 : rapports publiés depuis `master` (PR #805, correctif Sonar inclus) ; prérequis Pages Source = « GitHub Actions » réglé 👤 (avant : le build Pages depuis la branche écrasait `/playwright`). Clôture du plan |

## Clôture (2026-12-06)

- Livré : e2e Playwright IHM sur QUA (5 scénarios), bloquant sur `master`, bouton Release et tag manuel ; approbation PROD-VALIDATION ; rapport publié sur GitHub Pages (`/playwright`, sans traces, contrôle anti-fuite).
- Suivis hors plan : e2e de `master` annulable par des runs de PR concurrents (groupe de concurrence `e2e-qua-ihm` partagé, une seule exécution en attente) ; PR Renovate #806/#807 (actions Pages v5) ; `.github/scripts/preparer-rapport-pages.py` dupliqué dans le dépôt backend.
