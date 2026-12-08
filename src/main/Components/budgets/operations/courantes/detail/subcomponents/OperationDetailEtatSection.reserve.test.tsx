import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';

import { OperationDetailEtatSection } from './OperationDetailEtatSection.component.tsx';
import { buildOperation, renderWithContexts } from '../OperationDetailPage.testutils.tsx';
import { createEmptyEditForm, createEmptyErrors, OPERATION_EDITION_FORM } from '../OperationDetailPage.constants.ts';
import { cloneOperation } from '../../../../../../Models/budgets/OperationEdition.model.ts';
import { OPERATION_ETATS_ENUM } from '../../../../../../Models/AppBusinessEnums.constants.ts';

describe('OperationDetailEtatSection - case Réserve', () => {
    function rendre(creation: boolean, estReserve = false, fill = vi.fn()) {
        renderWithContexts(
            <OperationDetailEtatSection resetKey={0} etat={OPERATION_ETATS_ENUM.PREVUE} editForm={createEmptyEditForm(creation)}
                errors={createEmptyErrors()} editOperation={{ ...cloneOperation(buildOperation()), estReserve }}
                fillOperationForm={fill} isMobile={false} />);
        return fill;
    }

    test('création : case active, cocher déclenche la saisie RESERVE', async () => {
        const fill = rendre(true);
        const box = screen.getByRole('checkbox', { name: 'Réserve mensuelle' });
        expect(box).toBeEnabled();
        await userEvent.click(box);
        expect(fill).toHaveBeenCalledWith(OPERATION_EDITION_FORM.RESERVE, 'true');
    });

    test('édition : case figée (désactivée), cochée pour une réserve', () => {
        rendre(false, true);
        const box = screen.getByRole('checkbox', { name: 'Réserve mensuelle' });
        expect(box).toBeDisabled();
        expect(box).toBeChecked();
    });
});
