import { expect, test } from '../support/fixtures';
import { E2E_ENV } from '../support/env';
import { libelleMois, ouvrirOnglet, selectionnerCompteE2E } from '../support/pages';

/**
 * Scénario 5 (AP 014) : la page Analyses du compte de test se charge avec ses synthèses.
 */
test.describe('Analyses', () => {

    test('affiche les analyses du mois courant du compte de test', async ({ page }) => {
        await ouvrirOnglet(page, 'Analyses');
        await selectionnerCompteE2E(page);

        const racine = page.locator('#root');
        await expect(racine.getByText(E2E_ENV.compteLibelle, { exact: true })).toBeVisible();
        await expect(racine.getByText(`Analyses de ${libelleMois(new Date())}`)).toBeVisible();
        for (const titre of ["Synthèse par types d'opérations", 'Treemap des catégories',
            'Evolutions et Soldes dans la période', 'Synthèse par catégories']) {
            await expect(page.getByRole('heading', { name: titre })).toBeVisible();
        }
        await expect(page.getByRole('heading', { name: /^Synthèse des \d+ opérations$/ })).toBeVisible();
        await expect(page.getByText(/Erreur lors du chargement/)).toHaveCount(0);
    });
});
