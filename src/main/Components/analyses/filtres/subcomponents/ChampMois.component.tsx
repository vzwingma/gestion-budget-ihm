import React from 'react';
import { TextField } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';

export interface ChampMoisProps {
    label: string;
    value: string;
    min?: string;
    max?: string;
    sx?: SxProps<Theme>;
    onChange: (date: Date) => void;
}

/** Champ de saisie "YYYY-MM" (input type="month") : parse la valeur saisie en Date (1er du mois) */
export const ChampMoisComponent: React.FC<ChampMoisProps> = ({ label, value, min, max, sx, onChange }) => (
    <TextField
        label={label} type="month"
        variant='standard' size={'small'}
        sx={sx}
        value={value}
        onChange={(e) => {
            const [year, month] = e.target.value.split('-');
            onChange(new Date(Number.parseInt(year), Number.parseInt(month) - 1, 1));
        }}
        slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { min, max }
        }}
    />
);
