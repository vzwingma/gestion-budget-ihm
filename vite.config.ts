/// <reference types="vitest/config" />
import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        port: 3000,
        open: true,
    },
    build: {
        outDir: 'dist',
    },
    test: {
        environment: 'jsdom',
        globals: true,
        // Worktrees imbriqués (`.claude/worktrees/`) exclus : chacun porte ses propres tests déjà
        // comptés dans son propre checkout (IHM AP011 T0.1, dette AP010).
        // Suite Playwright e2e (AP 014) exécutée par `npm run e2e`, jamais par Vitest
        exclude: [...configDefaults.exclude, '.claude/**', 'e2e/**'],
        setupFiles: ['src/setupTests.ts'],
        // Les tests d'intégration (formulaire d'opération) dépassent parfois 5 s sous charge / couverture
        testTimeout: 15000,
        coverage: {
            provider: 'v8',
            reporter: ['text', 'lcov'],
            reportsDirectory: 'coverage',
        },
        // Node 22+ exposes an experimental global `localStorage`/`sessionStorage` which shadows
        // jsdom's own implementation (missing `.clear()` etc). Disable it so jsdom's Storage wins.
        // Vitest 4 removed the nested `poolOptions.forks.*` shape: pool-specific options are now
        // top-level (see https://vitest.dev/guide/migration#pool-rework).
        execArgv: ['--no-experimental-webstorage'],
    },
});
