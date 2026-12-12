/* Généré par scripts/gen-api.mjs depuis le schéma OpenAPI du service « utilisateurs » : ne pas modifier à la main. */
export interface paths {
    "/utilisateurs/v2/_info": {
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
    "/utilisateurs/v2/lastaccessdate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Date de denier accès
         * @description Fournit la date de dernier accès d'un utilisateur
         */
        get: {
            parameters: {
                query?: never;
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
                        "application/json": components["schemas"]["UtilisateurPrefsAPIObject"];
                    };
                };
                /** @description L'utilisateur doit être identifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description L'opération n'est pas autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Session introuvable */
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
    "/utilisateurs/v2/preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Préférences d'un utilisateur
         * @description Fournir les préférences d'affichage d'un utilisateur
         */
        get: {
            parameters: {
                query?: never;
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
                        "application/json": components["schemas"]["UtilisateurPrefsAPIObject"];
                    };
                };
                /** @description L'utilisateur doit être identifié */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description L'opération n'est pas autorisée */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Session introuvable */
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
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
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
        UtilisateurPrefsAPIObject: {
            /**
             * @description Liste des droits utilisateur
             *     - DROIT_CLOTURE_BUDGET,
             *     - DROIT_RAZ_BUDGET
             */
            droits?: {
                [key: string]: boolean;
            };
            /** @description Id de l'utilisateur */
            idUtilisateur?: string;
            /**
             * Format: int64
             * @description Date de dernier accès
             */
            lastAccessTime?: number;
            /**
             * @description Liste des préférences utilisateurs
             *     	 *        PREFS_STATUT_NLLE_DEPENSE
             */
            preferences?: {
                [key: string]: string;
            };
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
