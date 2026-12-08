import React, {JSX, useMemo} from "react";
import {Box, Stack, Typography} from "@mui/material";
import {useCurrentBudget} from "../../../hooks/useBudgetContext.ts";
import OperationModel from "../../../Models/budgets/Operation.model.ts";
import {OPERATION_ETATS_ENUM} from "../../../Models/AppBusinessEnums.constants.ts";
import {
    formatReserveRestantPrevu,
    getReserveAlerteLabel,
    isReserve,
    RESERVE_BACKGROUND,
    ReserveAlerteIcon
} from "../../../Utils/renderers/Reserve.renderer.tsx";

export interface ReservesBlockProps {
    /** Sélection d'une réserve (affiche son détail) */
    onClick?: (operation: OperationModel) => void;
}

/**
 * Bloc « Réserves » de la page budget : restant / prévu de chaque réserve du mois, avec alerte.
 * Le restant est calculé par l'API ; rien n'est affiché s'il n'y a aucune réserve.
 */
const ReservesBlock: React.FC<ReservesBlockProps> = ({onClick}: ReservesBlockProps): JSX.Element => {
    const {currentBudget} = useCurrentBudget();
    const reserves = useMemo(
        () => (currentBudget?.listeOperations ?? []).filter((op) => isReserve(op) && op.etat !== OPERATION_ETATS_ENUM.SUPPRIMEE),
        [currentBudget]);

    if (reserves.length === 0) {
        return <></>;
    }
    return (
        <Box component="section" aria-label="Réserves" data-testid="reserves-block"
             sx={{background: RESERVE_BACKGROUND, padding: "8px 12px", marginBottom: "8px", borderRadius: "4px"}}>
            <Typography variant="overline" component="h2" sx={{lineHeight: 1.5}}>Réserves</Typography>
            <Stack direction="column" spacing={0.5}>
                {reserves.map((reserve) => {
                    const alerteLabel = getReserveAlerteLabel(reserve.reserve?.alerte);
                    return (
                        <Stack key={reserve.id} direction="row" sx={{justifyContent: "space-between", cursor: onClick ? "pointer" : "default"}}
                               onClick={() => onClick?.(reserve)}>
                            <Typography variant="body2" sx={{overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>
                                {reserve.ssCategorie?.libelle || reserve.libelle}
                            </Typography>
                            <Typography variant="body2" component="span" sx={{whiteSpace: "nowrap"}}
                                        data-testid={"reserve-bloc-" + reserve.id}>
                                <ReserveAlerteIcon alerte={reserve.reserve?.alerte}/>
                                {formatReserveRestantPrevu(reserve)}
                                {alerteLabel ? <span style={{marginLeft: 6}}>({alerteLabel})</span> : null}
                            </Typography>
                        </Stack>
                    );
                })}
            </Stack>
        </Box>
    );
};

export default React.memo(ReservesBlock);
