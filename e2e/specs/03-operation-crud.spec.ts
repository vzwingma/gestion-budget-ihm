import { expect, test } from '../support/fixtures';
import { PREFIXE_DONNEES_E2E } from '../support/env';
import { ligneOperation, ouvrirOnglet, selectionnerCompteE2E } from '../support/pages';

/**
 * Scénario 3 (AP 014) : lecture → création → modification → suppression d'une opération
 * sur le budget du mois courant du compte de test. Les données portent le préfixe `[E2E] <run id>` ;
 * un résidu en cas d'échec est toléré (décision 👤 D3).
 */
test.describe('Opération : cycle de vie complet', () => {
    const libelle = `${PREFIXE_DONNEES_E2E} opération`;
    const libelleModifie = `${libelle} modifiée`;

    test('créer, modifier puis supprimer une opération', async ({ page }) => {
        await ouvrirOnglet(page, 'Opérations');
        await selectionnerCompteE2E(page);

        await test.step('lecture : budget du mois ouvert et actions disponibles', async () => {
            await expect(page.getByRole('button', { name: 'Clôturer le budget' })).toBeVisible();
        });

        await test.step('création', async () => {
            await page.getByRole('button', { name: 'Créer une nouvelle opération' }).click();
            const formulaire = page.locator('#OPERATION_FORM');
            await formulaire.getByRole('textbox', { name: 'Montant' }).fill('12.34');
            await formulaire.getByRole('combobox', { name: 'Description' }).fill(libelle);
            await formulaire.locator('#OPERATION_CATEGORIE_INPUT').click();
            await page.getByRole('option').first().click();
            await formulaire.getByRole('button', { name: 'Valider', exact: true }).click();
            await expect(page.getByText("Création de l'opération correctement effectuée")).toBeVisible();
            await expect(ligneOperation(page, libelle)).toBeVisible();
        });

        await test.step('modification du libellé', async () => {
            await ligneOperation(page, libelle).click();
            const formulaire = page.locator('#OPERATION_FORM');
            await formulaire.locator('#OPERATION_LIBELLE').click();
            await formulaire.getByRole('combobox', { name: 'Description' }).fill(libelleModifie);
            await formulaire.getByRole('button', { name: 'Valider', exact: true }).click();
            await expect(page.getByText("Mise à jour de l'opération correctement effectuée")).toBeVisible();
            await expect(ligneOperation(page, libelleModifie)).toBeVisible();
        });

        await test.step('suppression', async () => {
            await ligneOperation(page, libelleModifie).click();
            await page.getByRole('button', { name: "Supprimer l'opération" }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Confirmer' }).click();
            await expect(ligneOperation(page, libelleModifie)).toHaveCount(0);
        });
    });
});
