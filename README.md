## Application Web de gestion du budget

| Module                                                                       | Version                                                                                                                                               |
|------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| [IHM](https://github.com/vzwingma/gestion-budget-ihm)                        | [![GitHub version](https://badge.fury.io/gh/vzwingma%2Fgestion-budget-ihm.svg)](https://badge.fury.io/gh/vzwingma%2Fgestion-budget-ihm)               |
| [Services serverless](https://github.com/vzwingma/gestion-budget-serverless) | [![GitHub version](https://badge.fury.io/gh/vzwingma%2Fgestion-budget-serverless.svg)](https://badge.fury.io/gh/vzwingma%2Fgestion-budget-serverless) |

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/vzwingma/gestion-budget-ihm?utm_source=readme&utm_medium=badge)

### Statut

[![CI/CD - Snapshot IHM](https://github.com/vzwingma/gestion-budget-ihm/actions/workflows/build-on-master.yml/badge.svg)](https://github.com/vzwingma/gestion-budget-ihm/actions/workflows/build-on-master.yml)
[![CI/CD - Release IHM](https://github.com/vzwingma/gestion-budget-ihm/actions/workflows/build-on-tags.yml/badge.svg)](https://github.com/vzwingma/gestion-budget-ihm/actions/workflows/build-on-tags.yml)

[![GitHub issues](https://img.shields.io/github/issues-raw/vzwingma/gestion-budget-ihm.svg?style=flat-square)](https://github.com/vzwingma/gestion-budget-ihm/issues)
[![Known Vulnerabilities](https://snyk.io/test/github/vzwingma/gestion-budget-ihm/badge.svg?targetFile=package.json)](https://snyk.io/test/github/vzwingma/gestion-budget-ihm?targetFile=package.json)
[![Dépendences](https://img.shields.io/librariesio/github/vzwingma/gestion-budget-ihm.png)](https://libraries.io/github/vzwingma/gestion-budget-ihm)

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=vzwingma_gestion-budget-ihm&metric=alert_status)](https://sonarcloud.io/dashboard?id=vzwingma_gestion-budget-ihm)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=vzwingma_gestion-budget-ihm&metric=sqale_rating)](https://sonarcloud.io/dashboard?id=vzwingma_gestion-budget-ihm)
[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=vzwingma_gestion-budget-ihm&metric=reliability_rating)](https://sonarcloud.io/dashboard?id=vzwingma_gestion-budget-ihm)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=vzwingma_gestion-budget-ihm&metric=security_rating)](https://sonarcloud.io/dashboard?id=vzwingma_gestion-budget-ihm)

### Description

Frontend React/TypeScript strict de gestion du budget . L'application permet de consulter les comptes, analyser les operations, gerer les budgets et naviguer via `HashRouter`. Les echanges HTTP passent par
`ClientHTTP.service.ts`, avec etat global centralise dans `BudgetContextProvider.tsx`.

---

## Prérequis

- **Node.js** version épinglée dans `.nvmrc` et **npm 10+**
- Un fichier `.env.dev` (ou `.env.qua` / `.env.prod`) sous `external-ressources/conf/`

---

## Installation

```bash
npm ci --ignore-scripts
```

---

## Démarrage local 

```bash
npm run start:dev     # utilise .env.dev (http://localhost:3000)
npm run start:qua     # utilise .env.qua
npm run start:prod    # utilise .env.prod
```

---

## Commandes

```bash
# Lancer tous les tests (mode watch)
npm run test

# Tests en CI (sans watch, avec coverage)
npm run test:coverage

# Lancer le linter
npm run lint

# Build de production
npm run build

# Tests e2e Playwright sur la QUA (voir e2e/README.md)
npm run e2e
```

---

## Mise en production (Release)

La PROD n'est déployée qu'après des **tests e2e Playwright verts sur la QUA** (AP 014, [ADR 010](docs/adr/010-gate-e2e-qua-avant-release-prod.md)) :

- **Bouton Release** : Actions → *Release IHM (QUA → PROD)* → *Run workflow* sur `master`, choisir l'incrément. Le workflow vérifie que la QUA exécute HEAD de `master`, relance les e2e, crée le tag `vX.Y.Z` puis attend l'approbation (environnement `PROD-VALIDATION`). Après déploiement PROD réussi, une GitHub Release est créée avec notes générées automatiquement (un tag poussé à la main n'en crée pas).
- **Tag manuel** : `git tag vX.Y.Z origin/master && git push origin vX.Y.Z` → mêmes contrôles (QUA, e2e) puis approbation.
- Ne pas fusionner/mettre à jour une PR (Renovate compris) juste avant : elle redéploie la QUA et bloque la release.

Voir le [contrat API des enums](docs/ARCHITECTURE.md#contrat-api-des-enums) :
normalisation des valeurs legacy en requêtes/réponses, sans mutation, valeurs inconnues rejetées.
Déploiement coordonné recommandé **serveur puis IHM** : la nouvelle IHM n'est pas compatible
avec l'ancien backend Jackson 3.
Les tests de régression sont dans `OperationEnumContract.test.ts` et `ClientHTTP.service.test.ts`.

---

## Variables d'environnement

Préfixe `VITE_*` (migré depuis `REACT_APP_*`, voir [ADR 001](docs/adr/001-migration-cra-vers-vite.md)). Chaque fichier `.env.*` doit définir :

| Variable | Description |
|---|---|
| `VITE_BUDGET_VERSION` | Version affichée. DEV/QUA : `[ENV].[VERSION].[DATE_HEURE]` (ex. `QUA.27.20261026-1018`), calculée par la CI qui remplace le placeholder `__BUDGET_IHM_VERSION__` (heure de Paris) ; en local, valeur saisie à la main dans `.env` (modèle `.env.model`) ; PROD : version du tag. Détails : [Architecture](docs/ARCHITECTURE.md#version-affichée-vite_budget_version) |
| `VITE_CONFIG_URL_COMPTES` | URL µService comptes |
| `VITE_CONFIG_URL_OPERATIONS` | URL µService opérations |
| `VITE_CONFIG_URL_PARAMS` | URL µService paramètres |
| `VITE_CONFIG_URL_UTILISATEURS` | URL µService utilisateurs |
| `VITE_CONFIG_OIDC_AUTHORITY` | URL autorité OIDC (Google) |
| `VITE_CONFIG_OIDC_CLIENT_ID` | Client ID Google OAuth |
| `VITE_CONFIG_API_KEY` | Clé API Gateway AWS (`X-Api-Key`) |
| `VITE_CONFIG_DEBUG` | *(optionnel)* Mode debug : si renseigné, active les logs `debug()` (voir `Utils/Debug.utils.ts`). Actif dans `.env.dev` |

> Toute variable `VITE_*` utilisée par le code est publiée dans le site : n'y mettre aucun secret. La connexion Google n'en a pas besoin ([ADR 012](docs/adr/012-connexion-google-sans-secret.md)).
>
> Hors mode debug, seuls `console.warn` / `console.error` sont émis (règle ESLint `no-console`).

---

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Instructions Copilot](.github/copilot-instructions.md)
- [Wiki du projet](https://github.com/vzwingma/gestion-budget-ihm/wiki)
- [Backend (gestion-budget-serverless)](https://github.com/vzwingma/gestion-budget-serverless)
