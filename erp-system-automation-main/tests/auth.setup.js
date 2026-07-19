import { test as setup } from '@playwright/test';
import { LoginPage } from '../pages/modules/login/login.page.js';
import { config } from '../utils/config.js';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Perform login
    const loginPage = new LoginPage(page);
    await loginPage.doLogin(config.user.validPhone, config.user.validPassword);

    // Wait for dashboard to ensure login successful
    await page.waitForURL('/dashboard');

    // Save the session/storage state
    await page.context().storageState({ path: authFile });
});
