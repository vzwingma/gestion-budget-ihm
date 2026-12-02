/**
 * Erreur typée d'un appel HTTP vers le backend (ADR 008).
 *
 * - réponse non 2xx : `status` et `statusText` de la réponse, `body` = corps texte éventuel
 *   (destiné à la console uniquement, jamais à l'affichage) ;
 * - erreur réseau (pas de réponse) : `status` indéfini, erreur d'origine dans `cause`.
 */
export class HttpError extends Error {
    readonly status: number | undefined;
    readonly statusText: string;
    readonly body: string | undefined;

    constructor(status: number | undefined, statusText: string = "", body?: string, options?: { cause?: unknown }) {
        const prefixe = status === undefined ? "Erreur réseau" : "HTTP " + status;
        const detail = statusText ? " - " + statusText : "";
        super(prefixe + detail, options);
        this.name = "HttpError";
        this.status = status;
        this.statusText = statusText;
        this.body = body;
    }

    /** Erreur d'authentification (401 / 403) : la session est invalide, la déconnexion est déjà déclenchée **/
    get isSessionInvalide(): boolean {
        return this.status === 401 || this.status === 403;
    }
}

/**
 * Erreur d'authentification (401 / 403) : la déconnexion est déjà gérée, aucun toast d'erreur à afficher.
 * @param e erreur interceptée
 */
export function isSessionInvalide(e: unknown): boolean {
    return e instanceof HttpError && e.isSessionInvalide;
}

export type ConflitBudget = "concurrent" | "collision" | "inconnu";

export class ProtectionVirementError extends Error {
    constructor(message: string, options?: { cause?: unknown }) {
        super(message, options);
        this.name = "ProtectionVirementError";
    }
}

/** Corps 503 émis par le backend (`OidcIndisponibleFailureHandler.MESSAGE_INDISPONIBLE`) quand le fournisseur OIDC est injoignable. */
const CORPS_503_AUTHENTIFICATION_INDISPONIBLE = "Service d'authentification momentanément indisponible";

/**
 * 503 dû à l'indisponibilité du service d'authentification (corps identique, après `trim`, au texte du backend).
 * Le corps n'est jamais affiché : il sert uniquement à cette comparaison.
 */
export function isAuthentificationIndisponible(e: unknown): boolean {
    return e instanceof HttpError && e.status === 503 && e.body?.trim() === CORPS_503_AUTHENTIFICATION_INDISPONIBLE;
}

/** Le backend ne fournit pas encore de code métier distinct pour les deux réponses 409. */
export function classifierConflitBudget(e: unknown): ConflitBudget | undefined {
    if (!(e instanceof HttpError) || e.status !== 409) return undefined;
    if (e.body?.trim() === "Modification concurrente : le budget a été modifié par une autre requête. Veuillez réessayer.") {
        return "concurrent";
    }
    if (e.body?.startsWith("Virement interne impossible : l'id d'opération ")
        && e.body.endsWith(" existe déjà sur le compte de destination")) {
        return "collision";
    }
    return "inconnu";
}
