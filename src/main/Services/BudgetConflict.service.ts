import { classifierConflitBudget } from "./HttpError.ts";

const conflits = new Map<string, number>();
let versionCourante = 0;
export const BUDGET_CONFLICT_CHANGED = "budget-conflit-change";

export function signalerConflitBudget(error: unknown, idBudget: string): void {
    if (classifierConflitBudget(error) !== "concurrent") return;
    conflits.set(idBudget, ++versionCourante);
    window.dispatchEvent(new Event(BUDGET_CONFLICT_CHANGED));
}

export function budgetEnConflit(idBudget: string): boolean {
    return conflits.has(idBudget);
}

export function versionConflitBudget(idBudget: string): number | undefined {
    return conflits.get(idBudget);
}

export function effacerConflitBudget(idBudget: string, version: number): void {
    if (conflits.get(idBudget) !== version) return;
    conflits.delete(idBudget);
    window.dispatchEvent(new Event(BUDGET_CONFLICT_CHANGED));
}
