# Tests e2e Playwright — QUA (AP 014)

Scénarios bout en bout exécutés sur l'IHM **QUA réelle** (IHM + backend), bloquants pour la mise en PROD.

| # | Scénario | Spec |
|---|---|---|
| 1 | Connexion du compte de test, onglets privés, aucun 401/403 | `specs/01-connexion.spec.ts` |
| 2 | Budget du mois courant du compte E2E | `specs/02-budget-du-mois.spec.ts` |
| 3 | Opération : création → modification → suppression (`[E2E] <run id>`) | `specs/03-operation-crud.spec.ts` |
| 4 | Mois précédent (clos) : réouverture puis reclôture | `specs/04-reouverture-cloture.spec.ts` |
| 5 | Analyses du mois courant | `specs/05-analyses.spec.ts` |

## Authentification

Google interdit l'automatisation de son écran de login. La suite utilise un **compte Google dédié** :
1. un refresh token obtenu une seule fois à la main (`npm run e2e:refresh-token`, voir l'en-tête de `tools/obtenir-refresh-token.mjs`) ;
2. en exécution, `support/global-setup.ts` l'échange contre un `id_token` (1 h) ;
3. `support/fixtures.ts` injecte la session dans le `sessionStorage` (clé `oidc-client-ts`) avant le chargement de l'application.

Aucune modification du code applicatif ni du backend.

### Lancer `npm run e2e:refresh-token`

Le script a besoin du client OAuth (`E2E_OIDC_CLIENT_ID`, `E2E_OIDC_CLIENT_SECRET`). Trois façons :

- **Fichier local (recommandé, tous OS)** : créer `e2e/.env.e2e` (ignoré par git), lu automatiquement :
  ```
  E2E_OIDC_CLIENT_ID=xxx.apps.googleusercontent.com
  E2E_OIDC_CLIENT_SECRET=yyy
  ```
- **Variables du terminal** :
  - bash / zsh / Git Bash : `E2E_OIDC_CLIENT_ID='xxx' E2E_OIDC_CLIENT_SECRET='yyy' npm run e2e:refresh-token`
  - PowerShell : `$env:E2E_OIDC_CLIENT_ID='xxx'; $env:E2E_OIDC_CLIENT_SECRET='yyy'; npm run e2e:refresh-token`
  - cmd : `set "E2E_OIDC_CLIENT_ID=xxx" && set "E2E_OIDC_CLIENT_SECRET=yyy" && npm run e2e:refresh-token`
- **Saisie** : sans rien définir, le script demande les deux valeurs.

Le port 3000 doit être libre (pas de `npm run start:*` en parallèle).

## Prérequis (QUA)

- Compte Google de test ; écran de consentement OAuth en mode **« Production »** (en « Testing », le refresh token expire après 7 jours).
- Utilisateur du compte de test en base QUA, avec le droit `DROIT_CLOTURE_BUDGET` (`DROIT_CREATE_OPERATION` est ajouté par l'IHM, pas stocké en base).
- Compte bancaire `E2E_COMPTE_LIBELLE` appartenant au compte de test, avec un budget du **mois précédent clos** (scénario 4).

## Variables

| Variable | Rôle | CI (environnement GitHub `QUA`) |
|---|---|---|
| `E2E_BASE_URL` | URL de l'IHM QUA | variable |
| `E2E_OIDC_CLIENT_ID` / `E2E_OIDC_CLIENT_SECRET` | client OAuth Google (identique à l'IHM) | secrets `OIDC_CLIENT_ID` / `OIDC_CLIENT_SECRET` |
| `E2E_GOOGLE_REFRESH_TOKEN` | refresh token du compte de test | secret |
| `E2E_COMPTE_LIBELLE` | libellé du compte bancaire de test (défaut `Compte E2E`) | variable |
| `E2E_OIDC_AUTHORITY` | défaut `https://accounts.google.com/` (= `VITE_CONFIG_OIDC_AUTHORITY`) | — |
| `E2E_ID_TOKEN` | développement local : `id_token` fourni directement (court-circuite l'échange) | — |
| `E2E_CHROMIUM_PATH` | développement local : binaire Chromium déjà installé | — |

## Lancer

```bash
npx playwright install chromium   # première fois
npm run e2e                        # rapport : e2e/playwright-report/
npm run e2e:typecheck
```

## Renouveler le refresh token

Symptôme : `Échange du refresh token refusé par Google (HTTP 400) : invalid_grant` (révocation, changement de mot de passe du compte de test, 6 mois sans usage, ou consentement en mode « Testing »).
Relancer `npm run e2e:refresh-token` avec le compte de test, puis mettre à jour le secret `E2E_GOOGLE_REFRESH_TOKEN` (environnement `QUA`) dans **les deux dépôts**.

## Données

Les opérations créées portent le préfixe `[E2E] <run id>` et sont supprimées en fin de scénario ; un résidu en cas d'échec est toléré (décision 👤).

## Dans la CI

- `e2e-qua.yml` : après chaque déploiement QUA de `master`, et rappelé par le bouton Release (`release.yml`) et le tag manuel (`build-on-tags.yml`). Un échec bloque la PROD. Artefact : `playwright-report-ihm`.
- Dernier rapport (runs `master`, Release et tags `v*`, réussis ou en échec) publié sur GitHub Pages : <https://vzwingma.github.io/gestion-budget-ihm/playwright/>. Chaque publication écrase la précédente. Les traces (`*.zip`, en-têtes d'authentification en clair) sont retirées et le site est contrôlé (aucun jeton JWT ni valeur de secret, sinon pas de publication) par `.github/scripts/preparer-rapport-pages.py`. Les runs de PR ne publient pas (artefact seulement). Un échec de publication ne bloque pas la release.
- Prérequis Pages : Settings → Pages → Source = « GitHub Actions » ; environnement `github-pages` autorisant `master` et les tags `v*`.
- Prérequis GitHub : environnement `QUA` (variables `E2E_BASE_URL`, `E2E_COMPTE_LIBELLE` ; secrets `OIDC_CLIENT_ID`/`OIDC_CLIENT_SECRET`, `E2E_GOOGLE_REFRESH_TOKEN`) ; environnement `PROD-VALIDATION` avec relecteur obligatoire.
- Le client OAuth du refresh token doit être celui accepté par le backend QUA (`OIDC_JWT_ID_APPUSERCONTENT`) : sinon 401 → déconnexion de l'IHM → tous les scénarios échouent.
- Sélecteurs : pas de `data-testid` MUI en build de production (retiré par MUI) → rôles, libellés ou classes.
