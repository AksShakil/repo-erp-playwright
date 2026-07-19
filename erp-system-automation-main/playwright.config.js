// @ts-check
import 'dotenv/config';
import { defineConfig } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
    testDir: './tests',

    /* Sequential locally (tests share one live, stateful trial tenant — see BEST_PRACTICES.md).
       Kept sequential on CI for the same reason until per-test data isolation lands. */
    fullyParallel: false,
    workers: 1,

    /* Fail the build on CI if you accidentally left test.only in the source code */
    forbidOnly: isCI,

    /* No retries locally, 2 retries on CI */
    retries: isCI ? 2 : 0,

    /* HTML report generated after tests finish. Run: npx playwright show-report */
    reporter: isCI ? [['html'], ['github']] : 'html',

    /* Global test timeout — 2 minutes per test to handle slow page reloads */
    timeout: 120000,

    /* Global expect timeout — how long each expect() waits before failing */
    expect: {
        timeout: 30000,
    },

    /* Shared settings for all projects */
    use: {
        /* Your website base URL */
        baseURL: process.env.BASE_URL || 'https://abhishek.trialfirewoodlpg.com',

        /* Ignore SSL certificate errors for trial domain */
        ignoreHTTPSErrors: true,

        /* CI runners have no display server — always headless there.
           Locally, default to visible so you can watch the run; override with HEADLESS=true. */
        headless: isCI ? true : process.env.HEADLESS === 'true',

        /* How long to wait for each action (click, fill, etc.) before failing */
        actionTimeout: 30000,

        /* How long to wait for page navigation before failing */
        navigationTimeout: 60000,

        /* Slow down Playwright actions for visible local playback only — never on CI,
           where it would just burn minutes for no benefit.
           Note: slowMo applies to EVERY input action, including each keystroke of the
           human-style typing (see BasePage.typeLikeHuman) — keep it modest, since the
           cursor glides and per-character typing already pace the playback. */
        launchOptions: isCI
            ? {}
            : {
                  slowMo: parseInt(process.env.SLOW_MO || '300', 10),
                  args: ['--start-maximized'],
              },

        /* Set false so you can use the full screen size locally; CI has no screen to size to. */
        viewport: isCI ? { width: 1280, height: 720 } : null,

        /* Collect trace when retrying a failed test */
        trace: 'on-first-retry',

        /* Screenshot only on failure, to keep report/artifact size down */
        screenshot: 'only-on-failure',
    },

    projects: [
        {
            name: 'auth setup',
            testMatch: '**/auth.setup.js',
        },
        {
            name: 'chromium',
            use: {
                viewport: isCI ? { width: 1280, height: 720 } : null,
                channel: isCI ? undefined : 'chrome',
                /* Load the authenticated state from auth.setup.js */
                storageState: 'playwright/.auth/user.json',
            },
            /* Depend on auth setup to run first */
            dependencies: ['auth setup'],
        },
    ],
});
