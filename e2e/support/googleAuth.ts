import { E2E_ENV } from './env';

/** Session OIDC minimale, au format attendu par oidc-client-ts (User.toStorageString) */
export interface SessionE2E {
    id_token: string;
    access_token: string;
    token_type: string;
    scope: string;
    profile: Record<string, unknown>;
    expires_at: number;
}

const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

/** Décode le payload d'un JWT (sans vérification de signature : le backend s'en charge) */
export function decoderClaims(jwt: string): Record<string, unknown> {
    const segments = jwt.split('.');
    if (segments.length !== 3) {
        throw new Error('id_token invalide : format JWT attendu');
    }
    return JSON.parse(Buffer.from(segments[1], 'base64url').toString('utf-8'));
}

/**
 * Obtient un id_token du compte de test :
 * - E2E_ID_TOKEN s'il est fourni (développement local),
 * - sinon échange du refresh token Google (CI).
 * Ne journalise jamais les jetons.
 */
export async function obtenirSessionE2E(): Promise<SessionE2E> {
    let idToken = E2E_ENV.idToken;
    let accessToken = '';
    let scope = 'openid profile email';

    if (!idToken) {
        const manquants = [
            ['E2E_GOOGLE_REFRESH_TOKEN', E2E_ENV.googleRefreshToken],
            ['E2E_OIDC_CLIENT_ID', E2E_ENV.oidcClientId],
            ['E2E_OIDC_CLIENT_SECRET', E2E_ENV.oidcClientSecret],
        ].filter(([, valeur]) => !valeur).map(([nom]) => nom);
        if (manquants.length > 0) {
            throw new Error(`Authentification e2e impossible : variable(s) manquante(s) ${manquants.join(', ')}`);
        }
        const reponse = await fetch(GOOGLE_TOKEN_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                grant_type: 'refresh_token',
                refresh_token: E2E_ENV.googleRefreshToken,
                client_id: E2E_ENV.oidcClientId,
                client_secret: E2E_ENV.oidcClientSecret,
            }),
        });
        if (!reponse.ok) {
            // Le corps d'erreur Google ne contient pas de jeton (ex. invalid_grant) : utile au diagnostic
            const detail = await reponse.text();
            throw new Error(`Échange du refresh token refusé par Google (HTTP ${reponse.status}) : ${detail}. `
                + 'Refresh token expiré ou révoqué ? Voir la procédure de renouvellement (e2e/README.md).');
        }
        const tokens = await reponse.json() as { id_token?: string; access_token?: string; scope?: string };
        if (!tokens.id_token) {
            throw new Error("Réponse Google sans id_token : vérifier le scope 'openid' du consentement initial");
        }
        idToken = tokens.id_token;
        accessToken = tokens.access_token ?? '';
        scope = tokens.scope ?? scope;
    }

    const claims = decoderClaims(idToken);
    const exp = typeof claims.exp === 'number' ? claims.exp : Math.floor(Date.now() / 1000) + 3600;
    return {
        id_token: idToken,
        access_token: accessToken,
        token_type: 'Bearer',
        scope,
        profile: claims,
        expires_at: exp,
    };
}
