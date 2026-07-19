import { ManagementPage } from '../management-base.page.js';
import { clickRandomMapLocation } from '../../../../components/map.component.js';

/**
 * Warehouses module — everything table/modal/CRUD related lives in the
 * shared ManagementPage; only the warehouse-specific form fields and the
 * map location picker are declared here.
 */
export class WarehousePage extends ManagementPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Warehouse',
      linkName: 'Warehouses Warehouses',
      nameFieldTestId: 'warehouse-name',
    });

    // Form fields
    this.txtEmail = page.getByTestId('email');
    this.txtPhone = page.getByTestId('phone');
    this.map = page.locator('#map');

    // Registry consumed by ManagementPage.fillForm
    // (`name` is pre-registered by the base class)
    this.formFields.email = { locator: this.txtEmail, label: 'Email' };
    this.formFields.phone = { locator: this.txtPhone, label: 'Phone' };
  }

  /** Pick a warehouse location by clicking a random point inside the map. */
  async selectRandomMapLocation() {
    await clickRandomMapLocation(this.page, { logger: this.logger });
  }

  /** The map location must be picked before a new warehouse can be saved. */
  async beforeSaveNewEntity() {
    await this.selectRandomMapLocation();
  }
}

export default WarehousePage;
