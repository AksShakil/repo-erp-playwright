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

test.describe('Warehouse management — Edit', () => {

  test('TC_01 - Edit a created warehouse and verify the updated name in the table @smoke @warehouse', async ({ page, warehousePage }) => {
    const warehouse = generateWarehouseData();
    const updated = generateWarehouseData();
    await warehousePage.createEntity(warehouse);

    // Target the row we just created (deterministic, parallel-safe) instead
    // of mutating a random pre-existing row
    await warehousePage.searchRow(warehouse.name);
    await warehousePage.openEditForm(warehouse.name);
    await warehousePage.fillForm({ name: updated.name });
    await warehousePage.update();
    await expect(warehousePage.successUpdatedAlert).toBeVisible();

    // Verify the rename is reflected in the list
    await warehousePage.dismissSuccessAlert('updated');
    await warehousePage.searchRow(updated.name);
    await expect(page.getByRole('row', { name: updated.name }).first()).toBeVisible();

    lastFilledData = { ...warehouse, name: updated.name };
  });

});
