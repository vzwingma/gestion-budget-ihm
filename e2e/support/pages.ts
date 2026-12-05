import { expect, type Locator, type Page } from '@playwright/test';
import { E2E_ENV } from './env';

/** Ouvre un onglet métier (menu du haut) */
export async function ouvrirOnglet(page: Page, onglet: 'Opérations' | 'Analyses'): Promise<void> {
    await page.goto('/');
    await page.getByRole('link', { name: new RegExp(onglet) }).click();
}

/** Tuile du compte de test dans le menu latéral */
export function tuileCompte(page: Page): Locator {
    return page.locator('.listeItem').filter({ has: page.getByRole('heading', { name: E2E_ENV.compteLibelle, exact: true }) });
}

/** Sélectionne le compte de test et attend le chargement du budget du mois */
export async function selectionnerCompteE2E(page: Page): Promise<void> {
    const tuile = tuileCompte(page);
    await expect(tuile, `compte « ${E2E_ENV.compteLibelle} » absent : prérequis P2 du plan 014`).toBeVisible();
    await tuile.click();
    // La sélection d'un compte referme le menu latéral : attendre la fin de l'animation
    await expect(page.getByRole('button', { name: 'Fermer le menu' })).toBeHidden();
}

/** Bouton de clôture / réouverture du budget affiché (libellé accessible porté par l'infobulle) */
export function boutonClotureReouverture(page: Page): Locator {
    return page.getByRole('button', { name: /^(Clôturer|Réouvrir) le budget$/ });
}

/** Libellé du mois au format de l'IHM (ex. « décembre 2026 ») */
export function libelleMois(date: Date): string {
    return `${date.toLocaleString('fr-FR', { month: 'long' })} ${date.getFullYear()}`;
}

/** Ligne d'une opération dans la liste du budget, par libellé exact */
export function ligneOperation(page: Page, libelle: string): Locator {
    return page.locator('.operation-list-item').filter({ has: page.getByText(libelle, { exact: true }) });
}

/** Ouvre le menu latéral (comptes + sélection du mois) */
export async function ouvrirMenu(page: Page): Promise<void> {
    // Icône « menu » de l'en-tête du budget : pas de data-testid en build de production (MUI), ni de nom accessible
    await page.locator('svg.editableField.MuiSvgIcon-fontSizeLarge').click();
    await expect(page.getByRole('button', { name: 'Fermer le menu' })).toBeVisible();
}

/** Affiche le budget du mois précédent puis referme le menu */
export async function afficherMoisPrecedent(page: Page): Promise<void> {
    await ouvrirMenu(page);
    await page.locator('#previous').click();
    const fermer = page.getByRole('button', { name: 'Fermer le menu' });
    await fermer.click();
    await expect(fermer).toBeHidden();
}
