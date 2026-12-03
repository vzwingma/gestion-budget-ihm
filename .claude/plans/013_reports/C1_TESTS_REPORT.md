# Plan 013 - C1 / TC1.2 - Rapport tests (QALvin)

**Statut :** DONE

## Fichier modifié
- `src/main/Services/CallAndNotify.service.test.ts` (seul fichier ; code de production inchangé) : +2 `describe`
  (`isAuthentificationIndisponible`, `503 authentification indisponible : messageErreurHttp / notifierErreur`), 54 tests au total dans le fichier.

## Couverture des cas
- `isAuthentificationIndisponible` : corps exact, espaces, retour ligne (trim) -> vrai ; autre corps, tronqué, casse, vide, undefined -> faux ; statuts 500/401/403/502/undefined avec le corps -> faux ; non-HttpError (Error, objet, null, undefined) -> faux.
- `messageErreurHttp` : 503 auth -> message dédié ; 503 autre/vide/sans corps -> générique ; `messagesParStatut[503]` prioritaire ; 409 concurrent/collision/inconnu inchangés ; réseau inchangé.
- `notifierErreur` : 503 auth -> toast dédié (options transmises) ; pas d'erreur de session ; 401/403 -> aucun toast.

## Preuves
- `npx vitest run src/main/Services src/main/Components/budgets/operations/courantes/detail` : 31 fichiers, 535 tests verts.
- Couverture ciblée (CallAndNotify.service.test.ts) : `CallAndNotify.service.ts` 97,14 % stmts / 95,45 % branches / 100 % fonctions / 100 % lignes ; `HttpError.ts` 90 % stmts / 100 % branches / 83,33 % fonctions / 89,47 % lignes (l. 41-42 = `ProtectionVirementError`, hors C1). >= 80 %.
- `npm run lint` : 0 erreur, 493 warnings (préexistants, `no-explicit-any` etc.).
- Régression : ligne `if (isAuthentificationIndisponible(e)) return ...` de `messageErreurHttp` commentée -> 3 tests rouges ; fichier restauré, sha256 identique avant/après.

## Notes
- « Pas de déconnexion » : `notifierErreur` n'appelle pas `logOut` (géré dans `ClientHTTP`) ; vérifié via `isSessionInvalide(e) === false` et absence d'exception, pas via mock de `logOut`.
- `node_modules` légèrement périmé vs package-lock (non réinstallé) ; vitest exécuté = v5.0.5 (CLAUDE.md mentionne Vitest 5).
