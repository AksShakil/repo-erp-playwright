import { BasePage } from '../../base.page.js';

export class LoginPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);

    this.txtEmailPhone = page.getByPlaceholder('Email or phone');
    this.btnNext = page.getByRole('button', { name: 'Next' });
    this.txtPassword = page.getByPlaceholder('Password');
    this.btnLogin = page.getByRole('button', { name: 'Login' });
  }

  /**
   * Submit the identifier (the "Next" step). This tenant's
   * `/api/login/new` endpoint throttles rapid repeats with a
   * "Too Many Requests" response instead of advancing to the password
   * step, which makes any back-to-back login test flaky. Retry the same
   * identifier with backoff until the request is accepted — or until the
   * API isn't called at all (e.g. a client-side format rejection), in
   * which case there is nothing to retry.
   */
  async clickNext() {
    for (let attempt = 1; attempt <= 6; attempt++) {
      const respPromise = this.page
        .waitForResponse((r) => r.url().includes('/api/login/new'), { timeout: 8000 })
        .catch(() => null);
      await this.clickElement(this.btnNext, 'Next');
      const resp = await respPromise;
      if (!resp) return; // API never called — nothing to retry
      const body = await resp.text().catch(() => '');
      if (!/too many requests/i.test(body)) return;
      this.logger.warning(`Login rate-limited (attempt ${attempt}/6) — backing off`);
      await this.page.waitForTimeout(2500 * attempt);
    }
  }

  async doLogin(identifier, password) {
    await this.page.goto('/login');
    await this.fillInput(this.txtEmailPhone, identifier, 'Email/Phone');
    await this.clickNext();
    await this.fillInput(this.txtPassword, password, 'Password');
    await this.clickElement(this.btnLogin, 'Login');
  }
}

export default LoginPage;
