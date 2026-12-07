import React from 'react';
import { Button, ButtonGroup } from '@mui/material';
import type { TypeRaccourci } from '../AnalysesFiltrePeriode.controller.ts';

export interface RaccourcisPeriodeActionsProps {
    onRaccourci: (moisRecul: number, typeRaccourci?: TypeRaccourci) => void;
}

/** Boutons de raccourci pour la vue "Période" : 3/6/12 derniers mois, année courante/précédente */
export const RaccourcisPeriodeActionsComponent: React.FC<RaccourcisPeriodeActionsProps> = ({ onRaccourci }) => (
    <ButtonGroup variant="outlined" size="small">
        <Button onClick={() => onRaccourci(3)}>3 mois</Button>
        <Button onClick={() => onRaccourci(6)}>6 mois</Button>
        <Button onClick={() => onRaccourci(12)}>12 mois</Button>
        <Button onClick={() => onRaccourci(0, 'annee-courante')}>Année courante</Button>
        <Button onClick={() => onRaccourci(0, 'annee-precedente')}>Année précédente</Button>
    </ButtonGroup>
);
