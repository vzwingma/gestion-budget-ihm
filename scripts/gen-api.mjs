// Génère les types TS du contrat API depuis les schémas OpenAPI versionnés du backend (ADR 011 / plan 017).
// Source : OPENAPI_DIR (dossier local) sinon OPENAPI_BASE (défaut : docs/openapi de gestion-budget-serverless @ OPENAPI_REF, défaut master).
// Sortie : src/main/Models/api/<service>.api.ts (versionnée ; `npm run gen:api` puis git diff = contrôle de dérive).
import openapiTS, {astToString} from "openapi-typescript";
import {mkdirSync, readFileSync, writeFileSync} from "node:fs";

const SERVICES = ["comptes", "operations", "parametrages", "utilisateurs"];
const REF = process.env.OPENAPI_REF ?? "master";
const BASE = process.env.OPENAPI_BASE
    ?? `https://raw.githubusercontent.com/vzwingma/gestion-budget-serverless/${REF}/docs/openapi`;
const OUT = new URL("../src/main/Models/api/", import.meta.url);

mkdirSync(OUT, {recursive: true});
for (const service of SERVICES) {
    const source = process.env.OPENAPI_DIR
        ? JSON.parse(readFileSync(`${process.env.OPENAPI_DIR}/${service}.json`, "utf8"))
        : await (async () => {
            const res = await fetch(`${BASE}/${service}.json`);
            if (!res.ok) throw new Error(`Schéma ${service} introuvable (${res.status}) : ${BASE}/${service}.json`);
            return res.json();
        })();
    const ast = await openapiTS(source);
    const header = `/* Généré par scripts/gen-api.mjs depuis le schéma OpenAPI du service « ${service} » : ne pas modifier à la main. */\n`;
    writeFileSync(new URL(`${service}.api.ts`, OUT), header + astToString(ast));
    console.log(`✔ ${service}.api.ts`);
}
