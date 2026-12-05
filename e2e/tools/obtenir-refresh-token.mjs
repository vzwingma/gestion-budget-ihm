/**
 * Obtention UNIQUE (manuelle) du refresh token Google du compte de test e2e (AP 014, prérequis P1).
 *
 * Usage (poste du développeur, jamais en CI) :
 *   E2E_OIDC_CLIENT_ID=... E2E_OIDC_CLIENT_SECRET=... npm run e2e:refresh-token
 * 1. Ouvrir l'URL affichée, se connecter avec le COMPTE DE TEST dédié et accepter le consentement.
 * 2. Google redirige vers E2E_REDIRECT_URI (défaut http://localhost:3000/login/response, déjà autorisée
 *    pour le développement local) : le script récupère le code et l'échange.
 * 3. Copier le refresh token affiché dans le secret `E2E_GOOGLE_REFRESH_TOKEN` de l'environnement GitHub `QUA`
 *    (gestion-budget-ihm ET gestion-budget-serverless), puis fermer le terminal.
 *
 * Prérequis : écran de consentement OAuth en mode « Production » (en « Testing », le jeton expire après 7 jours).
 */
import http from 'node:http';

const clientId = process.env.E2E_OIDC_CLIENT_ID;
const clientSecret = process.env.E2E_OIDC_CLIENT_SECRET;
const redirectUri = new URL(process.env.E2E_REDIRECT_URI ?? 'http://localhost:3000/login/response');

if (!clientId || !clientSecret) {
    console.error('Variables E2E_OIDC_CLIENT_ID et E2E_OIDC_CLIENT_SECRET requises.');
    process.exit(1);
}

const urlConsentement = new URL('https://accounts.google.com/o/oauth2/v2/auth');
urlConsentement.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri.toString(),
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    // Force la délivrance d'un nouveau refresh token même si le compte a déjà consenti
    prompt: 'consent',
}).toString();

const serveur = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', redirectUri);
    if (url.pathname !== redirectUri.pathname) {
        res.writeHead(404).end();
        return;
    }
    const code = url.searchParams.get('code');
    if (!code) {
        res.writeHead(400).end(`Consentement refusé ou incomplet : ${url.searchParams.get('error') ?? 'code absent'}`);
        return;
    }
    const reponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            grant_type: 'authorization_code',
            code,
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: redirectUri.toString(),
        }),
    });
    const tokens = await reponse.json();
    if (!reponse.ok || !tokens.refresh_token) {
        res.writeHead(500).end('Échec : voir le terminal.');
        console.error('Échange refusé ou refresh token absent :', reponse.status, tokens.error ?? '', tokens.error_description ?? '');
    } else {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Refresh token obtenu : revenir au terminal.');
        console.log('\nRefresh token (à copier dans le secret GitHub E2E_GOOGLE_REFRESH_TOKEN, environnement QUA) :\n');
        console.log(tokens.refresh_token);
    }
    serveur.close();
});

serveur.listen(Number(redirectUri.port || 80), redirectUri.hostname, () => {
    console.log('Ouvrir cette URL et se connecter avec le compte Google de TEST :\n');
    console.log(urlConsentement.toString());
});
