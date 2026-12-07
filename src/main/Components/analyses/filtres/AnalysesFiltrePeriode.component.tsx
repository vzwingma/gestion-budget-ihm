import React, { useState, useEffect } from 'react';
import {
    Stack,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormControl,
    Typography,
    Box,
    CircularProgress
} from '@mui/material';
import type { AnalysesPeriodeModel } from '../../../Models/analyses/AnalysesPeriode.model.ts';
import { getValidPeriodesForCompte } from '../Analyses.extservices.ts';
import { debug } from "../../../Utils/Debug.utils.ts";
import { useFetch } from '../../../hooks/useFetch.ts';
import type CompteBancaireModel from "../../../Models/budgets/CompteBancaire.model.ts";
import { calculerDuree, appliquerRaccourci, normaliserPeriode, formatMonth } from './AnalysesFiltrePeriode.controller.ts';
import type { TypeRaccourci } from './AnalysesFiltrePeriode.controller.ts';
import { ChampMoisComponent } from './subcomponents/ChampMois.component.tsx';
import { RaccourcisPeriodeActionsComponent } from './actions/RaccourcisPeriodeActions.component.tsx';

export interface AnalysesFiltrePeriodeProps {
    periode: AnalysesPeriodeModel;
    selectedCompte: CompteBancaireModel | null;
    onChange: (periode: AnalysesPeriodeModel) => void;
}

/**
 * Composant pour le filtre de période dans les analyses.
 * @param {Object} props - Les propriétés passées au composant.
 * @param {AnalysesPeriodeModel} props.periode - La période actuelle.
 * @param {CompteBancaireModel | null} props.selectedCompte - Le compte sélectionné.
 * @param {Function} props.onChange - Fonction appelée lorsque la période change.
 * @returns {JSX.Element} Le composant du filtre de période.
 */
export const AnalysesFiltrePeriodeComponent: React.FC<AnalysesFiltrePeriodeProps> = ({ periode, selectedCompte, onChange }) => {
    const [vuePeriode, setVuePeriode] = useState<boolean>(periode.vuePeriode);
    const [dateDebut, setDateDebut] = useState<Date | null>(periode.periodeDebut || new Date());
    const [dateFin, setDateFin] = useState<Date | null>(periode.periodeFin || new Date());

    /** Chargement des intervalles de budget valides lorsque le compte sélectionné change **/
    const { data: intervallesCharges, loading: chargementIntervalles } = useFetch(
        () => selectedCompte
            ? getValidPeriodesForCompte(selectedCompte).then(intervallesBudget => {
                debug("Périodes d'analyses valides pour le compte " + selectedCompte?.libelle, intervallesBudget);
                return intervallesBudget;
            })
            : Promise.resolve(undefined),
        [selectedCompte]);
    /** Pendant le rechargement, les bornes de l'ancien compte sont périmées : non exploitées **/
    const intervalleBudget = !chargementIntervalles && selectedCompte && Array.isArray(intervallesCharges) ? intervallesCharges[0] : undefined;
    const dateMinBudget: Date | null = intervalleBudget?.debut ?? null;
    const dateMaxBudget: Date | null = intervalleBudget?.fin ?? null;

    const aujourdhui = new Date();
    const moisCourant = aujourdhui.getMonth();
    const anneeCourante = aujourdhui.getFullYear();
    const todayMonth = formatMonth(aujourdhui);
    const minBudgetMonth = dateMinBudget ? formatMonth(dateMinBudget) : undefined;
    const maxBudgetMonth = dateMaxBudget ? formatMonth(dateMaxBudget) : todayMonth;

    /** Applique un raccourci de période (bornes clampées sur l'intervalle valide du compte) */
    const appliquerRaccourciPeriode = (moisRecul: number, typeRaccourci?: TypeRaccourci) => {
        setVuePeriode(true);
        const { debut, fin } = appliquerRaccourci(moisRecul, typeRaccourci, anneeCourante, moisCourant, dateMinBudget, dateMaxBudget);
        setDateDebut(debut);
        setDateFin(fin);
    };

    /** Effet pour notifier le parent du changement de période */
    useEffect(() => {
        const { periodeDebut, periodeFin, dateDebutAjustee } = normaliserPeriode(vuePeriode, dateDebut, dateFin);
        if (dateDebutAjustee) {
            setDateDebut(dateDebutAjustee);
        }
        onChange({ vuePeriode, periodeDebut, periodeFin });
    }, [vuePeriode, dateDebut, dateFin, onChange]);

    return (
        <Stack direction="column" spacing={2} sx={{ paddingLeft: 2 }}>
            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                <FormControl>
                    <RadioGroup row value={vuePeriode} onChange={(e) => setVuePeriode(e.target.value === 'true')}>
                        <FormControlLabel value="false" control={<Radio />} label="Mois" />
                        <FormControlLabel value="true" control={<Radio />} label="Période" />
                    </RadioGroup>
                </FormControl>
                {selectedCompte && chargementIntervalles && <CircularProgress size={20} aria-label="Chargement des périodes valides" />}
            </Stack>

            {!vuePeriode && (
                <ChampMoisComponent
                    label="Mois"
                    value={dateFin ? formatMonth(dateFin) : todayMonth}
                    min={minBudgetMonth}
                    max={maxBudgetMonth}
                    onChange={(date) => { setDateDebut(date); setDateFin(date); }}
                />
            )}

            {vuePeriode && (
                <>
                    <Stack direction="row" spacing={5}>
                        <ChampMoisComponent
                            label="Début"
                            value={dateDebut ? formatMonth(dateDebut) : ''}
                            min={minBudgetMonth}
                            max={dateFin ? formatMonth(dateFin) : maxBudgetMonth}
                            sx={{ minWidth: '45%' }}
                            onChange={setDateDebut}
                        />
                        <ChampMoisComponent
                            label="Fin"
                            value={dateFin ? formatMonth(dateFin) : ''}
                            min={dateDebut ? formatMonth(dateDebut) : minBudgetMonth}
                            max={maxBudgetMonth}
                            sx={{ minWidth: '45%' }}
                            onChange={setDateFin}
                        />
                    </Stack>

                    <Box>
                        <Typography variant="body2">
                            Durée : {calculerDuree(vuePeriode, dateDebut, dateFin)} mois
                        </Typography>
                    </Box>

                    <RaccourcisPeriodeActionsComponent onRaccourci={appliquerRaccourciPeriode} />

                    <Typography variant="caption" color="text.secondary">
                        12 mois maximum
                    </Typography>
                </>
            )}
        </Stack>
    );
};
