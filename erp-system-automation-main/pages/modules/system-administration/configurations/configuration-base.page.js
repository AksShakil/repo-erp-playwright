import { expect } from '@playwright/test';
import { BasePage } from '../../../base.page.js';
import { TIMEOUTS } from '../../../../utils/constants.js';

/**
 * Shared page object for the "System Administration > Configurations"
 * settings modules (Module Settings, General Settings, ...). These are
 * settings forms — not CRUD tables — sharing sidebar navigation, a
 * `save` button, and a loader overlay that blocks interaction while
 * settings persist.
 *
 * Subclasses declare their sidebar link + URL via the constructor config
 * and add their own form fields/actions.
 */
export class ConfigurationPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {Object} config
   * @param {string} config.entityName Human name used in logs (e.g. "Module Settings")
   * @param {string} config.linkName   Accessible name of the sidebar link
   * @param {string} config.urlPath    URL fragment of the module (e.g. "/configurations/module-settings")
   */
  constructor(page, { entityName, linkName, urlPath }) {
    super(page);
    this.entityName = entityName;
    this.urlPath = urlPath;

    // Navigation
    this.sidebarSystemAdministration = page.getByTestId('sidebar-menu-system-administration');
    this.sidebarConfigurations = page.getByTestId('sidebar-submenu-configurations');
    this.moduleLink = page.getByRole('link', { name: linkName });

    // Shared shell
    this.saveBtn = page.getByTestId('save');
    this.loaderOverlay = page.locator('.loader-overlay');
  }

  /** Navigate: System Administration > Configurations > <module>. */
  async navigateToModule() {
    await this.clickElement(this.sidebarSystemAdministration, 'System Administration menu');
    await this.clickElement(this.sidebarConfigurations, 'Configurations submenu');
    await this.clickElement(this.moduleLink, `${this.entityName} link`);
    await expect(this.page, `${this.entityName} page should load`).toHaveURL(new RegExp(this.urlPath));
    await this.waitForLoaderGone();
  }

  /**
   * Wait for the loader overlay to disappear before the next interaction.
   * Best-effort — some actions never show it.
   */
  async waitForLoaderGone() {
    await this.loaderOverlay
      .waitFor({ state: 'hidden', timeout: TIMEOUTS.FORM_SUBMISSION })
      .catch(() => {});
  }

  /** Save the settings form once the loader clears and the button enables. */
  async saveSettings() {
    await this.waitForLoaderGone();
    await expect(this.saveBtn, 'Save button should become enabled').toBeEnabled({ timeout: TIMEOUTS.MEDIUM });
    await this.saveBtn.click();
  }
}

export default ConfigurationPage;
