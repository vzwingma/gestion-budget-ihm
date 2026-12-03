# Plan 013 — Phase 3 (Documentation) — Rapport de complétion

**Plan :** `.claude/plans/013_gestion-conflits-budget.plan.md` · **Agent :** 🟣 DOCly · **Issue :** #776
**Nature du rapport :** rédigé **a posteriori** le 2026-12-03, sur décision 👤, après les Gates #2 à #4 (GO 👤 du 2026-12-03). Il consigne l'état constaté dans les fichiers de la branche `docs/ihm-013-cloture` (= origin/master) ; aucune documentation n'a été modifiée pour ce rapport.
**Statut :** ✅ T3.1 DONE · ✅ T3.2 DONE (avec ce rapport) — écarts listés en fin de document.

---

## 1. Découpage réel des PR (écart avec l'hypothèse « #779/#781 = documentation »)

Source : métadonnées PR du 2026-11-29 (`pr_013.txt`).

| PR | Titre | Merge | Fichiers de doc touchés | Contenu réel |
|---|---|---|---|---|
| #777 | Feat/013 issue 776 | 2026-11-29 13:51 UTC | **`docs/ARCHITECTURE.md` (+10/-1)**, plan 013 (+163), `.claude/plans/README.md` (+1), `013_reports/.gitkeep` | Code (services, composants, hooks), tests, **et** la documentation de la phase 3 |
| #779 | improve error handling and type safety in budget recovery… | 2026-11-29 14:01 UTC | aucun | 3 fichiers de code (`VirementRecovery.component.tsx`, `useBudgetPageData.ts`, `TransferRecovery.service.ts`), +5/-4 |
| #781 | enhance error handling in HTTP responses and improve token expi… | 2026-11-29 17:11 UTC | aucun | `Auth.service.ts`, `ClientHTTP.service.ts` (+23/-19), `HttpError.ts` (+3/-3), `Budget.utils.test.ts` |

Constat : **seule la PR #777 a touché la documentation** (`docs/ARCHITECTURE.md`, plan, index). #779 et #781 sont des correctifs de code postérieurs, sans modification de doc. Le Gate #2 du plan (« Code des phases 1 à 3 mergé (PR #777, #779, #781) ») est exact pour le code, mais « phase 3 = #779/#781 » ne correspond pas au découpage réel.

Documentation postérieure, hors de ces PR, liée à la tâche C1 (branche `fix/ihm-013-message-503-auth`, merge #791 d'après le log git) : commit `653f6ef` (`docs/ARCHITECTURE.md` : message dédié + priorité ; note datée dans l'ADR 008). Entrée wiki IHM rédigée par DOCly, commitée par le 👤 (dépôt wiki, non vérifiable par git ici).

Point de vigilance : #781 a modifié `ClientHTTP.service.ts` et `HttpError.ts` **après** la rédaction de la doc de #777. Relecture faite ce jour : la doc (l. 251-252, 267) reste conforme au code actuel (voir §3).

---

## 2. Critères de la phase 3

| # | Critère | Statut | Preuve |
|---|---|---|---|
| 1 | Contrat d'erreurs, parcours de récupération et limites correspondent au code et aux tests validés | ✅ | §3 : chaque comportement documenté est relié à une ligne de code ; tests : `C1_TESTS_REPORT.md` (535 tests verts sur `Services` + `detail`) et « Exécution et preuves » du plan (1 284 tests verts, mutation de la garde de virement détectée) |
| 2 | Liens modifiés vérifiés ; rapports et statuts prêts pour Gate #4 | ✅ avec réserve | Liens : §4, tous résolus. Rapports : ce fichier ajouté ; `PHASE_1_COMPLETION_REPORT.md` (T1.4) **toujours absent** (hors périmètre DOCly). Statuts : écart sur l'en-tête du plan et l'index (§6) |
| 3 | Aucun ADR nouveau déclaré accepté sans décision humaine | ✅ | Aucun nouveau fichier dans `docs/adr/` (001, 002, 007, 008, 009 + template). ADR 008 : statut `Acceptée` inchangé, seule une note datée ajoutée (l. 44) |

---

## 3. T3.1 — Synchroniser la documentation

**Statut :** ✅ DONE

Fichiers : `docs/ARCHITECTURE.md` (PR #777 puis `653f6ef`), `docs/adr/008-gestion-erreurs-http-et-session.md` (`653f6ef`, note C1), wiki IHM `Historique-de-l'Architecture.md` (entrée C1 l. 37, commitée par le 👤). `ConceptionIHM.md` : aucune entrée 409/503/virement (l. 61 évoque seulement un 503 antérieur) — voir §6.

| Comportement à documenter | Statut | Documentation | Code (preuve) |
|---|---|---|---|
| Classification des 409 : concurrence / collision / inconnu, par texte et jamais par statut seul ; texte brut non affiché | ✅ | `ARCHITECTURE.md` l. 266 | `HttpError.ts` l. 37 (type), l. 58-68 (`classifierConflitBudget`) ; messages `CallAndNotify.service.ts` l. 30-32 |
| 503 `text/plain` : message technique générique, sans déconnexion | ✅ | `ARCHITECTURE.md` l. 257 | `CallAndNotify.service.ts` l. 9-12, 37 ; corps lu via `res.text()` `ClientHTTP.service.ts` l. 128 ; déconnexion réservée à 401/403 l. 115-121 |
| 503 d'authentification : message dédié, prioritaire sur le 503 technique, sans déconnexion ni relance | ✅ | `ARCHITECTURE.md` l. 258 et l. 267 ; ADR 008 l. 44 ; wiki Historique l. 37 | `HttpError.ts` l. 47-55 (`isAuthentificationIndisponible`) ; `CallAndNotify.service.ts` l. 14, 36 ; priorité l. 16-25 ; tests : `C1_TESTS_REPORT.md` (régression : 3 tests rouges) |
| Priorité des messages (`ProtectionVirementError`, 409, réseau, `messagesParStatut`, 503 auth, techniques, défaut) ; le message 503 du virement prime sur le 503 auth | ✅ | `ARCHITECTURE.md` l. 267 et tableau l. 310 | `CallAndNotify.service.ts` l. 27-37 |
| Absence de retry automatique d'écriture | ✅ | `ARCHITECTURE.md` l. 267 (« Aucune écriture n'est relancée automatiquement ») ; l. 269 (« sans suggérer de relance immédiate ») | Aucune occurrence de retry/relance/setTimeout dans `ClientHTTP.service.ts` (recherche faite) ; `TransferRecovery.service.ts` : aucune relance de `action()` |
| Récupération des budgets (Budget et Récurrents) : « Recharger », erreur de chargement visible, brouillon conservé, réponse périmée ignorée | ✅ | `ARCHITECTURE.md` l. 266, 270 | `useBudgetPageData.ts`, `BudgetPageShell.component.tsx` (PR #777), `BudgetConflict.service.ts` l. 8 ; sur échec de sauvegarde, brouillon non promu (l. 312) |
| Récupération d'un virement incertain : marqueur `localStorage` + verrou Web Locks, marqueur conservé sur échec, rechargement source + cible de la période du budget source, confirmation explicite, blocage maintenu si lecture échouée ou période différente | ✅ | `ARCHITECTURE.md` l. 268, 270 | `TransferRecovery.service.ts` l. 52-74 (`lancerVirementProtege` : verrou, refus si marqueur existant l. 57, marqueur écrit l. 58, retiré seulement après succès l. 66), l. 76-97 (`rechargerVirement` : 2 GET, contrôle id/année/mois l. 87-94), l. 99-108 (`confirmerExamenVirement`) ; UI `VirementRecovery.component.tsx` l. 58-68, 78-98 (« Recharger les budgets », « J'ai examiné les deux budgets ») |
| Message virement 409 concurrent / 500 / 503 : avertit d'une écriture partielle possible | ✅ | `ARCHITECTURE.md` l. 269, tableau l. 310 | Plan, « Complément de validation » (96 tests ciblés verts) |
| Limite : pas de réparation automatique, un rechargement ne corrige pas une incohérence ; compensation non déductible ; GET budget pouvant avoir des effets métier | ✅ | `ARCHITECTURE.md` l. 268, 270 | `VirementRecovery.component.tsx` l. 84 (texte affiché à l'utilisateur) |
| Limite de persistance : contenu minimal du marqueur (id aléatoire, comptes, période ; ni jeton, ni montant, ni brouillon), survie navigation/rechargement, partage entre onglets de même origine | ✅ | `ARCHITECTURE.md` l. 271 | `TransferRecovery.service.ts` l. 9-10, 23-24, 58 |
| Pas de garantie inter-navigateurs/appareils ni après effacement du stockage ; refus si stockage ou Web Locks indisponible ; contexte sécurisé requis | ✅ | `ARCHITECTURE.md` l. 271 | `TransferRecovery.service.ts` l. 40 (`navigator.locks` absent → `ProtectionVirementError`), l. 59-62 (erreur de stockage → aucun virement envoyé) |
| Absence d'appel IHM à `overrideLibelles` | ✅ constat | non documenté (non nécessaire) | Recherche `overrideLibelles` / `libelles/override` dans `src/` : 0 occurrence |

Aucune promesse de garantie inter-navigateurs ni de réparation automatique n'apparaît dans la documentation.

---

## 4. Liens relatifs vérifiés (existence des cibles)

| Fichier source | Lien | Cible | Résultat |
|---|---|---|---|
| `docs/ARCHITECTURE.md` l. 249 | `./adr/008-gestion-erreurs-http-et-session.md` | `docs/adr/008-…md` | ✅ existe |
| `docs/ARCHITECTURE.md` l. 275 | `./adr/009-expiration-session-routes-protegees.md` | `docs/adr/009-…md` | ✅ existe |
| `docs/ARCHITECTURE.md` l. 295 | `../.claude/plans/011_impacts_ihm_phase1_backend.plan.md` | plan 011 | ✅ existe |
| `docs/adr/008-…md` l. 130 | `../../.claude/plans/010_gestion_401_auth_oidc_backend.plan.md` | plan 010 | ✅ existe |
| Plan 013 l. 8 | `../../docs/adr/008-gestion-erreurs-http-et-session.md` | ADR 008 | ✅ existe |
| Plan 013 | `./013_gestion-conflits-budget.plan.md` (index l. 13) | plan 013 | ✅ existe |

Vérification d'existence uniquement (pas d'ancre testée). Lien externe de l'issue #776 non testé (hors ligne).

---

## 5. Statut des ADR

- ADR 008 : `Acceptée`, inchangée par la phase 3. Ajout : note datée 2026-12-03 (plan 013 C1), l. 44.
- Aucun ADR nouveau pour le plan 013 : cohérent avec le plan (extension des mécanismes existants, aucune décision structurante). Le plan 013 n'impose pas d'ADR.

---

## 6. Écarts et points ouverts

1. **Découpage des PR** : voir §1 ; la mention « phase 3 = #779/#781 » ne tient pas, seule #777 contient de la doc.
2. **ADR 008, doublon de statut** : deux lignes `**Statut :**` l. 4-5 (« Gate #1 GO du plan 008 », « du plan 010 », même date 2026-11-04). Le « plan 008 » n'est pas un plan IHM existant (plans IHM 010/011/013 ; le 008 est un plan serverless). Antérieur à la phase 3, **non corrigé** (hors tâche) ; à trancher par MAINa ou le 👤.
3. **ADR 008 sans mention des 409** : l'ADR ne couvre que le 503 d'authentification (note C1) ; la classification des 409 et le virement incertain ne sont documentés que dans `ARCHITECTURE.md`. Acceptable (pas de nouvelle décision), à confirmer.
4. **Plan 013 : statuts périmés** : l'en-tête (l. 5) dit « clôture suspendue : rapports `PHASE_1…` et `PHASE_3…` absents » ; les titres de phase portent encore « Gate #2/#3/#4 en attente » (l. 30, 67, 97) alors que le journal indique GO aux trois. L'index `.claude/plans/README.md` l. 13 dit « validations en attente ». À synchroniser par MAINa après ce rapport (non modifié ici, consigne).
5. **`PHASE_1_COMPLETION_REPORT.md` (T1.4)** toujours absent : critère de clôture du plan, hors périmètre DOCly.
6. **Wiki `ConceptionIHM.md`** : aucune section sur les 409 / virement incertain (seule l'entrée C1 du 503 d'authentification figure dans l'Historique l. 37). L'entrée Historique ne couvre pas non plus la classification 409 ni la récupération de virement (la l. 35 décrit le contrat backend et renvoie « à reporter » vers le plan IHM 011, jamais mis à jour pour le 409). Lecture seule : non modifié ; décision à prendre sur l'ajout d'une entrée wiki pour #776 (règle workspace : évolution transverse documentée dans les wikis concernés).
7. **Rappels de preuves non rejouées** : ce rapport n'a exécuté ni tests, ni lint, ni build (rôle DOCly) ; les chiffres cités proviennent du plan (« Exécution et preuves », « Preuves C1 ») et de `C1_TESTS_REPORT.md`. Réserves déjà consignées : `typecheck` rouge sur `node_modules` désynchronisé (CI fait foi), `build` non relancé pour C1, aucun essai en navigateur réel (Web Locks et stockage nécessaires aux virements).
8. **Garde de confirmation côté service** : `confirmerExamenVirement` (`TransferRecovery.service.ts` l. 99-108) ne vérifie pas elle-même que les deux GET ont réussi ; le blocage « deux rechargements réussis avant confirmation » est porté par l'UI (`VirementRecovery.component.tsx`, bouton de confirmation affiché une fois les budgets chargés, l. 84-98). La documentation (l. 270) décrit le parcours utilisateur, ce qui reste exact ; signalé à titre d'information pour 🔵 DEVon/🟢 QALvin.

---

## 📊 Synthèse de phase

**Tâches complétées :** 2/2 ✅ (T3.1, T3.2)
**Critères de réussite :** 1 ✅ · 2 ✅ avec réserve (rapport Phase 1 absent, statuts plan/index à synchroniser) · 3 ✅
**Bloqueurs :** aucun pour la phase 3 ; clôture du plan conditionnée à `PHASE_1_COMPLETION_REPORT.md` et à la synchronisation plan/index (MAINa).
