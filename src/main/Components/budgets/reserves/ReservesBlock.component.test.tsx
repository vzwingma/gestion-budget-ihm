import {beforeEach, describe, expect, test, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReservesBlock from './ReservesBlock.component.tsx';
import {OPERATION_ETATS_ENUM} from '../../../Models/AppBusinessEnums.constants.ts';

const mocks = vi.hoisted(() => ({budget: null as unknown}));
vi.mock('../../../hooks/useBudgetContext.ts', () => ({
    useCurrentBudget: () => ({currentBudget: mocks.budget}),
}));

const nbsp = (s: string | null) => (s ?? '').replace(/\s/g, ' ');
const reserve = (id: string, valeur: number, restant: number, alerte: string, etat = OPERATION_ETATS_ENUM.PREVUE) =>
    ({id, libelle: 'Réserve ' + id, valeur, etat, reserve: {restant, alerte}, ssCategorie: {id: 's' + id, libelle: 'Carburant ' + id}});

describe('ReservesBlock', () => {
    beforeEach(() => {
        mocks.budget = null;
    });

    test('rien sans réserve', () => {
        mocks.budget = {listeOperations: [{id: 'a', valeur: -10, etat: OPERATION_ETATS_ENUM.PREVUE}]};
        const {container} = render(<ReservesBlock/>);
        expect(container).toBeEmptyDOMElement();
    });

    test('affiche restant / prévu et alerte, ignore les réserves supprimées', async () => {
        mocks.budget = {listeOperations: [
            reserve('1', -300, 180, 'AUCUNE'),
            reserve('2', -100, 0, 'DEPASSEMENT'),
            reserve('3', -50, 50, 'AUCUNE', OPERATION_ETATS_ENUM.SUPPRIMEE),
        ]};
        const onClick = vi.fn();
        render(<ReservesBlock onClick={onClick}/>);
        expect(nbsp(screen.getByTestId('reserve-bloc-1').textContent)).toContain('180,00 € / 300,00 €');
        expect(nbsp(screen.getByTestId('reserve-bloc-2').textContent)).toContain('0,00 € / 100,00 €');
        expect(screen.getByTestId('reserve-bloc-2')).toHaveTextContent('Réserve dépassée');
        expect(screen.getByRole('img', {name: 'Réserve dépassée'})).toBeInTheDocument();
        expect(screen.queryByTestId('reserve-bloc-3')).toBeNull();
        await userEvent.click(screen.getByText('Carburant 1'));
        expect(onClick).toHaveBeenCalledWith(expect.objectContaining({id: '1'}));
    });
});
