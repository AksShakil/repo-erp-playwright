import { PeoplesPage } from '../peoples-base.page.js';

/**
 * Buyers module — everything table/modal/CRUD related lives in the
 * shared PeoplesPage; only the buyer-specific form fields are
 * declared here.
 */
export class BuyerPage extends PeoplesPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Buyer',
      submenuTestId: 'sidebar-submenu-buyers',
      formReadyTestId: 'first-name',
    });

    // Form fields — TODO: confirm these test-ids match the real form
    this.txtFirstName = page.getByTestId('first-name');
    this.txtLastName = page.getByTestId('last-name');
    this.txtEmail = page.getByTestId('email');
    this.txtPhone = page.getByTestId('phone');
    this.txtAddress = page.getByTestId('address'); // textarea

    // Registry consumed by BaseCRUDPage.fillForm
    this.formFields.firstName = { locator: this.txtFirstName, label: 'First Name' };
    this.formFields.lastName = { locator: this.txtLastName, label: 'Last Name' };
    this.formFields.email = { locator: this.txtEmail, label: 'Email' };
    this.formFields.phone = { locator: this.txtPhone, label: 'Phone' };
    this.formFields.address = { locator: this.txtAddress, label: 'Address' };
  }
}

export default BuyerPage;
