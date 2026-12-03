import { toast } from "react-toastify";
import type { ToastOptions } from "react-toastify";
import { classifierConflitBudget, HttpError, isAuthentificationIndisponible, ProtectionVirementError } from "./HttpError.ts";

/** Messages par code HTTP, prioritaires sur les messages techniques (ex: codes métier d'un appel précis) **/
export type MessagesParStatut = Partial<Record<number, string>>;

/** Messages techniques centralisés (ADR 008) **/
const MESSAGES_TECHNIQUES: Readonly<Record<number, string>> = {
    500: "Erreur interne du serveur, réessayez plus tard",
    503: "Service momentanément indisponible, réessayez"
};
const MESSAGE_ERREUR_RESEAU = "Serveur injoignable, vérifiez votre connexion";
const MESSAGE_AUTHENTIFICATION_INDISPONIBLE = "Service d'authentification momentanément indisponible";

/**
 * Message utilisateur pour une erreur HTTP, par priorité :
 * 1. `ProtectionVirementError` : son propre message ;
 * 2. conflit 409 classifié (`concurrent` / `collision` / `inconnu`) ;
 * 3. erreur réseau (statut absent) : `MESSAGE_ERREUR_RESEAU` ;
 * 4. message par statut de l'appelant (`messagesParStatut`) ;
 * 5. 503 d'authentification (`isAuthentificationIndisponible`) : `MESSAGE_AUTHENTIFICATION_INDISPONIBLE` ;
 * 6. message technique (503, 500) ;
 * 7. message de l'appelant (`errorMessage`, aussi utilisé tel quel si `e` n'est pas une `HttpError`).
 */
export function messageErreurHttp(e: unknown, errorMessage: string, messagesParStatut?: MessagesParStatut): string {
    if (e instanceof ProtectionVirementError) return e.message;
    if (e instanceof HttpError) {
        const conflit = classifierConflitBudget(e);
        if (conflit === "concurrent") return "Le budget a été modifié par ailleurs, rechargez puis réessayez";
        if (conflit === "collision") return "L'identifiant de l'opération existe déjà sur le compte destinataire";
        if (conflit === "inconnu") return "Conflit lors de l'opération : rechargez le budget avant de continuer";
        if (e.status === undefined) return MESSAGE_ERREUR_RESEAU;
        const messageAppelant = messagesParStatut?.[e.status];
        if (messageAppelant !== undefined) return messageAppelant;
        if (isAuthentificationIndisponible(e)) return MESSAGE_AUTHENTIFICATION_INDISPONIBLE;
        return MESSAGES_TECHNIQUES[e.status] ?? errorMessage;
    }
    return errorMessage;
}

/**
 * Journalise l'erreur (console uniquement : le libellé du backend n'est jamais affiché) et affiche le toast adapté.
 * - 401 / 403 : aucun toast, la déconnexion et le toast « Session expirée » sont gérés ailleurs ;
 * - sinon, message de `messageErreurHttp`, par priorité : `ProtectionVirementError`, conflit 409, erreur réseau,
 *   message par statut de l'appelant, 503 d'authentification, message technique (503, 500), message de l'appelant.
 */
export function notifierErreur(e: unknown, errorMessage: string, toastOptions?: ToastOptions, messagesParStatut?: MessagesParStatut): void {
    if (e instanceof HttpError) {
        if (e.isSessionInvalide) {
            return;
        }
        console.error(errorMessage, e);
        toast.error(messageErreurHttp(e, errorMessage, messagesParStatut), toastOptions);
        return;
    }
    console.error(errorMessage, e);
    toast.error(messageErreurHttp(e, errorMessage, messagesParStatut), toastOptions);
}

/**
 * Factorise le pattern `call(...).then(data => ...).catch(e => { console.error(...); toast.error(...) })`
 * répété dans plusieurs `*.extservices.ts`.
 *
 * Usage typique :
 * ```ts
 * callAndNotify(
 *     call(METHODE_HTTP.GET, BACKEND_ENUM.URL_X, SERVICES_URL.X.GET),
 *     (data) => setX(data),
 *     "Erreur lors du chargement de X"
 * );
 * ```
 *
 * @param promise promesse de l'appel backend (généralement issue de `ClientHTTP.service#call`)
 * @param onSuccess callback appelé avec la donnée résolue
 * @param errorMessage message loggé en erreur et affiché en toast en cas d'échec
 * @param toastOptions options optionnelles du toast d'erreur (ex: `{ autoClose: false, closeOnClick: true }`)
 * @param messagesParStatut messages métier par code HTTP (optionnel), prioritaires sur les messages techniques
 */
export function callAndNotify<T>(
    promise: Promise<T>,
    onSuccess: (data: T) => void,
    errorMessage: string,
    toastOptions?: ToastOptions,
    messagesParStatut?: MessagesParStatut
): void {
    promise
        .then(onSuccess)
        .catch((e) => {
            notifierErreur(e, errorMessage, toastOptions, messagesParStatut);
        });
}

/**
 * Variante "Promise" de {@link callAndNotify}, destinée à `useFetch` (AP 006 - T11, adoption) :
 * logue + notifie par toast en cas d'échec, puis **relance** l'erreur pour que `useFetch`
 * l'expose dans son état `error`.
 *
 * @param promise promesse de l'appel backend
 * @param errorMessage message loggé en erreur et affiché en toast en cas d'échec
 * @param toastOptions options optionnelles du toast d'erreur
 * @param messagesParStatut messages métier par code HTTP (optionnel), prioritaires sur les messages techniques
 * @returns la promesse d'origine, avec notification en cas d'échec
 */
export function callWithNotify<T>(
    promise: Promise<T>,
    errorMessage: string,
    toastOptions?: ToastOptions,
    messagesParStatut?: MessagesParStatut
): Promise<T> {
    return promise.catch((e) => {
        notifierErreur(e, errorMessage, toastOptions, messagesParStatut);
        throw e;
    });
}
