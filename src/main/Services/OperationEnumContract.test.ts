import {normaliserOperationsApi} from './OperationEnumContract.ts';

describe('OperationEnumContract', () => {
    test('normalise budgets et récurrentes imbriqués sans modifier les tableaux, objets ou Date sources', () => {
        const date = new Date('2026-11-29T17:24:39.513Z');
        const operation = Object.freeze({
            typeOperation: '-',
            etat: 'Réalisée',
            mensualite: Object.freeze({periode: 'Mensuelle'}),
            ssCategorie: Object.freeze({type: 'ESSENTIEL'}),
            statuts: Object.freeze(['[En Retard]', 'Dernière échéance']),
            autresInfos: Object.freeze({dateOperation: date})
        });
        const budget = Object.freeze({
            listeOperations: Object.freeze([operation]),
            recurrentes: Object.freeze([Object.freeze({
                listeOperations: Object.freeze([Object.freeze({
                    typeOperation: '+',
                    etat: 'Planifiée',
                    mensualite: Object.freeze({periode: 'Annuelle'}),
                    statuts: Object.freeze(['En retard'])
                })])
            })])
        });

        const resultat = normaliserOperationsApi([budget]);

        expect(resultat).toEqual([{
            listeOperations: [{
                typeOperation: 'DEPENSE',
                etat: 'REALISEE',
                mensualite: {periode: 'MENSUELLE'},
                ssCategorie: {type: 'ESSENTIEL'},
                statuts: ['EN_RETARD', 'DERNIERE_ECHEANCE'],
                autresInfos: {dateOperation: date}
            }],
            recurrentes: [{
                listeOperations: [{
                    typeOperation: 'CREDIT',
                    etat: 'PLANIFIEE',
                    mensualite: {periode: 'ANNUELLE'},
                    statuts: ['EN_RETARD']
                }]
            }]
        }]);
        // Sources gelées : toute mutation d'un objet/tableau source ferait échouer ce test.
        expect(budget.listeOperations[0]).toBe(operation);
        expect(operation.typeOperation).toBe('-');
        expect(operation.statuts).toEqual(['[En Retard]', 'Dernière échéance']);
        expect(date.toISOString()).toBe('2026-11-29T17:24:39.513Z');
        const copie = (resultat as {listeOperations: {autresInfos: {dateOperation: Date}}[]}[])[0];
        expect(copie).not.toBe(budget);
        expect(copie.listeOperations).not.toBe(budget.listeOperations);
        expect(copie.listeOperations[0]).not.toBe(operation);
        expect(copie.listeOperations[0].autresInfos.dateOperation).toBe(date);
    });

    test('préserve les valeurs canoniques, statuts vides et métadonnées hors opérations', () => {
        const source = {
            listeOperations: [{
                typeOperation: 'DEPENSE',
                etat: 'REALISEE',
                mensualite: {periode: 'PONCTUELLE'},
                ssCategorie: {type: 'ESSENTIEL'},
                statuts: ['EN_RETARD', 'DERNIERE_ECHEANCE']
            }, {typeOperation: 'CREDIT', statuts: []}],
            metadata: {etat: 'hors contrat opération'},
            solde: 0
        };

        expect(normaliserOperationsApi(source)).toEqual(source);
    });

    test.each([
        ['-', 'DEPENSE'],
        ['+', 'CREDIT'],
        ['DEPENSE', 'DEPENSE'],
        ['CREDIT', 'CREDIT']
    ])('normalise le type %s en %s', (entree, attendu) => {
        expect(normaliserOperationsApi({typeOperation: entree})).toEqual({typeOperation: attendu});
    });

    test.each([
        [{typeOperation: 'INCONNU'}, 'typeOperation'],
        [{typeOperation: '__proto__'}, 'typeOperation'],
        [{typeOperation: '-', etat: 'INCONNU'}, 'etat'],
        [{typeOperation: '-', mensualite: {periode: 'INCONNU'}}, 'mensualite.periode'],
        [{typeOperation: '-', ssCategorie: {type: 'INCONNU'}}, 'ssCategorie.type'],
        [{typeOperation: '-', statuts: ['INCONNU']}, 'statuts'],
        [{typeOperation: '-', statuts: 'En retard'}, 'statuts']
    ] as const)('rejette sans repli une opération invalide %j', (operation, champ) => {
        expect(() => normaliserOperationsApi({listeOperations: [operation]})).toThrow(champ);
    });
});
