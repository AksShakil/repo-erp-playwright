import { ManagementPage } from '../management-base.page.js';

/**
 * Units module — everything table/modal/CRUD related lives in the shared
 * ManagementPage; only the unit-specific form fields are declared here.
 */
export class UnitPage extends ManagementPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Unit',
      linkName: 'Units Units',
      nameFieldTestId: 'unit-name',
    });

    // Form fields
    this.txtCode = page.getByTestId('code');
    this.txtDetails = page.getByTestId('details');

    // Registry consumed by ManagementPage.fillForm
    // (`name` is pre-registered by the base class)
    this.formFields.code = { locator: this.txtCode, label: 'Code' };
    this.formFields.details = { locator: this.txtDetails, label: 'Details' };
  }
}

export default UnitPage;
