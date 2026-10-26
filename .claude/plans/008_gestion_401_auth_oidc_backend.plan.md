# Plan d'Action 008 — IHM : gérer le 401 du backend (authentification `quarkus-oidc`)

**Date création :** 2026-10-25
**Statut :** ⏳ Planifié (hors périmètre immédiat — non démarré)
**Porteur :** ⚫ MAINa
**Origine :** plan serverless `gestion-budget-serverless/.claude/plans/004_revue_architecture_backend.plan.md`, ex-tâche T0.7 (décision 👤 au Gate #2 du 2026-10-25 : traiter côté IHM, dans un plan dédié)

---

## Objectif global

Le backend passe la validation des jetons Google sur `quarkus-oidc` (ADR-005 serverless). Un jeton absent, expiré
ou invalide renvoie maintenant **401** au lieu de 403, y compris sur les endpoints `@PermitAll` (`/_info`, GET
`parametrages`) quand l'en-tête `Authorization` contient un jeton invalide ou `Bearer null`.

Aujourd'hui, `ClientHTTP.service.ts` ne déconnecte (`logOut()`) que sur 403. Sur 401, il lève une erreur.
Le 401 doit être traité comme le 403 pour que l'utilisateur soit redirigé vers la connexion.

**Contrainte :** à livrer **avant le déploiement PROD** du Lot 0 serverless (plan 004, Phase 0).

---

## Phase 1 — Traiter le 401 comme le 403

### Critères de réussite
- Une réponse 401 déclenche `logOut()` (même comportement que 403), avec un log `console.warn`.
- Aucune régression sur les autres codes (2xx, 404, 500).
- Tests Vitest couvrant 401, 403 et un code d'erreur générique.

### Tâches
#### T1.1 — Gérer 401 dans le client HTTP
- **Agent :** DEVon
- **Fichier(s) :** `src/main/Services/ClientHTTP.service.ts` (branche `res.status === 403`)
- **Implémenter :** `res.status === 401 || res.status === 403` → `logOut()`. Vérifier également l'appel `/_info` (`Components/infos/Infos.extservices.ts`) : avec un jeton invalide, il renvoie maintenant 401.
- **Acceptation :** `npm run lint`, `npm run typecheck`, `npm run build` verts.

#### T1.2 — Tests
- **Agent :** QALvin
- **Fichier(s) :** test du `ClientHTTP.service` (emplacement selon `conventions-qa`)
- **Couvrir :** 401 → logOut, 403 → logOut, 500 → erreur levée, 2xx → JSON.
- **Acceptation :** `npx vitest run` vert ; couverture ≥ 80 % sur le service.

#### T1.3 — Documentation
- **Agent :** DOCly
- **Fichier(s) :** `docs/ARCHITECTURE.md` (gestion des erreurs HTTP), entrée `Historique-de-l'Architecture.md` du wiki IHM
- **Acceptation :** comportement 401/403 documenté, lien vers ADR-005 serverless.

---

## Dépendances

Plan serverless 004 Phase 0 (code validé au Gate #2) → **ce plan** → déploiement PROD serverless Lot 0.

## Critères de succès globaux
1. 401 et 403 provoquent la déconnexion.
2. Tests verts, couverture ≥ 80 % du service.
3. Livré en PROD avant le Lot 0 serverless.

## Plan d'exécution
Démarrage sur décision 👤 (Gate #0/#1 de ce plan), au plus tard avant la mise en PROD du Lot 0 serverless.

---

## 🚦 Journal des gates

| Gate | Date | Objet | Décision | Notes |
|---|---|---|---|---|
| — | 2026-10-25 | Création (issue du Gate #2 serverless 004) | ℹ️ | Décision 👤 : traiter le 401 côté IHM, dans un plan dédié, hors périmètre immédiat |
