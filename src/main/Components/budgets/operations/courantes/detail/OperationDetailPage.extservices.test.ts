import type { Mock } from 'vitest';
import {saveOperation, saveOperationIntercompte, fetchLibellesOperationsCompte} from './OperationDetailPage.extservices.ts';
import {call} from '../../../../../Services/ClientHTTP.service.ts';
import {toast} from 'react-toastify';
import {v7 as uuid} from 'uuid';
import {HttpError} from '../../../../../Services/HttpError.ts';
import {budgetEnConflit} from '../../../../../Services/BudgetConflict.service.ts';

vi.mock('../../../../../Services/ClientHTTP.service.ts', () => ({
    call: vi.fn()
}));

vi.mock('../../../../../Services/TransferRecovery.service.ts', () => ({
    lancerVirementProtege: (_budget: string, _cible: string, action: () => Promise<unknown>) => action()
}));

vi.mock('uuid', () => ({
    v7: vi.fn()
}));

vi.mock('react-toastify', () => ({
    toast: {
        success: vi.fn(),
        error: vi.fn(),
        warn: vi.fn()
    }
}));

const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0));

describe('OperationDetailPage.extservices', () => {

    beforeEach(() => {
        vi.clearAllMocks();
        (uuid as Mock).mockReturnValue('op-created-id');
    });

    test('crée une opération sur budget actif', async () => {
        const onOperationUpdate = vi.fn();
        const operation = {id: '-1', etat: 'REALISEE'} as any;
        const budget = {id: 'b1', actif: true} as any;
        (call as Mock).mockResolvedValue({id: 'b1-updated'});

        saveOperation(operation, budget, onOperationUpdate);
        await flushPromises();

        expect(operation.id).toBe('op-created-id');
        expect(call).toHaveBeenCalledTimes(1);
        expect(onOperationUpdate).toHaveBeenCalledWith({id: 'b1-updated'});
        expect(toast.success).toHaveBeenCalledTimes(1);
    });

    test('refuse la sauvegarde sur budget clos', () => {
        saveOperation({id: 'op-1', etat: 'REALISEE'} as any, {id: 'b1', actif: false} as any, vi.fn());

        expect(call).not.toHaveBeenCalled();
        expect(toast.warn).toHaveBeenCalledTimes(1);
    });

    test.each(['PREVUE', 'SUPPRIMEE'])('conflit de sauvegarde %s : propose le rechargement sans nouvel appel', async (etat) => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const id = `budget-${etat}`;
        const onOperationUpdate = vi.fn();
        (call as Mock).mockRejectedValue(new HttpError(409, '', 'Modification concurrente : le budget a été modifié par une autre requête. Veuillez réessayer.'));
        saveOperation({id: 'operation', etat} as any, {id, actif: true} as any, onOperationUpdate);
        await flushPromises();
        expect(budgetEnConflit(id)).toBe(true);
        expect(call).toHaveBeenCalledTimes(1);
        expect(onOperationUpdate).not.toHaveBeenCalled();
        vi.restoreAllMocks();
    });

    test('retourne une erreur si compte cible absent pour intercompte', () => {
        saveOperationIntercompte({id: 'op-1'} as any, {id: 'b1', actif: true} as any, null, vi.fn());

        expect(call).not.toHaveBeenCalled();
        expect(toast.error).toHaveBeenCalledTimes(1);
    });

    test.each([
        [406, 'Le compte destinataire est clos'],
        [400, 'Virement vers le même compte impossible'],
        [404, 'Compte destinataire introuvable'],
        [500, 'Erreur interne du serveur. Le virement peut être partiellement enregistré : vérifiez les deux budgets'],
        [503, 'Service momentanément indisponible. Le virement peut être partiellement enregistré : vérifiez les deux budgets']
    ])('virement intercompte en erreur %i : message dédié "%s" (IHM AP011 T2.3)', async (status, messageAttendu) => {
        const onOperationUpdate = vi.fn();
        (call as Mock).mockRejectedValue(new HttpError(status, 'ko'));

        saveOperationIntercompte({id: 'op-1'} as any, {id: 'b1', actif: true} as any, 'compte-cible', onOperationUpdate);
        await flushPromises();

        expect(toast.error).toHaveBeenCalledWith(messageAttendu, undefined);
        expect(onOperationUpdate).not.toHaveBeenCalled();
    });

    test('conflit de virement : avertit du risque partiel sans encourager une relance', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const onOperationUpdate = vi.fn();
        (call as Mock).mockRejectedValue(new HttpError(409, '', 'Modification concurrente : le budget a été modifié par une autre requête. Veuillez réessayer.'));
        saveOperationIntercompte({id: 'op-1'} as any, {id: 'virement-conflit', actif: true} as any, 'compte-cible', onOperationUpdate);
        await flushPromises();
        expect(toast.error).toHaveBeenCalledWith(
            'Le budget a été modifié par ailleurs. Le virement peut être partiellement enregistré : rechargez et vérifiez les deux budgets',
            undefined
        );
        expect(budgetEnConflit('virement-conflit')).toBe(true);
        expect(call).toHaveBeenCalledTimes(1);
        expect(onOperationUpdate).not.toHaveBeenCalled();
        vi.restoreAllMocks();
    });

    test('charge, trie et déduplique les libellés d opérations', async () => {
        const duplicate = {libelle: 'Alpha'};
        (call as Mock).mockResolvedValue([
            {libelle: 'Zulu'},
            duplicate,
            duplicate,
            {libelle: 'Beta'}
        ]);

        await expect(fetchLibellesOperationsCompte('c1')).resolves.toEqual([
            {libelle: 'Alpha'},
            {libelle: 'Beta'},
            {libelle: 'Zulu'}
        ]);
        expect((call as Mock).mock.calls[0][3]).toEqual(['c1']);
    });

    test('libellés : log puis rejet en cas d erreur', async () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        (call as Mock).mockRejectedValue(new Error('ko'));

        await expect(fetchLibellesOperationsCompte('c1')).rejects.toThrow('ko');
        expect(spy).toHaveBeenCalled();
        spy.mockRestore();
    });
});
