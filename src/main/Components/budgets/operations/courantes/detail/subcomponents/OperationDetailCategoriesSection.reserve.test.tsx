import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';

import { OperationDetailCategoriesSection } from './OperationDetailCategoriesSection.component.tsx';
import { buildCategories, buildOperation, renderWithContexts } from '../OperationDetailPage.testutils.tsx';
import { createEmptyEditForm, createEmptyErrors, OPERATION_EDITION_FORM } from '../OperationDetailPage.constants.ts';
import { cloneOperation } from '../../../../../../Models/budgets/OperationEdition.model.ts';
import { BUSINESS_GUID } from '../../../../../../Models/AppBusinessEnums.constants.ts';

/** Case « Réserve mensuelle » : seulement si la sous-catégorie l'autorise, au niveau du compte de transfert */
describe('OperationDetailCategoriesSection - case Réserve', () => {
    function rendre(creation: boolean, over: { autorisee?: boolean, estReserve?: boolean, virement?: boolean } = {}, fill = vi.fn()) {
        const edition = cloneOperation(buildOperation());
        edition.ssCategorie.reserveAutorisee = over.autorisee ?? false;
        edition.estReserve = over.estReserve ?? false;
        if (over.virement) {
            edition.ssCategorie.id = BUSINESS_GUID.SS_CAT_VIREMENT_INTERNE;
        }
        renderWithContexts(
            <OperationDetailCategoriesSection listeCategories={buildCategories()} editForm={createEmptyEditForm(creation)}
                errors={createEmptyErrors()} editOperation={edition} fillOperationForm={fill} isMobile={false} />);
        return fill;
    }

    test('sous-catégorie non autorisée : case absente', () => {
        rendre(true);
        expect(screen.queryByRole('checkbox', { name: 'Réserve mensuelle' })).toBeNull();
    });

    test('sous-catégorie autorisée, création : libellé court, case active, cocher déclenche la saisie RESERVE', async () => {
        const fill = rendre(true, { autorisee: true });
        const box = screen.getByRole('checkbox', { name: 'Réserve mensuelle' });
        expect(screen.getByText('Réserve mensuelle')).toBeInTheDocument();
        expect(screen.queryByText(/état figé/)).toBeNull();
        expect(box).toBeEnabled();
        await userEvent.click(box);
        expect(fill).toHaveBeenCalledWith(OPERATION_EDITION_FORM.RESERVE, 'true');
    });

    test('édition d\'une réserve existante : case cochée et figée', () => {
        rendre(false, { autorisee: true, estReserve: true });
        const box = screen.getByRole('checkbox', { name: 'Réserve mensuelle' });
        expect(box).toBeDisabled();
        expect(box).toBeChecked();
    });

    test('virement interne : case absente (emplacement du compte de transfert)', () => {
        rendre(true, { autorisee: true, virement: true });
        expect(screen.queryByRole('checkbox', { name: 'Réserve mensuelle' })).toBeNull();
    });
});
