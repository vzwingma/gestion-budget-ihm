# Graph Report - gestion-budget-ihm  (2026-12-03)

## Corpus Check
- 372 files · ~179,305 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .conf 1, .code-workspace 1)

## Summary
- 1591 nodes · 5095 edges · 92 communities (76 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 106 edges (avg confidence: 0.83)
- Token cost: 1,426,497 input · 0 output

## Community Hubs (Navigation)
- Analyses Filter Tests & Component Suite
- Shared Operation Item & Icon UI
- Operation Detail Actions
- Plan 008 Versioning IHM + CI
- ADRs & Agent Roster
- Plans d'Action Index
- GitHub Workflow: build-on-tags
- Analyses Operations List
- Operation Detail Form Logic
- Filter Chips UI
- Analyses Filtres Operation Tests
- Operation Récurrente Detail Page
- Compte & Budget Context Tests
- Budget Controller Logic
- Auth Token Sync & Ext Services
- Operation Detail Header & Date Range
- Analyse Categories TreeMap
- Analyses Filtres Categories
- Operations Liste Component
- GitHub Workflow: build-on-all
- npm Dependencies (prod)
- Analyses Filtres (Periode/Titre)
- Auth Guard Components
- Claude Skills: QA Deploy & ADR Writing
- Analyses Filtre Types Categories
- Analyse Categories Liste
- MainPage & Compte Item
- Budget Actions Button Group
- Analyses Filtre I1-bis & Budget Titre Components
- Virement Recovery (Transfer Safety)
- npm Dependencies (dev)
- Analyses Component & Controller
- Operation Detail Actions Controller
- Analyse Evolution (Timeline)
- Budget Soldes Component
- useBudgetPageData Hook
- Categorie Icon Renderer
- Call & Notify Error Messaging
- Operation Detail Categories
- Budget Ext Services (fetch)
- TypeScript Config
- App Entry & Routing
- Analyses Filtres Logic
- ESLint Config
- package.json Metadata
- npm Scripts
- PWA Manifest
- Budget Page Component
- Budget Pages Integration Tests
- Infos Page & Microservices Info
- MainPage Handlers
- AWS Deploy Action Inputs
- Analyses Titre Component
- Recurrents Page & List
- Budget Page Header
- Equation Evaluator (Montant parsing)
- CI Workflow Steps (misc)
- Operation Enum Contract Normalization
- guard.sh Safety Hook
- GitHub Workflow: build-on-master
- Budget Component Filtre Tests
- Profile Page
- CI Deploy Job
- CI Secrets/Env Vars
- Renovate Config
- CI Lint Permissions
- SonarCloud CI Job
- Budget Actions Enum
- Claude settings.json Permissions
- Plan Creation & Phase Execution Skills
- CI Trigger Config (on push/PR)
- Test Render Helpers
- QA Visual Validation Reports
- Harness Templates & Prompts
- Issue #776: Budget Conflicts & Virement Incertain
- Browserslist Config
- Jest-DOM Test Setup
- Parallel Guide Skill
- QALvin Skill & Safety Rules
- update-harness Slash Command
- Default User Avatar Icon
- Boursobank Bank Logo
- Credit Agricole Bank Logo
- Credit Mutuel Bank Logo
- ING Direct Bank Logo
- LCL Bank Logo
- Sopra Steria Logo
- Trade Platform Logo
- App Favicon
- App Icon

## God Nodes (most connected - your core abstractions)
1. `react` - 130 edges
2. `vitest` - 100 edges
3. `OperationModel` - 91 edges
4. `@testing-library/react` - 76 edges
5. `OPERATION_ETATS_ENUM` - 71 edges
6. `@mui/material` - 66 edges
7. `BudgetMensuelModel` - 64 edges
8. `debug()` - 47 edges
9. `call()` - 45 edges
10. `@testing-library/user-event` - 44 edges

## Surprising Connections (you probably didn't know these)
- `Create React App bootstrap README` --conceptually_related_to--> `ADR 001 — Migration CRA vers Vite`  [INFERRED]
  README-react.md → docs/adr/001-migration-cra-vers-vite.md
- `dernierSave()` --indirect_call--> `saveOperation()`  [INFERRED]
  src/main/Components/budgets/operations/courantes/detail/OperationDetailPage.integration.test.tsx → src/main/Components/budgets/operations/courantes/detail/OperationDetailPage.extservices.ts
- `Skill compact-context` --semantically_similar_to--> `Skill gate-protocol (gates #0→#4)`  [INFERRED] [semantically similar]
  .claude/skills/compact-context/SKILL.md → .claude/skills/gate-protocol/SKILL.md
- `Skill fleet-guide (parallélisation /fleet)` --semantically_similar_to--> `Skill maina-help (/maina-help)`  [INFERRED] [semantically similar]
  .claude/skills/fleet-guide/SKILL.md → .claude/skills/maina-help/SKILL.md
- `AnalyseOperationsListeProps` --references--> `OperationModel`  [EXTRACTED]
  src/main/Components/analyses/syntheses/AnalyseOperationsListe.component.tsx → src/main/Models/budgets/Operation.model.ts

## Import Cycles
- 2-file cycle: `src/main/Models/budgets/CategorieOperation.model.ts -> src/main/Models/budgets/SsCategorieOperation.model.ts -> src/main/Models/budgets/CategorieOperation.model.ts`

## Hyperedges (group relationships)
- **Workflow multi-agents orchestré par gates humains** — claude_agents_maina_agent, claude_agents_arcos_agent, claude_agents_devon_agent, claude_agents_qalvin_agent, claude_agents_docly_agent [EXTRACTED 0.95]
- **Cycle de vie du Plan d'Action (Analyse → Plan → Code → Tests → Doc)** — concept_plan_action, concept_adr, concept_handoff_block, concept_workflow_strict [EXTRACTED 0.90]
- **Refonte data-fetching/état React (AP 006)** — hook_use_fetch, hook_use_budget_context, hook_use_budget_page_data, adr_002_tanstack_query [INFERRED 0.85]
- **Socle HttpError / classification erreurs HTTP partagé entre plans 010, 011, 013** — claude_plans_010_gestion_401_auth_oidc_backend_httperror, claude_plans_011_impacts_ihm_phase1_backend_operationdetailpage_extservices, claude_plans_013_gestion_conflits_budget_httperror_classification [INFERRED 0.85]
- **Résolution de l'id opération attribué par le backend (plan 012)** — claude_plans_012_correctif_doublon_creation_operation_resolvecreatedoperation, claude_plans_012_correctif_doublon_creation_operation_useoperationeditform, claude_plans_012_correctif_doublon_creation_operation_ticket_serverless_b [EXTRACTED 1.00]
- **Protection virement incertain (service, UI, hypothèse de persistance)** — src_main_services_transferrecovery_service, src_main_components_budgets_shared_virementrecovery_component, claude_plans_013_gestion_conflits_budget_hypothese_persistance [EXTRACTED 1.00]
- **Workflow de gates humains #0→#4** — claude_skills_maina_skill_maina, claude_skills_gate_protocol_skill_gate_protocol, claude_skills_adr_writing_skill_adr_writing, claude_skills_conventions_orchestrator_skill_conventions_orchestrator [INFERRED 0.85]
- **Commandes de délégation multi-agents (/arcos, /devon, /docly décrites par maina-help)** — claude_skills_arcos_skill_arcos, claude_skills_devon_skill_devon, claude_skills_docly_skill_docly, claude_skills_maina_help_skill_maina_help [EXTRACTED 1.00]
- **Validation visuelle post-déploiement QUA/PROD** — claude_prompts_qa_deploy_validate_staging_validation_visuelle_deploiement, claude_prompts_qa_deploy_visual_checklist_checklist_validation_visuelle, claude_skills_conventions_orchestrator_skill_conventions_orchestrator [EXTRACTED 1.00]
- **Plan 006 revue architecture React : décisions couplées (useFetch, useBudgetPageData, ADR 002 rejet)** — claude_plans_006_revue_architecture_react, docs_architecture_usefetch, docs_architecture_usebudgetpagedata, docs_adr_002_tanstack_query_data_fetching [EXTRACTED 1.00]
- **Mécanisme d'expiration de session côté client (ADR009 + implémentation)** — docs_adr_009_expiration_session_routes_protegees, docs_architecture_expiration_session_cote_client, docs_architecture_verifiersessionexpiree, docs_architecture_requireauth_component, docs_architecture_deconnexion_unique_401_403 [EXTRACTED 1.00]
- **Correctif doublon création opération (IHM filet + backend fond)** — docs_architecture_resolvecreatedoperation, serverless_issue_238, serverless_pr_239, claude_plans_012_correctif_doublon_creation_operation [EXTRACTED 1.00]

## Communities (92 total, 16 thin omitted)

### Community 0 - "Analyses Filter Tests & Component Suite"
Cohesion: 0.06
Nodes (56): @testing-library/react, @testing-library/user-event, vitest, afficherFiltre(), alimentation, loisirs, AnalysesFiltresSsCategories(), TOUS_LES_TYPES (+48 more)

### Community 1 - "Shared Operation Item & Icon UI"
Cohesion: 0.06
Nodes (43): SharedOperationItemProps, OperationIconTooltipContent(), OperationIconTooltipContentProps, OperationRingMeaning, PANEL_SX, ROW_SX, Swatch(), OperationItem() (+35 more)

### Community 2 - "Operation Detail Actions"
Cohesion: 0.10
Nodes (37): @mui/material, OperationDetailActions(), OperationDetailActionsProps, OperationDetailPage(), EditFormProps, ErrorsFormProps, OPERATION_EDITION_FORM, CATEGORIE (+29 more)

### Community 3 - "Plan 008 Versioning IHM + CI"
Cohesion: 0.06
Nodes (42): Plan 008 — Versioning IHM 27.0.0, T3.1 Synchroniser documentation versioning (Plan 008), build-on-all.yml workflow, build-on-master.yml workflow, Plan d'Action 008 — Versioning IHM 27.0.0 + version horodatée CI, ADR IHM 008 — Gestion des erreurs HTTP et de la session, HttpError class, Plan d'Action 010 — IHM session (401) et socle des erreurs HTTP (+34 more)

### Community 4 - "ADRs & Agent Roster"
Cohesion: 0.09
Nodes (45): ADR 001 — Migration CRA vers Vite, ADR 002 — TanStack Query (Rejetée), ADR 007 — Migration s3-deploy vers AWS CLI, 🟠 ARCos — Architecte (lecture seule), 🔵 DEVon — Implémenteur, 🟣 DOCly — Documentation, ⚫ MAINa — Maître Orchestrateur, 🟢 QALvin — Expert QA (+37 more)

### Community 5 - "Plans d'Action Index"
Cohesion: 0.05
Nodes (34): Plan 003 — migration dépendances TS/Vite, Plan 006 — revue architecture React, Plan 007 — expiration session IHM, Plan 007 — migration S3 deploy AWS CLI, Plan 008 — versioning IHM CI, Plan 010 — gestion 401 auth OIDC backend, Plan 011 — impacts IHM phase1 backend, Plan 012 — correctif doublon création opération (+26 more)

### Community 6 - "GitHub Workflow: build-on-tags"
Cohesion: 0.05
Nodes (44): environment, permissions, runs-on, steps, concurrency, cancel-in-progress, group, name (+36 more)

### Community 7 - "Analyses Operations List"
Cohesion: 0.11
Nodes (31): AnalyseOperationItem(), AnalyseOperationsListe(), handleSortChange(), renderSortLabel(), AnalyseOperationsListeProps, compareOperations(), getInitialSortDirection(), getOperationDateSortValue() (+23 more)

### Community 8 - "Operation Detail Form Logic"
Cohesion: 0.13
Nodes (32): applyActifInvest(), applyCategorieParente(), applyDefaut(), applyEtatInCreation(), applyRentreeArgent(), fillCategorieForm(), fillOperationField(), handleDateOperationFromAction() (+24 more)

### Community 9 - "Filter Chips UI"
Cohesion: 0.10
Nodes (28): getTotalLabel(), COULEUR_PUCE_A_VALIDER, FILTER_CHIP_HEIGHT, FilterChip(), FilterChipProps, FilterChips(), PuceConfig, PUCES_ETAT (+20 more)

### Community 10 - "Analyses Filtres Operation Tests"
Cohesion: 0.09
Nodes (28): AnalysesFiltresOperationProps, buildCategorie(), buildListeCategories(), renderPage(), OperationDetailMensualiteProps, OperationDetailValeurProps, categories, preparerCreation() (+20 more)

### Community 11 - "Operation Récurrente Detail Page"
Cohesion: 0.14
Nodes (27): OperationRecurrenteDetailPage(), fillOperationRecurrenteForm(), onOperationUpdate(), openEditForm(), createEmptyEditForm(), createEmptyErrors(), EditRFormProps, ErrorsRFormProps (+19 more)

### Community 12 - "Compte & Budget Context Tests"
Cohesion: 0.14
Nodes (25): react, Appli(), compte, BudgetContext, BudgetContextType, BudgetSelectionContext, BudgetSelectionContextType, CurrentBudgetContext (+17 more)

### Community 13 - "Budget Controller Logic"
Cohesion: 0.12
Nodes (22): getOperationsGroupedByDateOperation(), GROUPE_A_VALIDER, isOperationAValider(), populateAllCategories(), updateOperationsStatus(), OperationDetailDate(), OperationDetailDateOperationProps, operationAvecDate() (+14 more)

### Community 14 - "Auth Token Sync & Ext Services"
Cohesion: 0.15
Nodes (13): useAuthTokenSync hook, getValidPeriodesForCompte(), comptesLoaded(), fetchComptes(), ProprietaireModel, ProfileUserModel, declencherDeconnexion(), evaluateURL() (+5 more)

### Community 15 - "Operation Detail Header & Date Range"
Cohesion: 0.11
Nodes (18): OperationDetailHeader(), OperationDetailHeaderProps, DateRange(), DateRangeProps, afficher(), confirmInitNextMonth(), handleModalClick(), handleSelect() (+10 more)

### Community 16 - "Analyse Categories TreeMap"
Cohesion: 0.12
Nodes (17): AnalyseCategoriesTreeMap(), TreemapContentRenderer(), TreemapContentRendererProps, TreemapNode, TooltipEvolutionProps, AnalyseTooltip(), AnalyseTooltipProps, AnalyseTooltipRow (+9 more)

### Community 17 - "Analyses Filtres Categories"
Cohesion: 0.20
Nodes (12): AnalysesFiltresCategoriesProps, AnalysesFiltresSsCategoriesProps, AnalyseCategoriesListeProps, TreemapContentRendererProps, TreemapNode, useAnalyseTreeMapData(), AnalysesFiltersModel, AnalyseCategoriesModel (+4 more)

### Community 18 - "Operations Liste Component"
Cohesion: 0.14
Nodes (18): OperationsListe(), renderGroupHeader(), OperationsListeProps, filterOperationsList(), iterateOperations(), jeu(), ope(), SharedOperationsListe() (+10 more)

### Community 19 - "GitHub Workflow: build-on-all"
Cohesion: 0.09
Nodes (26): permissions, runs-on, steps, concurrency, cancel-in-progress, group, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET (+18 more)

### Community 20 - "npm Dependencies (prod)"
Cohesion: 0.08
Nodes (24): dependencies, css-minify@^2.1.0, @emotion/react@^11.14.0, @emotion/styled@^11.14.1, @mui/icons-material@^9.0.0, @mui/material@^9.0.0, nth-check@^3.0.0, prop-types@^15.8.1 (+16 more)

### Community 21 - "Analyses Filtres (Periode/Titre)"
Cohesion: 0.15
Nodes (16): AnalyseProps, AnalysesFiltresProps, AnalysesTitreProps, AnalysesFiltrePeriodeComponent(), AnalysesFiltrePeriodeProps, afficherVuePeriode(), compte, intervalle (+8 more)

### Community 22 - "Auth Guard Components"
Cohesion: 0.22
Nodes (15): AuthTokenSync(), RequireAuth(), Accueil(), PageMetier(), routes(), page(), ADR-0008, useAuthTokenSync() (+7 more)

### Community 23 - "Claude Skills: QA Deploy & ADR Writing"
Cohesion: 0.14
Nodes (20): Validation visuelle du déploiement (prompt), Checklist de validation visuelle — Staging, update-copilot-instructions (prompt), Skill adr-writing (rédaction ADR), Skill /arcos (agent ARCos), Skill caveman-default, Skill compact-context, Skill conventions-architect (+12 more)

### Community 24 - "Analyses Filtre Types Categories"
Cohesion: 0.15
Nodes (18): AnalysesFiltreTypesCategories(), handleTypeClick(), isTypeSelected(), renderTypeElement(), AnalysesFiltreTypesCategoriesProps, afficherFiltre(), AnalyseSyntheseTooltip(), TooltipSyntheseProps (+10 more)

### Community 25 - "Analyse Categories Liste"
Cohesion: 0.19
Nodes (15): AnalyseCategoriesListe(), handleSortChange(), renderSortLabel(), getInitialSortDirection(), PercentageBar(), SortColumn, COLUMN_WIDTHS, getCategoriesDataForAnalyses() (+7 more)

### Community 26 - "MainPage & Compte Item"
Cohesion: 0.16
Nodes (15): MainPageProps, CompteItem(), renderValueCompte(), CompteItemProps, compte, renderItem(), selectedDate, fetchSoldesBudget() (+7 more)

### Community 27 - "Budget Actions Button Group"
Cohesion: 0.20
Nodes (14): BudgetActionsButtonGroupComponent(), confirmAction(), handleAction(), handleButtonsBudgetClick(), BudgetActionsButtonGroupProps, callReinitBudget(), callReopenCloseBudget(), UTILISATEUR_DROITS (+6 more)

### Community 28 - "Analyses Filtre I1-bis & Budget Titre Components"
Cohesion: 0.18
Nodes (13): Analyses.controller.ts filtre I1-bis, estBudgetDuMois utilitaire, RecurrentsTitre(), CompteTitre(), renderTitre(), ADR-0008, estBudgetDuMois(), libelleMoisAnneeBudget() (+5 more)

### Community 29 - "Virement Recovery (Transfer Safety)"
Cohesion: 0.27
Nodes (13): VirementRecovery(), confirmer(), recharger(), ProtectionVirementError, confirmerExamenVirement(), creerEtat(), lancerVirementProtege(), lireVirementIncertain() (+5 more)

### Community 30 - "npm Dependencies (dev)"
Cohesion: 0.11
Nodes (18): devDependencies, baseline-browser-mapping@^2.9.17, jsdom@^31.0.0, @types/node@^26.0.0, @types/react-dom@^19.1.9, typescript@^6.0.0, vite@^8.1.4, @vitejs/plugin-react@^6.0.3 (+10 more)

### Community 31 - "Analyses Component & Controller"
Cohesion: 0.21
Nodes (9): @mui/icons-material, applyFiltersToOperations(), loadBudgetsPeriodes(), loadBudget(), AnalyseEvolutionProps, ExpandableDetailSection(), ExpandableSectionProps, BudgetMensuelAnalyseConsolideModel (+1 more)

### Community 32 - "Operation Detail Actions Controller"
Cohesion: 0.23
Nodes (12): react-toastify, uuid, handleCreateModeAction(), handleOperationAction(), agir(), updateOperation(), MESSAGES_INTERCOMPTE, saveOperation() (+4 more)

### Community 33 - "Analyse Evolution (Timeline)"
Cohesion: 0.19
Nodes (12): AnalyseEvolution(), createTimelineLabel(), extractMonthKeyFromTimelineId(), extractUniqueCategories(), getMonthYearFromOperation(), prepareGraphDataFromOperations(), prepareMonthlyViewData(), preparePeriodViewData() (+4 more)

### Community 34 - "Budget Soldes Component"
Cohesion: 0.12
Nodes (14): BudgetSoldes(), getTooltipSoldes(), buildBudget(), renderSoldes(), OperationDetailPageProps, budget(), RenderPageOptions, RenderWithContextsOptions (+6 more)

### Community 35 - "useBudgetPageData Hook"
Cohesion: 0.18
Nodes (15): OperationsGroupees, buildBudget(), COMPTE_A, COMPTE_B, groupOperations(), pending, setup(), wrapper() (+7 more)

### Community 36 - "Categorie Icon Renderer"
Cohesion: 0.20
Nodes (18): getCategorieIcon(), getCategorieIconAbonnement(), getCategorieIconAchatShopping(), getCategorieIconActifsInvest(), getCategorieIconAlimentation(), getCategorieIconBanque(), getCategorieIconDepensesPro(), getCategorieIconDivers() (+10 more)

### Community 37 - "Call & Notify Error Messaging"
Cohesion: 0.20
Nodes (12): OperationDetailPage.extservices.ts (virement messagesParStatut), callAndNotify(), callWithNotify(), messageErreurHttp(), MESSAGES_TECHNIQUES, notifierErreur(), ADR-0008, ConflitBudget (+4 more)

### Community 38 - "Operation Detail Categories"
Cohesion: 0.18
Nodes (10): getListeAllSsCategoriesFlatten(), OperationDetailCategories(), OperationDetailCategoriesProps, OperationDetailCategoriesSection(), OperationDetailCategorieType(), getAffichageIntercompteRO(), OperationDetailIntercompte(), BUSINESS_GUID (+2 more)

### Community 39 - "Budget Ext Services (fetch)"
Cohesion: 0.26
Nodes (12): handleDataCalculationResult(), fetchBudget(), fetchCategories(), fetchPreferenceUtilisateur(), mapDroitsUtilisateur(), fillCategorieTypeForm(), call(), evaluateBody() (+4 more)

### Community 40 - "TypeScript Config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, forceConsistentCasingInFileNames, jsx, lib, module, moduleResolution, noEmit (+8 more)

### Community 41 - "App Entry & Routing"
Cohesion: 0.22
Nodes (11): react-oidc-context, react-router-dom, container, root, PrivateNavLinks(), Infos, Main, MainPage (+3 more)

### Community 42 - "Analyses Filtres Logic"
Cohesion: 0.19
Nodes (10): Analyses(), AnalysesFiltres(), appliquer(), categorie, periode, renderFiltres(), AnalysesFiltreCategories(), AnalysesFiltresOperation() (+2 more)

### Community 43 - "ESLint Config"
Cohesion: 0.15
Nodes (12): @eslint/js@^9.39.4, eslint-plugin-react@^7.37.5, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-testing-library@^7.16.2, globals@^17.7.0, typescript-eslint@^8.63.0, @eslint/js, eslint-plugin-react (+4 more)

### Community 44 - "package.json Metadata"
Cohesion: 0.15
Nodes (12): recharts@^3.2.1, eslint@^9.39.4, @types/react@^19.1.13, engines, node, name, packageManager, private (+4 more)

### Community 45 - "npm Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, lint, minify-css, sonar, start, start:dev, start:prod (+4 more)

### Community 46 - "PWA Manifest"
Cohesion: 0.17
Nodes (11): background_color, description, display, icons, lang, name, orientation, prefer_related_applications (+3 more)

### Community 47 - "Budget Page Component"
Cohesion: 0.29
Nodes (10): BudgetPage(), handleButtonCreateClick(), BudgetPageProps, groupOperationsByDate(), prepareBudgetOperations(), buildContextValue(), buildOperation(), renderBudgetPage() (+2 more)

### Community 48 - "Budget Pages Integration Tests"
Cohesion: 0.18
Nodes (7): buildBudget(), COMPTE_A, COMPTE_B, COMPTE_C, Controls(), pending, renderPage()

### Community 49 - "Infos Page & Microservices Info"
Cohesion: 0.33
Nodes (6): Infos(), ADR-0008, fetchInfosFromMicroServices(), MicroServicesInfos(), MsInfoModel, consommerSessionExpiree()

### Community 50 - "MainPage Handlers"
Cohesion: 0.17
Nodes (8): MainPage(), handleDateChange(), renderLeftTabDate(), renderSubMainPage(), authMock, compteSel, ctx, {setSelectedCompte, state}

### Community 51 - "AWS Deploy Action Inputs"
Cohesion: 0.18
Nodes (11): with, args, aws-access-key-id, aws-region, aws-secret-access-key, cache, fetch-depth, name (+3 more)

### Community 52 - "Analyses Titre Component"
Cohesion: 0.33
Nodes (7): AnalysesTitre(), formatPeriode(), compte, moisUnique, plageMois, getBanqueIconSrc(), getLabelMonthFRFromDate()

### Community 53 - "Recurrents Page & List"
Cohesion: 0.29
Nodes (9): OperationsRecurrentesListe(), getSeparatorStyle(), groupOperationsByPeriodicity(), RecurrentsPage(), RecurrentsPageProps, buildContextValue(), buildOperationRecurrente(), renderRecurrentsPage() (+1 more)

### Community 54 - "Budget Page Header"
Cohesion: 0.29
Nodes (6): BudgetPageHeader(), HEADER_FILTER_SIZE, HEADER_MENU_SIZE, renderHeader(), OperationsFiltre(), OperationsFiltreProps

### Community 55 - "Equation Evaluator (Montant parsing)"
Cohesion: 0.36
Nodes (8): EQUATION_MAX_DEPTH, EQUATION_MAX_LENGTH, evaluateEquation(), parseExpression(), parseFacteur(), parseTerme(), peek(), skipSpaces()

### Community 56 - "CI Workflow Steps (misc)"
Cohesion: 0.33
Nodes (10): environment, runs-on, steps, steps, build, steps, name, run (+2 more)

### Community 57 - "Operation Enum Contract Normalization"
Cohesion: 0.27
Nodes (8): estObjet(), ETATS_LEGACY, normaliserEnum(), normaliserOperationsApi(), PERIODES_LEGACY, STATUTS_CANONIQUES, STATUTS_LEGACY, TYPES_LEGACY

### Community 58 - "guard.sh Safety Hook"
Cohesion: 0.50
Nodes (8): block(), check_command(), check_role(), json_field(), norm_path(), path_is_ignored(), relative_to_project(), guard.sh script

### Community 59 - "GitHub Workflow: build-on-master"
Cohesion: 0.22
Nodes (8): concurrency, cancel-in-progress, group, jobs, tests, name, permissions, runs-on

### Community 60 - "Budget Component Filtre Tests"
Cohesion: 0.31
Nodes (6): budgetDeTest(), d02, norm(), ope(), resultat(), titres()

### Community 61 - "Profile Page"
Cohesion: 0.42
Nodes (6): Profile(), logOut(), ProfileInfos(), fetchLastAccessDateUtilisateur(), removeTokenFromStorage(), logOut()

### Community 62 - "CI Deploy Job"
Cohesion: 0.29
Nodes (7): if, name, needs, permissions, runs-on, deploy, actions

### Community 63 - "CI Secrets/Env Vars"
Cohesion: 0.29
Nodes (7): API_GW_API_KEY, CONFIG_URL_BACKENDS, GITHUB_TOKEN, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, SONAR_TOKEN, env

### Community 64 - "Renovate Config"
Cohesion: 0.29
Nodes (6): config:recommended, dependencyDashboard, extends, packageRules, platformAutomerge, $schema

### Community 65 - "CI Lint Permissions"
Cohesion: 0.33
Nodes (6): permissions, lint, if, permissions, runs-on, contents

### Community 66 - "SonarCloud CI Job"
Cohesion: 0.33
Nodes (6): sonarcloud, security-events, needs, permissions, runs-on, steps

### Community 67 - "Budget Actions Enum"
Cohesion: 0.33
Nodes (6): ACTIONS_BUDGET_ENUM, ANNULER, CLOSE_A_CONFIRMER, CONFIRMER, CREATE, REINIT_A_CONFIRMER

### Community 68 - "Claude settings.json Permissions"
Cohesion: 0.40
Nodes (4): permissions, ask, deny, $schema

### Community 69 - "Plan Creation & Phase Execution Skills"
Cohesion: 0.40
Nodes (5): Skill plan-creation, Template plan.template.md, Skill plan-phase-execution, Template handoff.template.md, Template phase-report.template.md

### Community 70 - "CI Trigger Config (on push/PR)"
Cohesion: 0.40
Nodes (5): on, pull_request, push, branches-ignore, branches

### Community 71 - "Test Render Helpers"
Cohesion: 0.67
Nodes (4): rendreHook(), courant(), selectionner(), wrapper()

### Community 72 - "QA Visual Validation Reports"
Cohesion: 1.00
Nodes (3): Anomalie : catégorie sans couleur de fond définie (9d020007-...), Validation visuelle PROD 2026-07-08, Validation visuelle QUA 2026-07-08

### Community 73 - "Harness Templates & Prompts"
Cohesion: 0.67
Nodes (3): CLAUDE.template.md, Prompt migrate-to-template, Prompt init-copilot-instructions

### Community 74 - "Issue #776: Budget Conflicts & Virement Incertain"
Cohesion: 0.67
Nodes (3): Conflits de budget et virement incertain (issue #776), TransferRecovery.service.ts (marqueur localStorage + Web Locks), gestion-budget-ihm issue #776 (virement incertain)

### Community 75 - "Browserslist Config"
Cohesion: 0.67
Nodes (3): browserslist, development, production

## Ambiguous Edges - Review These
- `🔵 DEVon — Implémenteur` → `Plan d'Action 001 — Migration CRA → Vite`  [AMBIGUOUS]
  .claude/plans/001_migration_cra_vers_vite.plan.md · relation: references
- `Plan d'Action 008 — Versioning IHM 27.0.0 + version horodatée CI` → `Plan 001 — Migration CRA → Vite`  [AMBIGUOUS]
  .claude/plans/008_versioning_ihm_ci.plan.md · relation: conceptually_related_to

## Knowledge Gaps
- **124 isolated node(s):** `config:recommended`, `FORM`, `VALUE`, `LIBELLE`, `DATE_OPERATION` (+119 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 464 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Compte & Budget Context Tests` to `Analyses Filter Tests & Component Suite`, `Shared Operation Item & Icon UI`, `Operation Detail Actions`, `Analyses Operations List`, `Operation Detail Form Logic`, `Filter Chips UI`, `Analyses Filtres Operation Tests`, `Operation Récurrente Detail Page`, `Budget Controller Logic`, `Operation Detail Header & Date Range`, `Analyse Categories TreeMap`, `Analyses Filtres Categories`, `Operations Liste Component`, `npm Dependencies (prod)`, `Analyses Filtres (Periode/Titre)`, `Auth Guard Components`, `Analyses Filtre Types Categories`, `Analyse Categories Liste`, `MainPage & Compte Item`, `Budget Actions Button Group`, `Analyses Filtre I1-bis & Budget Titre Components`, `Virement Recovery (Transfer Safety)`, `Analyses Component & Controller`, `Operation Detail Actions Controller`, `Budget Soldes Component`, `useBudgetPageData Hook`, `Categorie Icon Renderer`, `Operation Detail Categories`, `App Entry & Routing`, `Analyses Filtres Logic`, `package.json Metadata`, `Budget Page Component`, `Budget Pages Integration Tests`, `Infos Page & Microservices Info`, `Analyses Titre Component`, `Recurrents Page & List`, `Budget Page Header`, `Budget Component Filtre Tests`, `Profile Page`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **What connects `config:recommended`, `FORM`, `VALUE` to the rest of the system?**
  _124 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Analyses Filter Tests & Component Suite` be split into smaller, more focused modules?**
  _Cohesion score 0.05742574257425743 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `Analyses Filter Tests & Component Suite` to `Shared Operation Item & Icon UI`, `Operation Detail Form Logic`, `Filter Chips UI`, `Analyses Filtres Operation Tests`, `Operation Récurrente Detail Page`, `Compte & Budget Context Tests`, `Budget Controller Logic`, `Auth Token Sync & Ext Services`, `Operation Detail Header & Date Range`, `Analyse Categories TreeMap`, `Operations Liste Component`, `Analyses Filtres (Periode/Titre)`, `Auth Guard Components`, `MainPage & Compte Item`, `Budget Actions Button Group`, `Analyses Filtre I1-bis & Budget Titre Components`, `Virement Recovery (Transfer Safety)`, `npm Dependencies (dev)`, `Analyses Component & Controller`, `Operation Detail Actions Controller`, `Budget Soldes Component`, `useBudgetPageData Hook`, `Call & Notify Error Messaging`, `Budget Ext Services (fetch)`, `App Entry & Routing`, `Analyses Filtres Logic`, `package.json Metadata`, `Budget Page Component`, `Budget Pages Integration Tests`, `Infos Page & Microservices Info`, `MainPage Handlers`, `Analyses Titre Component`, `Recurrents Page & List`, `Budget Page Header`, `Equation Evaluator (Montant parsing)`, `Budget Component Filtre Tests`, `Profile Page`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `Shared Operation Item & Icon UI` be split into smaller, more focused modules?**
  _Cohesion score 0.060939060939060936 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `🔵 DEVon — Implémenteur` and `Plan d'Action 001 — Migration CRA → Vite`?**
  _Edge tagged AMBIGUOUS (relation: references) - confidence is low._
- **What is the exact relationship between `Plan d'Action 008 — Versioning IHM 27.0.0 + version horodatée CI` and `Plan 001 — Migration CRA → Vite`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._