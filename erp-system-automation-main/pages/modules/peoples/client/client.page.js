import { PeoplesPage } from '../peoples-base.page.js';

/**
 * Clients module — everything table/modal/CRUD/upload related lives in the
 * shared PeoplesPage/BaseCRUDPage; only the client-specific form fields and
 * the party-type/area dropdowns are declared here.
 */
export class ClientPage extends PeoplesPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Client',
      submenuTestId: 'sidebar-submenu-clients',
      formReadyTestId: 'first_name',
      saveTestId: 'submit',
    });

    // Form fields
    this.txtFirstName = this.formReadyField;
    this.txtLastName = page.getByTestId('last_name');
    this.txtPhone = page.getByTestId('phone');
    this.txtEmail = page.getByTestId('email');
    this.txtPreviousAmountDue = page.getByTestId('opening_balance');
    this.txtCreditDueLimit = page.getByTestId('credit_due_limit');
    this.txtAddress = page.getByTestId('address');

    // File uploads
    this.avatarInput = page.getByTestId('photo');
    this.attachmentInput = page.getByTestId('attachments');

    // Dropdowns
    this.partyTypeDropdown = page.getByText('Select Party Type');
    this.areaDropdown = page.getByTestId('area_id');

    // Adjust Due trigger (row action)
    this.adjustDueBtn = page.getByTestId('adjust-due');

    // Custom alerts (others inherited from BasePage)
    this.clientHasDueAlert = page.getByRole('listitem').filter({ hasText: 'Client has due. You can not' });

    // Registry consumed by BaseCRUDPage.fillForm. The dropdown pickers are
    // registered as custom `fill` handlers so specs can opt in with
    // `{ selectPartyType: true, selectArea: true }` mid-form.
    this.formFields.firstName = { locator: this.txtFirstName, label: 'First Name' };
    this.formFields.lastName = { locator: this.txtLastName, label: 'Last Name' };
    this.formFields.phone = { locator: this.txtPhone, label: 'Phone' };
    this.formFields.email = { locator: this.txtEmail, label: 'Email' };
    this.formFields.selectPartyType = { label: 'Party Type', fill: (v) => (v ? this.selectPartyType() : Promise.resolve()) };
    this.formFields.selectArea = { label: 'Area', fill: (v) => (v ? this.selectArea() : Promise.resolve()) };
    this.formFields.previousAmountDue = { locator: this.txtPreviousAmountDue, label: 'Previous Amount Due' };
    this.formFields.creditDueLimit = { locator: this.txtCreditDueLimit, label: 'Credit Due Limit' };
    this.formFields.address = { locator: this.txtAddress, label: 'Address' };
  }

  async selectPartyType() {
    // Optional field (no required marker in the form) — skip if none seeded
    const option = await this.selectRandomDropdownOption(this.partyTypeDropdown, 'Party type', { required: false });
    if (!option) return;
    await option.click();
  }

  async selectArea() {
    // Optional field (no required marker in the form) — skip if none seeded
    const option = await this.selectRandomDropdownOption(this.areaDropdown, 'Area', { required: false });
    if (!option) return;
    await option.click();
  }

  async changePartyType() {
    const option = await this.selectRandomDropdownOption(this.page.getByTestId('party_type_id'), 'Party type', {
      required: false,
    });
    if (!option) return;
    await option.click();
  }

  async changeArea() {
    const option = await this.selectRandomDropdownOption(this.areaDropdown, 'Area', { required: false });
    if (!option) return;
    await option.click();
  }
}

export default ClientPage;
