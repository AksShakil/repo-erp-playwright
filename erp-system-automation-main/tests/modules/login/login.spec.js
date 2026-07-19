import { test, expect } from '../../../utils/test-base.js';
import { LoginPage } from '../../../pages/modules/login/login.page.js';
import { config } from '../../../utils/config.js';

// The chromium project loads the authenticated storageState from auth.setup.js
// for every spec. That breaks /login here: an already-authenticated session
// gets redirected straight to /dashboard, so the login form never renders.
// Force a logged-out context for this whole file.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
    test.describe('Positive', () => {
        test('TC_01 - Login with valid phone number and valid password @smoke @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.validPhone);
            await loginPage.clickNext();
            await loginPage.txtPassword.fill(config.user.validPassword);
            await loginPage.btnLogin.click();
            await expect(page).toHaveURL('/dashboard');
        });
    });

    test.describe('Negative', () => {
        test('TC_02 - Empty email/phone then click Next @regression @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.emptyString);
            await loginPage.clickNext();
            await expect(loginPage.txtPassword, 'password field should stay hidden for an empty identifier').toBeHidden();
        });

        test('TC_03 - Valid phone then empty password then click Login @regression @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.validPhone);
            await loginPage.clickNext();
            await loginPage.txtPassword.fill(config.user.emptyString);
            await loginPage.btnLogin.click();
            await expect(page, 'user should not reach the dashboard with an empty password').not.toHaveURL('/dashboard');
        });

        test('TC_04 - Valid email then empty password then click Login @regression @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.validEmail);
            await loginPage.clickNext();
            await loginPage.txtPassword.fill(config.user.emptyString);
            await loginPage.btnLogin.click();
            await expect(page, 'user should not reach the dashboard with an empty password').not.toHaveURL('/dashboard');
        });

        test('TC_05 - Invalid email format shows format error @regression @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.invalidEmailFormat);
            await loginPage.clickNext();
            await expect(page.getByText('identifier must be a valid email address or a phone number with exactly 11 digits')).toBeVisible();
        });

        test('TC_06 - Invalid phone too short does not show password field @regression @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.invalidPhone);
            await loginPage.clickNext();
            await expect(loginPage.txtPassword, 'password field should stay hidden for a malformed phone number').toBeHidden();
        });

        test('TC_07 - Wrong phone shows please check your email/phone error @regression @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.wrongPhone);
            await loginPage.clickNext();
            await expect(page.getByText('Please check your email/phone and try again')).toBeVisible();
        });

        test('TC_08 - Wrong email shows please check your email/phone error @regression @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.wrongEmail);
            await loginPage.clickNext();
            await expect(page.getByText('Please check your email/phone and try again')).toBeVisible();
        });

        test('TC_09 - Valid phone then wrong password shows authentication failed error @regression @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.validPhone);
            await loginPage.clickNext();
            await loginPage.txtPassword.fill(config.user.wrongPassword);
            await loginPage.btnLogin.click();
            await expect(page.getByText('Authentication failed. Please try again.')).toBeVisible();
        });

        test('TC_10 - Valid email then wrong password shows authentication failed error @regression @login', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill(config.user.validEmail);
            await loginPage.clickNext();
            await loginPage.txtPassword.fill(config.user.wrongPassword);
            await loginPage.btnLogin.click();
            await expect(page.getByText('Authentication failed. Please try again.')).toBeVisible();
        });
    });

    test.describe('Security', () => {
        test('TC_11 - SQL injection attempt in identifier field is rejected as an invalid format @regression @login @security', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill("admin' OR '1'='1");
            await loginPage.clickNext();
            // App blocks this client-side with no visible error and never calls the login API,
            // so the only observable signal is that the password step never appears.
            await expect(loginPage.txtPassword, 'password field should stay hidden for a SQL-injection-style identifier').toBeHidden();
        });

        test('TC_12 - XSS attempt in identifier field is rejected as an invalid format @regression @login @security', async ({ page }) => {
            await page.goto('/login');
            const loginPage = new LoginPage(page);
            await loginPage.txtEmailPhone.fill('<script>alert("XSS")</script>');
            await loginPage.clickNext();
            // Same silent client-side rejection as TC_11 — no error text is rendered.
            await expect(loginPage.txtPassword, 'password field should stay hidden for an XSS-style identifier').toBeHidden();
        });
    });
});
