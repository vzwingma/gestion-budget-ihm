import {describe, expect, test} from 'vitest';
import {fillOperationField} from './OperationDetailPage.controller.ts';
import {OPERATION_EDITION_FORM} from './OperationDetailPage.constants.ts';
import {buildCategories, buildOperation} from './OperationDetailPage.testutils.tsx';
import {cloneOperation} from '../../../../../Models/budgets/OperationEdition.model.ts';
import {cloneOperationModel} from '../../../../../Models/budgets/Operation.model.ts';
import {OPERATION_ETATS_ENUM, PERIODES_MENSUALITE_ENUM} from '../../../../../Models/AppBusinessEnums.constants.ts';

/** Réserve mensuelle (ADR-014) : édition immuable, état figé à « prévue » */
describe('réserve : modèle et saisie', () => {
    test('cloneOperation : estReserve reflète le sous-objet reserve', () => {
        const normale = buildOperation();
        expect(cloneOperation(normale).estReserve).toBe(false);
        expect(cloneOperation({...normale, reserve: {restant: 10, alerte: 'AUCUNE'}}).estReserve).toBe(true);
    });

    test('cloneOperationModel copie la réserve (pas de référence partagée)', () => {
        const op = {...buildOperation(), reserve: {restant: 10, alerte: 'PRE_ALERTE' as const}};
        const copie = cloneOperationModel(op);
        expect(copie.reserve).toEqual(op.reserve);
        expect(copie.reserve).not.toBe(op.reserve);
    });

    test('cocher « réserve » : état prévue, ponctuelle, sans muter l\'original', () => {
        const original = {...cloneOperation(buildOperation()), etat: OPERATION_ETATS_ENUM.REALISEE};
        original.mensualite = {...original.mensualite, periode: PERIODES_MENSUALITE_ENUM.MENSUELLE};
        const next = fillOperationField(original, OPERATION_EDITION_FORM.RESERVE, 'true', buildCategories());
        expect(next.estReserve).toBe(true);
        expect(next.etat).toBe(OPERATION_ETATS_ENUM.PREVUE);
        expect(next.mensualite.periode).toBe(PERIODES_MENSUALITE_ENUM.PONCTUELLE);
        expect(original.estReserve).toBeFalsy();
        expect(original.etat).toBe(OPERATION_ETATS_ENUM.REALISEE);
        expect(original.mensualite.periode).toBe(PERIODES_MENSUALITE_ENUM.MENSUELLE);
    });

    test('décocher « réserve »', () => {
        const edition = {...cloneOperation(buildOperation()), estReserve: true};
        expect(fillOperationField(edition, OPERATION_EDITION_FORM.RESERVE, 'false', buildCategories()).estReserve).toBe(false);
    });
});
