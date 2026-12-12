/* Généré par scripts/gen-api.mjs depuis le schéma OpenAPI du service « comptes » : ne pas modifier à la main. */
export interface paths {
    "/comptes/v2/_info": {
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
    "/comptes/v2/tous": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Comptes Utilisateur
         * @description Comptes d'un utilisateur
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
                        "application/json": components["schemas"]["CompteBancaire"];
                    };
                };
                /** @description L'utilisateur doit être authentifié */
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
    "/comptes/v2/{idCompte}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Compte Utilisateur
         * @description Compte d'un utilisateur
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
                /** @description Opération réussie */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CompteBancaire"];
                    };
                };
                /** @description L'utilisateur doit être authentifié */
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
        CompteBancaire: {
            /** @description Etat d'activité */
            actif?: boolean;
            /** @description Identifiant */
            id?: string;
            /** @description Icone */
            itemIcon?: string;
            /** @description Libellé du compte */
            libelle?: string;
            /**
             * Format: int32
             * @description n° d'ordre
             */
            ordre?: number;
            /** @description Propriétaires du compte */
            proprietaires?: components["schemas"]["Proprietaire"][];
        };
        /**
         * Format: date
         * @example 2022-03-10
         */
        Date: string;
        Info: {
            /** @description Description du service */
            description: string;
            /** @description Nom du service */
            nom: string;
            /** @description Version applicative */
            version: string;
        };
        ObjectId: {
            date?: components["schemas"]["Date"];
            /** Format: int64 */
            nonce?: number;
            /** Format: int32 */
            timestamp?: number;
        };
        Proprietaire: {
            id?: components["schemas"]["ObjectId"];
            login?: string;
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
