import React from 'react';
import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { AuthProviderProps } from 'react-oidc-context';

/**
 * Configuration OIDC transmise à `AuthProvider` selon l'URL de chargement de la page.
 * `OIDC_ENUM.URL` est évalué au chargement du module : chaque cas réimporte `Main`.
 */

const oidc = vi.hoisted(() => ({ props: undefined as unknown }));
vi.mock('react-oidc-context', () => ({
    useAuth: () => ({ isAuthenticated: false, isLoading: false, user: null }),
    AuthProvider: (props: unknown) => { oidc.props = props; return null; }
}));

async function chargerConfiguration(url: string): Promise<AuthProviderProps> {
    globalThis.history.replaceState(null, '', url);
    vi.resetModules();
    const { default: Main } = await import('./Main.tsx');
    render(<Main />);
    return oidc.props as AuthProviderProps;
}

describe('Main - configuration OIDC', () => {
    const origine = globalThis.location.origin;

    beforeEach(() => { oidc.props = undefined; });
    afterEach(() => { globalThis.history.replaceState(null, '', '/'); });

    test.each([
        '/',
        '/#/',
        '/#/budgets',
        '/login/response?state=abc&code=xyz',
        '/login/response?state=abc&code=xyz#/budgets'
    ])('page chargée sur %s : adresses de retour construites depuis la racine', async (url) => {
        const config = await chargerConfiguration(url);

        expect(config).toMatchObject({
            redirect_uri: origine + '/login/response',
            post_logout_redirect_uri: origine + '/logout/response'
        });
    });

    test('après connexion : paramètres OIDC retirés de l\'URL, route conservée', async () => {
        const config = await chargerConfiguration('/login/response?state=abc&code=xyz#/budgets');

        await config.onSigninCallback?.(undefined);

        expect(globalThis.location.href).toBe(origine + '/#/budgets');
    });
});
