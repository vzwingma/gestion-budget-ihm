import React, { JSX, useMemo, useState } from 'react';
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    IconButton,
    TableSortLabel,
    Typography,
    useMediaQuery,
    useTheme
} from '@mui/material';
import { ExpandMore, ExpandLess, KeyboardDoubleArrowUp, KeyboardDoubleArrowDown } from '@mui/icons-material';
import { COLUMN_WIDTHS, getCategoryTypeColor, getSortedSubCategories } from './AnalyseCategoriesListe.controller.ts';
import OperationValue from '../../../Utils/renderers/OperationValue.renderer.tsx';
import { getCategorieColor, getCategorieIcon } from '../../../Utils/renderers/CategorieItem.renderer.tsx';
import { generateDerivedColors } from '../../../Utils/renderers/DerivedColors.renderer.utils.ts';
import { NoDataComponent } from '../../shared/NoDataComponent.tsx';
import {
    AnalyseCategoriesSortColumn,
    compareCategories,
    compareSubCategories,
    SortDirection
} from '../../../Utils/OperationData.utils.ts';
import { AnalyseCategoriesListeProps } from "./AnalyseCategoriesListe.props.ts";

type SortColumn = AnalyseCategoriesSortColumn;

const getInitialSortDirection = (column: SortColumn): SortDirection => {
    if (column === 'libelle' || column === 'type') {
        return 'asc';
    }
    return 'desc';
};

/**
 * Composant pour afficher une barchart simple
 */
const PercentageBar: React.FC<{ percentage: number, color?: string, subcategory?: boolean }> = ({ percentage, color, subcategory }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 150 }}>
        <Box
            sx={{
                width: '100%',
                height: subcategory ? 5 : 20,
                backgroundColor: 'var(--color-border)',
                borderRadius: 1,
                overflow: 'hidden'
            }}
        >
            <Box
                sx={{
                    height: '100%',
                    width: `${Math.min(percentage, 100)}%`,
                    backgroundColor: color,
                    borderRadius: 1,
                    transition: 'width 0.3s ease'
                }}
            />
        </Box>
        <Typography variant="caption" sx={{ minWidth: 40 }}>
            {percentage.toFixed(1)}%
        </Typography>
    </Box>
);

/**
 * Composant de treelist des catégories et sous-catégories d'opérations
 * @param operations liste des opérations à afficher
 * @returns {JSX.Element} treelist
 */
const AnalyseCategoriesListe: React.FC<AnalyseCategoriesListeProps> = ({
    analyseCategories: analyseCategoriesData
}): JSX.Element => {
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
    const [sortColumn, setSortColumn] = useState<SortColumn>('libelle');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    const isMobile = useMediaQuery(useTheme().breakpoints.down('lg'));


    const handleToggleCategory = (categoryId: string) => {
        const newExpanded = new Set(expandedCategories);
        if (newExpanded.has(categoryId)) {
            newExpanded.delete(categoryId);
        } else {
            newExpanded.add(categoryId);
        }
        setExpandedCategories(newExpanded);
    };

    const handleSortChange = (column: SortColumn) => {
        if (sortColumn === column) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
            return;
        }

        setSortColumn(column);
        setSortDirection(getInitialSortDirection(column));
    };

    const sortedAnalyseCategories = useMemo(
        () => [...analyseCategoriesData].sort((a, b) => compareCategories(a, b, sortColumn, sortDirection)),
        [analyseCategoriesData, sortColumn, sortDirection]
    );

    const renderSortLabel = (column: SortColumn, label: string) => (
        <TableSortLabel
            active={sortColumn === column}
            direction={sortColumn === column ? sortDirection : getInitialSortDirection(column)}
            onClick={() => handleSortChange(column)}
        >
            {label}
        </TableSortLabel>
    );


    if (!analyseCategoriesData || analyseCategoriesData.length === 0) {
        return <NoDataComponent />;
    }

    return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
        <Table size="small" sx={{ tableLayout: 'fixed' }}>
            <TableHead sx={{ position: 'sticky', top: 0, zIndex: 10 }}>
                <TableRow sx={{ backgroundColor: 'var(--color-dark-container)' }}>
                    <TableCell sx={{ width: COLUMN_WIDTHS.expand }}>
                        <IconButton
                            size="small"
                            onClick={() => {
                                if (expandedCategories.size === analyseCategoriesData.length) {
                                    setExpandedCategories(new Set());
                                } else {
                                    setExpandedCategories(new Set(analyseCategoriesData.map(cat => cat.categorie.id || '')));
                                }
                            }}
                            title={expandedCategories.size === analyseCategoriesData.length ? 'Collapse all' : 'Expand all'}
                        >
                            {expandedCategories.size === analyseCategoriesData.length ? <KeyboardDoubleArrowUp /> : <KeyboardDoubleArrowDown />}
                        </IconButton>
                    </TableCell>
                    <TableCell sx={{ width: COLUMN_WIDTHS.type }}>{renderSortLabel('type', 'Type')}</TableCell>
                    <TableCell sx={{ width: COLUMN_WIDTHS.libelle }}>{renderSortLabel('libelle', 'Libellé')}</TableCell>
                    <TableCell sx={{ textAlign: "right", width: COLUMN_WIDTHS.somme }}>{renderSortLabel('somme', 'Somme')}</TableCell>
                    <TableCell sx={{ textAlign: "right", width: COLUMN_WIDTHS.operations }}>{renderSortLabel('operations', 'Opérations')}</TableCell>
                    <TableCell sx={{ width: COLUMN_WIDTHS.pourcentage }}>{renderSortLabel('pourcentage', 'Pourcentage')}</TableCell>
                </TableRow>
            </TableHead>
        </Table>
        {/* Corps scrollable */}
        <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
            <Table size="small" sx={{ tableLayout: 'fixed' }}>
                <TableBody>
                    {sortedAnalyseCategories.map((analyseCat) => {
                        const isExpanded = expandedCategories.has(analyseCat.categorie.id || '');
                        const analyseSubCategories = getSortedSubCategories(analyseCat)
                            .sort((a, b) => compareSubCategories(a, b, sortColumn, sortDirection));
                        const derivedColors = generateDerivedColors(analyseCat.couleurCategorie, analyseSubCategories.length);
                        const total = analyseCat.total || 0;
                        const nbTransactions = analyseCat.nbTransactions || 0;
                        const percentage = analyseCat.pourcentage || 0;

                        return (
                            <React.Fragment key={analyseCat.categorie.id}>
                                {/* Ligne catégorie */}
                                <TableRow
                                    sx={{
                                        backgroundColor: 'var(--color-dark-container)',
                                        '&:hover': {
                                            backgroundColor: 'var(--color-analyses-hover)'
                                        }
                                    }}>
                                    <TableCell sx={{ paddingY: 1, width: COLUMN_WIDTHS.expand }}>
                                        {analyseSubCategories.length > 0 && (
                                            <IconButton
                                                size="small"
                                                onClick={() => handleToggleCategory(analyseCat.categorie.id || '')}>
                                                {isExpanded ? <ExpandLess /> : <ExpandMore />}
                                            </IconButton>
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ paddingY: 1, width: COLUMN_WIDTHS.type }}>
                                        <Box sx={{
                                                width: isMobile ? 24 : 38,
                                                height: isMobile ? 24 : 38,
                                                borderRadius: '50%',
                                                backgroundColor: getCategorieColor(analyseCat.categorie.id),
                                                border: (isMobile ? '1px' : '2px') + ' solid #252525',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: '#252525'
                                            }}>
                                            {getCategorieIcon(analyseCat.categorie)}
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ paddingY: 1, fontWeight: 600, width: COLUMN_WIDTHS.libelle }}>
                                        {analyseCat.categorie.libelle}
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "right", paddingY: 1, fontWeight: 600, width: COLUMN_WIDTHS.somme }}>
                                        <OperationValue id={"value_" + analyseCat.categorie.id} valueOperation={total} showSign={true} />
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "right", paddingY: 1, width: COLUMN_WIDTHS.operations }}>
                                        {nbTransactions}
                                    </TableCell>
                                    <TableCell sx={{ paddingY: 1, width: COLUMN_WIDTHS.pourcentage }}>
                                        <PercentageBar percentage={percentage} color={getCategorieColor(analyseCat.categorie.id)} />
                                    </TableCell>
                                </TableRow>


                                {/* Lignes sous-catégories */}
                                {
                                    isExpanded &&
                                    analyseSubCategories.map((analyseSubCat, index) => {
                                        const subTotal = analyseSubCat.total || 0;
                                        const subNbTransactions = analyseSubCat.nbTransactions || 0;
                                        const subPercentage = analyseSubCat.pourcentage || 0;

                                        return (
                                            <TableRow
                                                key={`${analyseCat.categorie.id}-${analyseSubCat.ssCategorie.id}`}
                                                sx={{
                                                    backgroundColor: 'var(--color-dark-bg)',
                                                    '&:hover': { backgroundColor: 'var(--color-analyses-hover)' }
                                                }}>
                                                <TableCell sx={{ paddingLeft: 4, paddingY: 1, width: COLUMN_WIDTHS.expand }} />
                                                <TableCell sx={{ paddingLeft: 3, paddingY: 1, width: COLUMN_WIDTHS.type, justifyContent: 'center', alignItems: 'center' }} >
                                                    <Box sx={{display: "flex", justifyContent: "center"}}>
                                                        <Box sx={{
                                                            width: 16,
                                                            height: 16,
                                                            borderRadius: '50%',
                                                            backgroundColor: getCategoryTypeColor(analyseSubCat.ssCategorie.type)
                                                        }} title={analyseSubCat.ssCategorie.type ?? undefined} />
                                                    </Box>
                                                </TableCell>
                                                <TableCell sx={{ paddingY: 1, paddingLeft: 4, width: COLUMN_WIDTHS.libelle }}>
                                                    <Typography variant="caption">
                                                        {analyseSubCat.ssCategorie.libelle}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "right", paddingY: 1, width: COLUMN_WIDTHS.somme }}>
                                                    <Typography variant="caption">
                                                        <OperationValue id={"value_" + analyseSubCat.ssCategorie.id} valueOperation={subTotal} showSign={true} />
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "right", paddingY: 1, width: COLUMN_WIDTHS.operations }}>
                                                    <Typography variant="caption">{subNbTransactions}</Typography>
                                                </TableCell>
                                                <TableCell sx={{ paddingY: 1, width: COLUMN_WIDTHS.pourcentage }}>
                                                    <PercentageBar percentage={subPercentage} color={derivedColors[index]} subcategory={true} />
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                            </React.Fragment>
                        );
                    })}
                </TableBody>
            </Table>
        </Box>
    </Box>
    );
};

export default AnalyseCategoriesListe;
