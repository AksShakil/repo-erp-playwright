/**
 * Shared test object — use this instead of importing `test` directly from
 * '@playwright/test' in spec files. Adds an auto-fixture that pauses after
 * every test case finishes, for TEST_DELAY_MS (see .env / utils/config.js).
 */
import { test as base, expect } from '@playwright/test';
import { config } from './config.js';
import { installVisualCursor } from './visualUtils.js';

export const test = base.extend({
    // Visible fake cursor + click ripple for headed local runs (no-op on
    // CI/headless). Installed as an init script before the page navigates,
    // so it survives every navigation.
    autoVisualCursor: [
        async ({ page }, use) => {
            await installVisualCursor(page);
            await use();
        },
        { auto: true },
    ],

    autoTestDelay: [
        async ({}, use) => { // eslint-disable-line no-empty-pattern
            await use();
            if (config.test.delayBetweenTests > 0) {
                await new Promise((resolve) => setTimeout(resolve, config.test.delayBetweenTests));
            }
        },
        { auto: true },
    ],
});

export { expect };
