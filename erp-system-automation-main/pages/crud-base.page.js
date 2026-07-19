import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';
import { waitForRow, triggerRowAction } from './components/data-table.component.js';
import { pickDateRange, pickRandomDateRange } from './components/date-filter.component.js';
import { TIMEOUTS } from '../utils/constants.js';

/**
 * Shared page object for every CRUD/management module (Units, Warehouses,
 * Suppliers, Clients, Beneficiary Accounts, ...). They all share the same
 * shell: sidebar navigation, data table with add/search/refresh/date-filter,
 * modal form with Save/Update, row actions (view/edit/delete), status
 * toggle, and the copy-the-code delete confirmation.
 *
 * Subclasses only declare what differs per module:
 *  - navigation + form-open locators via the constructor config
 *  - their form fields via `this.formFields` (see fillForm)
 *  - optional pre-save steps via `beforeSaveNewEntity` (map picker, ...)
 */
export class BaseCRUDPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {Object} config
   * @param {string} config.entityName      Human name used in logs/assertions (e.g. "Unit")
   * @param {Object} config.nav             Sidebar navigation to the module
   * @param {string} config.nav.menuTestId    data-testid of the top-level sidebar menu
   * @param {string} config.nav.submenuTestId data-testid of the sidebar submenu entry
   * @param {string} [config.nav.linkName]    Accessible name of a third-level module link,
   *                                          when the submenu opens a listing page instead of
   *                                          the module itself (e.g. "Units Units")
   * @param {string} config.formReadyTestId  data-testid of a mandatory form input — doubles
   *                                          as the "form is open" signal
   * @param {string} [config.saveTestId]     data-testid of the save/submit button when the
   *                                          module doesn't use the default "Save" button text
   */
  constructor(page, { entityName, nav, formReadyTestId, saveTestId }) {
    super(page);
    this.entityName = entityName;

    // Navigation
    this.sidebarMenu = page.getByTestId(nav.menuTestId);
    this.sidebarSubmenu = page.getByTestId(nav.submenuTestId);
    this.moduleLink = nav.linkName ? page.getByRole('link', { name: nav.linkName }) : null;
    this.dismissBtn = page.getByRole('button', { name: 'Dismiss' });

    // Table
    this.addBtn = page.getByTestId('table-add');
    this.tableSearch = page.getByTestId('table-search');
    this.tableRefreshBtn = page.getByTestId('table-refresh');
    this.selectDateBtn = page.getByRole('button', { name: 'Select Date' });

    // Form / modal
    this.formReadyField = page.getByTestId(formReadyTestId);
    this.closeModalBtn = page.getByTestId('modal-footer-close');
    this.saveBtn = saveTestId
      ? page.getByTestId(saveTestId)
      : page.locator('button').filter({ hasText: 'Save' });
    this.updateBtn = saveTestId
      ? page.getByTestId(saveTestId)
      : page.locator('button').filter({ hasText: 'Update' });

    // Validation / duplicate-name error (same copy across modules)
    this.duplicateNameError = page.getByText('The name has already been taken');

    // Bulk delete — the toolbar delete button exposes no test id or unique
    // accessible name ("Button with icon"), hence the positional locator.
    // TODO: replace once the app ships a data-testid for it.
    this.bulkDeleteBtn = page.getByRole('button', { name: 'Button with icon' }).nth(1);
    this.bulkDeleteSuccessAlert = page.getByText('All Selected Item Deleted');

    /**
     * Per-module form-field registry consumed by fillForm. Subclasses assign:
     *   this.formFields.name = { locator: this.txtName, label: 'Unit Name' }
     * A field may declare a custom `fill` handler instead of a locator, for
     * non-text inputs (dropdown pickers, toggles, ...).
     * @type {Record<string, { locator?: import('@playwright/test').Locator, label: string, fill?: (value: any) => Promise<void> }>}
     */
    this.formFields = {};
  }

  /**
   * Navigate: sidebar menu > submenu (> module link when the submenu opens
   * a listing page). The onboarding "Dismiss" popup does not always appear,
   * so it is dismissed best-effort before clicking the module link.
   */
  async navigateToModule() {
    await this.clickElement(this.sidebarMenu, `${this.entityName} sidebar menu`);
    await this.clickElement(this.sidebarSubmenu, `${this.entityName} sidebar submenu`);
    if (this.moduleLink) {
      await this.dismissPopupIfPresent();
      await this.clickElement(this.moduleLink, `${this.entityName}s link`);
    }
    await expect(this.addBtn, `${this.entityName}s table should load`).toBeVisible({ timeout: TIMEOUTS.NAVIGATION });
  }

  /** Best-effort dismissal of the intermittent onboarding popup. */
  async dismissPopupIfPresent() {
    if (await this.isElementVisible(this.dismissBtn, 2000)) {
      await this.dismissBtn.click();
      this.logger.info('✓ Dismissed onboarding popup');
    }
  }

  async openAddModal() {
    await this.clickElement(this.addBtn, `Add ${this.entityName.toLowerCase()} button`);
    await expect(this.formReadyField, `${this.entityName} form should open`).toBeVisible({ timeout: TIMEOUTS.LONG });
  }

  /**
   * Fill only the fields present in `data`, using the module's formFields
   * registry. Unknown keys (e.g. factory extras) are ignored so partial
   * fills like `{ name: '...' }` stay valid. Fields are filled in the
   * order the keys appear in `data`.
   * @param {Record<string, any>} data
   */
  async fillForm(data) {
    for (const [key, value] of Object.entries(data)) {
      const field = this.formFields[key];
      if (!field || value === undefined) continue;
      if (field.fill) {
        await field.fill(value);
        continue;
      }
      await this.clearAndFillInput(field.locator, value, field.label);
    }
  }

  async save() {
    await expect(this.saveBtn, 'Save button should become enabled').toBeEnabled({ timeout: TIMEOUTS.SHORT });
    await this.saveBtn.click();
  }

  async update() {
    await expect(this.updateBtn, 'Update button should become enabled').toBeEnabled({ timeout: TIMEOUTS.NAVIGATION });
    await this.updateBtn.click();
  }

  /**
   * Module-specific steps that must run between fillForm and save when
   * creating an entity (map location picker, mandatory dropdowns, ...).
   * Default: nothing.
   */
  async beforeSaveNewEntity() {}

  /**
   * Create an entity through the UI and assert the success toast.
   * Shared setup step for edit/delete/list specs that need an existing,
   * uniquely-named row to act on (keeps tests independent and parallel-safe).
   * @param {Record<string, any>} data
   */
  async createEntity(data) {
    await this.openAddModal();
    await this.fillForm(data);
    await this.beforeSaveNewEntity();
    await this.save();
    await this.expectSuccessAlert('saved');
  }

  /** Refresh the table and wait for the refresh control to settle. */
  async refreshTable() {
    await this.clickElement(this.tableRefreshBtn, 'Table refresh button');
    await expect(this.tableRefreshBtn).toBeEnabled({ timeout: TIMEOUTS.MEDIUM });
  }

  /** Search the module table (reuses the shared table-search helper). */
  async searchRow(keyword) {
    const search = await this.searchInTable(keyword);
    await search.press('Enter');
  }

  /**
   * Apply the given "Select Date" filter option (shared date-filter component).
   * @param {string} optionName
   */
  async selectDateRange(optionName) {
    await pickDateRange(this.page, optionName);
    this.logger.success(`Applied date filter: ${optionName}`);
  }

  /** Apply a random date-range option. @returns {Promise<string>} the option applied */
  async selectRandomDateRange() {
    const optionName = await pickRandomDateRange(this.page);
    this.logger.success(`Applied date filter: ${optionName}`);
    return optionName;
  }

  /**
   * Open the View modal for the row matching `name`, verify it opened,
   * then close it.
   */
  async viewRow(name) {
    const row = await waitForRow(this.page, name, TIMEOUTS.EXTRA_LONG);
    await triggerRowAction(row, 'view');
    await expect(this.closeModalBtn, 'View modal should open').toBeVisible({ timeout: TIMEOUTS.LONG });
    await this.closeModalBtn.click();
    await expect(this.closeModalBtn).toBeHidden({ timeout: TIMEOUTS.MEDIUM });
  }

  /** Open the Edit form for the row matching `name`. */
  async openEditForm(name) {
    await this.dismissSuccessAlert();
    const row = await waitForRow(this.page, name, TIMEOUTS.EXTRA_LONG);
    await triggerRowAction(row, 'edit');
    await expect(this.formReadyField, 'Edit form should open').toBeVisible({ timeout: TIMEOUTS.NAVIGATION });
  }

  /**
   * Toggle the status switch on the row matching `name`.
   * The switch renders as an icon inside `.form-switch`; scoping to the row
   * avoids a fragile page-wide `tr .form-switch i` sweep.
   */
  async toggleRowStatus(name) {
    await this.dismissSuccessAlert();
    const row = await waitForRow(this.page, name, TIMEOUTS.EXTRA_LONG);
    const statusToggle = row.locator('.form-switch i').first();
    await expect(statusToggle, 'Status toggle should be visible').toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(statusToggle, 'Status toggle should be enabled').toBeEnabled({ timeout: TIMEOUTS.MEDIUM });
    await statusToggle.click();
    this.logger.info(`✓ Toggled status for ${this.entityName.toLowerCase()}: ${name}`);
  }

  /**
   * Delete the row matching `name` via the row-action menu using the
   * standard copy-the-code confirmation flow shared across modules.
   */
  async deleteRow(name) {
    await this.dismissSuccessAlert();
    const row = await waitForRow(this.page, name, TIMEOUTS.EXTRA_LONG);
    await triggerRowAction(row, 'delete');
    await this.confirmDeleteWithCode();
  }

  /**
   * Delete the row matching `name` via checkbox selection + the bulk delete
   * toolbar button. Reads the confirmation code from the modal input
   * (BasePage.confirmDeleteWithCode) instead of a flaky clipboard read,
   * which needs browser permissions.
   */
  async bulkDeleteRow(name) {
    await this.dismissSuccessAlert();
    const row = await waitForRow(this.page, name, TIMEOUTS.EXTRA_LONG);
    await row.getByRole('gridcell', { name: '✓' }).click();
    await this.clickElement(this.bulkDeleteBtn, 'Bulk delete button');
    await this.confirmDeleteWithCode();
  }
}

export default BaseCRUDPage;
