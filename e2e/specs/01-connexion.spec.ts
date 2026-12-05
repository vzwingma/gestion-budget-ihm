import { expect, test } from '../support/fixtures';

/**
 * Scénario 1 (AP 014) : le compte de test est connecté, les onglets privés sont accessibles
 * et le backend répond (dernière connexion chargée, aucune erreur d'authentification).
 */
test.describe('Connexion du compte de test', () => {

    test('la session est active et les onglets privés sont accessibles', async ({ page }) => {
        const erreurs401: string[] = [];
        page.on('response', (reponse) => {
            if (reponse.status() === 401 || reponse.status() === 403) {
                erreurs401.push(`${reponse.status()} ${reponse.url()}`);
            }
        });

        await page.goto('/');
        for (const onglet of [/Opérations/, /Abonnements & charges/, /Analyses/]) {
            await expect(page.getByRole('link', { name: onglet })).toBeVisible();
        }
        await expect(page.getByText('Dernière connexion :')).toBeVisible();
        await expect(page.getByAltText('User non loggé')).toHaveCount(0);

        // Une route protégée ne redirige pas vers l'accueil
        await page.getByRole('link', { name: /Opérations/ }).click();
        await expect(page).toHaveURL(/#\/budgets$/);
        expect(erreurs401, 'aucun appel backend refusé (401/403)').toEqual([]);
    });
});
