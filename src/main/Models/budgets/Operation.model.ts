import {
    OPERATION_ETATS_ENUM,
    OPERATION_STATUS_ENUM,
    PERIODES_MENSUALITE_ENUM,
    TYPES_CATEGORIES_OPERATION_ENUM,
    TYPES_OPERATION_ENUM
} from "../../Models/AppBusinessEnums.constants.ts";
import CategorieOperationModel from "./CategorieOperation.model.ts";
import SsCategorieOperationModel from "./SsCategorieOperation.model.ts";

/** Niveau d'alerte d'une réserve, calculé par l'API (ADR-014) */
export type ReserveAlerte = "AUCUNE" | "PRE_ALERTE" | "DEPASSEMENT";

/**
 * Réserve mensuelle (enveloppe d'une sous-catégorie) : le montant prévu est la valeur de l'opération,
 * le restant et l'alerte sont calculés par l'API (jamais par l'IHM). L'état d'une réserve est figé à « prévue ».
 */
export interface ReserveModel {
    restant?: number | null;
    alerte?: ReserveAlerte | null;
}

/**
 * Opérations model
 */
class OperationModel {

    public id: string;
    libelle: string;
    etat: OPERATION_ETATS_ENUM;
    readonly autresInfos: AutresInfos = new AutresInfos(null);
    public categorie: CategorieOperationModel = {id: "", libelle: ""};
    public ssCategorie: SsCategorieOperationModel = {id: "", libelle: "", type: TYPES_CATEGORIES_OPERATION_ENUM.ESSENTIEL};
    intercompte: string | null = null;
    typeOperation: TYPES_OPERATION_ENUM;
    valeur: number;
    mensualite: {
        periode: PERIODES_MENSUALITE_ENUM;
        prochaineEcheance: number | null;
        dateFin?: Date | null;
    };
    statuts?: OPERATION_STATUS_ENUM[] | null;
    /** Réserve mensuelle : absent = opération normale */
    reserve?: ReserveModel | null;

    /** */
    constructor(id: string, libelle: string, typeOperation: TYPES_OPERATION_ENUM, etat: OPERATION_ETATS_ENUM, valeur: number, mensualite: {
        periode: PERIODES_MENSUALITE_ENUM, prochaineEcheance: number | null
    }) {
        this.id = id;
        this.libelle = libelle;
        this.typeOperation = typeOperation;
        this.etat = etat;
        this.valeur = valeur;
        this.mensualite = mensualite;
    }
}
export default OperationModel;  // export default is used to export a single class, function or primitive from a script file.

/**
 * Model AutresInfos dans Operation.model.ts
 */
export class AutresInfos {
    dateOperation: Date | null = null;
    dateMaj?: Date;

    constructor(dateOperation: Date | null, dateMaj?: Date) {
        this.dateOperation = dateOperation;
        this.dateMaj = dateMaj;
    }
}


/**
 * Fonction de création d'une nouvelle opération.
 * @returns {OperationModel} - Un nouvel objet OperationModel initialisé.
 */
export function createNewOperation(): OperationModel {

    return {
        id: "-1",
        libelle: "",
        categorie: {
            id: null,
            libelle: ""
        },
        ssCategorie: {
            id: null,
            libelle: "",
            type: TYPES_CATEGORIES_OPERATION_ENUM.ESSENTIEL
        },
        typeOperation: TYPES_OPERATION_ENUM.DEPENSE,
        etat: OPERATION_ETATS_ENUM.PREVUE,
        valeur: 0,
        mensualite: {
            periode: PERIODES_MENSUALITE_ENUM.PONCTUELLE,
            prochaineEcheance: -1
        },
        intercompte: null,
        autresInfos: {
            dateOperation: null
        }
    };
}

/**
 * Copie d'une opération (brouillon à valider/sauvegarder) : l'opération du contexte n'est jamais modifiée.
 * Les dates (`Date`) sont partagées par référence : elles sont remplacées, jamais modifiées en place.
 * @param operation opération à copier
 */
export function cloneOperationModel(operation: OperationModel): OperationModel {
    return {
        ...operation,
        categorie: {...operation.categorie},
        ssCategorie: {...operation.ssCategorie},
        mensualite: {...operation.mensualite},
        autresInfos: {...operation.autresInfos},
        statuts: operation.statuts ? [...operation.statuts] : operation.statuts,
        reserve: operation.reserve ? {...operation.reserve} : operation.reserve
    };
}
