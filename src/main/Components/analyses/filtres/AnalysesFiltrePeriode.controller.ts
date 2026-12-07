import type { AnalysesPeriodeModel } from '../../../Models/analyses/AnalysesPeriode.model.ts';

/** Formate une date en "YYYY-MM" pour les champs <input type="month"> */
export const formatMonth = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

/** Durée de la période sélectionnée, en mois */
export const calculerDuree = (vuePeriode: boolean, dateDebut: Date | null, dateFin: Date | null): number => {
    if (!vuePeriode) {
        return 1;
    }
    if (!dateDebut || !dateFin) {
        return 0;
    }
    const diffMois = (dateFin.getFullYear() - dateDebut.getFullYear()) * 12 +
        (dateFin.getMonth() - dateDebut.getMonth()) + 1;
    return Math.max(1, diffMois);
};

export type TypeRaccourci = 'annee-courante' | 'annee-precedente';

export interface BornesPeriode {
    debut: Date;
    fin: Date;
}

/** Calcule les bornes d'un raccourci de période, clampées sur l'intervalle valide du compte */
export const appliquerRaccourci = (
    moisRecul: number,
    typeRaccourci: TypeRaccourci | undefined,
    anneeCourante: number,
    moisCourant: number,
    dateMinBudget: Date | null,
    dateMaxBudget: Date | null
): BornesPeriode => {
    let debut: Date;
    let fin: Date = new Date(anneeCourante, moisCourant, 1);

    if (typeRaccourci === 'annee-courante') {
        debut = new Date(anneeCourante, 0, 1);
    } else if (typeRaccourci === 'annee-precedente') {
        debut = new Date(anneeCourante - 1, 0, 1);
        fin = new Date(anneeCourante - 1, 11, 1);
    } else {
        debut = new Date(anneeCourante, moisCourant - moisRecul + 1, 1);
    }

    if (dateMinBudget && debut < dateMinBudget) {
        debut = new Date(dateMinBudget);
    }

    if (dateMaxBudget && fin > dateMaxBudget) {
        fin = new Date(dateMaxBudget);
    }

    if (debut > fin) {
        if (dateMinBudget && dateMaxBudget) {
            debut = new Date(dateMinBudget);
            fin = new Date(dateMaxBudget);
        } else {
            debut = new Date(fin);
        }
    }

    return { debut, fin };
};

export interface PeriodeNormalisee {
    periodeDebut: Date;
    periodeFin: Date;
    /** Nouvelle borne de début si la période dépassait 12 mois, sinon `null` */
    dateDebutAjustee: Date | null;
}

/** Normalise la période avant notification du parent : clamp à 12 mois max en vue "Période" */
export const normaliserPeriode = (vuePeriode: boolean, dateDebut: Date | null, dateFin: Date | null): PeriodeNormalisee => {
    const periodeFin = dateFin || new Date();
    let periodeDebut = dateDebut || new Date();
    let dateDebutAjustee: Date | null = null;

    if (vuePeriode && dateDebut && dateFin) {
        const diffMois = (dateFin.getFullYear() - dateDebut.getFullYear()) * 12 +
            (dateFin.getMonth() - dateDebut.getMonth()) + 1;

        if (diffMois > 12) {
            periodeDebut = new Date(dateFin.getFullYear(), dateFin.getMonth() - 11, 1);
            if (dateDebut.getTime() !== periodeDebut.getTime()) {
                dateDebutAjustee = periodeDebut;
            }
        }
    }

    return { periodeDebut, periodeFin, dateDebutAjustee };
};

/** Construit le modèle de période notifié au parent, à partir de l'état courant du filtre */
export const construirePeriode = (vuePeriode: boolean, dateDebut: Date | null, dateFin: Date | null): AnalysesPeriodeModel => {
    const { periodeDebut, periodeFin } = normaliserPeriode(vuePeriode, dateDebut, dateFin);
    return { vuePeriode, periodeDebut, periodeFin };
};
