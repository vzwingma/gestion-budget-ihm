import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { call } from "./ClientHTTP.service.ts";
import { ProtectionVirementError } from "./HttpError.ts";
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

    describe("marqueur corrompu (JSON invalide)", () => {
        const MARQUEUR_CORROMPU = "budget-virement-incertain";
        const MESSAGE = "État de récupération du virement invalide";
        const etatValide = {id: "id-1", source: "source", cible: "cible", annee: 2026, mois: 11};

        beforeEach(() => {
            localStorage.setItem(MARQUEUR_CORROMPU, "{pas du json");
        });

        test("lireVirementIncertain lève une erreur explicite avec la SyntaxError en cause", () => {
            let erreur: unknown;
            try {
                lireVirementIncertain();
            } catch (e) {
                erreur = e;
            }
            expect(erreur).toBeInstanceOf(Error);
            expect((erreur as Error).message).toBe(MESSAGE);
            expect((erreur as Error).cause).toBeInstanceOf(SyntaxError);
        });

        test("confirmerExamenVirement rejette et conserve le marqueur", async () => {
            await expect(confirmerExamenVirement(etatValide)).rejects.toThrow(MESSAGE);
            expect(localStorage.getItem(MARQUEUR_CORROMPU)).toBe("{pas du json");
        });

        test("lancerVirementProtege rejette ProtectionVirementError sans appeler l'action", async () => {
            const action = vi.fn();
            await expect(lancerVirementProtege("source_2026_11", "cible", action)).rejects.toBeInstanceOf(ProtectionVirementError);
            expect(action).not.toHaveBeenCalled();
            expect(localStorage.getItem(MARQUEUR_CORROMPU)).toBe("{pas du json");
        });
    });

    // Le module porte un état en mémoire (virementExamine) : rechargement du module à chaque cas pour éviter toute fuite.
    describe("garde « budgets rechargés avant confirmation »", () => {
        type Service = typeof import("./TransferRecovery.service.ts");
        let svc: Service;
        let callMock: typeof call;
        let ProtectionErreur: typeof import("./HttpError.ts").ProtectionVirementError;
        const MARQUEUR = "budget-virement-incertain";
        const evenements = vi.fn();

        // Budgets cohérents avec l'état : id = <compte>_<annee>_<mois>
        const reponsesOk = () => vi.mocked(callMock).mockImplementation((_m, _u, _p, params) => Promise.resolve({
            id: `${params?.[0]}_${params?.[1]}_${params?.[2]}`, listeOperations: []
        }));

        const creerEtatIncertain = async () => {
            await expect(svc.lancerVirementProtege("source_2026_11", "cible", () => Promise.reject(new Error("réponse perdue")))).rejects.toThrow();
            return svc.lireVirementIncertain()!;
        };

        beforeEach(async () => {
            vi.resetModules();
            svc = await import("./TransferRecovery.service.ts");
            callMock = (await import("./ClientHTTP.service.ts")).call;
            ProtectionErreur = (await import("./HttpError.ts")).ProtectionVirementError;
            evenements.mockClear();
            window.addEventListener(svc.TRANSFER_RECOVERY_CHANGED, evenements);
        });

        afterEach(() => {
            window.removeEventListener(svc.TRANSFER_RECOVERY_CHANGED, evenements);
        });

        test("nominal : recharger puis confirmer réussit, supprime le marqueur et notifie ; une seconde confirmation est refusée", async () => {
            const etat = await creerEtatIncertain();
            reponsesOk();
            await svc.rechargerVirement(etat);
            evenements.mockClear();

            await expect(svc.confirmerExamenVirement(etat)).resolves.toBeUndefined();
            expect(localStorage.getItem(MARQUEUR)).toBeNull();
            expect(evenements).toHaveBeenCalledTimes(1);

            // Même état réécrit : le jeton d'examen est consommé, la confirmation doit être refusée.
            localStorage.setItem(MARQUEUR, JSON.stringify(etat));
            evenements.mockClear();
            await expect(svc.confirmerExamenVirement(etat)).rejects.toBeInstanceOf(ProtectionErreur);
            expect(localStorage.getItem(MARQUEUR)).not.toBeNull();
            expect(evenements).not.toHaveBeenCalled();
        });

        test("confirmer sans rechargement : ProtectionVirementError, marqueur conservé, aucun événement", async () => {
            const etat = await creerEtatIncertain();
            evenements.mockClear();

            await expect(svc.confirmerExamenVirement(etat)).rejects.toBeInstanceOf(ProtectionErreur);
            expect(lireMarqueur()).toEqual(etat);
            expect(evenements).not.toHaveBeenCalled();
        });

        test("GET source en échec : rechargement rejeté puis confirmation refusée", async () => {
            const etat = await creerEtatIncertain();
            vi.mocked(callMock).mockImplementation((_m, _u, _p, params) => params?.[0] === "source"
                ? Promise.reject(new Error("source indisponible"))
                : Promise.resolve({id: "cible_2026_11", listeOperations: []}));
            await expect(svc.rechargerVirement(etat)).rejects.toThrow("source indisponible");
            evenements.mockClear();

            await expect(svc.confirmerExamenVirement(etat)).rejects.toBeInstanceOf(ProtectionErreur);
            expect(lireMarqueur()).toEqual(etat);
            expect(evenements).not.toHaveBeenCalled();
        });

        test("GET cible en échec : rechargement rejeté puis confirmation refusée", async () => {
            const etat = await creerEtatIncertain();
            vi.mocked(callMock).mockImplementation((_m, _u, _p, params) => params?.[0] === "cible"
                ? Promise.reject(new Error("cible indisponible"))
                : Promise.resolve({id: "source_2026_11", listeOperations: []}));
            await expect(svc.rechargerVirement(etat)).rejects.toThrow("cible indisponible");
            evenements.mockClear();

            await expect(svc.confirmerExamenVirement(etat)).rejects.toBeInstanceOf(ProtectionErreur);
            expect(lireMarqueur()).toEqual(etat);
            expect(evenements).not.toHaveBeenCalled();
        });

        test.each([
            ["autre période (source)", "source_2026_10", "cible_2026_11"],
            ["autre compte (cible)", "source_2026_11", "autre_2026_11"],
            ["id non conforme", "n'importe quoi", "cible_2026_11"]
        ])("budget %s : « ne correspond pas » puis confirmation refusée", async (_nom, idSource, idCible) => {
            const etat = await creerEtatIncertain();
            vi.mocked(callMock).mockImplementation((_m, _u, _p, params) => Promise.resolve({
                id: params?.[0] === "source" ? idSource : idCible, listeOperations: []
            }));
            await expect(svc.rechargerVirement(etat)).rejects.toThrow("ne correspond pas");
            evenements.mockClear();

            await expect(svc.confirmerExamenVirement(etat)).rejects.toBeInstanceOf(ProtectionErreur);
            expect(lireMarqueur()).toEqual(etat);
            expect(evenements).not.toHaveBeenCalled();
        });

        test("budget sans listeOperations : rechargement rejeté puis confirmation refusée", async () => {
            const etat = await creerEtatIncertain();
            vi.mocked(callMock).mockImplementation((_m, _u, _p, params) => Promise.resolve({id: `${params?.[0]}_2026_11`}));
            await expect(svc.rechargerVirement(etat)).rejects.toThrow("ne correspond pas");

            await expect(svc.confirmerExamenVirement(etat)).rejects.toBeInstanceOf(ProtectionErreur);
            expect(lireMarqueur()).toEqual(etat);
        });

        test("rechargement réussi puis second rechargement échoué : confirmation refusée", async () => {
            const etat = await creerEtatIncertain();
            reponsesOk();
            await svc.rechargerVirement(etat);

            vi.mocked(callMock).mockImplementation(() => Promise.reject(new Error("réseau coupé")));
            await expect(svc.rechargerVirement(etat)).rejects.toThrow("réseau coupé");
            evenements.mockClear();

            await expect(svc.confirmerExamenVirement(etat)).rejects.toBeInstanceOf(ProtectionErreur);
            expect(lireMarqueur()).toEqual(etat);
            expect(evenements).not.toHaveBeenCalled();
        });

        test("rechargement du virement A puis confirmation avec l'id d'un autre virement : refusée", async () => {
            const etatA = await creerEtatIncertain();
            reponsesOk();
            await svc.rechargerVirement(etatA);

            // Un autre virement (B) est présent dans le stockage et n'a jamais été rechargé.
            const etatB = {...etatA, id: "autre-virement"};
            localStorage.setItem(MARQUEUR, JSON.stringify(etatB));
            evenements.mockClear();

            await expect(svc.confirmerExamenVirement(etatB)).rejects.toBeInstanceOf(ProtectionErreur);
            expect(lireMarqueur()).toEqual(etatB);
            expect(evenements).not.toHaveBeenCalled();
        });

        test("verrou occupé pendant la confirmation : « en cours », marqueur conservé", async () => {
            const etat = await creerEtatIncertain();
            reponsesOk();
            await svc.rechargerVirement(etat);
            evenements.mockClear();

            occupe = true;
            await expect(svc.confirmerExamenVirement(etat)).rejects.toThrow("en cours");
            occupe = false;
            expect(lireMarqueur()).toEqual(etat);
            expect(evenements).not.toHaveBeenCalled();
        });

        test("localStorage modifié entre rechargement et confirmation : « situation changée », marqueur conservé", async () => {
            const etat = await creerEtatIncertain();
            reponsesOk();
            await svc.rechargerVirement(etat);
            const modifie = {...etat, mois: 10};
            localStorage.setItem(MARQUEUR, JSON.stringify(modifie));
            evenements.mockClear();

            await expect(svc.confirmerExamenVirement(etat)).rejects.toThrow("a changé");
            expect(lireMarqueur()).toEqual(modifie);
            expect(evenements).not.toHaveBeenCalled();
        });

        test("marqueur supprimé entre rechargement et confirmation : « situation changée »", async () => {
            const etat = await creerEtatIncertain();
            reponsesOk();
            await svc.rechargerVirement(etat);
            localStorage.removeItem(MARQUEUR);

            await expect(svc.confirmerExamenVirement(etat)).rejects.toThrow("a changé");
        });

        function lireMarqueur() {
            const raw = localStorage.getItem(MARQUEUR);
            return raw === null ? null : JSON.parse(raw);
        }
    });
});
