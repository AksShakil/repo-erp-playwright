import { expect } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { ManagementPage } from '../management-base.page.js';
import { TIMEOUTS } from '../../../../../utils/constants.js';

/**
 * Beneficiary Accounts module — a Managements CRUD table whose form adds
 * user / account-type / bank dropdowns on top of the shared shell.
 */
export class BeneficiaryAccountPage extends ManagementPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Beneficiary Account',
      linkName: 'Beneficiary Accounts',
      nameFieldTestId: 'account-name',
    });

    // Form fields
    this.txtAccountNumber = page.getByTestId('account-number');

    // Dropdown triggers
    this.selectUserTrigger = page.getByText('Select User', { exact: true });
    this.selectAccountTypeTrigger = page.getByText('Select Account Type', { exact: true });
    this.selectBankTrigger = page.getByText('Select Bank Name', { exact: true });

    // Duplicate-account-number error (module-specific copy)
    this.duplicateAccountNumberError = page.getByText('The account number has already been taken');

    // Registry consumed by ManagementPage.fillForm
    // (`name` is pre-registered by the base class)
    this.formFields.name.label = 'Account Name';
    this.formFields.accountNumber = { locator: this.txtAccountNumber, label: 'Account Number' };
  }

  /**
   * User and account-type/bank dropdowns must be chosen before a new
   * account can be saved.
   */
  async beforeSaveNewEntity() {
    await this.selectRandomUser();
    await this.selectBankAccountType();
  }

  /**
   * Open the "Select User" dropdown and pick a random user option.
   * User options carry a "(<phone>)" suffix — that pattern identifies the
   * option elements inside the listbox.
   * @returns {Promise<string>} the selected user's text
   */
  async selectRandomUser() {
    return this.#pickRandomListboxOption(this.selectUserTrigger, /\(\d+\)/, 'User');
  }

  /**
   * Set Account Type to "Bank", then pick a random bank from the
   * "Select Bank Name" dropdown. Options are scoped to the open listbox —
   * bank names also appear in the background table, so a page-wide text
   * match would be ambiguous.
   * @returns {Promise<string>} the selected bank's name
   */
  async selectBankAccountType() {
    await this.clickElement(this.selectAccountTypeTrigger, 'Account Type dropdown');
    await this.clickElement(
      this.page.locator('label').filter({ hasText: /^Bank$/ }),
      'Account type: Bank'
    );
    return this.#pickRandomListboxOption(this.selectBankTrigger, 'p.text-truncate', 'Bank');
  }

  /**
   * Open a dropdown trigger and pick a random option from the resulting
   * listbox. `optionMatcher` is either a CSS selector for the option
   * elements or a RegExp their text must match.
   * @param {import('@playwright/test').Locator} trigger
   * @param {string|RegExp} optionMatcher
   * @param {string} dropdownName
   * @returns {Promise<string>}
   */
  async #pickRandomListboxOption(trigger, optionMatcher, dropdownName) {
    await this.clickElement(trigger, `${dropdownName} dropdown`);

    const listbox = this.page.getByRole('listbox');
    await expect(listbox, `${dropdownName} listbox should open`).toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    const options =
      optionMatcher instanceof RegExp
        ? listbox.locator('*').filter({ hasText: optionMatcher })
        : listbox.locator(optionMatcher);
    await expect(options.first(), `${dropdownName} options should load`).toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    // Dedupe text contents (nested elements repeat the same text) and pick
    // one, then click the exact match scoped to the listbox.
    const texts = await options.allTextContents();
    const uniqueOptions = [...new Set(texts.map((t) => t.trim()).filter(Boolean))];
    const picked = faker.helpers.arrayElement(uniqueOptions);

    await listbox.getByText(picked, { exact: true }).first().click();
    this.logger.info(`✓ Selected ${dropdownName}: ${picked}`);
    return picked;
  }
}

export default BeneficiaryAccountPage;
