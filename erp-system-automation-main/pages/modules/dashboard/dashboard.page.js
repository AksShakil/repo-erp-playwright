import { BasePage } from '../../base.page.js';

export class DashboardPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);

    this.modalCloseBtn = page.getByTestId('modal-close-btn');
    this.welcomeHeading = page.getByRole('heading', { name: 'Welcome' });
    this.warehouseSelect = page.getByText('Primary Warehouse');
    this.leaveBtn = page.locator('button').filter({ hasText: 'Leave' });
    this.themeToggle = page.getByTestId('navbar-theme-toggle');
    this.profileBtn = page.getByTestId('navbar-profile');
    this.logoutBtn = page.locator('.header-actions > .logout-icon > path');
    this.logoutConfirm = page.getByTestId('logout-confirm');
  }

  /**
   * Switch the active warehouse to the given name (e.g. "Test", "Dhanmondi").
   * sale.spec.js previously re-implemented this inline instead of using
   * DashboardPage — it now calls this instead.
   * @param {string} name
   */
  async switchWarehouseTo(name) {
    await this.clickElement(this.warehouseSelect, 'Warehouse selector');
    const option = this.page.getByRole('option', { name }).locator('label');
    await this.clickElement(option, `${name} warehouse option`);
    await this.clickElement(this.leaveBtn, 'Leave confirmation');
  }

  async toggleTheme() {
    await this.clickElement(this.themeToggle, 'Theme toggle');
  }

  async logout() {
    await this.clickElement(this.profileBtn, 'Profile menu');
    await this.clickElement(this.logoutBtn, 'Logout');
    await this.clickElement(this.logoutConfirm, 'Logout confirmation');
  }
}

export default DashboardPage;
