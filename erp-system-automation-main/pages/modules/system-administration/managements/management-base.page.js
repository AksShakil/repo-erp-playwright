import { BaseCRUDPage } from '../../../crud-base.page.js';

/**
 * Shared page object for the "System Administration > Managements" CRUD
 * modules (Units, Warehouses, Beneficiary Accounts, ...). All table/modal/
 * CRUD behavior lives in BaseCRUDPage — this class only binds the
 * Managements sidebar navigation and pre-registers the mandatory name field.
 *
 * Subclasses declare their module link + name field via the constructor
 * config and add their extra form fields to `this.formFields`.
 */
export class ManagementPage extends BaseCRUDPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {Object} config
   * @param {string} config.entityName    Human name used in logs/assertions (e.g. "Unit")
   * @param {string} config.linkName      Accessible name of the sidebar link.
   *                                      The link name duplicates the label (icon title + text),
   *                                      e.g. "Units Units".
   * @param {string} config.nameFieldTestId data-testid of the mandatory name input
   *                                      (doubles as the "form is open" signal)
   */
  constructor(page, { entityName, linkName, nameFieldTestId }) {
    super(page, {
      entityName,
      nav: {
        menuTestId: 'sidebar-menu-system-administration',
        submenuTestId: 'sidebar-submenu-managements',
        linkName,
      },
      formReadyTestId: nameFieldTestId,
    });

    // Mandatory name field, pre-registered for fillForm
    this.txtName = this.formReadyField;
    this.formFields.name = { locator: this.txtName, label: `${entityName} Name` };
  }
}

export default ManagementPage;
