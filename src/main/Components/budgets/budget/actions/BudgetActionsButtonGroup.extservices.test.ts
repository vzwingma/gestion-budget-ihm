import type { Mock } from 'vitest';
import {callReinitBudget, callReopenCloseBudget} from './BudgetActionsButtonGroup.extservices.ts';
import {call} from './../../../../Services/ClientHTTP.service.ts';
import {toast} from 'react-toastify';
import { budgetEnConflit } from '../../../../Services/BudgetConflict.service.ts';
import { HttpError } from '../../../../Services/HttpError.ts';

vi.mock('./../../../../Services/ClientHTTP.service.ts', () => ({
    call: vi.fn()
}));

vi.mock('react-toastify', () => ({
    toast: {
        error: vi.fn(),
        success: vi.fn()
    }
}));

const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0));

describe('BudgetActionsButtonGroup.extservices', () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('réinitialise un budget et propage la mise à jour', async () => {
        const onActionBudgetChange = vi.fn();
        (call as Mock).mockResolvedValue({id: 'b1'});

        callReinitBudget({id: 'b1'} as any, onActionBudgetChange);
        await flushPromises();

        expect(call).toHaveBeenCalledTimes(1);
        expect(onActionBudgetChange).toHaveBeenCalledWith({id: 'b1'});
    });

    test('affiche une erreur si la réinitialisation échoue', async () => {
        (call as Mock).mockRejectedValue(new Error('ko'));

        callReinitBudget({id: 'b1'} as any, vi.fn());
        await flushPromises();

        expect(toast.error).toHaveBeenCalledTimes(1);
    });

    test('réouvre ou clôture un budget et affiche un succès', async () => {
        const onActionBudgetChange = vi.fn();
        (call as Mock).mockResolvedValue({id: 'b1'});

        callReopenCloseBudget('b1', true, onActionBudgetChange);
        await flushPromises();

        expect(call).toHaveBeenCalledTimes(1);
        expect(toast.success).toHaveBeenCalledTimes(1);
        expect(onActionBudgetChange).toHaveBeenCalledWith({id: 'b1'});
    });

    test.each(['réinitialisation', 'clôture'])('%s : un conflit propose la récupération sans succès', async (action) => {
        const id = `budget-${action}`;
        const onActionBudgetChange = vi.fn();
        (call as Mock).mockRejectedValue(new HttpError(409, '', 'Modification concurrente : le budget a été modifié par une autre requête. Veuillez réessayer.'));
        if (action === 'réinitialisation') {
            callReinitBudget({id} as any, onActionBudgetChange);
        } else {
            callReopenCloseBudget(id, false, onActionBudgetChange);
        }
        await flushPromises();
        expect(budgetEnConflit(id)).toBe(true);
        expect(onActionBudgetChange).not.toHaveBeenCalled();
        expect(call).toHaveBeenCalledTimes(1);
    });
});
