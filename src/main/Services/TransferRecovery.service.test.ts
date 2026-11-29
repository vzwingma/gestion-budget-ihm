import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { call } from "./ClientHTTP.service.ts";
import { confirmerExamenVirement, lancerVirementProtege, lireVirementIncertain, rechargerVirement } from "./TransferRecovery.service.ts";

vi.mock("./ClientHTTP.service.ts", () => ({ call: vi.fn() }));
vi.mock("react-toastify", () => ({ toast: { error: vi.fn() } }));

describe("récupération d'un virement", () => {
    let occupe: boolean;

    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
        occupe = false;
        vi.stubGlobal("navigator", {
            locks: {
                request: async (_name: string, _options: object, callback: (lock: object | null) => Promise<unknown>) => {
                    if (occupe) return callback(null);
                    occupe = true;
                    try {
                        return await callback({});
                    } finally {
                        occupe = false;
                    }
                }
            }
        });
    });

    afterEach(() => {
        localStorage.clear();
        vi.unstubAllGlobals();
    });

    test("échec après écriture possible : blocage persistant, deux lectures et confirmation explicite", async () => {
        const envoi = vi.fn().mockRejectedValue(new Error("réponse perdue"));
        await expect(lancerVirementProtege("compte_source_2026_11", "cible", envoi)).rejects.toThrow("réponse perdue");
        const etat = lireVirementIncertain();
        expect(etat).toMatchObject({source: "compte_source", cible: "cible", annee: 2026, mois: 11});
        expect(etat).not.toBeNull();

        const secondEnvoi = vi.fn();
        await expect(lancerVirementProtege("compte_source_2026_11", "cible", secondEnvoi)).rejects.toThrow("vérifié");
        expect(secondEnvoi).not.toHaveBeenCalled();

        vi.mocked(call).mockImplementation((_methode, _uri, _path, params) => Promise.resolve({
            id: `${params?.[0]}_2026_11`, listeOperations: []
        }));
        const budgets = await rechargerVirement(etat!);
        expect(budgets.map(b => b.id)).toEqual(["compte_source_2026_11", "cible_2026_11"]);
        expect(call).toHaveBeenCalledTimes(2);
        expect(lireVirementIncertain()).not.toBeNull();
        await confirmerExamenVirement(etat!);
        expect(lireVirementIncertain()).toBeNull();
    });

    test("échec du GET cible : le blocage reste en place", async () => {
        await expect(lancerVirementProtege("source_2026_11", "cible", () => Promise.reject(new Error("conflit")))).rejects.toThrow();
        const etat = lireVirementIncertain()!;
        vi.mocked(call).mockImplementation((_methode, _uri, _path, params) => params?.[0] === "source"
            ? Promise.resolve({id: "source_2026_11", listeOperations: []})
            : Promise.reject(new Error("indisponible")));
        await expect(rechargerVirement(etat)).rejects.toThrow("indisponible");
        expect(lireVirementIncertain()).toEqual(etat);
    });

    test("un virement en cours empêche un autre envoi et le rechargement", async () => {
        let terminer!: (value: string) => void;
        const action = vi.fn(() => new Promise<string>(resolve => { terminer = resolve; }));
        const premier = lancerVirementProtege("source_2026_11", "cible", action);
        const etat = lireVirementIncertain()!;
        const second = vi.fn();
        await expect(lancerVirementProtege("source_2026_11", "cible", second)).rejects.toThrow("en cours");
        await expect(rechargerVirement(etat)).rejects.toThrow("en cours");
        expect(second).not.toHaveBeenCalled();
        terminer("ok");
        await expect(premier).resolves.toBe("ok");
        expect(lireVirementIncertain()).toBeNull();
    });

    test("stockage indisponible : aucune écriture n'est envoyée", async () => {
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("storage"); });
        const action = vi.fn();
        await expect(lancerVirementProtege("source_2026_11", "cible", action)).rejects.toThrow("aucun virement envoyé");
        expect(action).not.toHaveBeenCalled();
        vi.restoreAllMocks();
    });

    test("Web Locks indisponible : aucun virement n'est envoyé", async () => {
        vi.stubGlobal("navigator", {});
        const action = vi.fn();
        await expect(lancerVirementProtege("source_2026_11", "cible", action)).rejects.toThrow("protection des virements est indisponible");
        expect(action).not.toHaveBeenCalled();
    });

    test("un budget cible d'une autre période ne permet pas l'examen", async () => {
        await expect(lancerVirementProtege("source_2026_11", "cible", () => Promise.reject(new Error("conflit")))).rejects.toThrow();
        const etat = lireVirementIncertain()!;
        vi.mocked(call).mockImplementation((_methode, _uri, _path, params) => Promise.resolve({
            id: params?.[0] === "source" ? "source_2026_11" : "cible_2026_10", listeOperations: []
        }));
        await expect(rechargerVirement(etat)).rejects.toThrow("ne correspond pas");
        expect(lireVirementIncertain()).toEqual(etat);
    });
});
