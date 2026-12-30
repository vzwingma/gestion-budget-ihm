/**
 Enum de la config OIDC
 */
export const OIDC_ENUM = {
    AUTHORITY: import.meta.env.VITE_CONFIG_OIDC_AUTHORITY,
    CLIENT_ID: import.meta.env.VITE_CONFIG_OIDC_CLIENT_ID,
    CLIENT_SECRET: import.meta.env.VITE_CONFIG_OIDC_CLIENT_SECRET,
    // Racine du site, et non `location.href` : Google refuse un redirect_uri contenant une route (#) ou des paramètres
    URL: globalThis.location.origin + '/'
}

/**
 * Enum des valeur API KEY
 * @type {{API_KEY: *}}
 */
export const API_GW_ENUM: { API_KEY: string } = {
    API_KEY: import.meta.env.VITE_CONFIG_API_KEY || "MUST_BE_DEFINED"
}

/**
 * Enum des Backends
 * @type {{URL_PARAMS: string, URL_COMPTES: string, URL_UTILISATEURS: string, URL_OPERATIONS: string}}
 */
export const BACKEND_ENUM: {
    URL_PARAMS: string;
    URL_COMPTES: string;
    URL_UTILISATEURS: string;
    URL_OPERATIONS: string
} = {
    URL_COMPTES: import.meta.env.VITE_CONFIG_URL_COMPTES + "/comptes/v2",
    URL_PARAMS: import.meta.env.VITE_CONFIG_URL_PARAMS + "/parametres/v2",
    URL_UTILISATEURS: import.meta.env.VITE_CONFIG_URL_UTILISATEURS + "/utilisateurs/v2",
    URL_OPERATIONS: import.meta.env.VITE_CONFIG_URL_OPERATIONS + "/budgets/v2"
}


/**
 * Enum des méthodes HTTP
 * @type {{DELETE: string, POST: string, GET: string}}
 */
export const METHODE_HTTP: { DELETE: string; POST: string; GET: string; } = {
    GET: "GET",
    DELETE: "DELETE",
    POST: "POST"
}

/**
 * Services
 * @type {{INFOS: {GET_INFO: string}, COMPTES: {GET_ALL: string}, BUDGETS: {ETAT: string, GET_BY_COMPTE: string, GET_BY_COMPTE_DATES: string, INTERVALLE: string, REINIT: string, SOLDES: string, SOLDES_ANNEE: string}, OPERATIONS: {CREATE: string, UPDATE: string, DERNIERE: string, INTERCOMPTE: string, LIBELLES: string}, PARAMETRES: {CATEGORIES: string}, UTILISATEURS: {ACCESS_DATE: string, USERS_PREFS: string}}}
 */
export const SERVICES_URL: {
    INFOS: { GET_INFO: string; };
    COMPTES: { GET_ALL: string; };
    BUDGETS: {
        ETAT: string;
        GET_BY_COMPTE: string;
        GET_BY_COMPTE_DATES: string;
        INTERVALLES: string;
        REINIT: string;
        SOLDES: string;
        SOLDES_ANNEE: string;
        SOLDES_ANNEES: string;
    };
    OPERATIONS: { CREATE: string; UPDATE: string; DERNIERE: string; INTERCOMPTE: string; LIBELLES: string; };
    PARAMETRES: { CATEGORIES: string; };
    UTILISATEURS: { ACCESS_DATE: string; USERS_PREFS: string; };
} = {
    INFOS: {
        GET_INFO: "/_info"
    },
    COMPTES: {
        GET_ALL: "/tous"
    },
    BUDGETS: {
        ETAT: "/{{}}/etat?actif={{}}",
        GET_BY_COMPTE: "/query?idCompte={{}}",
        GET_BY_COMPTE_DATES: "/query?idCompte={{}}&annee={{}}&mois={{}}",
        INTERVALLES: "/intervalles?idCompte={{}}",
        REINIT: "/{{}}",
        SOLDES: "/soldes?idCompte={{}}&annee={{}}&mois={{}}",
        SOLDES_ANNEE: "/soldes?idCompte={{}}&annee={{}}",
        SOLDES_ANNEES: "/soldes?idCompte={{}}"
    },
    OPERATIONS: {
        CREATE: "/{{}}/operations",
        UPDATE: "/{{}}/operations/{{}}",
        DERNIERE: "/{{}}/operations/{{}}/derniereOperation",
        INTERCOMPTE: "/{{}}/operations/versCompte/{{}}",
        LIBELLES: "/compte/{{}}/operations/libelles"
    },
    PARAMETRES: {
        CATEGORIES: "/categories"
    },
    UTILISATEURS: {
        ACCESS_DATE: "/lastaccessdate",
        USERS_PREFS: "/preferences"
    }
}
