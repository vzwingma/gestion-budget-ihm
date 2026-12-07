import { describe, expect, test } from 'vitest';
import { appliquerRaccourci, calculerDuree, formatMonth, normaliserPeriode } from './AnalysesFiltrePeriode.controller.ts';

/**
 * Tests unitaires des fonctions pures extraites de AnalysesFiltrePeriodeComponent
 * (réduction de complexité cyclomatique, cf. analyse archify).
 */

describe('formatMonth', () => {
    test('formate une date en "YYYY-MM" avec mois sur 2 chiffres', () => {
        expect(formatMonth(new Date(2026, 0, 15))).toBe('2026-01');
        expect(formatMonth(new Date(2026, 10, 1))).toBe('2026-11');
    });
});

describe('calculerDuree', () => {
    test('vue "Mois" : toujours 1 mois', () => {
        expect(calculerDuree(false, null, null)).toBe(1);
    });

    test('vue "Période" sans bornes : 0', () => {
        expect(calculerDuree(true, null, null)).toBe(0);
    });

    test('vue "Période" : nombre de mois inclusif entre début et fin', () => {
        expect(calculerDuree(true, new Date(2026, 0, 1), new Date(2026, 2, 1))).toBe(3);
    });

    test('vue "Période" : même mois = 1 (jamais 0 ni négatif)', () => {
        expect(calculerDuree(true, new Date(2026, 5, 1), new Date(2026, 0, 1))).toBe(1);
    });
});

describe('appliquerRaccourci', () => {
    test('N derniers mois jusqu au mois courant, sans intervalle', () => {
        const { debut, fin } = appliquerRaccourci(3, undefined, 2026, 5, null, null);
        expect(debut).toEqual(new Date(2026, 3, 1));
        expect(fin).toEqual(new Date(2026, 5, 1));
    });

    test('"annee-courante" : du 1er janvier au mois courant', () => {
        const { debut, fin } = appliquerRaccourci(0, 'annee-courante', 2026, 5, null, null);
        expect(debut).toEqual(new Date(2026, 0, 1));
        expect(fin).toEqual(new Date(2026, 5, 1));
    });

    test('"annee-precedente" : toute l année N-1', () => {
        const { debut, fin } = appliquerRaccourci(0, 'annee-precedente', 2026, 5, null, null);
        expect(debut).toEqual(new Date(2025, 0, 1));
        expect(fin).toEqual(new Date(2025, 11, 1));
    });

    test('début clampé à la borne min du compte', () => {
        const { debut, fin } = appliquerRaccourci(3, undefined, 2026, 5, new Date(2026, 4, 1), null);
        expect(debut).toEqual(new Date(2026, 4, 1));
        expect(fin).toEqual(new Date(2026, 5, 1));
    });

    test('fin clampée à la borne max du compte', () => {
        const { fin } = appliquerRaccourci(0, 'annee-courante', 2026, 5, null, new Date(2026, 2, 1));
        expect(fin).toEqual(new Date(2026, 2, 1));
    });

    test('intervalle entièrement avant la période demandée : retombe sur tout l intervalle', () => {
        const { debut, fin } = appliquerRaccourci(3, undefined, 2026, 5, new Date(2026, 0, 1), new Date(2026, 2, 1));
        expect(debut).toEqual(new Date(2026, 0, 1));
        expect(fin).toEqual(new Date(2026, 2, 1));
    });

    test('début après fin max seule connue : début ramené à la fin', () => {
        const { debut, fin } = appliquerRaccourci(0, 'annee-precedente', 2026, 5, null, new Date(2024, 0, 1));
        expect(debut).toEqual(fin);
    });
});

describe('normaliserPeriode', () => {
    test('vue "Mois" : periodeDebut = periodeFin = dateFin, pas d ajustement', () => {
        const { periodeDebut, periodeFin, dateDebutAjustee } = normaliserPeriode(false, new Date(2026, 2, 1), new Date(2026, 2, 1));
        expect(periodeDebut).toEqual(new Date(2026, 2, 1));
        expect(periodeFin).toEqual(new Date(2026, 2, 1));
        expect(dateDebutAjustee).toBeNull();
    });

    test('vue "Période" <= 12 mois : aucun ajustement', () => {
        const { dateDebutAjustee } = normaliserPeriode(true, new Date(2026, 0, 1), new Date(2026, 5, 1));
        expect(dateDebutAjustee).toBeNull();
    });

    test('vue "Période" > 12 mois : début ramené à 12 mois avant la fin', () => {
        const { periodeDebut, dateDebutAjustee } = normaliserPeriode(true, new Date(2024, 0, 1), new Date(2026, 5, 1));
        expect(periodeDebut).toEqual(new Date(2025, 6, 1));
        expect(dateDebutAjustee).toEqual(new Date(2025, 6, 1));
    });

    test('dates nulles : repli sur la date du jour', () => {
        const { periodeDebut, periodeFin } = normaliserPeriode(false, null, null);
        expect(periodeDebut).toBeInstanceOf(Date);
        expect(periodeFin).toBeInstanceOf(Date);
    });
});
