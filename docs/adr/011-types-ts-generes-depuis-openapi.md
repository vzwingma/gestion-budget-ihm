# ADR 011 — Types TypeScript générés depuis l'OpenAPI du backend

---

**Date :** 2026-12-12
**Statut :** Acceptée (Gate #1 GO 👤, 2026-12-12 ; implémentation : PR #826)
**Décideurs :** 🟠 ARCos + 👤 Développeur humain

---

## Contexte

Les modèles de `src/main/Models/**` (~726 lignes) sont écrits à la main et peuvent diverger des DTO Java. Le backend publie un schéma OpenAPI. Protobuf/Connect a été étudié et écarté (voir ADR-015 backend) : gain de perf invisible, API Gateway sans gRPC, réécriture complète dont les e2e Playwright.

## Décision

**Nous avons décidé de** générer les types TS de l'IHM depuis les schémas OpenAPI du backend (outil type `openapi-typescript`, types seuls, sans client généré), `ClientHTTP.service.ts` restant le seul client HTTP. Migration progressive, modèle par modèle.

## Alternatives Considérées

### Option B : génération de types seuls ✅ Retenue
- **Avantages** : faible effort, aucun changement runtime, détection des décalages à la compilation/CI.
- **Inconvénients** : dépend de la qualité du schéma ; étape de génération en CI/dev.

### Option B' : client généré complet
- **Inconvénients** : duplique `ClientHTTP`/`callWithNotify` (gestion d'erreurs ADR 008), plus invasif.

### Option C : Protobuf + Connect — écartée (voir ADR-015).

## Conséquences

- Script `npm run gen:api`, types générés versionnés (ou générés en CI) ; check de dérive en CI.
- Modèles manuels remplacés ou dérivés des types générés, avec les helpers (clone, enums) conservés.
- Dépend du plan backend 014 (schéma publié).
