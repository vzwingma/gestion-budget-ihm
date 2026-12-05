/**
 * Configuration de la suite e2e (AP 014), lue depuis les variables d'environnement.
 * En CI : environnement GitHub `QUA` (secrets + variables). En local : export manuel ou fichier non versionné.
 */
export const E2E_ENV = {
    /** URL de l'IHM testée (QUA) */
    baseUrl: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    /** Autorité OIDC, identique à VITE_CONFIG_OIDC_AUTHORITY (clé de session oidc-client-ts) */
    oidcAuthority: process.env.E2E_OIDC_AUTHORITY ?? 'https://accounts.google.com/',
    oidcClientId: process.env.E2E_OIDC_CLIENT_ID ?? '',
    oidcClientSecret: process.env.E2E_OIDC_CLIENT_SECRET ?? '',
    /** Refresh token Google du compte de test dédié (secret) */
    googleRefreshToken: process.env.E2E_GOOGLE_REFRESH_TOKEN ?? '',
    /** id_token fourni directement (développement local) : court-circuite l'échange du refresh token */
    idToken: process.env.E2E_ID_TOKEN ?? '',
    /** Libellé du compte bancaire dédié aux tests */
    compteLibelle: process.env.E2E_COMPTE_LIBELLE ?? 'Compte E2E',
    /** Identifiant d'exécution, utilisé pour préfixer les données créées */
    runId: process.env.GITHUB_RUN_ID ?? `local-${Date.now()}`,
};

/** Préfixe des données créées par la suite : repérables et nettoyables en QUA */
export const PREFIXE_DONNEES_E2E = `[E2E] ${E2E_ENV.runId}`;
