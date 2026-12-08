import { TYPES_CATEGORIES_OPERATION_ENUM } from "../../Models/AppBusinessEnums.constants.ts";
import type CategorieOperationModel from "./CategorieOperation.model.ts";

/**
 * Ss Catégorie Opérations model
 */
interface SsCategorieOperationModel {

    id: string | null;
    libelle: string;
    categorieParente?: CategorieOperationModel;
    type?: TYPES_CATEGORIES_OPERATION_ENUM | null;
    /** Une réserve mensuelle est possible sur cette sous-catégorie (paramétré en base, ADR-014) */
    reserveAutorisee?: boolean;
}
export default SsCategorieOperationModel;  // export default is used to export a single class, function or primitive from a script file.
