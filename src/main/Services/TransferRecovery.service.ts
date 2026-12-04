import { BACKEND_ENUM, METHODE_HTTP, SERVICES_URL } from "../Utils/AppTechEnums.constants.ts";
import BudgetMensuelModel from "../Models/budgets/BudgetMensuel.model.ts";
import { call } from "./ClientHTTP.service.ts";
import { toast } from "react-toastify";
import { ProtectionVirementError } from "./HttpError.ts";

const STORAGE_KEY = "budget-virement-incertain";
const LOCK_NAME = "budget-virement-incertain";
export const TRANSFER_RECOVERY_CHANGED = "budget-virement-incertain-change";

/** Identifiant du virement dont les deux budgets (source et cible) ont été rechargés avec succès et validés, en mémoire uniquement */
let virementExamine: string | null = null;

export interface VirementIncertain {
    id: string;
    source: string;
    cible: string;
    annee: number;
    mois: number;
}

function notifierChangement(): void {
    window.dispatchEvent(new Event(TRANSFER_RECOVERY_CHANGED));
}

export function lireVirementIncertain(): VirementIncertain | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    let value: unknown;
    try {
        value = JSON.parse(raw);
    } catch (e) {
        throw new Error("État de récupération du virement invalide", { cause: e });
    }
    if (typeof value !== "object" || value === null
        || !("id" in value) || typeof value.id !== "string" || value.id === ""
        || !("source" in value) || typeof value.source !== "string" || value.source === ""
        || !("cible" in value) || typeof value.cible !== "string" || value.cible === ""
        || !("annee" in value) || typeof value.annee !== "number" || !Number.isInteger(value.annee)
        || !("mois" in value) || typeof value.mois !== "number" || !Number.isInteger(value.mois)
        || value.mois < 1 || value.mois > 12) {
        throw new Error("État de récupération du virement invalide");
    }
    return { id: value.id, source: value.source, cible: value.cible, annee: value.annee, mois: value.mois };
}

function verifierVerrou(): LockManager {
    if (!navigator.locks) throw new ProtectionVirementError("La protection des virements est indisponible dans ce navigateur");
    return navigator.locks;
}

function creerEtat(idBudget: string, cible: string): VirementIncertain {
    const match = /^(.+)_(\d{4})_(\d{1,2})$/.exec(idBudget);
    if (!match || Number(match[3]) < 1 || Number(match[3]) > 12 || cible === "") {
        throw new ProtectionVirementError("Impossible de déterminer les budgets du virement");
    }
    return { id: crypto.randomUUID(), source: match[1], cible, annee: Number(match[2]), mois: Number(match[3]) };
}

export async function lancerVirementProtege<T>(idBudget: string, cible: string, action: () => Promise<T>): Promise<T> {
    const etat = creerEtat(idBudget, cible);
    return verifierVerrou().request(LOCK_NAME, { ifAvailable: true }, async (lock) => {
        if (!lock) throw new ProtectionVirementError("Un virement est déjà en cours");
        try {
            if (lireVirementIncertain()) throw new ProtectionVirementError("Un virement doit être vérifié avant tout nouvel essai");
            localStorage.setItem(STORAGE_KEY, JSON.stringify(etat));
        } catch (e) {
            if (e instanceof ProtectionVirementError) throw e;
            throw new ProtectionVirementError("La protection du virement est indisponible ; aucun virement envoyé", { cause: e });
        }
        notifierChangement();
        const resultat = await action();
        try {
            localStorage.removeItem(STORAGE_KEY);
            notifierChangement();
        } catch (e) {
            console.error("Impossible de libérer la protection du virement", e);
            toast.error("Virement effectué, mais sa protection ne peut pas être effacée. Vérifiez les budgets avant de continuer.");
        }
        return resultat;
    });
}

export async function rechargerVirement(etat: VirementIncertain): Promise<[BudgetMensuelModel, BudgetMensuelModel]> {
    return verifierVerrou().request(LOCK_NAME, { ifAvailable: true }, async (lock) => {
        if (!lock) throw new Error("Le virement est encore en cours");
        virementExamine = null;
        if (JSON.stringify(lireVirementIncertain()) !== JSON.stringify(etat)) {
            throw new Error("La situation du virement a changé, rechargez à nouveau");
        }
        const charger = (compte: string): Promise<BudgetMensuelModel> => call(
            METHODE_HTTP.GET, BACKEND_ENUM.URL_OPERATIONS, SERVICES_URL.BUDGETS.GET_BY_COMPTE_DATES,
            [compte, String(etat.annee), String(etat.mois)]
        );
        const budgets = await Promise.all([charger(etat.source), charger(etat.cible)]);
        for (const [index, budget] of budgets.entries()) {
            const compte = index === 0 ? etat.source : etat.cible;
            const match = typeof budget?.id === "string" ? /^(.+)_(\d{4})_(\d{1,2})$/.exec(budget.id) : null;
            if (match?.[1] !== compte || Number(match[2]) !== etat.annee || Number(match[3]) !== etat.mois
                || !Array.isArray(budget.listeOperations)) {
                throw new Error("Le budget rechargé ne correspond pas au virement");
            }
        }
        virementExamine = etat.id;
        return [budgets[0], budgets[1]];
    });
}

export async function confirmerExamenVirement(etat: VirementIncertain): Promise<void> {
    await verifierVerrou().request(LOCK_NAME, { ifAvailable: true }, (lock) => {
        if (!lock) throw new Error("Le virement est encore en cours");
        if (JSON.stringify(lireVirementIncertain()) !== JSON.stringify(etat)) {
            throw new Error("La situation du virement a changé, rechargez à nouveau");
        }
        if (virementExamine !== etat.id) {
            throw new ProtectionVirementError("Les budgets source et cible doivent être rechargés avec succès avant de confirmer l'examen du virement");
        }
        virementExamine = null;
        localStorage.removeItem(STORAGE_KEY);
        notifierChangement();
    });
}
