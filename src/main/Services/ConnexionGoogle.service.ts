/** Connexion Google sans secret client (ADR 012) **/
import {ErrorResponse, UserManager} from 'oidc-client-ts';
import type {IdTokenClaims, User, UserManagerSettings} from 'oidc-client-ts';
import {OIDC_ENUM} from '../Utils/AppTechEnums.constants.ts';
import {removeTokenFromStorage} from './Auth.service.ts';

type DemandeConnexion = Parameters<UserManager['_signinStart']>;

/** Paramètres de réponse de Google : dans le fragment (`#`), jamais envoyés au serveur qui héberge l'IHM **/
function lireReponse(url: string): URLSearchParams {
    return new URLSearchParams(new URL(url).hash.slice(1));
}

/** Contenu de l'id_token. La signature n'est pas vérifiée ici : le backend la contrôle à chaque appel **/
function lireClaims(idToken: string): IdTokenClaims {
    const payload = idToken.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
    // atob rend des octets : TextDecoder rétablit les accents (nom de l'utilisateur)
    const octets = Uint8Array.from(atob(payload), caractere => caractere.codePointAt(0) ?? 0);
    return JSON.parse(new TextDecoder().decode(octets));
}

/**
 * `UserManager` recevant l'id_token directement de Google (`response_type=id_token`).
 *
 * `oidc-client-ts` n'implémente que l'échange d'un code, pour lequel Google exige le secret client, même avec PKCE.
 * Seules la demande et la lecture de la réponse changent : stockage de session, événements et renouvellement
 * silencieux restent ceux de la bibliothèque.
 */
export class UserManagerGoogle extends UserManager {

    protected override async _signinStart(args: DemandeConnexion[0], handle: DemandeConnexion[1]) {
        try {
            const demande = await this._client.createSigninRequest({...args, nonce: crypto.randomUUID()});
            const url = new URL(demande.url);
            url.searchParams.set('response_type', 'id_token');
            return await handle.navigate({
                url: url.href,
                state: demande.state.id,
                response_mode: demande.state.response_mode,
                scriptOrigin: this.settings.iframeScriptOrigin
            });
        } catch (e) {
            handle.close();
            throw e;
        }
    }

    protected override async _signinEnd(url: string, verifySub?: string): Promise<User> {
        // Échoue si `state` ne correspond pas à une demande de ce navigateur ; `state` n'est utilisable qu'une fois
        const {state, response} = await this._client.readSigninResponseState(url, true);
        if (response.error) {
            throw new ErrorResponse(response);
        }
        const idToken = lireReponse(url).get('id_token');
        if (!idToken) {
            throw new Error("Réponse Google sans id_token");
        }
        const claims = lireClaims(idToken);
        if (!state.nonce || claims.nonce !== state.nonce) {
            throw new Error("id_token refusé : nonce différent de celui de la demande");
        }
        if (claims.aud !== this.settings.client_id) {
            throw new Error("id_token refusé : émis pour une autre application");
        }

        response.id_token = idToken;
        // Pas d'access_token dans ce flux, mais oidc-client-ts ne programme le renouvellement que si ce champ est renseigné
        response.access_token = idToken;
        response.token_type = 'Bearer';
        response.scope = state.scope;
        response.expires_at = claims.exp;
        response.profile = claims;
        return this._buildUser(response, verifySub);
    }
}

/** Configuration OIDC de l'application **/
export const OIDC_CONFIG: UserManagerSettings = {
    authority: OIDC_ENUM.AUTHORITY,
    client_id: OIDC_ENUM.CLIENT_ID,
    // Seule valeur acceptée par oidc-client-ts ; remplacée par `id_token` dans l'URL envoyée à Google
    response_type: 'code',
    response_mode: 'fragment',
    // PKCE protège l'échange du code : sans objet ici, le `nonce` protège l'id_token
    disablePKCE: true,
    automaticSilentRenew: true,
    scope: 'openid profile email',
    acr_values: "Level3",
    ui_locales: "nb",
    redirect_uri: OIDC_ENUM.URL + 'login/response',
    post_logout_redirect_uri: OIDC_ENUM.URL + 'logout/response'
};

export const userManager = new UserManagerGoogle(OIDC_CONFIG);

/**
 * Traite le retour de Google, à appeler avant le premier rendu : le routeur (`HashRouter`) lirait sinon
 * le fragment de la réponse comme une route.
 * @returns false si la page est l'iframe du renouvellement silencieux : rien à afficher
 */
export async function traiterRetourConnexion(manager: UserManager = userManager): Promise<boolean> {
    const url = globalThis.location.href;
    const reponse = lireReponse(url);
    if (!reponse.has('state') || !(reponse.has('id_token') || reponse.has('error'))) {
        return true;
    }
    // L'id_token ne doit rester ni dans l'URL ni dans l'historique
    globalThis.history.replaceState(globalThis.history.state, '', OIDC_ENUM.URL);
    try {
        await manager.signinCallback(url);
    } catch (e) {
        console.error("Échec de la connexion Google", e);
        removeTokenFromStorage();
    }
    return globalThis.self === globalThis.top;
}
