import React, { JSX, useEffect, useRef, useState } from 'react'
import { OPERATION_EDITION_FORM } from "../OperationDetailPage.constants.ts"
import { Autocomplete, FormControl, FormHelperText, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import { getOperationLibelle } from '../../../../../shared/OperationItem.renderer.component.tsx'
import { useBudgetContext } from '../../../../../../hooks/contextProvider/BudgetContextProvider.tsx'
import { INTERCOMPTE_LIBELLE_REGEX } from "../../../../../../Utils/OperationData.utils.ts";
import OperationModel from "../../../../../../Models/budgets/Operation.model.ts";
import LibelleCategorieOperationModel from "../../../../../../Models/budgets/LibelleCategorieOperation.model.ts";
import { evaluatePendingLibelle, getCleLibelle, getOperationLibelleInEdition, prioritySort } from "./OperationDetailLibelle.controller.ts";

export interface OperationDetailLibelleProps {
    listeLibellesOperations: LibelleCategorieOperationModel[]
    formLibelleInEdition: boolean
    errorLibelle: string | null
    fillOperationForm: (field: OPERATION_EDITION_FORM, value: string) => void
}


/**
 * Composant React pour afficher et éditer les détails d'une opération budgétaire.
 *
 * @component
 * @param {OperationDetailLibelleProps} props - Les propriétés du composant.
 * @returns {JSX.Element} Élément JSX représentant le composant.
 */
export const OperationDetailLibelle: React.FC<OperationDetailLibelleProps> = ({ listeLibellesOperations,
    formLibelleInEdition,
    errorLibelle,
    fillOperationForm
}: OperationDetailLibelleProps): JSX.Element => {


    const { currentBudget, currentOperation, comptes } = useBudgetContext();

    const [listeLibellesOperationsFiltered, setListeLibellesOperationsFiltered] = useState<LibelleCategorieOperationModel[]>([...listeLibellesOperations]);
    const [pendingLibelle, setPendingLibelle] = useState<string>("");
    /** Dernier libellé dont la catégorie a été recherchée, pour l'opération en cours : évite d'écraser un choix manuel de catégorie */
    const dernierLibelleTraite = useRef<{ operation: OperationModel, cle: string } | null>(null);

    const operation = currentOperation;

    const isMobile = useMediaQuery(useTheme().breakpoints.down('lg'));
    /**
     * refresh les libellés d'opérations en fonction de la saisie de l'utilisateur
     */
    useEffect(() => {
        if (pendingLibelle !== "" && pendingLibelle.length > 1) {
            listeLibellesOperations.sort((a: LibelleCategorieOperationModel, b: LibelleCategorieOperationModel) => prioritySort(a, b, pendingLibelle))
            setListeLibellesOperationsFiltered(listeLibellesOperations);
        }
    }, [pendingLibelle, listeLibellesOperations]);

    useEffect(() => {
        setPendingLibelle("");
        setListeLibellesOperationsFiltered([...listeLibellesOperations]);
    }, [listeLibellesOperations]);

    if (!currentBudget || !operation) {
        return <></>;
    }

    const budgetActif = currentBudget.actif;
    const rawLibelleIntercompteParts = INTERCOMPTE_LIBELLE_REGEX.exec(operation.libelle);

    /**
     * Remplit le champ "libelle" de l'état à partir de la saisie de l'utilisateur
     * @param event - L'événement de saisie
     */
    function fillLibelleForm(event: any) {
        if (!operation) return;
        // Saisie (input) : `value` est une chaîne, y compris numérique ("2024") ; sélection d'une option (<li>) : `value` est
        // un nombre -> le libellé est le texte de l'option
        let newLibelle: string = typeof event.target.value === "string" ? event.target.value : event.target.textContent;
        // Récupération du libellé de l'opération
        if (rawLibelleIntercompteParts !== null) {
            // Rajout des tags en amont
            newLibelle = rawLibelleIntercompteParts[0].replace(rawLibelleIntercompteParts[3], newLibelle);
        }

        // Nouvelle opération : catégorie la plus fréquente du libellé, seulement si le libellé a changé
        // (la perte de focus rappelle cette fonction : un choix manuel de catégorie ne doit pas être écrasé)
        const cle = getCleLibelle(newLibelle);
        const dejaTraite = dernierLibelleTraite.current?.operation === operation && dernierLibelleTraite.current.cle === cle;
        if (operation.id === "-1" && !dejaTraite) {
            dernierLibelleTraite.current = { operation, cle };
            const libelleFromHistory = listeLibellesOperations.find((libelle: LibelleCategorieOperationModel) => getCleLibelle(libelle.libelle) === cle);
            if (libelleFromHistory !== undefined) {
                fillOperationForm(OPERATION_EDITION_FORM.CATEGORIE, libelleFromHistory.ssCategorieId);
            }
        }
        setPendingLibelle(newLibelle);
        fillOperationForm(OPERATION_EDITION_FORM.LIBELLE, newLibelle);
    }


    /**
     * Active ou désactive le formulaire d'édition lors des autocomplétions
     * @param {boolean} activation - Indique si le formulaire doit être activé ou désactivé
     */
    function activateValidationForm(activation: boolean) {
        fillOperationForm(OPERATION_EDITION_FORM.FORM_VALIDATION, String(activation));
    }


    return (
        (formLibelleInEdition) ?
            <FormControl fullWidth required error={errorLibelle != null}>
                <Autocomplete id={OPERATION_EDITION_FORM.LIBELLE + OPERATION_EDITION_FORM.INPUT}
                    value={getOperationLibelleInEdition(operation)}
                    freeSolo={true}
                    autoComplete={true}
                    options={listeLibellesOperationsFiltered}
                    getOptionLabel={(option: string | LibelleCategorieOperationModel) => typeof option === 'string' ? option : option.libelle}
                    renderInput={(params) =>
                        <TextField {...params} label="Description" variant="standard"
                            size={isMobile ? "small" : "medium"} />}
                    sx={{ width: "100%" }}
                    blurOnSelect={"touch"}
                    onKeyUp={(event) => {
                        setPendingLibelle(evaluatePendingLibelle(event, pendingLibelle));
                    }}
                    onChange={(e) => { fillLibelleForm(e) }}
                    onFocus={() => activateValidationForm(false)}
                    onBlur={(e) => {
                            activateValidationForm(true);
                            fillLibelleForm(e);
                    }}
                />
                <FormHelperText>{errorLibelle}</FormHelperText>
            </FormControl>
            :
            <Typography variant={"button"} sx={{ fontSize: isMobile ? "medium" : "large" }} className={budgetActif ? "editableField" : "editableField--disabled"} id={OPERATION_EDITION_FORM.LIBELLE}>
                {getOperationLibelle(operation.libelle, comptes, true)}
            </Typography>
    )
}
