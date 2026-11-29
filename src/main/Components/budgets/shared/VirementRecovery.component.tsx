import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import BudgetMensuelModel from "../../../Models/budgets/BudgetMensuel.model.ts";
import {
    confirmerExamenVirement, lireVirementIncertain, rechargerVirement, TRANSFER_RECOVERY_CHANGED,
    VirementIncertain
} from "../../../Services/TransferRecovery.service.ts";
import { HttpError } from "../../../Services/HttpError.ts";

interface VirementRecoveryProps {
    onBudgetsExamines?: (budgets: [BudgetMensuelModel, BudgetMensuelModel]) => void;
}

export default function VirementRecovery({ onBudgetsExamines }: Readonly<VirementRecoveryProps>) {
    const [etat, setEtat] = useState<VirementIncertain | null>(null);
    const [budgets, setBudgets] = useState<[BudgetMensuelModel, BudgetMensuelModel] | null>(null);
    const [erreur, setErreur] = useState<string | null>(null);
    const [chargement, setChargement] = useState(false);

    useEffect(() => {
        const actualiser = () => {
            try {
                setEtat(lireVirementIncertain());
                setErreur(null);
            } catch (e) {
                console.error("Impossible de lire la protection du virement", e instanceof Error ? e.name : "Erreur inconnue");
                setEtat(null);
                setErreur("Protection des virements indisponible. Aucun nouveau virement ne peut être envoyé.");
            }
            setBudgets(null);
        };
        actualiser();
        window.addEventListener(TRANSFER_RECOVERY_CHANGED, actualiser);
        window.addEventListener("storage", actualiser);
        return () => {
            window.removeEventListener(TRANSFER_RECOVERY_CHANGED, actualiser);
            window.removeEventListener("storage", actualiser);
        };
    }, []);

    async function recharger() {
        if (!etat) return;
        setChargement(true);
        setBudgets(null);
        setErreur(null);
        try {
            setBudgets(await rechargerVirement(etat));
        } catch (e) {
            const nomErreur = e instanceof Error ? e.name : "Erreur inconnue";
            console.error("Impossible de recharger les budgets du virement",
                e instanceof HttpError ? `HTTP ${e.status ?? "réseau"}` : nomErreur);
            setErreur("Impossible de recharger les deux budgets. Réessayez le rechargement avant tout nouveau virement.");
        } finally {
            setChargement(false);
        }
    }

    async function confirmer() {
        if (!etat || !budgets) return;
        setChargement(true);
        try {
            await confirmerExamenVirement(etat);
            onBudgetsExamines?.(budgets);
            setBudgets(null);
        } catch (e) {
            console.error("Impossible de confirmer la vérification du virement", e instanceof Error ? e.name : "Erreur inconnue");
            setBudgets(null);
            setErreur("La vérification n'a pas pu être confirmée. Rechargez les budgets à nouveau.");
        } finally {
            setChargement(false);
        }
    }

    if (!etat && !erreur) return null;

    return (
        <Box sx={{ p: 2 }}>
            <Alert severity="warning" action={etat && <Button onClick={recharger} disabled={chargement}>Recharger les budgets</Button>}>
                {erreur ?? "Un virement peut être partiellement enregistré. Rechargez et examinez les deux budgets avant de réessayer ; une correction manuelle peut être nécessaire."}
            </Alert>
            <Dialog open={budgets !== null} onClose={() => setBudgets(null)} fullWidth maxWidth="md">
                <DialogTitle>Vérifier les budgets du virement</DialogTitle>
                <DialogContent>
                    <Typography>Le rechargement ne corrige pas un virement partiellement enregistré. Vérifiez les deux listes avant de confirmer.</Typography>
                    {budgets?.map((budget, index) => (
                        <Box key={budget.id} sx={{ mt: 2 }}>
                            <Typography variant="h6">{index === 0 ? "Budget source" : "Budget destinataire"} : {budget.libelle}</Typography>
                            {budget.listeOperations.length === 0
                                ? <Typography>Aucune opération</Typography>
                                : budget.listeOperations.map((operation) => (
                                    <Typography key={operation.id}>{operation.libelle} — {operation.valeur} — {operation.etat}</Typography>
                                ))}
                        </Box>
                    ))}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setBudgets(null)} disabled={chargement}>Fermer sans confirmer</Button>
                    <Button onClick={confirmer} disabled={chargement}>J'ai examiné les deux budgets</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
