import {
    OPERATION_ETATS_ENUM,
    OPERATION_STATUS_ENUM,
    PERIODES_MENSUALITE_ENUM,
    TYPES_CATEGORIES_OPERATION_ENUM,
    TYPES_OPERATION_ENUM
} from "../Utils/AppBusinessEnums.constants.ts";

// Compatibilité avec les réponses Jackson 3 antérieures au rétablissement du contrat symbolique.
const TYPES_LEGACY: Readonly<Record<string, TYPES_OPERATION_ENUM>> = {
    "+": TYPES_OPERATION_ENUM.CREDIT,
    "-": TYPES_OPERATION_ENUM.DEPENSE
};
const ETATS_LEGACY: Readonly<Record<string, OPERATION_ETATS_ENUM>> = {
    "Prévue": OPERATION_ETATS_ENUM.PREVUE,
    "Réalisée": OPERATION_ETATS_ENUM.REALISEE,
    "Planifiée": OPERATION_ETATS_ENUM.PLANIFIEE,
    "Reportée": OPERATION_ETATS_ENUM.REPORTEE,
    "Annulée": OPERATION_ETATS_ENUM.ANNULEE
};
const PERIODES_LEGACY: Readonly<Record<string, PERIODES_MENSUALITE_ENUM>> = {
    "Ponctuelle": PERIODES_MENSUALITE_ENUM.PONCTUELLE,
    "Mensuelle": PERIODES_MENSUALITE_ENUM.MENSUELLE,
    "Trimestrielle": PERIODES_MENSUALITE_ENUM.TRIMESTRIELLE,
    "Semestrielle": PERIODES_MENSUALITE_ENUM.SEMESTRIELLE,
    "Annuelle": PERIODES_MENSUALITE_ENUM.ANNUELLE
};
const STATUTS_LEGACY: Readonly<Record<string, OPERATION_STATUS_ENUM>> = {
    "En retard": OPERATION_STATUS_ENUM.EN_RETARD,
    "[En Retard]": OPERATION_STATUS_ENUM.EN_RETARD,
    "Dernière échéance": OPERATION_STATUS_ENUM.DERNIERE_ECHEANCE
};
const STATUTS_CANONIQUES = [
    OPERATION_STATUS_ENUM.EN_RETARD,
    OPERATION_STATUS_ENUM.DERNIERE_ECHEANCE
];

function normaliserEnum<T extends string>(
    valeur: unknown,
    valeurs: readonly T[],
    alias: Readonly<Record<string, T>>,
    champ: string
): T {
    const canonique = valeurs.find(element => element === valeur);
    if (canonique !== undefined) {
        return canonique;
    }
    if (typeof valeur === "string" && Object.prototype.hasOwnProperty.call(alias, valeur)) {
        return alias[valeur];
    }
    throw new Error("Valeur inconnue pour " + champ);
}

function estObjet(valeur: unknown): valeur is Record<string, unknown> {
    return valeur !== null && typeof valeur === "object" && !Array.isArray(valeur) && !(valeur instanceof Date);
}

/**
 * Frontière HTTP commune : budgets courants/récurrents, analyses et réponses de sauvegarde.
 * Copie les objets sans modifier les opérations sources ni les dates de leurs brouillons.
 * Toute enum inconnue rejette la promesse HTTP, prise en charge par les notifications existantes.
 */
export function normaliserOperationsApi(valeur: unknown): unknown {
    if (Array.isArray(valeur)) {
        return valeur.map(normaliserOperationsApi);
    }
    if (!estObjet(valeur)) {
        return valeur;
    }

    const copie: Record<string, unknown> = Object.fromEntries(
        Object.entries(valeur).map(([cle, element]) => [cle, normaliserOperationsApi(element)])
    );
    if (!Object.prototype.hasOwnProperty.call(copie, "typeOperation")) {
        return copie;
    }

    copie.typeOperation = normaliserEnum(copie.typeOperation, Object.values(TYPES_OPERATION_ENUM), TYPES_LEGACY, "typeOperation");
    if (copie.etat !== undefined) {
        copie.etat = normaliserEnum(copie.etat, Object.values(OPERATION_ETATS_ENUM), ETATS_LEGACY, "etat");
    }
    if (estObjet(copie.mensualite) && copie.mensualite.periode !== undefined) {
        copie.mensualite.periode = normaliserEnum(
            copie.mensualite.periode, Object.values(PERIODES_MENSUALITE_ENUM), PERIODES_LEGACY, "mensualite.periode"
        );
    }
    if (estObjet(copie.ssCategorie) && copie.ssCategorie.type != null) {
        copie.ssCategorie.type = normaliserEnum(
            copie.ssCategorie.type, Object.values(TYPES_CATEGORIES_OPERATION_ENUM), {}, "ssCategorie.type"
        );
    }
    if (copie.statuts != null) {
        if (!Array.isArray(copie.statuts)) {
            throw new Error("Liste invalide pour statuts");
        }
        copie.statuts = copie.statuts.map(statut => normaliserEnum(statut, STATUTS_CANONIQUES, STATUTS_LEGACY, "statuts"));
    }
    return copie;
}
