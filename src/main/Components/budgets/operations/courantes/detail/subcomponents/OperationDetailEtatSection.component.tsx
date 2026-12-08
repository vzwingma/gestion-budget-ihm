import React, { JSX } from 'react'
import { Checkbox, FormControlLabel, Grid, Typography } from "@mui/material";
import { OPERATION_EDITION_FORM } from "../OperationDetailPage.constants.ts";
import { OperationDetailDate } from './OperationDetailDateOperation.component.tsx';
import { getOperationStateColor } from '../../../../../shared/OperationItem.renderer.component.tsx';
import { isInCreateMode } from "../OperationDetailPage.controller.ts";
import { OperationDetailEtatSectionProps } from "../OperationDetailPage.props.ts";

/**
 * Section « Etat / Date d'opération » de la page de détail (éléments de grille, à insérer dans un `Grid container`)
 */
export const OperationDetailEtatSection: React.FC<OperationDetailEtatSectionProps> = ({
    etat, editForm, editOperation, errors, fillOperationForm, resetKey
}: OperationDetailEtatSectionProps): JSX.Element => {
    return (
        <>
            <Grid size={{ md: 8, xl: 8 }}>
                <Typography variant={"caption"} sx={{ color: "var(--color-heading-text)" }}>Etat</Typography>
            </Grid>
            <Grid size={{ md: 4, xl: 4 }}>
                <Typography variant={"caption"} sx={{ color: "var(--color-heading-text)" }}>Date d'opération</Typography>
            </Grid>

            <Grid size={{ md: 8, xl: 8 }}>
                <Typography variant={"overline"} style={{ border: '1px solid ' + getOperationStateColor(etat), padding: '8px', paddingRight: '10px', borderRadius: '4px', color: getOperationStateColor(etat) }}>
                    {etat}
                </Typography>
            </Grid>

            { /** RESERVE : choisie à la création, état figé à « prévue » ensuite **/}
            <Grid size={{ md: 12, xl: 12 }}>
                <FormControlLabel
                    label="Réserve mensuelle (enveloppe de la sous-catégorie, état figé : prévue)"
                    control={<Checkbox
                        checked={!!editOperation.estReserve}
                        disabled={!isInCreateMode(editForm)}
                        onChange={(event) => fillOperationForm(OPERATION_EDITION_FORM.RESERVE, String(event.target.checked))}
                        slotProps={{ input: { "aria-label": "Réserve mensuelle" } }} />} />
            </Grid>

            <Grid size={{ md: 4, xl: 4 }}>
                { /** DATE OPERATION **/}
                <OperationDetailDate
                    key={resetKey}
                    formDateInEdition={editForm.dateOperation}
                    dateEdition={editOperation.autresInfos.dateOperation}
                    errorDateOperation={errors.dateOperation}
                    fillOperationForm={fillOperationForm} />
            </Grid>
        </>
    )
}
