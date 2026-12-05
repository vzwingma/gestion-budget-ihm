# ADR 010 — Gate e2e Playwright en QUA avant release PROD

---

**Date :** 2026-12-05
**Statut :** Acceptée (Gate #1 GO 👤, 2026-12-05)
**Décideurs :** 🟠 ARCos + 👤 Développeur humain

---

## Contexte

Un tag `vX.Y.Z` poussé à la main reconstruit et déploie l'IHM (et le backend) en PROD sans vérifier l'état de la QUA. Aucun test e2e n'existe. L'authentification passe par Google OIDC, dont l'écran de login ne peut pas être automatisé en CI.

## Décision

**Nous avons décidé de** conditionner la mise en PROD à une suite Playwright exécutée sur la QUA réelle (IHM + backend), lancée à chaque déploiement QUA et relancée par un bouton Release qui calcule la version, crée le tag et appelle le déploiement PROD (soumis à approbation manuelle). L'authentification utilise un compte Google dédié : refresh token obtenu une fois manuellement, échangé en CI contre un `id_token` injecté dans la session `oidc-client-ts`.

## Alternatives Considérées

### Option C : hybride — e2e IHM bout en bout + tests d'API backend ✅ Retenue

- **Avantages** : contrat IHM ↔ backend couvert côté IHM ; chaque dépôt autonome pour sa release ; diagnostic backend plus rapide.
- **Inconvénients** : deux suites à maintenir ; une release backend seule ne rejoue pas l'e2e IHM.

### Option A : e2e bout en bout uniquement (suite IHM)

- **Avantages** : une seule suite.
- **Inconvénients** : la release backend dépend d'un autre dépôt (déclenchement inter-dépôts) ; diagnostic lent.
- **Raison du rejet** : couplage des releases.

### Option B : IHM avec API simulée + tests d'API backend

- **Avantages** : rapide, déterministe.
- **Inconvénients** : rupture de contrat IHM ↔ backend non détectée.
- **Raison du rejet** : ne valide pas la QUA réelle.

### Authentification — alternatives écartées

- Login UI Google automatisé : bloqué par Google (détection de robot, 2FA).
- Mode d'authentification de test en QUA : modifie le backend et affaiblit la sécurité.

## Conséquences

### Positives
- Aucune release PROD (bouton) sans e2e vert sur le commit déployé en QUA.
- Aucun changement du code applicatif.

### Négatives / Compromis
- Secret longue durée (refresh token) à gérer et renouveler ; consentement OAuth en mode « Production » requis.
- Données de test résiduelles en QUA tolérées.
- Le push manuel d'un tag reste possible mais exécute aussi les e2e QUA avant la PROD : aucun chemin vers la PROD sans tests.

### Neutres
- Mise à jour `docs/ARCHITECTURE.md` (CI/CD) et README.

## Mise en œuvre

- **Fichiers impactés** : `e2e/`, `package.json`, `vite.config.ts`, `.github/workflows/{e2e-qua,release,build-on-master,build-on-tags}.yml`.
- **Tâches de suivi** : plan 014 (Phases 1 à 4).

## Références

- Plan d'Action associé : `.claude/plans/014_gate_e2e_qua_release.plan.md`
- Backend : `gestion-budget-serverless` plan 009, ADR-012
- [Playwright — Authentication](https://playwright.dev/docs/auth)
