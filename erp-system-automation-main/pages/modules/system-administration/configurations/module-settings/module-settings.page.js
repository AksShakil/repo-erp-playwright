import { expect } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { ConfigurationPage } from '../configuration-base.page.js';
import { TIMEOUTS } from '../../../../../utils/constants.js';

/**
 * Options of the "select-module" dropdown on the Module Settings page.
 */
export const MODULE_OPTIONS = [
  'Purchase Order',
  'Purchase',
  'Sale Order',
  'Sale',
  'Sidebar Menu',
  'Product',
  'Empty Cylinder Receive',
  'Empty Cylinder Return',
];

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class ModuleSettingsPage extends ConfigurationPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Module Settings',
      linkName: 'Module Settings Module',
      urlPath: '/configurations/module-settings',
    });

    this.selectModuleDropdown = page.getByTestId('select-module');
    // Setting switches render as an icon inside `.form-switch`. Scoping to
    // that class (instead of the raw code's page-wide `i` sweep, which also
    // matched sidebar icons) keeps the index space limited to real toggles;
    // `:visible` skips switches of collapsed/hidden module sections.
    this.visibleToggles = page.locator('.form-switch i:visible');
  }

  /**
   * Pick the given module in the "select-module" dropdown.
   * Options render either as plain text or as a label depending on the
   * module — `.or()` covers both without the raw try/catch fallback.
   * @param {string} moduleName
   */
  async selectModule(moduleName) {
    await this.clickElement(this.selectModuleDropdown, 'Module dropdown');
    const option = this.page
      .getByText(moduleName, { exact: true })
      .or(this.page.locator('label').filter({ hasText: new RegExp(`^${escapeRegex(moduleName)}$`) }))
      .first();
    await this.clickElement(option, `Module option: ${moduleName}`);
    await this.waitForLoaderGone();
  }

  /** Pick a random module option. @returns {Promise<string>} the module selected */
  async selectRandomModule() {
    const moduleName = faker.helpers.arrayElement(MODULE_OPTIONS);
    await this.selectModule(moduleName);
    return moduleName;
  }

  /** Number of visible setting toggles on the current view. */
  async countVisibleToggles() {
    await expect(this.visibleToggles.first(), 'At least one setting toggle should be visible')
      .toBeVisible({ timeout: TIMEOUTS.LONG });
    return this.visibleToggles.count();
  }

  /**
   * Toggle the visible switch at `index`, save, and verify the success
   * toast (dismissed afterwards so consecutive toggles don't collide).
   * @param {number} index
   */
  async toggleAndSave(index) {
    await this.waitForLoaderGone();
    const toggle = this.visibleToggles.nth(index);
    await expect(toggle, `Setting toggle #${index} should be visible`).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await toggle.click();

    await this.saveSettings();
    await this.expectSuccessAlert('saved');
    await this.dismissSuccessAlert('saved');
    this.logger.info(`✓ Toggled and saved setting #${index}`);
  }

  /**
   * Toggle a random visible setting and save.
   * @returns {Promise<number>} the toggled index
   */
  async toggleRandomSettingAndSave() {
    const count = await this.countVisibleToggles();
    const index = faker.number.int({ min: 0, max: count - 1 });
    await this.toggleAndSave(index);
    return index;
  }

  /**
   * Toggle the switch at `index` twice (on/off round trip), saving and
   * verifying after each flip — exercises the update path while restoring
   * the shared tenant to its original state.
   * @param {number} index
   */
  async toggleTwiceAndRestore(index) {
    await this.toggleAndSave(index);
    await this.toggleAndSave(index);
  }
}

export default ModuleSettingsPage;
