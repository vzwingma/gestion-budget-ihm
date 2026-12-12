import {describe, expect, test} from "vitest";
import type {components as Operations} from "./operations.api.ts";
import {
    OPERATION_ETATS_ENUM,
    OPERATION_STATUS_ENUM,
    PERIODES_MENSUALITE_ENUM,
    TYPES_CATEGORIES_OPERATION_ENUM,
    TYPES_OPERATION_ENUM
} from "../AppBusinessEnums.constants.ts";
import type OperationModel from "../budgets/Operation.model.ts";

/**
 * Contrat IHM ↔ API (ADR 011) : vérifié à la compilation (`npm run typecheck`).
 * Si le backend ajoute une valeur d'enum ou un champ d'opération absent du modèle IHM, le typecheck échoue
 * (type `never` attendu) après `npm run gen:api`.
 */
type Schemas = Operations["schemas"];
// Valeur de l'API absente de l'enum IHM → le type n'est plus `never`
type ManquantDansIhm<Api, Ihm extends string> = Exclude<Api, `${Ihm}`>;
const verifie = <T extends never>(): T | undefined => undefined;

// Enums : toute valeur émise par l'API doit être connue de l'IHM (l'IHM peut en connaître plus : valeurs legacy, SUPPRIMEE)
verifie<ManquantDansIhm<Schemas["OperationEtatEnum"], OPERATION_ETATS_ENUM>>();
verifie<ManquantDansIhm<Schemas["OperationStatutEnum"], OPERATION_STATUS_ENUM>>();
verifie<ManquantDansIhm<Schemas["OperationPeriodiciteEnum"], PERIODES_MENSUALITE_ENUM>>();
verifie<ManquantDansIhm<Schemas["OperationTypeEnum"], TYPES_OPERATION_ENUM>>();
verifie<ManquantDansIhm<Schemas["CategorieOperationTypeEnum"], TYPES_CATEGORIES_OPERATION_ENUM>>();

// Champs : tout champ d'une opération émis par l'API doit exister dans le modèle IHM
verifie<Exclude<keyof Schemas["LigneOperation"], keyof OperationModel>>();

describe("Contrat API généré", () => {
    test("les contrôles de contrat sont vérifiés à la compilation (npm run typecheck)", () => {
        expect(true).toBe(true);
    });
});
