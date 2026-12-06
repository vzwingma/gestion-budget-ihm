# AP 014 — Rapport Phase 3 : tests de la chaîne (🟢 QALvin)

**Date :** 2026-12-06 · **Statut :** ✅ terminée — attente **Gate #3**

## Critères et preuves

| Critère (plan § Phase 3) | Résultat | Preuve |
|---|---|---|
| 3 exécutions consécutives vertes | ✅ 3/3 (IHM 5/5 scénarios à chaque passage) ; backend 3/3 (API 10/10) | run master IHM 47621310325 (tentatives 1–3) ; backend 47621279251 (tentatives 2–4) |
| Échec provoqué → ni tag ni PROD | ✅ budget de novembre du compte E2E rouvert (👤) → scénario 4 KO (« doit être clos au départ ») → jobs `Version et tag` et `Release PROD` ignorés, aucun tag | release IHM 47624118945 |
| Release nominale (bouton) | ✅ v27.2.2 : vérif QUA → e2e → tag → approbation 👤 → build + S3 PROD | release IHM 47633967127 |
| Tag manuel (D7) | ✅ v27.2.3 poussé par 👤 : vérif QUA = commit du tag → e2e → approbation 👤 → build + S3 PROD | run 47663476509 |

## Défauts trouvés et corrigés pendant la phase

| Défaut | Correctif |
|---|---|
| Sélecteur `getByTestId('MenuIcon')` absent en build de production (MUI) | PR #800 : sélecteur par classes |
| Release v27.2.1 : build/deploy PROD **ignorés** (statut « skipped » des jobs QUA propagé) | PR #801 : `if: !failure() && !cancelled()` sur `build-ihm` et `deploy` |
| `PROD-VALIDATION` sans relecteur : approbation passée seule | 👤 : *required reviewers* configuré (2 dépôts) |

v27.2.1 : tag créé mais jamais déployé (avant correctif #801).

## Points d'attention (hors périmètre, à suivre)

- Les PR (dont Renovate) redéploient la QUA : la vérification « QUA = HEAD master » bloque alors la release (comportement voulu, vu le 06/12 côté backend). Ne pas fusionner/mettre à jour une PR juste avant Release.
- Push de tag impossible depuis une session Claude (proxy) : tags manuels poussés par 👤.

## Relais

→ **Gate #3** (👤) puis Phase 4 (🟣 DOCly) et Phase 5 (rapports GitHub Pages).
