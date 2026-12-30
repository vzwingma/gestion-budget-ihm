import React, { JSX, useEffect, useState } from 'react'
import { Box, Button, Container, Grid, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";


import { CenterComponent } from '../../../../shared/CenterComponent.tsx';
import { useBudgetContext } from '../../../../../hooks/contextProvider/BudgetContextProvider.tsx';
import CompteBancaireModel from '../../../../../Models/budgets/CompteBancaire.model.ts';
import { operationIsIntercompteFromLibelle } from '../../../../../Utils/OperationData.utils.ts';
import { getOperationLibelle, getPeriodeRenderer } from '../../../../shared/OperationItem.renderer.component.tsx';
import { getCategorieColor, getCategorieIcon } from '../../../../../Utils/renderers/CategorieItem.renderer.tsx';
import OperationValue from '../../../../../Utils/renderers/OperationValue.renderer.tsx';
import { OperationDetailDateFin } from '../../shared/OperationRecurrenteDetailDateFin.component.tsx';
import OperationEditionModel, { createNewOperationEdition } from '../../../../../Models/budgets/OperationEdition.model.ts';
import { createEmptyEditForm, createEmptyErrors, EditRFormProps, ErrorsRFormProps, getProchaineEcheance, OPERATION_RECURRENTE_EDITION_FORM } from './OperationRecurrenteDetailPage.constants.ts';
import { OPERATION_EDITION_FORM } from '../../courantes/detail/OperationDetailPage.constants.ts';
import { handleOperationRecurrenteEditionClick, handleValidateOperationForm, isInEditMode } from './OperationRecurrenteDetailPage.controller.ts';
import BudgetMensuelModel from '../../../../../Models/budgets/BudgetMensuel.model.ts';
import { getAffichageIntercompteRO } from '../../courantes/detail/subcomponents/OperationDetailIntercompte.component.tsx';
import OperationDetailStatus from '../../../../../Utils/renderers/OperationDetailStatus.renderer.tsx';

export interface OperationRecurrenteDetailPageProps {
    onOperationChange: (budget: BudgetMensuelModel) => void
}




/**
 * Composant de page de détail d'une opération.
 *
 * Ce composant affiche les détails d'une opération et permet de modifier ses informations.
 * Il gère également les états du formulaire d'édition et les interactions utilisateur.
 * @returns {JSX.Element} - Le composant de page de détail d'une opération.
 */
export const OperationRecurrenteDetailPage: React.FC<OperationRecurrenteDetailPageProps> = ({
    onOperationChange
}: OperationRecurrenteDetailPageProps): JSX.Element => {

    const [editForm, setEditForm] = useState<EditRFormProps>(createEmptyEditForm());
    const [errors, setErrors] = useState<ErrorsRFormProps>(createEmptyErrors());
    const [editOperation, setEditOperation] = useState<OperationEditionModel>(createNewOperationEdition());
    const { currentBudget, currentOperation, comptes } = useBudgetContext();
    const operation = currentOperation;
    const budget = currentBudget;

    const isMobile = useMediaQuery(useTheme().breakpoints.down('lg'));

    /**
     * Init de l'opération du formulaire à la sélection d'une nouvelle opération
     */
    useEffect(() => {
        setEditOperation(createNewOperationEdition());
        setEditForm(createEmptyEditForm());
        setErrors(createEmptyErrors());
    }, [operation]);

    if (!operation || !budget) {
        return <></>;
    }

    /**
     * Ouverture du formulaire d'édition
     * @param editForm formulaire d'édition
     */
    function openEditForm(editForm: EditRFormProps) {
        setEditForm(editForm)
    }

    /**
     * callback de mise à jour de l'opération
     * @param budget budget mis à jour
     */
    function onOperationUpdate(budget: BudgetMensuelModel) {
        openEditForm(createEmptyEditForm());
        onOperationChange(budget);
    }


    /**
     * Mise à jour du formulaire d'édition
     * @param field champ du formulaire à mettre à jour
     * @param value valeur du champ
     */
    function fillOperationRecurrenteForm(field: OPERATION_RECURRENTE_EDITION_FORM | OPERATION_EDITION_FORM, value: string) {
        const editOperationUpdated = { ...editOperation };
        if (field === OPERATION_RECURRENTE_EDITION_FORM.DATE_FIN) {
            if (value !== null && value !== undefined && value !== "") {
                editOperationUpdated.mensualite.dateFin = new Date(Date.parse(value));
            }
            else {
                editOperationUpdated.mensualite.dateFin = null
            }
        }
        openEditForm(editForm);
        setEditOperation(editOperationUpdated);
    }

    /**
     * RENDER
     * @returns {JSX.Element} Le composant JSX de la page de détail d'une opération.
     */
    return (
        <Container component="div" fixed
            onClick={(event: any) => handleOperationRecurrenteEditionClick(event, { operation, budget }, editOperation, editForm, openEditForm, setErrors, onOperationUpdate)}
            onKeyUp={(event: any) => handleOperationRecurrenteEditionClick(event, { operation, budget }, editOperation, editForm, openEditForm, setErrors, onOperationUpdate)}>

            <Stack direction={"column"}
                sx={{ alignItems: "center", justifyContent: "center", minHeight: "90vh" }}>
                <Stack direction={"column"} spacing={isMobile ? 3 : 4} className="recurrents-page-container"
                    sx={{ alignItems: "center", justifyContent: "center", padding: isMobile ? "15px" : "30px", backgroundColor: "var(--color-dark-container)" }}>

                    <Grid container columnSpacing={10} sx={{ width: "100%" }}>
                        <Grid size={{ md: 3, xl: 3 }}/>
                        <Grid size={{ md: 6, xl: 6 }}>
                            <CenterComponent>
                                <Box sx={{
                                        width: 56,
                                        height: 56,
                                        borderRadius: "50%",
                                        backgroundColor: getCategorieColor(operation.categorie.id),
                                        color: 'var(--color-white)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                    {getCategorieIcon(operation.ssCategorie)}
                                </Box>
                            </CenterComponent>

                        </Grid>
                        <Grid size={{ md: 3, xl: 3 }} sx={{display:"flex", justifyContent:"flex-end", alignItems:"center"}}>
                            { /** STATUT **/}
                            {operation.statuts !== null && operation.statuts !== undefined ?
                                <OperationDetailStatus statutsOperation={operation.statuts} /> : <></>
                            }
                            </Grid>
                    </Grid>

                    { /** VALEUR **/}
                    <Typography variant={"h4"} id={"OPERATION_EDITION_FORM.VALEUR"}>
                        <OperationValue id={"OPERATION_RECURRENTE_VALUE"} operation={operation} valueOperation={operation.valeur} showSign={true} />
                    </Typography>
                    { /** LIBELLE **/}
                    <Typography variant={"button"} sx={{ fontSize: isMobile ? "medium" : "large" }}
                        id={"OPERATION_EDITION_FORM.LIBELLE"}>
                        {getOperationLibelle(operation.libelle, comptes, true)}
                    </Typography>


                    <Grid container columnSpacing={10} sx={{ width: "100%" }}>
                        <Grid size={{ md: 12, xl: 12 }} sx={{ paddingTop: 3, paddingBottom: 1 }}>
                            <Typography variant={"caption"} sx={{ color: "var(--color-heading-text)" }}>Catégorie</Typography>
                        </Grid>
                        <Grid size={{ md: 12, xl: 12 }}>
                            {  /** CATEGORIES **/}
                            <Typography variant={"overline"}>{operation.categorie.libelle} / {operation.ssCategorie.libelle}</Typography>
                        </Grid>

                        { /** COMPTE DE TRANSFERT **/}
                        {(operation.libelle != null && operationIsIntercompteFromLibelle(operation.libelle)) &&
                            <>
                                <Grid size={{ md: 12, xl: 12 }} sx={{ paddingTop: 3, paddingBottom: 1 }}>
                                    <Typography variant={"caption"} sx={{ color: "var(--color-heading-text)" }}>Compte de transfert</Typography>
                                </Grid>
                                <Grid size={{ md: 12, xl: 12 }}>
                                    {getAffichageIntercompteRO(operation.libelle, comptes.filter((compte: CompteBancaireModel) => currentBudget?.idCompteBancaire !== compte.id), isMobile)}
                                </Grid>
                            </>
                        }

                        <Grid size={{ md: 5, xl: 5 }} sx={{ paddingTop: 3, paddingBottom: 1 }}>
                            <Typography variant={"caption"} sx={{ color: "var(--color-heading-text)" }}>Période</Typography>
                        </Grid>
                        <Grid size={{ md: 3.5, xl: 3.5 }} sx={{ paddingTop: 3, paddingBottom: 1 }}>
                            <Typography variant={"caption"} sx={{ color: "var(--color-heading-text)" }}>Prochaine échéance</Typography>
                        </Grid>
                        <Grid size={{ md: 3.5, xl: 3.5 }} sx={{ paddingTop: 3, paddingBottom: 1 }}>
                            <Typography variant={"caption"} sx={{ color: "var(--color-heading-text)" }}>Se termine</Typography>
                        </Grid>


                        <Grid size={{ md: 5, xl: 5 }}>
                            { /** PERIODE **/}
                            <Typography id={"OPERATION_EDITION_FORM.MENSUALITE"} variant={"overline"}
                                style={{ border: '1px solid ' + getPeriodeRenderer(operation.mensualite.periode).color, padding: '10px', paddingRight: '10px', borderRadius: '4px', color: getPeriodeRenderer(operation.mensualite.periode).color }}>
                                {getPeriodeRenderer(operation.mensualite.periode).text}
                            </Typography>
                        </Grid>
                        <Grid size={{ md: 3.5, xl: 3.5 }}>
                            { /** DATE OPERATION **/}
                            <Typography id={"OPERATION_EDITION_FORM.DATE_OPERATION"} variant={"subtitle1"}
                                sx={{ color: (operation.mensualite.prochaineEcheance == null ? "var(--color-heading-text)" : "var(--color-white)") }}>
                                {operation.mensualite.prochaineEcheance == null ? "jj/mm/aaaa" : getProchaineEcheance(operation.autresInfos.dateOperation, operation.mensualite.prochaineEcheance)}
                            </Typography>
                        </Grid>

                        <Grid size={{ md: 3.5, xl: 3.5 }}>
                            { /** DATE FIN **/}
                            <OperationDetailDateFin formDateInEdition={editForm.dateFin}
                                errorDateOperation={errors.dateFin}
                                fillOperationForm={fillOperationRecurrenteForm} />
                        </Grid>
                    </Grid>

                    {currentBudget?.actif && isInEditMode(editForm) &&
                        <Button fullWidth variant="outlined" color="success"
                            onClick={() => handleValidateOperationForm(operation, budget, editOperation, editForm, setErrors, onOperationUpdate)}>Valider</Button>
                    }

                </Stack>
            </Stack>
        </Container>
    )
}

export default OperationRecurrenteDetailPage
