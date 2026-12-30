import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { OIDC_CONFIG, traiterRetourConnexion, UserManagerGoogle } from './ConnexionGoogle.service.ts';

/**
 * Connexion Google sans secret : `oidc-client-ts` réel, seule la navigation vers Google est interceptée.
 */

const AUTORITE = 'https://accounts.google.com/';
const CLIENT = 'client-test.apps.googleusercontent.com';
const origine = globalThis.location.origin;

function jeton(claims: Record<string, unknown>): string {
    const base64url = (valeur: string) => btoa(String.fromCodePoint(...new TextEncoder().encode(valeur)))
        .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
    return `${base64url('{"alg":"RS256"}')}.${base64url(JSON.stringify(claims))}.c2lnbmF0dXJl`;
}

describe('ConnexionGoogle', () => {
    const naviguer = vi.fn();
    let manager: UserManagerGoogle;

    /** Lance une connexion et retourne l'URL envoyée à Google */
    async function demander(): Promise<URL> {
        await manager.signinRedirect();
        return new URL(naviguer.mock.lastCall?.[0].url);
    }

    /** Place la page sur l'adresse de retour de Google */
    function revenir(params: Record<string, string>): void {
        globalThis.history.replaceState(null, '', '/login/response#' + new URLSearchParams(params));
    }

    function claims(demande: URL, surcharge: Record<string, unknown> = {}): Record<string, unknown> {
        return {
            sub: '42', name: 'Zoé Lefèvre', email: 'zoe@example.com', iss: 'https://accounts.google.com', aud: CLIENT,
            exp: Math.floor(Date.now() / 1000) + 3600, nonce: demande.searchParams.get('nonce'), ...surcharge
        };
    }

    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        naviguer.mockReset().mockResolvedValue({ url: '' });
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Aucun appel réseau attendu')));
        manager = new UserManagerGoogle({
            ...OIDC_CONFIG,
            authority: AUTORITE,
            client_id: CLIENT,
            metadata: { issuer: 'https://accounts.google.com', authorization_endpoint: 'https://accounts.google.com/o/oauth2/v2/auth' }
        }, { prepare: async () => ({ navigate: naviguer, close: vi.fn() }), callback: vi.fn() });
    });

    afterEach(() => {
        manager.stopSilentRenew();
        manager.events.unload();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
        globalThis.history.replaceState(null, '', '/');
    });

    test('demande : id_token attendu dans le fragment, avec nonce, sans secret ni PKCE', async () => {
        const demande = await demander();

        expect(Object.fromEntries(demande.searchParams)).toMatchObject({
            client_id: CLIENT, response_type: 'id_token', response_mode: 'fragment',
            scope: 'openid profile email', redirect_uri: origine + '/login/response'
        });
        expect(demande.searchParams.get('nonce')).toBeTruthy();
        expect(demande.href).not.toMatch(/secret|code_challenge/);
        expect(OIDC_CONFIG).not.toHaveProperty('client_secret');
    });

    test('retour valide : session ouverte, sans appel réseau, jeton retiré de l\'URL', async () => {
        const demande = await demander();
        const idToken = jeton(claims(demande));
        revenir({ state: demande.searchParams.get('state')!, id_token: idToken });

        expect(await traiterRetourConnexion(manager)).toBe(true);

        const user = await manager.getUser();
        expect(user).toMatchObject({ id_token: idToken, expired: false, profile: { name: 'Zoé Lefèvre', email: 'zoe@example.com' } });
        expect(globalThis.location.href).toBe(origine + '/');
        expect(fetch).not.toHaveBeenCalled();
        // Clé lue par les tests e2e (e2e/support/fixtures.ts)
        expect(sessionStorage.getItem(`oidc.user:${AUTORITE}:${CLIENT}`)).toContain(idToken);
    });

    test.each([
        ['nonce différent', { nonce: 'autre' }],
        ['nonce absent', { nonce: undefined }],
        ['autre application', { aud: 'autre-client' }]
    ])('id_token refusé : %s', async (_cas, surcharge) => {
        const demande = await demander();
        revenir({ state: demande.searchParams.get('state')!, id_token: jeton(claims(demande, surcharge)) });

        await traiterRetourConnexion(manager);

        expect(await manager.getUser()).toBeNull();
        expect(console.error).toHaveBeenCalled();
    });

    test('state inconnu ou déjà utilisé : refusé', async () => {
        const demande = await demander();
        const retour = { state: demande.searchParams.get('state')!, id_token: jeton(claims(demande)) };
        revenir({ ...retour, state: 'inconnu' });
        await traiterRetourConnexion(manager);
        expect(await manager.getUser()).toBeNull();

        revenir(retour);
        await traiterRetourConnexion(manager);
        expect(await manager.getUser()).not.toBeNull();
        await manager.removeUser();

        revenir(retour);
        await traiterRetourConnexion(manager);
        expect(await manager.getUser()).toBeNull();
    });

    test('connexion refusée par l\'utilisateur : pas de session, URL nettoyée', async () => {
        const demande = await demander();
        revenir({ state: demande.searchParams.get('state')!, error: 'access_denied' });

        expect(await traiterRetourConnexion(manager)).toBe(true);

        expect(await manager.getUser()).toBeNull();
        expect(globalThis.location.href).toBe(origine + '/');
    });

    test.each(['/', '/#/', '/#/budgets'])('chargement normal sur %s : URL inchangée', async (url) => {
        globalThis.history.replaceState(null, '', url);

        expect(await traiterRetourConnexion(manager)).toBe(true);

        expect(globalThis.location.href).toBe(origine + url);
    });

    test('renouvellement silencieux programmé avant l\'expiration du jeton', async () => {
        vi.useFakeTimers();
        try {
            const demande = await demander();
            const renouveler = vi.spyOn(manager, 'signinSilent').mockResolvedValue(null);
            revenir({ state: demande.searchParams.get('state')!, id_token: jeton(claims(demande)) });
            await traiterRetourConnexion(manager);

            await vi.advanceTimersByTimeAsync(3500 * 1000);
            expect(renouveler).not.toHaveBeenCalled();
            await vi.advanceTimersByTimeAsync(60 * 1000);
            expect(renouveler).toHaveBeenCalled();
        } finally {
            vi.useRealTimers();
        }
    });
});
