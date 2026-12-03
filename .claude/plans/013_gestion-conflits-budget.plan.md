# Plan d'Action 013 — Gestion des conflits de budget et du 503 d'authentification

**Document :** `.claude/plans/013_gestion-conflits-budget.plan.md`
**Date de création :** 2026-11-29
**Statut :** ✅ Clos (2026-12-03) — Gates #0 à #4 GO 👤 ; code mergé (PR #777, #779, #781, #791) ; rapports [`PHASE_1_COMPLETION_REPORT.md`](./013_reports/PHASE_1_COMPLETION_REPORT.md), [`PHASE_3_COMPLETION_REPORT.md`](./013_reports/PHASE_3_COMPLETION_REPORT.md), [`C1_TESTS_REPORT.md`](./013_reports/C1_TESTS_REPORT.md)
**Objectif prioritaire :** HIGH
**Issue :** [gestion-budget-ihm #776](https://github.com/vzwingma/gestion-budget-ihm/issues/776)
**ADR associé :** [ADR 008 — Gestion des erreurs HTTP et de la session](../../docs/adr/008-gestion-erreurs-http-et-session.md), acceptée. Extension des mécanismes existants ; si la conception impose une nouvelle décision structurante, soumettre un ADR avant sa mise en œuvre.

---

## Objectif global et solution retenue

Adapter l'IHM au verrou optimiste backend et au 503 d'authentification, sans relancer automatiquement une écriture ni déconnecter sur ces erreurs. Sur un virement incertain, empêcher un nouvel essai avant rechargement et examen des deux budgets concernés.

**Gate #0 : option B choisie par 👤.** Classifier les erreurs de manière partagée, puis piloter la récupération dans les pages et actions concernées. L'option A, fondée sur le seul statut, ne distingue pas les 409 et ne sécurise pas la récupération d'un virement.

### Contrat et limites

- Le 409 « Modification concurrente : le budget a été modifié par une autre requête. Veuillez réessayer. » est distinct du 409 de collision d'identifiant du virement : distinguer par message, jamais par statut seul. Un 409 inconnu ou sans corps reçoit un message de repli explicite.
- Le message de collision backend est « Virement interne impossible : l'id d'opération <ID> existe déjà sur le compte de destination ». L'année et le mois du budget cible sont ceux extraits de l'identifiant du budget source (`BudgetService.virementInterne`).
- Une compensation de virement échouée peut produire le même 409 de concurrence que d'autres conflits ; d'autres erreurs ou une réponse réseau perdue peuvent aussi laisser le résultat incertain. L'IHM ne peut pas déduire avec certitude l'état de la compensation. Ne jamais prétendre qu'un rechargement corrige une incohérence.
- Périmètre IHM : création, modification et suppression d'opération, réinitialisation et virement, y compris les points d'entrée courants et récurrents. Aucun appel IHM à `overrideLibelles` n'a été identifié ; confirmer l'absence avant clôture, sans créer d'interface d'administration.
- Le GET de budget ne renvoie pas ce 409 selon le contrat de l'issue, mais peut avoir des effets métier côté backend ; ne pas le présenter comme une lecture garantie sans effet.
- Le 503 d'authentification est `text/plain` ; le message utilisateur est maîtrisé par l'IHM. Les règles existantes de déconnexion 401/403 et les autres messages métier restent inchangés.
- Hypothèse de sûreté proposée au Gate #1 : le blocage de virement incertain survit à la navigation et au rechargement dans le même navigateur et se propage entre onglets. Ne stocker que les informations minimales nécessaires, sans jeton, montant ni brouillon. Une autre installation, un autre navigateur ou un stockage effacé ne sont pas protégés par l'IHM : ne pas promettre une garantie globale.

---

## Phase 1 — Implémentation — réalisée, Gate #2 ✅ GO

**Agent :** 🔵 DEVon. **Prérequis :** Gate #1 GO. Respecter les fonctionnalités existantes et ne pas modifier le backend.

**Critères :**
1. Concurrence, collision et 409 inconnu sont distingués ; aucune écriture n'est relancée automatiquement.
2. L'action de rechargement traite succès, attente et échec, sans valider une donnée périmée ni perdre silencieusement le brouillon.
3. Un virement incertain ne peut être retenté dans le périmètre défini avant deux rechargements réussis et un examen explicitement confirmé.
4. Le 503 texte ne déconnecte pas ; 401/403 et autres erreurs métier conservent leur comportement.
5. Build, lint, contrôle de types et tests existants passent ; revue automatique réalisée avant Gate #2.

### T1.1 — Classifier les erreurs et préserver leur propagation

- **Fichiers :** `src/main/Services/ClientHTTP.service.ts`, `src/main/Services/HttpError.ts`, `src/main/Services/CallAndNotify.service.ts`.
- **Implémenter :** exploiter le corps texte déjà conservé par `HttpError` pour reconnaître le message contractuel de concurrence et la collision de virement ; prévoir un repli sûr pour les autres 409. Propager l'échec aux appelants qui organisent la récupération, sans double notification, faux succès ni exposition du corps brut à l'utilisateur. Vérifier le traitement existant du 503 texte ; ne le modifier que si nécessaire.
- **Acceptation :** chaque catégorie est accessible au bon appelant ; 503 affiche une indisponibilité, sans déconnexion ; 401/403 restent inchangés.

### T1.2 — Relier les écritures et le rechargement de budget

- **Fichiers :** `src/main/Components/budgets/operations/courantes/detail/OperationDetailPage.extservices.ts`, `src/main/Components/budgets/operations/courantes/detail/useOperationEditForm.ts`, `src/main/Components/budgets/budget/actions/BudgetActionsButtonGroup.extservices.ts`, `src/main/Components/budgets/shared/useBudgetPageData.ts`, `src/main/hooks/useFetch.ts` et leurs composants appelants directement concernés.
- **Implémenter :** sur conflit de concurrence, proposer « Le budget a été modifié par ailleurs, rechargez puis réessayez » et une action explicite de rechargement. Couvrir les créations, modifications, suppressions, actions récurrentes et réinitialisations. Préserver le brouillon ou demander confirmation avant son abandon ; ne pas commettre une opération sur échec. Fournir un résultat de rechargement exploitable sans confondre l'ancienne donnée conservée par `useFetch` avec une réponse fraîche.
- **Acceptation :** aucun succès ni perte silencieuse du brouillon sur erreur ; échec du GET visible et action de rechargement à nouveau disponible ; une réponse tardive ou un changement compte/mois ne valide pas le mauvais budget.

### T1.3 — Sécuriser la récupération d'un virement incertain

- **Fichiers :** `src/main/Components/budgets/operations/courantes/detail/OperationDetailPage.extservices.ts`, `src/main/Components/budgets/operations/courantes/detail/useOperationEditForm.ts`, `src/main/Components/budgets/budget/Budget.extservices.ts`, `src/main/Components/budgets/shared/useBudgetPageData.ts` et composants directement concernés ; ajouter un module ciblé uniquement si nécessaire.
- **Implémenter :** pour les échecs susceptibles de masquer une écriture partielle, signaler l'incertitude et bloquer tout nouvel essai concerné. Recharger source et cible pour la période déterminée par le contrat backend ; permettre leur examen et demander une confirmation explicite avant de lever le blocage. Maintenir le blocage si un GET échoue ou n'est pas terminé, si la sélection change ou si une réponse appartient à un chargement antérieur. Appliquer l'hypothèse de persistance et de synchronisation entre onglets ci-dessus ; signaler les erreurs de stockage et ne pas les traiter comme une récupération réussie.
- **Acceptation :** aucun nouvel appel d'écriture du virement avant les deux GET réussis et la confirmation ; une collision d'identifiant n'est pas affichée comme une concurrence ; aucune réparation automatique ni retry d'écriture.

### T1.4 — Contrôler le périmètre et fournir les preuves

- **Fichiers :** points d'appel des services de `src/main/Components/budgets/`, `src/main/Services/` ; rapport `.claude/plans/013_reports/PHASE_1_COMPLETION_REPORT.md`.
- **Implémenter :** confirmer les points d'entrée et l'absence ou la présence d'un appel IHM à `overrideLibelles` ; si présent, intégrer son traitement et signaler le risque de mises à jour partielles. Exécuter `npm run typecheck`, `npm run lint`, `npm run build` et les tests existants pertinents ; fournir commandes, résultats et diff de phase.
- **Acceptation :** quatre catégories de vérification vertes, ou blocage explicitement documenté ; revue automatique du diff avant Gate #2 et aucun constat bloquant masqué.

---

## Phase 2 — Tests et non-régression — réalisés, Gate #3 ✅ GO

**Agent :** 🟢 QALvin. **Prérequis :** Gate #2 GO.

**Critères :**
1. Les scénarios nominaux, erreurs et limites ci-dessous passent, sans nouvel essai automatique d'écriture.
2. Les tests prouvent la non-levée prématurée du blocage et détectent une régression représentative.
3. Couverture des fichiers modifiés ≥ 80 %, avec commande et périmètre mesurés ; tout écart est signalé.
4. Tests ciblés, lint et contrôle de types passent ; résultats consignés dans le rapport.

### T2.1 — Vérifier les contrats HTTP

- **Fichiers :** `src/main/Services/ClientHTTP.service.test.ts`, tests de `CallAndNotify.service.ts` et de la classification introduite.
- **Couvrir :** 409 concurrence, collision, corps inconnu et vide ; 503 `text/plain` sans déconnexion ; 401/403 inchangés ; aucune exposition du texte brut ; messages métier existants préservés.
- **Acceptation :** tous les cas exécutés et verts ; les assertions distinguent les catégories et vérifient les effets de session.

### T2.2 — Vérifier écritures et rechargement

- **Fichiers :** `src/main/Components/budgets/operations/courantes/detail/OperationDetailPage.extservices.test.ts`, `src/main/Components/budgets/operations/courantes/detail/useOperationEditForm.test.tsx`, `src/main/Components/budgets/BudgetPages.integration.test.tsx`, `src/main/hooks/useFetch.test.ts` et tests existants des actions budget.
- **Couvrir :** création, modification, suppression, réinitialisation et actions récurrentes ; conflit puis rechargement réussi ou échoué ; brouillon ; sélection modifiée et réponse tardive ; aucun commit sur échec.
- **Acceptation :** tous les flux concernés sont couverts ; un GET échoué ou une ancienne donnée ne déverrouille pas la récupération.

### T2.3 — Vérifier les virements incertains

- **Fichiers :** tests existants du détail d'opération, du virement et des pages budget ; ajouter un test ciblé si nécessaire.
- **Couvrir :** source seule enregistrée simulée ; 409 concurrence et collision, erreur technique et réseau ; GET source ou cible échoué ; deux GET réussis sans confirmation ; confirmation après examen ; navigation, rechargement et synchronisation entre onglets dans le périmètre retenu ; erreur de stockage.
- **Acceptation :** zéro nouvelle écriture avant les deux lectures réussies et la confirmation ; aucune notification de réparation automatique ; preuve de détection d'au moins une régression du garde.

---

## Phase 3 — Documentation — réalisée, Gate #4 ✅ GO

**Agent :** 🟣 DOCly. **Prérequis :** Gate #3 GO.

**Critères :**
1. Le contrat d'erreurs, le parcours de récupération et ses limites correspondent au code et aux tests validés.
2. Les liens modifiés sont vérifiés ; les rapports et statuts sont prêts pour Gate #4.
3. Aucun ADR nouveau n'est déclaré accepté sans décision humaine.

### T3.1 — Synchroniser la documentation

- **Fichiers :** `docs/ARCHITECTURE.md`, documentation utilisateur existante si pertinente ; `docs/adr/008-gestion-erreurs-http-et-session.md` si une précision est nécessaire.
- **Documenter :** classification des 409, 503 texte, absence de retry d'écriture, récupération des budgets et limites de persistance et de compensation.
- **Acceptation :** chaque comportement public livré et ses limites sont documentés sans promettre une garantie inter-navigateurs ou une réparation automatique.

### T3.2 — Préparer la clôture

- **Fichiers :** `.claude/plans/013_reports/PHASE_3_COMPLETION_REPORT.md`, ce plan et `.claude/plans/README.md`.
- **Faire :** consigner les preuves et liens vérifiés ; préparer la mise à jour des statuts et du journal après décision Gate #4.
- **Acceptation :** rapport complet ; plan et index synchronisés lors de chaque changement de statut global.

---

## Tâche C1 — Message dédié au 503 d'authentification (ajout 2026-12-01, plan serverless 008)

Origine : cadrage MAINa groupé du 2026-12-01 (Gate #1 GO 👤). Le backend renvoie sur indisponibilité OIDC un **503 `text/plain`** au corps exact « Service d'authentification momentanément indisponible » (`OidcIndisponibleFailureHandler.MESSAGE_INDISPONIBLE`, serverless). L'IHM l'affiche aujourd'hui avec le message générique du 503 (`CallAndNotify.service.ts` l. 11). Le reste (409 concurrent / collision, pas de retry automatique, virement incertain, pas de déconnexion sur 503, 401/403 inchangés) est déjà couvert par T1.1 à T1.3.

### TC1.1 — Reconnaître le 503 d'authentification (DEVon)
- **Fichiers :** `src/main/Services/HttpError.ts` (classification, sur le modèle de `classifierConflitBudget`) et `src/main/Services/CallAndNotify.service.ts` (`messageErreurHttp`).
- **Implémenter :** 503 dont le corps (après `trim`) vaut exactement le texte du backend → message validé par le 👤 « Service d'authentification momentanément indisponible » ; tout autre 503 → message générique inchangé. Pas de déconnexion, pas de retry, pas d'exposition du corps brut hors cette comparaison. 401/403 inchangés.
- **Acceptation :** `npm run typecheck`, `npm run lint`, `npm run build` verts.

### TC1.2 — Tests (QALvin)
- 503 corps exact → message dédié ; 503 corps exact avec espaces / retour ligne → message dédié ; 503 autre corps ou vide → générique ; 503 sans déconnexion ; 401/403 inchangés ; 409 inchangés.
- **Preuve de régression :** retrait temporaire de la classification → test rouge, restauré ensuite.
- **Acceptation :** `npx vitest run` des fichiers concernés vert ; couverture des fichiers touchés ≥ 80 %.

Gates : les Gates #2 à #4 du plan 013 sont tenus par le 👤 ; MAINa consigne ici les preuves de C1.

### Preuves C1 (consignées par MAINa, 2026-12-03) — branche `fix/ihm-013-message-503-auth`

| Élément | Commit | Preuve |
|---|---|---|
| TC1.1 code | b32edf0 | `isAuthentificationIndisponible` (`HttpError.ts`), `MESSAGE_AUTHENTIFICATION_INDISPONIBLE` (`CallAndNotify.service.ts`). Ordre : `ProtectionVirementError`, 409, réseau, `messagesParStatut`, 503 auth, messages techniques, défaut. Lint : 0 erreur (493 warnings préexistants). |
| TC1.2 tests | 79e259c | 31 fichiers / 535 tests verts. Couverture `CallAndNotify.service.ts` 97,14 % stmts / 100 % lignes ; `HttpError.ts` 90 % stmts / 100 % branches. Régression : classification retirée → 3 tests rouges, restaurée (sha256 identique). Rapport : `013_reports/C1_TESTS_REPORT.md`. |
| Doc | 653f6ef | `docs/ARCHITECTURE.md` (message dédié + priorité) ; note datée dans ADR 008 (statut inchangé). |

Réserves : `npm run typecheck` → 3 erreurs TS2428 dans `node_modules` (types jest-dom / vitest), liées à un `node_modules` désynchronisé du `package-lock` (Node local 26.12.1 vs `.nvmrc` 26.14.0) ; `npm ci` non lancé (supprime `node_modules`) → CI fait foi. `npm run build` non relancé pour C1. Le message 503 du virement (`messagesParStatut`) prime sur le 503 d'authentification (choix assumé). Docstrings de `CallAndNotify.service.ts` ne citent pas encore le 503 d'authentification (mineur).

## Résumé par agent et dépendances

| Agent | Tâches | Livrable |
|---|---|---|
| 🔵 DEVon | T1.1–T1.4 | Code, vérifications existantes et rapport |
| 🟢 QALvin | T2.1–T2.3 | Tests, couverture et preuve de régression |
| 🟣 DOCly | T3.1–T3.2 | Documentation et rapport |

`Gate #1 → Phase 1 code → Gate #2 → Phase 2 tests → Gate #3 → Phase 3 docs → Gate #4`

Au sein de la phase 1, T1.2 et T1.3 dépendent du contrat T1.1 ; T1.4 suit leur intégration. Les phases ne démarrent pas avant le GO du gate précédent.

## Critères de succès globaux

1. Tous les points d'écriture IHM concernés présentent le conflit et proposent un rechargement explicite ; aucun retry d'écriture automatique.
2. Concurrence, collision et 409 inconnu ont des comportements et messages appropriés.
3. Tout virement incertain reste bloqué dans le périmètre retenu jusqu'aux deux rechargements réussis et à l'examen confirmé.
4. Un GET échoué, une donnée périmée ou une erreur de stockage ne sont jamais interprétés comme une récupération réussie.
5. Le 503 d'authentification texte n'entraîne pas de déconnexion ; 401/403 et messages métier existants restent fonctionnels.
6. Tests ciblés et existants, typecheck, lint et build passent ; couverture des fichiers modifiés ≥ 80 %.
7. Documentation, rapports et journal des gates reflètent le comportement validé et les limites.

## Risques et points à valider au Gate #1

- Le contrat de reconnaissance repose sur le texte backend : vérifier le message exact de collision et couvrir toute variation ou absence par le repli sûr ; un code d'erreur stable côté backend serait une amélioration distincte.
- L'état incertain peut dépasser la session et plusieurs onglets : la protection locale proposée ne couvre pas d'autres navigateurs ni un stockage effacé. Si une garantie inter-appareils est exigée, un contrat backend supplémentaire est nécessaire et hors périmètre actuel.
- Vérifier l'accès et la période du budget cible. Si le rechargement est impossible, maintenir le blocage et indiquer une résolution manuelle, sans masquer l'échec.
- Un rechargement peut remplacer des données en cours d'édition ; conserver le brouillon ou demander confirmation avant abandon.

## Journal des gates

| Gate | Date | Objet | Décision 👤 | Notes |
|---|---|---|---|---|
| #0 | 2026-11-29 | Choix de solution | ✅ GO | Option B : classification partagée et récupération pilotée par l'IHM |
| #1 | 2026-11-29 | Validation du plan | ✅ GO | Plan et hypothèse de persistance validés |
| #2 | 2026-12-03 | Validation du code | ✅ GO (👤) | Code des phases 1 à 3 mergé (PR #777, #779, #781) ; C1 : b32edf0, cc5dfd4 |
| #3 | 2026-12-03 | Validation des tests | ✅ GO (👤) | Preuves : « Exécution et preuves » ci-dessous et section « Preuves C1 » (79e259c) |
| #4 | 2026-12-03 | Documentation et clôture | ✅ GO (👤) | Doc : `docs/ARCHITECTURE.md`, note ADR 008 (653f6ef), wiki IHM commité par le 👤. Clôture formelle suspendue par MAINa : rapports de phase T1.4 et T3.2 absents de `013_reports/` (critères d'acceptation non remplis) ; décision 👤 attendue |
| C1 (gate groupé serverless 008 A + B + C) | 2026-12-03 | Code + tests + doc de la tâche C1 uniquement | ✅ GO | Preuves : section « Preuves C1 ». Docstrings `CallAndNotify.service.ts` alignées après le GO (54 tests verts, lint 0 erreur / 493 warnings). Entrée wiki IHM rédigée par DOCly (commit wiki par le 👤). Ne vaut pas Gates #2 à #4 du plan 013, qui restent au 👤 |
| Clôture | 2026-12-03 | Rapports de phase manquants (option a) | ✅ GO (👤) | Option (a) : rapports rédigés a posteriori — `013_reports/PHASE_1_COMPLETION_REPORT.md` (T1.4, DEVon : `overrideLibelles` absent de `src/` ; lint 0 erreur / 493 warnings ; 116 fichiers / 1 335 tests verts ; typecheck : 3 TS2428 dans `node_modules` seulement ; build non rejoué) et `013_reports/PHASE_3_COMPLETION_REPORT.md` (T3.2, DOCly : critères 1 à 3 OK, liens vérifiés). Écart constaté : découpage réel des PR ≠ phases (#777 regroupe code, tests et doc ; #779/#781 code). Plan clos |

**Reprise phase 1 (2026-11-29) :** DEVon n'a modifié aucun fichier, faute initialement de contrat backend et d'accès aux commandes. Les détails du contrat ont depuis été vérifiés ci-dessus ; les commandes restent exécutables via l'agent de commandes.

**Exécution et preuves (2026-11-29) :** à la demande explicite de poursuivre jusqu'au livrable complet, code, tests et documentation ont été réalisés avant les gates #2 à #4, qui restent non validés. `npm run typecheck`, `npm run lint` (0 erreur, 491 avertissements) et `npm run build` passent ; `npx vitest run` : 1 284 tests verts ; après ajout de cas limites, 78 tests ciblés verts. `npm run test:coverage` : 97,3 % instructions et 97,98 % lignes globalement ; parmi les fichiers modifiés, `VirementRecovery.component.tsx` atteint 80,85 % instructions et 84,09 % lignes (60,71 % branches), `TransferRecovery.service.ts` 84,48 % instructions et 86 % lignes. La mutation temporaire de la garde de virement fait échouer le test de protection ; garde restaurée, test vert. Revue automatique : signalement du 409 clôture/réouverture corrigé et testé. Build : avertissement de chunk supérieur à 500 kB. Aucun essai en navigateur réel réalisé ; Web Locks et stockage sont nécessaires aux virements.

**Complément de validation :** les messages de virement sur 409 concurrent, 500 et 503 ont été adaptés pour signaler le risque d'écriture partielle sans encourager une relance immédiate. Typecheck, lint et build repassés ; 96 tests ciblés verts.
