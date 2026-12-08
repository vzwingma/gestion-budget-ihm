# Plan 016 — Rapport Phase 2 (implémentation IHM, DEVon) — Gate #2

**Date :** 2026-12-08 · **Statut :** en attente de Gate #2 · **Dépend de :** PR backend #274 (contrat `reserve`)

## Livré
| Tâche | Fichier(s) | Résumé |
|---|---|---|
| T2.1 | `Operation.model.ts`, `OperationEdition.model.ts` | `reserve?: {restant, alerte}` (optionnel, absent = opération normale) ; `estReserve` côté édition ; clones immuables étendus |
| T2.2 | `OperationsListItem.shared.tsx`, `Reserve.renderer.tsx` | Réserve = opération « spéciale » : fond grisé hachuré, italique ; affiche `restant / prévu` à la place du montant |
| T2.2 | `OperationDetailActions.component.tsx` | Aucune action d'état pour une réserve (réalisée, prévue, reportée, annulée masquées) ; suppression conservée |
| T2.3 | `Reserve.renderer.tsx` | Pré-alerte (≥ 80 %) et dépassement : icône + texte accessible (aria-label), jamais la couleur seule ; valeurs de l'API |
| T2.4 | `OperationDetailEtatSection`, `OperationDetailPage.controller.ts` | Case « Réserve mensuelle » à la création (désactivée ensuite) ; état forcé à prévue, ponctuelle ; brouillon porte `reserve` ; création et modification comme une opération normale (libellé, montant) |
| T2.5 (retiré ensuite, voir journal du plan) | `reserves/ReservesBlock.component.tsx`, `Budget.component.tsx` | Bloc « Réserves » au-dessus de la liste : restant / prévu, alerte, clic = détail ; masqué sans réserve |

Le restant n'est jamais calculé par l'IHM : affichage de `reserve.restant` (à défaut du contrat, le montant prévu). Le montant prévu est `|valeur|`.

## Preuves
- `npx vitest run` : **121 fichiers, 1401 tests verts** (dont 4 fichiers / 18 tests ajoutés pour les réserves).
- `npm run lint` : 0 erreur (221 avertissements préexistants, aucun sur les fichiers ajoutés).
- `npm run build` : OK.
- Node 22 utilisé (l'`.nvmrc` indique 26) : aucun écart constaté.

## Limites
- Pas de test visuel (hachurage) ni e2e : à vérifier sur QUA une fois le backend déployé (PR #274).
- La création n'est offerte que via la case à cocher du formulaire ; la liste des sous-catégories autorisées n'est pas filtrée côté IHM : le backend refuse (400) une sous-catégorie non autorisée et l'erreur est affichée par le circuit d'erreur existant.
- Les réserves ne sont pas filtrées/triées à part dans la liste (elles gardent leur date).
