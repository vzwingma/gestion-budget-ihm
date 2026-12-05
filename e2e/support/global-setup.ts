import fs from 'node:fs';
import path from 'node:path';
import { obtenirSessionE2E } from './googleAuth';

/** Fichier de session partagé entre workers (non versionné : contient un jeton) */
export const FICHIER_SESSION = path.join(__dirname, '..', '.auth', 'session.json');

/** Obtient une seule fois la session du compte de test pour toute l'exécution */
export default async function globalSetup(): Promise<void> {
    const session = await obtenirSessionE2E();
    fs.mkdirSync(path.dirname(FICHIER_SESSION), { recursive: true });
    fs.writeFileSync(FICHIER_SESSION, JSON.stringify(session), { encoding: 'utf-8', mode: 0o600 });
}
