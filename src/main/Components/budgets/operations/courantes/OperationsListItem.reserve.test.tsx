import {describe, expect, test, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import SharedOperationItem from './OperationsListItem.shared.tsx';
import OperationModel from '../../../../Models/budgets/Operation.model.ts';
import {OPERATION_ETATS_ENUM} from '../../../../Models/AppBusinessEnums.constants.ts';

vi.mock('../../../../hooks/useBudgetContext.ts', () => ({
    useBudgetSelection: () => ({comptes: []}),
}));

const build = (over: Partial<OperationModel> = {}) => ({
    id: 'r1', libelle: 'Carburant - Réserve', valeur: -300, etat: OPERATION_ETATS_ENUM.PREVUE, statuts: [],
    categorie: {id: 'c1', libelle: 'Transport'}, ssCategorie: {id: 's1', libelle: 'Carburant'}, ...over,
} as unknown as OperationModel);

const renderItem = (op: OperationModel) =>
    render(<SharedOperationItem operation={op} onClick={vi.fn()} getBorderColor={() => '#123456'}/>);

describe('SharedOperationItem : réserve (opération spéciale)', () => {
    test('réserve : classe spéciale, restant / prévu et alerte de dépassement', () => {
        const {container} = renderItem(build({reserve: {restant: 0, alerte: 'DEPASSEMENT'}}));
        expect(container.querySelector('.operation-list-item--reserve')).not.toBeNull();
        expect((screen.getByTestId('reserve-restant-r1').textContent ?? '').replace(/\s/g, ' ')).toBe('0,00 € / 300,00 €');
        expect(screen.getByRole('img', {name: 'Réserve dépassée'})).toBeInTheDocument();
    });

    test('réserve sans alerte : pas d\'icône d\'alerte', () => {
        renderItem(build({reserve: {restant: 180, alerte: 'AUCUNE'}}));
        expect(screen.queryByRole('img', {name: /Réserve/})).toBeNull();
    });

    test('opération normale : rendu inchangé', () => {
        const {container} = renderItem(build());
        expect(container.querySelector('.operation-list-item--reserve')).toBeNull();
        expect(screen.queryByTestId('reserve-restant-r1')).toBeNull();
    });
});
