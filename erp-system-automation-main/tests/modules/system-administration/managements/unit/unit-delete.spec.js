import { test, expect } from '../../../../../utils/fixtures.js';
import { generateUnitData } from '../../../../../test-data/factories/unit.factory.js';

test.describe('Unit management — Delete', () => {

  test('TC_01 - Delete a created unit via row action with confirmation code @smoke @unit', async ({ page, unitPage }) => {
    const unit = generateUnitData();
    await unitPage.createEntity(unit);

    // Delete the row this test created (deterministic, parallel-safe)
    // using the shared copy-the-code confirmation flow
    await unitPage.searchRow(unit.name);
    await unitPage.deleteRow(unit.name);
    await expect(unitPage.successDeletedAlert).toBeVisible();

    // Verify the row is gone from the list
    await unitPage.dismissSuccessAlert('deleted');
    await unitPage.searchRow(unit.name);
    await expect(page.getByRole('row', { name: unit.name })).toBeHidden();
  });

  test('TC_02 - Delete a created unit via checkbox selection (bulk delete) @regression @unit', async ({ page, unitPage }) => {
    const unit = generateUnitData();
    await unitPage.createEntity(unit);

    await unitPage.searchRow(unit.name);
    await unitPage.bulkDeleteRow(unit.name);
    await expect(unitPage.bulkDeleteSuccessAlert).toBeVisible();

    // Verify the row is gone from the list
    await unitPage.searchRow(unit.name);
    await expect(page.getByRole('row', { name: unit.name })).toBeHidden();
  });

});
