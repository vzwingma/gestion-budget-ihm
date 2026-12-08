import {describe, expect, test} from 'vitest';
import {render, screen} from '@testing-library/react';
import {
    formatReserveRestantPrevu,
    getReserveAlerteLabel,
    getReservePrevu,
    getReserveRestant,
    isReserve,
    ReserveAlerteIcon
} from './Reserve.renderer.tsx';
import OperationModel from '../../Models/budgets/Operation.model.ts';

const op = (valeur: number, reserve: OperationModel['reserve']) => ({id: 'r1', valeur, reserve} as unknown as OperationModel);
const nbsp = (s: string) => s.replace(/\s/g, ' ');

describe('Reserve.renderer', () => {
    test('isReserve : présence du sous-objet reserve uniquement', () => {
        expect(isReserve(op(-300, {}))).toBe(true);
        expect(isReserve(op(-300, undefined))).toBe(false);
        expect(isReserve(null)).toBe(false);
    });

    test('prévu = |valeur| ; restant fourni par l\'API, sinon le prévu', () => {
        expect(getReservePrevu(op(-300, {restant: 180}))).toBe(300);
        expect(getReserveRestant(op(-300, {restant: 180}))).toBe(180);
        expect(getReserveRestant(op(-300, {}))).toBe(300);
        expect(getReserveRestant(op(-300, {restant: 0}))).toBe(0);
    });

    test('affichage restant / prévu', () => {
        expect(nbsp(formatReserveRestantPrevu(op(-300, {restant: 180})))).toBe('180,00 € / 300,00 €');
    });

    test('libellés d\'alerte (texte)', () => {
        expect(getReserveAlerteLabel('DEPASSEMENT')).toBe('Réserve dépassée');
        expect(getReserveAlerteLabel('PRE_ALERTE')).toBe('Réserve bientôt épuisée');
        expect(getReserveAlerteLabel('AUCUNE')).toBeNull();
        expect(getReserveAlerteLabel(undefined)).toBeNull();
    });

    test('icône : accessible pour les alertes, absente sinon', () => {
        const {rerender, container} = render(<ReserveAlerteIcon alerte="DEPASSEMENT"/>);
        expect(screen.getByRole('img', {name: 'Réserve dépassée'})).toBeInTheDocument();
        rerender(<ReserveAlerteIcon alerte="PRE_ALERTE"/>);
        expect(screen.getByRole('img', {name: 'Réserve bientôt épuisée'})).toBeInTheDocument();
        rerender(<ReserveAlerteIcon alerte="AUCUNE"/>);
        expect(container).toBeEmptyDOMElement();
    });
});
