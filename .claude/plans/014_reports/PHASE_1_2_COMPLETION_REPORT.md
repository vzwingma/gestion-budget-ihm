# AP 014 — Rapport Phases 1 et 2 (implémentation suite e2e + CI/CD) — Gate #2

**Date :** 2026-12-05 · **Agent :** 🔵 DEVon · **Branche :** `claude/project-thread-pn3cff` (gestion-budget-ihm + gestion-budget-serverless)

## Livré — IHM (`gestion-budget-ihm`)

| Élément | Fichiers |
|---|---|
| Outillage Playwright (`@playwright/test` ^1.65.2, Chromium, séquentiel, retries 1 en CI, rapport HTML) | `e2e/playwright.config.ts`, `e2e/tsconfig.json`, scripts `e2e`, `e2e:typecheck`, `e2e:lint`, `e2e:refresh-token` |
| Authentification compte de test : refresh token → `id_token` (global setup), injection session `oidc-client-ts` (`sessionStorage`) | `e2e/support/{env,googleAuth,global-setup,fixtures}.ts` |
| Script d'obtention unique du refresh token (poste 👤) | `e2e/tools/obtenir-refresh-token.mjs` |
| 5 scénarios (connexion, budget du mois, CRUD opération, réouverture/clôture mois précédent, analyses) | `e2e/specs/0[1-5]-*.spec.ts`, helpers `e2e/support/pages.ts` |
| Documentation de la suite | `e2e/README.md` |
| Isolation : Vitest exclut `e2e/**`, tsconfig racine exclut `e2e`, ESLint (globals Node), `.gitignore` (session, rapports) | `vite.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore` |
| Workflow réutilisable e2e (env `QUA`, concurrence unique, rapport en artefact) | `.github/workflows/e2e-qua.yml` |
| `master` : attente fin d'invalidation CloudFront puis job `E2E QUA` | `.github/workflows/build-on-master.yml` |
| Bouton Release (incrément majeure/mineure/correctif) : contrôle QUA = HEAD master → e2e → version + tag → PROD | `.github/workflows/release.yml`, `.github/scripts/{verifier-commit-qua,calculer-version}.sh` |
| PROD : `workflow_call` (version + tag), tag manuel = contrôle QUA + e2e bloquants (D7), approbation unique | `.github/workflows/build-on-tags.yml` |

## Preuves

- `npm run e2e:typecheck` ✅ · `npm run e2e:lint` ✅ · `npm run lint` : 0 erreur (221 warnings préexistants) · `npm run typecheck` ✅
- Tests unitaires : `vitest run` → **116 fichiers, 1371 tests verts** (e2e bien exclus).
- **5/5 scénarios verts** en local contre l'IHM (vite dev) branchée sur un **backend simulé** (mock HTTP hors dépôt, jeton factice via `E2E_ID_TOKEN`) : sélecteurs, injection de session et enchaînements validés. ⚠️ Pas encore exécutés contre la vraie QUA (prérequis 👤 P1–P4 non réalisés).
- `calculer-version.sh` : v27.10.1 → v28.0.0 / v27.11.0 / v27.10.2 ; tags non semver (ex. `-rc`) ignorés ; incrément inconnu rejeté.
- YAML des 4 workflows valide (parse). `actionlint` non exécuté (installation refusée dans l'environnement de travail).

## Écarts au plan (à valider au Gate #2)

1. **Approbation PROD via un environnement dédié `PROD-VALIDATION`** (job `approbation-prod`), et non via `PROD` : GitHub demande une approbation **par job** utilisant un environnement protégé ; le backend a 2 jobs `PROD` (build + déploiement). Un seul point d'approbation, `PROD` garde ses secrets sans règle de protection. Même schéma dans les deux dépôts.
2. **Contrôle « QUA = commit releasé »** : le dernier déploiement QUA réussi (tous événements) doit être un push `master` sur ce commit. Les PR (dont Renovate) déploient aussi en QUA : après un déploiement de PR, relancer le workflow `master` (Re-run) avant la release.
3. IHM : secrets OAuth réutilisés (`OIDC_CLIENT_ID`/`OIDC_CLIENT_SECRET` de l'env `QUA`) ; seul `E2E_GOOGLE_REFRESH_TOKEN` est nouveau.
4. `package-lock.json` : npm a retiré les métadonnées `libc` de quelques paquets optionnels lors de l'ajout de Playwright (sans effet fonctionnel).

## Prérequis 👤 avant la première exécution réelle

| # | Action | Dépôt(s) |
|---|---|---|
| P1 | Compte Google de test ; écran de consentement OAuth en **Production** ; `npm run e2e:refresh-token` | — |
| P2 | En QUA : utilisateur du compte de test (droits clôture + création), compte bancaire `Compte E2E` (ou `E2E_COMPTE_LIBELLE`), budget du **mois précédent clos** | — |
| P3 | Env `QUA` : secret `E2E_GOOGLE_REFRESH_TOKEN`, variables `E2E_BASE_URL` (URL IHM QUA), `E2E_COMPTE_LIBELLE` (optionnelle) | IHM |
| P3 | Env `QUA` : secrets `E2E_GOOGLE_REFRESH_TOKEN`, `E2E_OIDC_CLIENT_ID`, `E2E_OIDC_CLIENT_SECRET`, `E2E_API_KEY` ; variable `E2E_API_URL` (sinon `APP_CONFIG_URL_BACKENDS`), `E2E_COMPTE_LIBELLE` (optionnelle) | backend |
| P4 | Créer l'environnement `PROD-VALIDATION` avec *required reviewers* = 👤 (pas de secrets) | les deux |

## Points d'attention

- Une release `majeure` (ex. v28.0.0) ne modifie pas `package.json` (version majeure des builds QUA) : à aligner à la main si besoin.
- Le job `clean-github-packages` du backend reste indépendant de l'approbation (inchangé).
- Résidus de données QUA tolérés si un scénario échoue (D3).

## Suite

Gate #2 → Phase 3 (🟢 QALvin) : exécutions réelles en QUA après prérequis P1–P4 (3 runs verts, échec provoqué bloquant, release nominale, tag manuel).
