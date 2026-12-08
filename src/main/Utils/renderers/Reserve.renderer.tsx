import React, {JSX} from "react";
import {Box} from "@mui/material";
import ErrorOutlineRounded from "@mui/icons-material/ErrorOutlineRounded";
import WarningAmberRounded from "@mui/icons-material/WarningAmberRounded";
import OperationModel, {ReserveAlerte} from "../../Models/budgets/Operation.model.ts";

/** Fond « opération spéciale » d'une réserve : grisé + hachures (distinct des opérations normales, sans reposer sur la couleur seule) */
export const RESERVE_BACKGROUND = "repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0, rgba(255,255,255,0.07) 6px, rgba(0,0,0,0.12) 6px, rgba(0,0,0,0.12) 12px)";

const EUR = new Intl.NumberFormat("fr-FR", {style: "currency", currency: "EUR"});

/** @returns la réserve est-elle une réserve mensuelle (opération spéciale) ? */
export function isReserve(operation: OperationModel | null | undefined): boolean {
    return operation?.reserve != null;
}

/** Montant prévu d'une réserve : valeur absolue de la ligne (le restant est calculé par l'API) */
export function getReservePrevu(operation: OperationModel): number {
    return Math.abs(Number(operation.valeur ?? 0));
}

/** Restant d'une réserve fourni par l'API ; à défaut (ancien backend), le montant prévu */
export function getReserveRestant(operation: OperationModel): number {
    const restant = operation.reserve?.restant;
    return restant == null ? getReservePrevu(operation) : Math.max(0, Number(restant));
}

/** « restant / prévu » formaté (ex. « 180,00 € / 300,00 € ») */
export function formatReserveRestantPrevu(operation: OperationModel): string {
    return EUR.format(getReserveRestant(operation)) + " / " + EUR.format(getReservePrevu(operation));
}

/** Libellé de l'alerte (texte, jamais la couleur seule) */
export function getReserveAlerteLabel(alerte: ReserveAlerte | null | undefined): string | null {
    if (alerte === "DEPASSEMENT") return "Réserve dépassée";
    if (alerte === "PRE_ALERTE") return "Réserve bientôt épuisée";
    return null;
}

/** Icône d'alerte d'une réserve (pré-alerte à 80 %, dépassement), null sans alerte */
export const ReserveAlerteIcon: React.FC<{ alerte?: ReserveAlerte | null }> = ({alerte}): JSX.Element | null => {
    const label = getReserveAlerteLabel(alerte);
    if (label == null) {
        return null;
    }
    const color = alerte === "DEPASSEMENT" ? "#ef5350" : "#ffa726";
    return (
        <Box component="span" role="img" aria-label={label} title={label}
             sx={{display: "inline-flex", verticalAlign: "middle", color, marginRight: "4px"}}>
            {alerte === "DEPASSEMENT" ? <ErrorOutlineRounded fontSize="small"/> : <WarningAmberRounded fontSize="small"/>}
        </Box>
    );
};
