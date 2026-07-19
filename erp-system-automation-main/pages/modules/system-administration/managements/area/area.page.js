import { ManagementPage } from '../management-base.page.js';

/**
 * Areas module — a plain Managements CRUD table with a single mandatory
 * "Area Name" field. All table/modal/CRUD behavior (search, edit, delete,
 * status toggle, date filter) is inherited from the shared ManagementPage;
 * only the navigation link and name field are declared here.
 */
export class AreaPage extends ManagementPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Area',
      linkName: 'Areas Areas',
      nameFieldTestId: 'area-name',
    });
    // `name` is pre-registered by ManagementPage — Areas add no extra fields.
  }
}

export default AreaPage;
