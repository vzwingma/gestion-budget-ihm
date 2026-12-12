/* Généré par scripts/gen-api.mjs depuis le schéma OpenAPI du service « operations » : ne pas modifier à la main. */
export interface paths {
    "/budgets/v2/_info": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Info */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Info"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/admin/compte/{idCompte}/operations/libelles/override": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Consolidate Libelles Operations
         * @description Mise à jour des libellés des budgets d'un compte
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    idCompte: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["LibelleAvantApres"][];
                };
            };
            responses: {
                /** @description Opération réussie */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LibelleAvantApres"];
                    };
                };
                /** @description Bad Request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération en échec */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/compte/{idCompte}/operations/libelles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Libelles Operations Compte
         * @description Liste des libellés des opérations
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    idCompte: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Liste des opérations */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Paramètres incorrects */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Compte clos */
                423: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/intervalles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Geti Intervalle Budgets
         * @description Recherche l'intervalle des budgets disponibles pour un compte d'un utilisateur
         */
        get: {
            parameters: {
                query?: {
                    idCompte?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Opération réussie */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/query": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Budget Utilisateur
         * @description Recherche d'un budget mensuel pour un compte d'un utilisateur
         */
        get: {
            parameters: {
                query?: {
                    annee?: number;
                    idCompte?: string;
                    mois?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Opération réussie */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/soldes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Budget Soldes
         * @description Recherche d'un solde d'un budget mensuel pour un compte d'un utilisateur
         */
        get: {
            parameters: {
                query?: {
                    annee?: number;
                    idCompte?: string;
                    mois?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Opération réussie */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/{idBudget}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Budgets Utilisateur
         * @description Chargement d'un budget
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    idBudget: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Budget chargé */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        /**
         * Reinitialize Budget
         * @description Réinitialisation d'un budget
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    idBudget: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Budget réinitialisé */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Compte clos. Impossible de réinitialiser le budget */
                405: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/{idBudget}/etat": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Is Budget Actif
         * @description Retourne l'état d'un budget mensuel : {etat}; {etat} : indique si le budget est ouvert ou cloturé.
         */
        get: {
            parameters: {
                query?: {
                    actif?: boolean;
                };
                header?: never;
                path: {
                    idBudget: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Budget actif */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": boolean;
                    };
                };
                /** @description Paramètres incorrects */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Collision d'identifiant d'opération */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Budget inactif */
                423: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        /**
         * Set Budget Actif
         * @description Mise à jour de l'{état} d'un budget mensuel (ouvert/cloturé) ; {etat} : indique si le budget est ouvert ou cloturé.
         */
        post: {
            parameters: {
                query?: {
                    actif?: boolean;
                };
                header?: never;
                path: {
                    idBudget: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Opération réussie */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération en échec */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/{idBudget}/operations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Operation
         * @description Création d'une opération
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    idBudget: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["LigneOperation"];
                };
            };
            responses: {
                /** @description Opération mise à jour */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Paramètres incorrects */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Compte clos */
                423: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/{idBudget}/operations/versCompte/{idCompte}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Operation Intercomptes
         * @description Création d'une opération Intercomptes
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    idBudget: string;
                    idCompte: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["LigneOperation"];
                };
            };
            responses: {
                /** @description Opération mise à jour */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Paramètres incorrects */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Collision d'identifiant d'opération */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Compte clos */
                423: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/budgets/v2/{idBudget}/operations/{idOperation}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Update Operation
         * @description Mise à jour d'une opération
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    idBudget: string;
                    idOperation: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["LigneOperation"];
                };
            };
            responses: {
                /** @description Opération mise à jour */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Paramètres incorrects */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Compte clos */
                423: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        /**
         * Delete Operation
         * @description Suppression d'une opération
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    idBudget: string;
                    idOperation: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Opération supprimée */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BudgetMensuel"];
                    };
                };
                /** @description Opération supprimée */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Paramètres incorrects */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Utilisateur non authentifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Opération non autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Données introuvables */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Compte clos */
                405: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        BudgetMensuel: {
            /** @description Etat d'activité */
            actif: boolean;
            /**
             * Format: int32
             * @description Année du budget
             */
            annee: number;
            /** @description Date de mise à jour */
            dateMiseAJour?: components["schemas"]["LocalDateTime"];
            /** @description Identifiant */
            id?: string;
            /** @description Id du compte bancaire */
            idCompteBancaire: string;
            /** @description Liste des opérations */
            listeOperations: components["schemas"]["LigneOperation"][];
            /** @description Mois du budget */
            mois: components["schemas"]["Month"];
            /** @description Soldes */
            soldes: components["schemas"]["BudgetSoldes"];
            /** @description Totaux par catégorie */
            totauxParCategories?: {
                [key: string]: components["schemas"]["TotauxCategorie"];
            };
            /** @description Totaux par sous catégories */
            totauxParSSCategories?: {
                [key: string]: components["schemas"]["TotauxCategorie"];
            };
            /** @description Totaux par type de catégories */
            totauxParTypeCategories?: {
                [key: string]: components["schemas"]["TotauxCategorie"];
            };
        };
        /** @description Soldes */
        BudgetSoldes: {
            /**
             * Format: double
             * @description Solde à la fin du mois courant
             */
            soldeAtFinMoisCourant?: number;
            /**
             * Format: double
             * @description Solde à la fin du mois précédent
             */
            soldeAtFinMoisPrecedent?: number;
            /**
             * Format: double
             * @description Solde à date
             */
            soldeAtMaintenant?: number;
        };
        /** @enum {string} */
        CategorieOperationTypeEnum: "REVENUS" | "ESSENTIEL" | "PLAISIR" | "ECONOMIES" | "IMPREVUS" | "EXTRAS";
        /** @description Catégorie parente de la sous catégorie */
        CategorieParente: {
            /** @description id Catégorie parente */
            id?: string;
            /** @description Libelle Catégorie parente */
            libelle?: string;
        };
        Info: {
            /** @description Description du service */
            description: string;
            /** @description Nom du service */
            nom: string;
            /** @description Version applicative */
            version: string;
        };
        LibelleAvantApres: {
            /** @description Libellé après consolidation */
            apres: string;
            /** @description Libellé avant consolidation */
            avant: string;
        };
        LigneOperation: {
            /** @description Autres infos */
            autresInfos?: components["schemas"]["LigneOperationInfos"];
            /** @description Catégorie */
            categorie?: components["schemas"]["LigneOperationCategorie"];
            /** @description Etat de l'opération */
            etat: components["schemas"]["OperationEtatEnum"];
            /** @description Identifiant de l'opération */
            id?: string;
            /** @description Libellé */
            libelle: string;
            /** @description Opération périodique ? */
            mensualite?: components["schemas"]["LigneOperationMensualite"];
            /** @description Réserve mensuelle (enveloppe) : absent pour une opération normale. Le restant et l'alerte sont calculés par l'API */
            reserve?: components["schemas"]["LigneOperationReserve"];
            /** @description Sous catégorie */
            ssCategorie?: components["schemas"]["LigneOperationSsCategorie"];
            statuts?: components["schemas"]["OperationStatutEnum"][];
            /** @description Type de dépense */
            typeOperation: components["schemas"]["OperationTypeEnum"];
            /**
             * Format: double
             * @description Valeur
             */
            valeur: number;
        };
        /** @description Catégorie */
        LigneOperationCategorie: {
            /** @description Id de la catégorie */
            id?: string;
            /** @description Libellé */
            libelle?: string;
        };
        /** @description Données additionnelles */
        LigneOperationInfos: {
            /** @description Auteur */
            auteur?: string;
            /** @description Date de création */
            dateCreate?: components["schemas"]["LocalDateTime"];
            /** @description Date de mise à jour */
            dateMaj?: components["schemas"]["LocalDateTime"];
            /** @description Date de validation */
            dateOperation?: components["schemas"]["LocalDate"];
        };
        /** @description Mensualite */
        LigneOperationMensualite: {
            /** @description Date de fin de la périodicité */
            dateFin?: components["schemas"]["LocalDate"];
            /** @description Mensualité pour les opérations périodiques. de 1 (mensuelle) à 12 (annuelle) */
            periode?: components["schemas"]["OperationPeriodiciteEnum"];
            /**
             * Format: int32
             * @description nb mois avant la prochaine échéance
             */
            prochaineEcheance?: number;
            /**
             * Format: int32
             * @description Rang de la période
             */
            rangPeriode?: number;
        };
        /** @description Réserve mensuelle */
        LigneOperationReserve: {
            /** @description Niveau d'alerte (calculé par l'API) */
            alerte?: components["schemas"]["ReserveAlerteEnum"];
            /**
             * Format: double
             * @description Montant restant de la réserve (calculé par l'API, jamais négatif)
             */
            restant?: number;
        };
        /** @description Sous Catégorie */
        LigneOperationSsCategorie: {
            /** @description Id de la catégorie */
            id?: string;
            /** @description Libellé */
            libelle?: string;
            /** @description Type de catégorie */
            type?: components["schemas"]["CategorieOperationTypeEnum"];
        };
        /**
         * Format: date
         * @example 2022-03-10
         */
        LocalDate: string;
        /**
         * Format: date-time
         * @example 2022-03-10T12:15:50
         */
        LocalDateTime: string;
        /** @enum {string} */
        Month: "JANUARY" | "FEBRUARY" | "MARCH" | "APRIL" | "MAY" | "JUNE" | "JULY" | "AUGUST" | "SEPTEMBER" | "OCTOBER" | "NOVEMBER" | "DECEMBER";
        /** @enum {string} */
        OperationEtatEnum: "PREVUE" | "REALISEE" | "PLANIFIEE" | "REPORTEE" | "ANNULEE";
        /** @enum {string} */
        OperationPeriodiciteEnum: "PONCTUELLE" | "MENSUELLE" | "TRIMESTRIELLE" | "SEMESTRIELLE" | "ANNUELLE";
        /** @enum {string} */
        OperationStatutEnum: "EN_RETARD" | "DERNIERE_ECHEANCE";
        /** @enum {string} */
        OperationTypeEnum: "CREDIT" | "DEPENSE";
        /** @enum {string} */
        ReserveAlerteEnum: "AUCUNE" | "PRE_ALERTE" | "DEPASSEMENT";
        /** @description Totaux par catégorie */
        TotauxCategorie: {
            /** @description Libellé de la catégorie */
            libelleCategorie?: string;
            /**
             * Format: double
             * @description Total à la fin du mois
             */
            totalAtFinMoisCourant?: number;
            /**
             * Format: double
             * @description Total à date
             */
            totalAtMaintenant?: number;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
