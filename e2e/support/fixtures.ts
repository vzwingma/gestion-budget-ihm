import fs from 'node:fs';
import { expect, test as base, type Page } from '@playwright/test';
import { E2E_ENV } from './env';
import { FICHIER_SESSION } from './global-setup';

/**
 * Test e2e authentifié : la session OIDC du compte de test est injectée dans le `sessionStorage`
 * (clé oidc-client-ts `oidc.user:<authority>:<client_id>`) avant le chargement de l'application.
 * Aucun passage par l'écran de login Google (non automatisable) ni modification du code applicatif.
 */
export const test = base.extend<{ page: Page }>({
    page: async ({ page }, use) => {
        const session = fs.readFileSync(FICHIER_SESSION, 'utf-8');
        const cle = `oidc.user:${E2E_ENV.oidcAuthority}:${E2E_ENV.oidcClientId}`;
        await page.addInitScript(([cleSession, valeurSession]) => {
            globalThis.sessionStorage.setItem(cleSession, valeurSession);
        }, [cle, session]);
        await use(page);
    },
});

export { expect };
