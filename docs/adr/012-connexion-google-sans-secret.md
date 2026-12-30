# ADR 012 — Connexion Google sans secret client

---

**Date :** 2026-12-30
**Statut :** Acceptée (validée en QUA 👤, 2026-12-30)
**Décideurs :** 👤 Développeur humain

---

## Contexte

Le secret client Google était fourni à `react-oidc-context` par `VITE_CONFIG_OIDC_CLIENT_SECRET`. Vite recopie ces variables dans le JavaScript du site : le secret était donc lisible par tout visiteur.

Le retirer seul ne suffit pas. L'IHM échangeait un code contre un jeton, et la configuration OpenID de Google n'annonce pour cet échange que des méthodes avec secret (`client_secret_post`, `client_secret_basic`), même avec PKCE.

Le backend n'utilise que l'`id_token` : signature, audience (client ID), émetteur et email y sont vérifiés à chaque appel.

## Décision

**Nous avons décidé de** demander l'`id_token` directement à Google (`response_type=id_token`), sans échange de code ni secret.

## Alternatives considérées

### Option 1 : `id_token` direct ✅ Retenue
- **Avantages** : pas de secret ; même client ID et mêmes URI de redirection, donc rien à changer dans la console Google ni dans le backend ; session stockée au même format, donc tests e2e inchangés.
- **Inconvénients** : `oidc-client-ts` ne gère que l'échange de code ; une sous-classe de `UserManager` redéfinit deux méthodes protégées, à revérifier à chaque montée de version.

### Option 2 : Google Identity Services
- **Avantages** : bibliothèque maintenue par Google.
- **Inconvénients** : script externe, bouton imposé, origines JavaScript à déclarer dans la console Google, renouvellement et tests e2e à réécrire.

### Option 3 : échange du code par le backend
- **Avantages** : flux par code conservé, secret côté serveur.
- **Inconvénients** : nouvel endpoint public et secret à déployer dans AWS, pour un résultat identique côté IHM.

## Conséquences

- `Services/ConnexionGoogle.service.ts` : `UserManagerGoogle`, configuration OIDC et traitement du retour de Google. Le `state` (usage unique), le `nonce` et l'audience sont contrôlés ; la signature reste vérifiée par le backend.
- Le jeton revient dans le fragment de l'URL. `index.tsx` le traite et le retire de l'URL avant le premier rendu.
- Le renouvellement silencieux garde le même mécanisme (iframe, `prompt=none`) et les mêmes limites si le navigateur bloque les cookies tiers.
- `oidc-client-ts`, déjà installé par `react-oidc-context`, devient une dépendance directe.
- Les tests e2e (IHM et API) utilisent toujours le secret, côté Node, pour échanger le refresh token du compte de test : le secret GitHub `OIDC_CLIENT_SECRET` de l'environnement `QUA` est à conserver.

## Mise en œuvre

1. Déployer en QUA, vérifier la connexion et les tests e2e, puis déployer en PROD.
2. Ensuite seulement, renouveler le secret dans la console Google : l'ancien a été public et l'ancienne version de l'IHM en dépend.
3. Mettre à jour `OIDC_CLIENT_SECRET` (environnement `QUA` des deux dépôts) et `e2e/.env.e2e` en local, puis relancer les tests e2e.
