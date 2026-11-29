import BudgetMensuelModel from "../../../../Models/budgets/BudgetMensuel.model.ts";
import { call } from "./../../../../Services/ClientHTTP.service.ts";
import { callAndNotify } from "./../../../../Services/CallAndNotify.service.ts";
import { BACKEND_ENUM, METHODE_HTTP, SERVICES_URL } from "./../../../../Utils/AppTechEnums.constants.ts";
import {toast} from "react-toastify";
import { debug } from "./../../../../Utils/Debug.utils.ts";
import { signalerConflitBudget } from "../../../../Services/BudgetConflict.service.ts";


/**
 * Réinitialise le budget mensuel spécifié.
 *
 * @param {BudgetMensuelModel} budget - Le modèle de budget mensuel à réinitialiser.
 * @param {Function} onActionBudgetChange - La fonction de rappel à appeler après la réinitialisation du budget.
 *
 * @returns {void}
 *
 * @example
 * callReinitBudget(budget, (data) => {
 *     console.log("Budget réinitialisé avec succès", data);
 * });
 *
 * @throws {Error} Si une erreur se produit lors de la réinitialisation du budget.
 */
export function callReinitBudget(budget : BudgetMensuelModel, onActionBudgetChange : (budget : BudgetMensuelModel) => void): void {
    const idBudget = budget.id;
    debug("Reinitialisation du budget [" + idBudget + "]");
    callAndNotify(
        call(METHODE_HTTP.DELETE, BACKEND_ENUM.URL_OPERATIONS, SERVICES_URL.BUDGETS.REINIT, [idBudget]).catch((e) => {
            signalerConflitBudget(e, idBudget);
            throw e;
        }),
        onActionBudgetChange,
        "Erreur lors de la réinitialisation du budget " + idBudget
    );
}

/**
 * Appelle le service pour réouvrir ou clôturer un budget.
 *
 * @param {string} idBudget - L'identifiant du budget à modifier.
 * @param {boolean} newEtatBudget - Le nouvel état du budget (true pour réouverture, false pour clôture).
 * @param {Function} onActionBudgetChange - Fonction de rappel à exécuter après le changement d'état du budget.
 *
 * @returns {void}
 *
 * @example
 * callReopenCloseBudget('12345', true, (data) => {
 *     console.log('Budget mis à jour', data);
 * });
 */
export function callReopenCloseBudget(idBudget : string, newEtatBudget : boolean, onActionBudgetChange : (budget : BudgetMensuelModel) => void): void {
    debug((newEtatBudget ? "Réouverture" : "Clôture") + " du budget " + idBudget);
    callAndNotify(
        call(METHODE_HTTP.POST, BACKEND_ENUM.URL_OPERATIONS, SERVICES_URL.BUDGETS.ETAT, [idBudget, newEtatBudget.toString()]).catch((e) => {
            signalerConflitBudget(e, idBudget);
            throw e;
        }),
        (data: BudgetMensuelModel) => {
            toast.success((newEtatBudget ? "Réouverture" : "Clôture") + "du budget " + idBudget + " effectuée")
            onActionBudgetChange(data)
        },
        "Erreur lors de la " + (newEtatBudget ? "réouverture" : "clôture") + "du budget " + idBudget
    );
}
