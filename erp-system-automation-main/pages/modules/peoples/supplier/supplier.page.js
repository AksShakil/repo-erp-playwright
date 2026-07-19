import { PeoplesPage } from '../peoples-base.page.js';

/**
 * Suppliers module — everything table/modal/CRUD/upload related lives in
 * the shared PeoplesPage/BaseCRUDPage; only the supplier-specific form
 * fields are declared here.
 */
export class SupplierPage extends PeoplesPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Supplier',
      submenuTestId: 'sidebar-submenu-suppliers',
      formReadyTestId: 'first-name',
    });

    // Form fields
    this.txtFirstName = this.formReadyField;
    this.txtLastName = page.getByTestId('last-name');
    this.txtPhone = page.getByTestId('phone');
    this.txtEmail = page.getByTestId('email');
    this.txtPreviousAmountDue = page.getByTestId('previous-amount-due');
    this.txtAddress = page.getByTestId('address');

    // File uploads — the supplier form exposes no test ids on its inputs
    this.avatarInput = page.locator('input[type="file"]').first();
    this.attachmentInput = page.locator('input[type="file"]').last();

    // Adjust Previous Due trigger (row action)
    this.adjustPrevDueBtn = page.getByTestId('adjust-prev-due');

    // Registry consumed by BaseCRUDPage.fillForm
    this.formFields.firstName = { locator: this.txtFirstName, label: 'First Name' };
    this.formFields.lastName = { locator: this.txtLastName, label: 'Last Name' };
    this.formFields.phone = { locator: this.txtPhone, label: 'Phone' };
    this.formFields.email = { locator: this.txtEmail, label: 'Email' };
    this.formFields.previousAmountDue = { locator: this.txtPreviousAmountDue, label: 'Previous Amount Due' };
    this.formFields.address = { locator: this.txtAddress, label: 'Address' };
  }
}

export default SupplierPage;
