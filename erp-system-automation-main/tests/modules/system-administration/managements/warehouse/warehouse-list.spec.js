import { test, expect } from '../../../../../utils/fixtures.js';
import { generateWarehouseData } from '../../../../../test-data/factories/warehouse.factory.js';

test.describe('Warehouse management — List (filter, refresh, search, view)', () => {

  test('TC_01 - Filter warehouses using a randomly selected date range option @regression @warehouse', async ({ warehousePage }) => {
    const selectedOption = await warehousePage.selectRandomDateRange();
    console.log('Selected Date Option:', selectedOption);

    // Table must remain functional after the filter is applied
    await expect(warehousePage.addBtn).toBeVisible();
  });

  test('TC_02 - Refresh the warehouse list successfully @regression @warehouse', async ({ warehousePage }) => {
    await warehousePage.refreshTable();
    await expect(warehousePage.addBtn).toBeVisible();
  });

  test('TC_03 - Search finds a created warehouse and hides it for a non-matching keyword @smoke @warehouse', async ({ page, warehousePage }) => {
    const warehouse = generateWarehouseData();
    await warehousePage.createEntity(warehouse);
    await warehousePage.dismissSuccessAlert('saved');

    // Positive: unique name must surface exactly this row
    await warehousePage.searchRow(warehouse.name);
    await expect(page.getByRole('row', { name: warehouse.name }).first()).toBeVisible();

    // Negative (empty state): a nonsense keyword must not show the row
    await warehousePage.searchRow(`no-match-${Date.now()}`);
    await expect(page.getByRole('row', { name: warehouse.name })).toBeHidden();
  });

  test('TC_04 - View a created warehouse row and close the modal @regression @warehouse', async ({ warehousePage }) => {
    const warehouse = generateWarehouseData();
    await warehousePage.createEntity(warehouse);
    await warehousePage.dismissSuccessAlert('saved');

    await warehousePage.searchRow(warehouse.name);
    await warehousePage.viewRow(warehouse.name);
  });

});
