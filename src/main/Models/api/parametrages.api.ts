/* Généré par scripts/gen-api.mjs depuis le schéma OpenAPI du service « parametrages » : ne pas modifier à la main. */
export interface paths {
    "/parametres/v2/_info": {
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
    "/parametres/v2/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Categories */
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
                        "application/json": components["schemas"]["CategorieOperations"][];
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
    "/parametres/v2/categories/{idCategorie}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Categorie By Id */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    idCategorie: string;
                };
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
                        "application/json": components["schemas"]["AbstractCategorieOperations"];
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
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        AbstractCategorieOperations: Record<string, never>;
        /** @enum {string} */
        CategorieOperationTypeEnum: "REVENUS" | "ESSENTIEL" | "PLAISIR" | "ECONOMIES" | "IMPREVUS" | "EXTRAS";
        CategorieOperations: {
            /** @description Etat d'activité */
            actif?: boolean;
            /** @description Identifiant */
            id?: string;
            /** @description Libellé */
            libelle?: string;
            /** @description Liste des sous catégories */
            listeSSCategories?: components["schemas"]["SsCategorieOperations"][];
        };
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
        SsCategorieOperations: {
            /** @description Etat d'activité */
            actif?: boolean;
            /** @description Catégorie parente */
            categorieParente?: components["schemas"]["CategorieParente"];
            /** @description Identifiant */
            id?: string;
            /** @description Libellé */
            libelle?: string;
            /** @description Une réserve mensuelle est autorisée sur cette sous-catégorie */
            reserveAutorisee?: boolean;
            /** @description Type de catégorie */
            type?: components["schemas"]["CategorieOperationTypeEnum"];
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
