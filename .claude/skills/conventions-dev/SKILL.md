---
name: conventions-dev
description: "Conventions de développement du projet gestion-budget-ihm pour 🔵 DEVon : stack et versions, structure, conventions de code, accès réseau, modèles, commandes de vérification. Prioritaire sur le générique."
user-invocable: false
---

# Conventions projet — gestion-budget-ihm (développement)

> Projet : `gestion-budget-ihm` — frontend React 19 / TypeScript / Vite de l'application de gestion de budget
> personnel (comptes, budgets mensuels, opérations, analyses). Backend : `gestion-budget-serverless`.

## Stack technique

- **TypeScript 6** — `tsconfig.json` sans `strict` activé : typer explicitement props et retours ; `npm run typecheck` (`tsc --noEmit`)
- **React 19** + **Vite 8** — composants fonctionnels uniquement
- **Material-UI 9** (`@mui/material`) — seule bibliothèque UI autorisée
- **react-oidc-context 3** — ne jamais manipuler les jetons OAuth directement (passer par `Auth.service.ts`)
- **React Router 7** (`HashRouter`, routes dans `src/main/Main.tsx`) ; **Recharts 3** pour les graphiques
- Node : version épinglée dans `.nvmrc` (`nvm use`)

## Commandes de vérification (preuves avant handoff)

```bash
npm run build       # minify CSS + vite build (dist/)
npm run lint        # eslint src/**/*.ts src/**/*.tsx
npm run typecheck   # tsc --noEmit
npx vitest run      # tests existants (non-régression)
```

## Structure et nommage

- Code source : `src/main/` ; organisation par couche (`Components/`, `Models/`, `Services/`, `Utils/`) puis par
  domaine (`analyses/`, `budgets/`, `infos/`, `mainpages/`…), sous-composants dans `subcomponents/`, boutons
  d'action dans `actions/`.
- Nommage fichiers : `PascalCase.component.tsx` (composants), `*.extservices.ts` (appels backend d'une feature),
  `*.controller.ts` (logique de page), `*.service.ts`, `*.utils.ts`, `*.constants.ts`, `*.props.ts` ; identifiants : `PascalCase` composants/classes, `camelCase` fonctions/variables,
  `UPPER_SNAKE_CASE` enums de constantes.

## Conventions de code

- Composants fonctionnels typés `React.FC<Props>` ; props définies à côté du composant (`*.component.tsx`) ou dans un `*.props.ts` voisin si partagées dans une feature  (plus de fichier centralisé).
- `useMemo` pour calculs dérivés coûteux, `useCallback` pour handlers passés en props ; responsive via
  `useMediaQuery(useTheme().breakpoints.down('lg'))`.
- Gestion d'erreurs : `ClientHTTP.service.ts` lève une erreur sur statut non 2xx (session expirée : ADR 008 / 009) ;
  lectures = variantes `fetch*` des `*.extservices.ts` via `callWithNotify` + `useFetch`, actions/sauvegardes =
  `callAndNotify` (`Services/CallAndNotify.service.ts`).
- Accès réseau / données : toujours via `call()` de `src/main/Services/ClientHTTP.service.ts`, depuis un
  `*.extservices.ts` (`call(METHODE_HTTP.GET, BACKEND_ENUM.URL_OPERATIONS, SERVICES_URL.BUDGETS.ETAT, [idBudget, 'true'])`
  — `{{}}` dans le chemin = paramètre positionnel ; URLs dans `SERVICES_URL`).
- Modèles / types de données : `src/main/Models/` ; état global via `useBudgetSelection()` / `useCurrentBudget()`
  (`useBudgetContext()` seulement si les deux moitiés sont lues).
- Types du contrat API : `src/main/Models/api/` générés par `npm run gen:api` (ADR 011), jamais édités à la main.
- Constantes techniques : `src/main/Utils/AppTechEnums.constants.ts` ; énumérations métier :
  `src/main/Utils/AppBusinessEnums.constants.ts`.
- Jamais d'URL, clé ou secret en dur dans le code (variables `VITE_*`).

## Ce que DEVon ne fait PAS

- Modifier les fichiers de test `*.test.ts`, `*.test.tsx` ni `src/setupTests.ts` (rôle 🟢 QALvin).
- Mettre à jour `README.md`, `docs/` ou les instructions d'agents (rôle 🟣 DOCly).
- Introduire une dépendance ou un pattern structurant sans tâche 🟠 ARCos dans le Plan d'Action.

## Outils d'analyse (optionnels)

> Règles génériques : skills `prisme:graphify-usage` / `prisme:archify-usage` (plugin `prisme` ≥ 0.11.0). Outil absent
> du poste → `Grep`/`Read` ; installation ou mise à jour **proposée** au 👤, jamais faite seul.

- **Knowledge graph** : skill `prisme:graphify-usage` — avant de toucher un god node (`OperationModel`,
  `BudgetMensuelModel`, `OPERATION_ETATS_ENUM`, `call()`) : `graphify explain` / `path` ; impacts hors périmètre → `handoff`.
- **Architecture** : skill `prisme:archify-usage` — après implémentation, relancer l'analyse (même commande que MAINa)
  → zéro nouvelle violation `architecture/boundary` ni cycle ; `counts` avant/après dans le `handoff`.
