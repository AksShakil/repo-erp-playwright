import { test, expect } from '../../../../../utils/fixtures.js';
import { generateWarehouseData } from '../../../../../test-data/factories/warehouse.factory.js';

test.describe('Warehouse management — Delete', () => {

  test('TC_01 - Delete a created warehouse with confirmation code and verify removal @smoke @warehouse', async ({ page, warehousePage }) => {
    const warehouse = generateWarehouseData();
    await warehousePage.createEntity(warehouse);

    // Delete the row this test created (deterministic, parallel-safe)
    // using the shared copy-the-code confirmation flow
    await warehousePage.searchRow(warehouse.name);
    await warehousePage.deleteRow(warehouse.name);
    await expect(warehousePage.successDeletedAlert).toBeVisible();

    // Verify the row is gone from the list
    await warehousePage.dismissSuccessAlert('deleted');
    await warehousePage.searchRow(warehouse.name);
    await expect(page.getByRole('row', { name: warehouse.name })).toBeHidden();
  });

});
