import { expect, test } from '../support/fixtures';
import { E2E_ENV } from '../support/env';
import { libelleMois, ouvrirOnglet, selectionnerCompteE2E } from '../support/pages';

/**
 * Scénario 2 (AP 014) : affichage du budget du mois courant du compte de test
 * (en-tête compte + mois, soldes, actions, liste des opérations).
 */
test.describe('Budget du mois courant', () => {

    test('affiche le budget du mois courant du compte de test', async ({ page }) => {
        await ouvrirOnglet(page, 'Opérations');
        await selectionnerCompteE2E(page);

        const racine = page.locator('#root');
        await expect(racine.getByText(E2E_ENV.compteLibelle, { exact: true })).toBeVisible();
        await expect(racine.getByText(libelleMois(new Date()), { exact: true })).toBeVisible();
        await expect(racine.getByText("Aujourd'hui", { exact: true })).toBeVisible();
        await expect(racine.getByText('Fin de mois', { exact: true })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Clôturer le budget' })).toBeVisible();
        await expect(page.getByRole('group', { name: 'Filtres des opérations' })).toBeVisible();
        await expect(page.getByText(/Erreur lors du chargement du budget/)).toHaveCount(0);
    });
});
