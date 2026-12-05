import { defineConfig, devices } from '@playwright/test';
import { E2E_ENV } from './support/env';

/**
 * Suite e2e IHM (AP 014) : scénarios bout en bout sur la QUA réelle (IHM + backend).
 * Lancement : `npm run e2e` (variables : voir e2e/README.md).
 */
export default defineConfig({
    testDir: './specs',
    outputDir: './test-results',
    globalSetup: './support/global-setup.ts',
    // Scénarios séquentiels : ils écrivent sur le même compte de test en QUA
    fullyParallel: false,
    workers: 1,
    forbidOnly: !!process.env.CI,
    // Une relance en CI pour absorber un démarrage à froid des Lambdas, jamais plus
    retries: process.env.CI ? 1 : 0,
    timeout: 60_000,
    expect: { timeout: 15_000 },
    reporter: process.env.CI
        ? [['github'], ['list'], ['html', { outputFolder: './playwright-report', open: 'never' }]]
        : [['list'], ['html', { outputFolder: './playwright-report', open: 'never' }]],
    use: {
        baseURL: E2E_ENV.baseUrl,
        locale: 'fr-FR',
        timezoneId: 'Europe/Paris',
        trace: 'on-first-retry',
        video: 'retain-on-failure',
        screenshot: 'only-on-failure',
        launchOptions: process.env.E2E_CHROMIUM_PATH ? { executablePath: process.env.E2E_CHROMIUM_PATH } : {},
    },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ],
});
