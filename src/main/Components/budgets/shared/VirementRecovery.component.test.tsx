import { fireEvent, render, screen, waitFor, waitForElementToBeRemoved } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { call } from "../../../Services/ClientHTTP.service.ts";
import { lireVirementIncertain } from "../../../Services/TransferRecovery.service.ts";
import VirementRecovery from "./VirementRecovery.component.tsx";

vi.mock("../../../Services/ClientHTTP.service.ts", () => ({ call: vi.fn() }));
vi.mock("react-toastify", () => ({ toast: { error: vi.fn() } }));

describe("récupération du virement", () => {
    const etat = {id: "test", source: "source", cible: "cible", annee: 2026, mois: 11};

    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem("budget-virement-incertain", JSON.stringify(etat));
        vi.clearAllMocks();
        Object.defineProperty(navigator, "locks", {
            configurable: true,
            value: { request: async (_name: string, _options: object, callback: (lock: object) => unknown) => callback({}) }
        });
        vi.mocked(call).mockImplementation((_methode, _uri, _path, params) => Promise.resolve({
            id: `${params?.[0]}_2026_11`, libelle: params?.[0],
            listeOperations: [{id: params?.[0], libelle: `opération ${params?.[0]}`, valeur: 12, etat: "PREVUE"}]
        }));
    });

    afterEach(() => {
        localStorage.clear();
        Reflect.deleteProperty(navigator, "locks");
        vi.restoreAllMocks();
    });

    test("affiche les deux budgets et conserve le blocage jusqu'à confirmation", async () => {
        const user = userEvent.setup();
        const onBudgetsExamines = vi.fn();
        render(<VirementRecovery onBudgetsExamines={onBudgetsExamines} />);
        expect(screen.getByText(/virement peut être partiellement enregistré/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", {name: "Recharger les budgets"}));
        expect(await screen.findByText(/opération source/)).toBeInTheDocument();
        expect(screen.getByText(/opération cible/)).toBeInTheDocument();
        expect(call).toHaveBeenCalledTimes(2);
        expect(lireVirementIncertain()).not.toBeNull();
        expect(onBudgetsExamines).not.toHaveBeenCalled();

        await user.click(screen.getByRole("button", {name: "Fermer sans confirmer"}));
        await waitForElementToBeRemoved(() => screen.queryByRole("dialog"));
        expect(lireVirementIncertain()).not.toBeNull();
        await user.click(screen.getByRole("button", {name: "Recharger les budgets"}));
        await user.click(await screen.findByRole("button", {name: "J'ai examiné les deux budgets"}));
        await waitFor(() => expect(lireVirementIncertain()).toBeNull());
        expect(onBudgetsExamines).toHaveBeenCalledTimes(1);
    });

    test("échec d'une lecture : la confirmation reste inaccessible et le blocage conservé", async () => {
        vi.mocked(call).mockImplementation((_methode, _uri, _path, params) => params?.[0] === "source"
            ? Promise.resolve({id: "source_2026_11", listeOperations: []})
            : Promise.reject(new Error("réseau")));
        vi.spyOn(console, "error").mockImplementation(() => {});
        render(<VirementRecovery />);
        await userEvent.click(screen.getByRole("button", {name: "Recharger les budgets"}));
        expect(await screen.findByText(/Impossible de recharger les deux budgets/)).toBeInTheDocument();
        expect(screen.queryByRole("button", {name: "J'ai examiné les deux budgets"})).not.toBeInTheDocument();
        expect(lireVirementIncertain()).toEqual(etat);
    });

    test("un changement depuis un autre onglet annule l'examen affiché", async () => {
        render(<VirementRecovery />);
        await userEvent.click(screen.getByRole("button", {name: "Recharger les budgets"}));
        expect(await screen.findByText(/opération source/)).toBeInTheDocument();
        localStorage.setItem("budget-virement-incertain", JSON.stringify({...etat, id: "nouveau"}));
        fireEvent(window, new StorageEvent("storage", {key: "budget-virement-incertain"}));
        await waitForElementToBeRemoved(() => screen.queryByRole("dialog"));
        expect(lireVirementIncertain()?.id).toBe("nouveau");
    });

    test("l'échec de confirmation conserve le blocage", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const onBudgetsExamines = vi.fn();
        render(<VirementRecovery onBudgetsExamines={onBudgetsExamines} />);
        await userEvent.click(screen.getByRole("button", {name: "Recharger les budgets"}));
        const confirmer = await screen.findByRole("button", {name: "J'ai examiné les deux budgets"});
        vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => { throw new Error("storage"); });
        await userEvent.click(confirmer);
        expect(await screen.findByText(/vérification n'a pas pu être confirmée/)).toBeInTheDocument();
        expect(lireVirementIncertain()).toEqual(etat);
        expect(onBudgetsExamines).not.toHaveBeenCalled();
    });

    test("un état de stockage illisible est signalé sans autoriser de confirmation", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        localStorage.setItem("budget-virement-incertain", "invalide");
        render(<VirementRecovery />);
        expect(screen.getByText(/Protection des virements indisponible/)).toBeInTheDocument();
        expect(screen.queryByRole("button", {name: "J'ai examiné les deux budgets"})).not.toBeInTheDocument();
    });
});
