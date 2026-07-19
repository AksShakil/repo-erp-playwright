import { expect } from '@playwright/test';
import { ManagementPage } from '../management-base.page.js';
import { waitForRow, triggerRowAction } from '../../../../components/data-table.component.js';
import { TIMEOUTS } from '../../../../../utils/constants.js';

/**
 * Banks module — a Managements CRUD table whose form adds a mandatory
 * "Type" picker (Bank / Wallet) on top of the shared name field. Everything
 * else (search, delete, date filter) is inherited from ManagementPage.
 *
 * The type is registered as a form field with a custom `fill` handler so the
 * shared createEntity/fillForm flow drives it: `generateBankData()` yields
 * `{ type, name }` and the type is picked before the name is typed.
 */
export class BankPage extends ManagementPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Bank',
      linkName: 'Banks Banks',
      nameFieldTestId: 'bank-name',
    });

    // Edit form exposes the current type via this test id (the add form uses
    // the "Select Type" placeholder trigger instead).
    this.typeSelect = page.getByTestId('type');

    // Registry consumed by ManagementPage.fillForm. Type is filled via a
    // custom handler; `name` is pre-registered by the base class.
    this.formFields.type = { label: 'Type', fill: (value) => this.selectType(value) };
  }

  /**
   * Open the "Select Type" picker on the add form and choose Bank / Wallet.
   * The option renders as a `<label>` inside the dropdown; anchored-regex
   * matching keeps "Bank" from also matching "Bank Name".
   * @param {'Bank'|'Wallet'} type
   */
  async selectType(type) {
    await this.clickElement(this.page.getByText('Select Type'), 'Type dropdown');
    await this.clickElement(
      this.page.locator('label').filter({ hasText: new RegExp(`^${type}$`) }),
      `Type option: ${type}`
    );
  }

  /**
   * Change the account type of an existing row through the edit form.
   * @param {string} name
   * @param {'Bank'|'Wallet'} newType
   */
  async editType(name, newType) {
    await this.openEditForm(name);
    await this.clickElement(this.typeSelect, 'Type dropdown (edit)');
    await this.clickElement(
      this.page.locator('label').filter({ hasText: new RegExp(`^${newType}$`) }),
      `Type option: ${newType}`
    );
    await this.update();
  }

  /**
   * Open the View modal for the row matching `name` and verify the details
   * modal shows the bank name, then close it.
   * @param {string} name
   */
  async viewDetails(name) {
    const row = await waitForRow(this.page, name, TIMEOUTS.EXTRA_LONG);
    await triggerRowAction(row, 'view');
    await expect(this.closeModalBtn, 'View modal should open').toBeVisible({ timeout: TIMEOUTS.LONG });
    await expect(this.page.getByText(name).first()).toBeVisible();
    await this.closeModalBtn.click();
    await expect(this.closeModalBtn).toBeHidden({ timeout: TIMEOUTS.MEDIUM });
  }
}

export default BankPage;
