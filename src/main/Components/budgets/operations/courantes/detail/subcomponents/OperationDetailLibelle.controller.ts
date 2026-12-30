import {INTERCOMPTE_LIBELLE_REGEX} from "../../../../../../Utils/OperationData.utils.ts";
import OperationModel from "../../../../../../Models/budgets/Operation.model.ts";
import LibelleCategorieOperationModel from "../../../../../../Models/budgets/LibelleCategorieOperation.model.ts";
import OperationEditionModel from "../../../../../../Models/budgets/OperationEdition.model.ts";
import { ErrorsFormProps } from "../OperationDetailPage.constants.ts";


/**
 * validation du formulaire - Description
 */
/**
 * Valide la description d'une opération et met à jour les erreurs si nécessaire.
 *
 * @param {OperationEditionModel} editOperation - L'opération en cours d'édition.
 * @param {OperationModel} operation - L'opération à mettre à jour.
 * @param {ErrorsFormProps} errors - Les erreurs de formulaire à mettre à jour.
 */
export function validateDescription(editOperation: OperationEditionModel, operation: OperationModel, errors: ErrorsFormProps) {
    // Description
    if (editOperation.libelle === null || editOperation.libelle === "") {
        errors.libelle = "Le champ Description est obligatoire";
    } else {
        operation.libelle = editOperation.libelle;
        errors.libelle = null;
    }
}

/**
 * Récupère le libellé de l'opération en cours d'édition
 * @returns {string} Le libellé de l'opération en cours d'édition
 */
export function getOperationLibelleInEdition(operation: OperationModel): string {
    let extract = INTERCOMPTE_LIBELLE_REGEX.exec(operation.libelle)
    if (extract !== null) {
        return extract[3];
    }
    return operation.libelle;
}

/** Séparateur du commentaire dans un libellé : tiret précédé d'un espace (même règle que `OperationsService.normaliserLibelle` du backend) */
const SEPARATEUR_COMMENTAIRE_REGEX = /\s-(?:\s|$)/;

/**
 * Retire le tag [xxx] d'un libellé : du premier "[" au dernier "]"
 * @param libelle libellé saisi ou issu de l'historique
 * @returns libellé sans tag
 */
function retirerTag(libelle: string): string {
    const debut = libelle.indexOf("[");
    const fin = libelle.lastIndexOf("]");
    return debut !== -1 && fin > debut ? libelle.slice(0, debut) + libelle.slice(fin + 1) : libelle;
}

/**
 * Clé de comparaison d'un libellé avec l'historique : sans tag [xxx], sans commentaire " - xxx", insensible à la casse.
 * Les tirets internes (« Coca-Cola ») sont conservés.
 * @param libelle libellé saisi ou issu de l'historique
 * @returns clé de comparaison
 */
export function getCleLibelle(libelle: string): string {
    return retirerTag(libelle).trim().split(SEPARATEUR_COMMENTAIRE_REGEX)[0].trim().toLowerCase();
}

/**
 * Évalue le libellé en attente en fonction de l'événement de saisie
 * @param e L'événement de saisie
 * @param pendingLibelle Le libellé en cours de saisie
 */
export function evaluatePendingLibelle(e: any, pendingLibelle: string): string {
    if (e.key === "Backspace") {
        pendingLibelle = pendingLibelle.slice(0, -1);
    } else if (e.key === "Escape") {
        pendingLibelle = "";
    } else if (e.key === " ") {
        pendingLibelle += " ";
    } else if (e.key === "Delete") {
        pendingLibelle = "";
    } else if (e.key !== "Enter" && e.key !== "Tab" && e.key !== "Shift" && e.key !== "Control" && e.key !== "Alt" && e.key !== "Meta" && e.key !== "ArrowUp" && e.key !== "ArrowDown" && e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End" && e.key !== "PageUp" && e.key !== "PageDown") {
        pendingLibelle += e.key.toString();
    }
    return pendingLibelle;
}


/**
 * Fonction de tri pour trier les libellés d'opération
 * @param libelle1 libellé 1
 * @param libelle2 libellé 2
 * @param pendingLibelle libellé en cours de saisie
 */
export function prioritySort(libelle1: LibelleCategorieOperationModel, libelle2: LibelleCategorieOperationModel, pendingLibelle: string): number {
    const libellea = libelle1.libelle.toLowerCase();
    const libelleb = libelle2.libelle.toLowerCase();
    const libellePending = pendingLibelle.toLowerCase();
    if (libellea.startsWith(libellePending) && libelleb.startsWith(libellePending)) {
        return libellea.length - libelleb.length;
    } else if (libellea.startsWith(libellePending)) {
        return -1;
    } else if (libelleb.startsWith(libellePending)) {
        return 1;
    } else {
        return libellea.localeCompare(libelleb);
    }
}
