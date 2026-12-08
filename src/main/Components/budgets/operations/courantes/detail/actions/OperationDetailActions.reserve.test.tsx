import { screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { OperationDetailActions } from './OperationDetailActions.component.tsx';
import { buildOperation, renderWithContexts } from '../OperationDetailPage.testutils.tsx';
import { cloneOperation } from '../../../../../../Models/budgets/OperationEdition.model.ts';

vi.mock('../OperationDetailPage.extservices.ts', () => ({ saveOperation: vi.fn() }));

/** Une réserve a un état figé (prévue) : seule la suppression reste proposée en édition */
describe('OperationDetailActions - réserve', () => {
    const actions = () => screen.queryAllByRole('button').map((b) => b.getAttribute('aria-label'));

    test('édition d\'une réserve : suppression uniquement', () => {
        const operation = { ...buildOperation(), reserve: { restant: 180, alerte: 'AUCUNE' as const } };
        renderWithContexts(
            <OperationDetailActions isInCreateMode={false} editOperation={cloneOperation(operation)}
                onClickRealiseInCreateMode={vi.fn()} onOperationChange={vi.fn()} />, { operation });
        expect(actions()).toEqual(['Supprimer l\'opération']);
    });

    test('création d\'une réserve : aucune action d\'état', () => {
        const operation = buildOperation();
        renderWithContexts(
            <OperationDetailActions isInCreateMode={true} editOperation={{ ...cloneOperation(operation), estReserve: true }}
                onClickRealiseInCreateMode={vi.fn()} onOperationChange={vi.fn()} />, { operation });
        expect(actions()).toEqual([]);
    });
});
