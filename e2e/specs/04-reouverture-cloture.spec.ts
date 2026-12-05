import { expect, test } from '../support/fixtures';
import { afficherMoisPrecedent, boutonClotureReouverture, libelleMois, ouvrirOnglet, selectionnerCompteE2E } from '../support/pages';

/**
 * Scénario 4 (AP 014, décision 👤 Q2) : sur le mois précédent (clos) du compte de test,
 * réouvrir le budget puis le reclôturer. L'état final est identique à l'état initial.
 */
test.describe('Budget du mois précédent : réouverture puis clôture', () => {

    test('réouvrir puis reclôturer le budget du mois précédent', async ({ page }) => {
        const maintenant = new Date();
        const moisPrecedent = new Date(maintenant.getFullYear(), maintenant.getMonth() - 1, 1);

        await ouvrirOnglet(page, 'Opérations');
        await selectionnerCompteE2E(page);
        await afficherMoisPrecedent(page);
        // En-tête du budget affiché (le menu latéral, hors #root, répète le libellé du mois)
        await expect(page.locator('#root').getByText(libelleMois(moisPrecedent), { exact: true })).toBeVisible();

        const bouton = boutonClotureReouverture(page);
        await expect(bouton, 'le budget du mois précédent doit être clos au départ (prérequis P2 du plan 014)')
            .toHaveAccessibleName('Réouvrir le budget');

        await test.step('réouverture', async () => {
            await bouton.click();
            const dialogue = page.getByRole('dialog');
            await expect(dialogue).toContainText('Voulez vous vraiment réouvrir le budget ?');
            await dialogue.getByRole('button', { name: 'Confirmer' }).click();
            await expect(boutonClotureReouverture(page)).toHaveAccessibleName('Clôturer le budget');
            await expect(page.getByRole('button', { name: 'Créer une nouvelle opération' })).toBeVisible();
        });

        await test.step('clôture', async () => {
            await boutonClotureReouverture(page).click();
            const dialogue = page.getByRole('dialog');
            await expect(dialogue).toContainText('Voulez vous vraiment clôturer le budget ?');
            await dialogue.getByRole('button', { name: 'Confirmer' }).click();
            await expect(boutonClotureReouverture(page)).toHaveAccessibleName('Réouvrir le budget');
            await expect(page.getByRole('button', { name: 'Créer une nouvelle opération' })).toHaveCount(0);
        });
    });
});
