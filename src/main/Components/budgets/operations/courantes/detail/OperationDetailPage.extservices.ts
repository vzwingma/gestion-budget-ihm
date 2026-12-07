import {toast} from "react-toastify";
import {v7 as uuid} from "uuid";
import OperationModel from "../../../../../Models/budgets/Operation.model.ts";
import BudgetMensuelModel from "../../../../../Models/budgets/BudgetMensuel.model.ts";
import {BACKEND_ENUM, METHODE_HTTP, SERVICES_URL} from "../../../../../Utils/AppTechEnums.constants.ts";
import {OPERATION_ETATS_ENUM} from "../../../../../Models/AppBusinessEnums.constants.ts";
import {call} from "../../../../../Services/ClientHTTP.service.ts";
import {callAndNotify, MessagesParStatut} from "../../../../../Services/CallAndNotify.service.ts";
import LibelleCategorieOperationModel from "../../../../../Models/budgets/LibelleCategorieOperation.model.ts";
import { debug } from "../../../../../Utils/Debug.utils.ts";
import { signalerConflitBudget } from "../../../../../Services/BudgetConflict.service.ts";
import { lancerVirementProtege } from "../../../../../Services/TransferRecovery.service.ts";
import { classifierConflitBudget, ProtectionVirementError } from "../../../../../Services/HttpError.ts";


/**
 * Modification de l'opération sur action
 * @param operation opération modifiée
 * @param budget associé
 * @param onOperationUpdate callback de mise à jour
 */
export function saveOperation(operation: OperationModel, budget: BudgetMensuelModel, onOperationUpdate: (budget: BudgetMensuelModel) => void) {

    if (budget.actif) {
        const isCreation: boolean = operation.id === "-1"
        debug((isCreation ? "Création" : "Mise à jour") + " d'une opération sur le budget : " + budget.id)
        if (isCreation) {
            // Id client provisoire : écrasé par le backend (BudgetsResource.createOperation). Ne pas s'en servir pour
            // les appels suivants : l'id réel est résolu côté IHM (resolveCreatedOperation, issue #759).
            operation.id = uuid();
        }

        callAndNotify(
            call(operation.etat === OPERATION_ETATS_ENUM.SUPPRIMEE ? METHODE_HTTP.DELETE : METHODE_HTTP.POST,
                BACKEND_ENUM.URL_OPERATIONS, isCreation ? SERVICES_URL.OPERATIONS.CREATE : SERVICES_URL.OPERATIONS.UPDATE,
                [budget.id, isCreation ? "" : operation.id], operation).catch((e) => {
                    signalerConflitBudget(e, budget.id);
                    throw e;
                }),
            (data: BudgetMensuelModel) => {
                // Update du budget global (parent)
                onOperationUpdate(data);
                toast.success((isCreation ? "Création" : "Mise à jour") + " de l'opération correctement effectuée")
            },
            "Erreur lors de la mise à jour de l'opération"
        );
    } else {
        console.warn("Impossible de modifier l'opération " + operation.id + " sur un budget clos");
        toast.warn("Impossible de sauvegarder une opération sur un budget clos")
    }

}

/**
 * Messages métier du virement intercompte par code HTTP (IHM AP011 T2.3, décision 👤 Gate #0) :
 * 406 compte destinataire clos, 400 même compte, 404 compte destinataire introuvable.
 * Les erreurs serveur rappellent qu'un virement peut être partiellement enregistré.
 */
const MESSAGES_INTERCOMPTE: MessagesParStatut = {
    406: "Le compte destinataire est clos",
    400: "Virement vers le même compte impossible",
    404: "Compte destinataire introuvable",
    500: "Erreur interne du serveur. Le virement peut être partiellement enregistré : vérifiez les deux budgets",
    503: "Service momentanément indisponible. Le virement peut être partiellement enregistré : vérifiez les deux budgets"
};

/**
 * Appels WS vers pour enregistrer l'opération intercompte sur le backend
 * @param operation opération à enregistrer
 * @param budget budget concerné
 * @param idCompteCible compte cible pour la 2nde opération (intercompte)
 * @param onOperationUpdate
 */
export function saveOperationIntercompte(operation: OperationModel, budget: BudgetMensuelModel, idCompteCible: string | null, onOperationUpdate: (budget: BudgetMensuelModel) => void) {
    if (idCompteCible === null) {
        console.error("Erreur lors de la création de l'opération intercompte : compte cible non renseigné")
        toast.error("Erreur lors de la création de l'opération intercompte : compte cible non renseigné")
        return;
    }

    debug("Création d'une opération intercompte sur le budget [" + budget.id + "] vers le compte [" + idCompteCible + "]")

    callAndNotify(
        lancerVirementProtege(budget.id, idCompteCible, () => call(METHODE_HTTP.POST,
            BACKEND_ENUM.URL_OPERATIONS, SERVICES_URL.OPERATIONS.INTERCOMPTE,
            [budget.id, idCompteCible],
            operation)).catch((e) => {
                signalerConflitBudget(e, budget.id);
                if (classifierConflitBudget(e) === "concurrent") {
                    throw new ProtectionVirementError("Le budget a été modifié par ailleurs. Le virement peut être partiellement enregistré : rechargez et vérifiez les deux budgets", { cause: e });
                }
                throw e;
            }),
        (budgetUpdated: BudgetMensuelModel) => {
            onOperationUpdate(budgetUpdated);
            toast.success("Création de l'opération inter-comptes correctement effectuée")
        },
        "Erreur lors de l'enregistrement de l'opération intercomptes",
        undefined,
        MESSAGES_INTERCOMPTE
    );
}

/**
 * Recherche des libellés des opérations sur le compte (version Promise, pour `useFetch` - AP 006 T11)
 * @param idCompte identifiant du compte
 */
export function fetchLibellesOperationsCompte(idCompte: string): Promise<LibelleCategorieOperationModel[]> {
    return call(METHODE_HTTP.GET,
        BACKEND_ENUM.URL_OPERATIONS, SERVICES_URL.OPERATIONS.LIBELLES,
        [idCompte])
        .then((listeLibelles: LibelleCategorieOperationModel[]) => listeLibelles
            .filter((value, index, current_value) => current_value.indexOf(value) === index)
            .sort((libelle1, libelle2) => libelle1.libelle.localeCompare(libelle2.libelle)))
        .catch(e => {
            console.error("Erreur lors de la recherche des libellés d'opérations", e);
            throw e;
        });
}
