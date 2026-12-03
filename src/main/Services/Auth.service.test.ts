import {consommerSessionExpiree, estTokenExpire, getOAuthToken, marquerSessionExpiree, putTokenInStorage, removeTokenFromStorage} from './Auth.service.ts';

describe('Auth.service', () => {

    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    describe('estTokenExpire — expiration du JWT transmis', () => {
        const maintenant = Date.UTC(2026, 10, 24, 12);
        // JWT synthétique non signé : aucun credential réel, seule la lecture de exp est testée.
        const jwt = (claims: unknown) =>
            `e30.${btoa(JSON.stringify(claims)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.c2ln`;

        beforeEach(() => {
            vi.spyOn(Date, 'now').mockReturnValue(maintenant);
        });

        afterEach(() => {
            vi.restoreAllMocks();
        });

        test.each([
            {nom: 'périmé', ecart: -1, attendu: true},
            {nom: 'exactement à expiration', ecart: 0, attendu: true},
            {nom: 'encore valide', ecart: 1, attendu: false}
        ])('jeton $nom : exp en secondes, sans marge implicite', ({ecart, attendu}) => {
            expect(estTokenExpire(jwt({exp: maintenant / 1000 + ecart}))).toBe(attendu);
        });

        test.each([null, undefined])('absence de jeton (%s) : aucune expiration confirmée', token => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

            expect(estTokenExpire(token)).toBe(false);
            expect(warn).not.toHaveBeenCalled();
        });

        test.each([
            ['opaque', 'opaque-synthetique'],
            ['segment vide', 'e30..c2ln'],
            ['caractère interdit', 'e30.%.c2ln'],
            ['JSON invalide', 'e30.bm90LWpzb24.c2ln'],
            ['payload null', jwt(null)],
            ['sans exp', jwt({sub: 'synthetique'})],
            ['exp chaîne', jwt({exp: '0'})],
            ['exp null', jwt({exp: null})],
            ['exp non finie', 'e30.' + btoa('{"exp":1e400}').replace(/=+$/, '') + '.c2ln']
        ])('%s : laisse le serveur décider, avertissement sans contenu du jeton', (_nom, token) => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

            expect(estTokenExpire(token)).toBe(false);
            expect(warn).toHaveBeenCalledTimes(1);
            // Un seul message constant, sans token, claims ni exception contenant le payload.
            expect(warn.mock.calls[0]).toHaveLength(1);
            expect(warn.mock.calls[0][0]).toMatch(/^Expiration de session indéterminée : /);
            expect(warn.mock.calls[0][0]).not.toContain(token);
            expect(warn.mock.calls[0][0]).not.toContain('synthetique');
        });
    });

    describe('estTokenExpire — horloge simulée (fake timers)', () => {
        const maintenant = new Date('2026-11-24T12:00:00Z');
        const nowSec = maintenant.getTime() / 1000;
        const b64url = (valeur: string) => btoa(valeur).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        // JWT synthétique non signé : aucun credential réel.
        const jwt = (claims: unknown) => `e30.${b64url(JSON.stringify(claims))}.c2ln`;
        let warn: ReturnType<typeof vi.spyOn>;

        beforeEach(() => {
            vi.useFakeTimers();
            vi.setSystemTime(maintenant);
            warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        });

        afterEach(() => {
            vi.useRealTimers();
            vi.restoreAllMocks();
        });

        test('jeton expiré : true, sans avertissement', () => {
            expect(estTokenExpire(jwt({exp: nowSec - 3600}))).toBe(true);
            expect(warn).not.toHaveBeenCalled();
        });

        test('jeton valide : false, sans avertissement', () => {
            expect(estTokenExpire(jwt({exp: nowSec + 3600}))).toBe(false);
            expect(warn).not.toHaveBeenCalled();
        });

        test.each([null, undefined])('jeton absent (%s) : false, sans avertissement', token => {
            expect(estTokenExpire(token)).toBe(false);
            expect(warn).not.toHaveBeenCalled();
        });

        test('exp égal à maintenant : expiré (borne <=)', () => {
            expect(estTokenExpire(jwt({exp: nowSec}))).toBe(true);
        });

        test('exp une seconde dans le futur : non expiré ; l\'avancée de l\'horloge le fait expirer', () => {
            const token = jwt({exp: nowSec + 1});
            expect(estTokenExpire(token)).toBe(false);
            vi.setSystemTime(new Date(maintenant.getTime() + 1000));
            expect(estTokenExpire(token)).toBe(true);
        });

        test('exp fourni en millisecondes par erreur : considéré non expiré', () => {
            expect(estTokenExpire(jwt({exp: maintenant.getTime() - 1000}))).toBe(false);
        });

        test.each([
            ['2 segments', 'e30.e30'],
            ['4 segments', 'e30.e30.c2ln.c2ln'],
            ['chaîne vide', ''],
            ['hors base64url (espace)', 'e30.e 30.c2ln'],
            ['hors base64url (+ et /)', 'e30.a+b/c.c2ln']
        ])('mal formé (%s) : false avec un seul avertissement constant', (_nom, token) => {
            expect(estTokenExpire(token)).toBe(false);
            expect(warn).toHaveBeenCalledTimes(1);
            expect(warn).toHaveBeenCalledWith('Expiration de session indéterminée : format du jeton invalide');
        });

        test.each([
            ['sans exp', {sub: 'x'}],
            ['exp chaîne', {exp: '1'}],
            ['exp booléen', {exp: true}],
            ['exp objet', {exp: {}}]
        ])('claims %s : false avec avertissement constant', (_nom, claims) => {
            expect(estTokenExpire(jwt(claims))).toBe(false);
            expect(warn).toHaveBeenCalledTimes(1);
            expect(warn).toHaveBeenCalledWith('Expiration de session indéterminée : expiration absente ou invalide');
        });

        test('payload base64url contenant « - » et « _ » : décodé correctement', () => {
            // Caractères choisis pour produire « + » et « / » en base64 standard, donc « - » et « _ » en base64url.
            const claims = {exp: nowSec - 10, sub: '>>>???~~~>>>???'};
            const segment = b64url(JSON.stringify(claims));
            expect(segment).toMatch(/-/);
            expect(segment).toMatch(/_/);
            expect(estTokenExpire(`e30.${segment}.c2ln`)).toBe(true);
            expect(estTokenExpire(`e30.${b64url(JSON.stringify({...claims, exp: nowSec + 10}))}.c2ln`)).toBe(false);
            expect(warn).not.toHaveBeenCalled();
        });

        test.each([
            ['opaque', 'secret-opaque-xyz'],
            ['claims sans exp', jwt({sub: 'secret-sub-xyz'})],
            ['JSON invalide', 'e30.bm90LWpzb24.c2ln']
        ])('%s : aucun jeton ni claim dans les appels console.warn', (_nom, token) => {
            expect(estTokenExpire(token)).toBe(false);
            const sortie = JSON.stringify(warn.mock.calls);
            expect(sortie).not.toContain(token);
            expect(sortie).not.toContain('secret-sub-xyz');
            expect(sortie).not.toContain('secret-opaque-xyz');
            expect(sortie).not.toContain('bm90LWpzb24');
        });
    });

    test('retourne null si le token est absent', () => {
        expect(getOAuthToken()).toBeNull();
    });

    test('stocke le token quand une valeur est fournie', () => {
        putTokenInStorage('token-123');

        expect(localStorage.getItem('oauth2TokenKey')).toBe('token-123');
        expect(getOAuthToken()).toBe('token-123');
    });

    test('ne stocke pas de token quand la valeur est undefined', () => {
        const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

        putTokenInStorage(undefined);

        expect(setItemSpy).not.toHaveBeenCalled();
        expect(getOAuthToken()).toBeNull();
    });

    test('supprime le token du storage', () => {
        localStorage.setItem('oauth2TokenKey', 'token-123');

        removeTokenFromStorage();

        expect(localStorage.getItem('oauth2TokenKey')).toBeNull();
        expect(getOAuthToken()).toBeNull();
    });

    test('consommerSessionExpiree renvoie false quand le drapeau est absent', () => {
        expect(consommerSessionExpiree()).toBe(false);
    });

    test('marquerSessionExpiree pose le drapeau, consommerSessionExpiree le lit puis l\'efface', () => {
        marquerSessionExpiree();

        expect(sessionStorage.getItem('sessionExpiree')).toBe('true');
        expect(consommerSessionExpiree()).toBe(true);
        expect(sessionStorage.getItem('sessionExpiree')).toBeNull();
        expect(consommerSessionExpiree()).toBe(false);
    });
});