import { test, expect } from '../../../../../utils/fixtures.js';
import { generateWarehouseData, saveWarehouse } from '../../../../../test-data/factories/warehouse.factory.js';

let lastFilledData = null;

// Automatically persists warehouse data after every passed test
test.afterEach(async ({}, testInfo) => {
  if (testInfo.status === 'passed' && lastFilledData) {
    saveWarehouse(lastFilledData);
    lastFilledData = null;
  }
});

test.describe('Warehouse management — Create', () => {

  test('TC_01 - Open add warehouse modal and cancel without filling anything @regression @warehouse', async ({ warehousePage }) => {
    await warehousePage.openAddModal();
    await warehousePage.closeModalBtn.click();
    await expect(warehousePage.txtName).toBeHidden();
  });

  test('TC_02 - Create warehouse with random data and a random map location @smoke @warehouse', async ({ page, warehousePage }) => {
    const warehouse = generateWarehouseData();

    // createEntity picks the mandatory map location via the page's
    // beforeSaveNewEntity hook
    await warehousePage.createEntity(warehouse);

    // Verify the created warehouse actually appears in the table
    await warehousePage.dismissSuccessAlert('saved');
    await warehousePage.searchRow(warehouse.name);
    await expect(page.getByRole('row', { name: warehouse.name }).first()).toBeVisible();

    lastFilledData = warehouse;
  });

  test('TC_03 - Save button stays disabled until required fields are filled @regression @warehouse', async ({ warehousePage }) => {
    const warehouse = generateWarehouseData();

    await warehousePage.openAddModal();
    // Fill everything except the mandatory warehouse name
    await warehousePage.fillForm({ email: warehouse.email, phone: warehouse.phone });
    await expect(warehousePage.saveBtn, 'Save must be disabled without a warehouse name').toBeDisabled();
  });

});
