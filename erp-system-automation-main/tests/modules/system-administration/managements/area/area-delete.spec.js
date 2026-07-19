import { test, expect } from '../../../../../utils/fixtures.js';
import { generateAreaData } from '../../../../../test-data/factories/area.factory.js';

test.describe('Area management — Delete', () => {

  test('TC_01 - Delete a created area via row action with confirmation code @smoke @area', async ({ page, areaPage }) => {
    const area = generateAreaData();
    await areaPage.createEntity(area);

    // Delete the row this test created (deterministic, parallel-safe)
    await areaPage.searchRow(area.name);
    await areaPage.deleteRow(area.name);
    await expect(areaPage.successDeletedAlert).toBeVisible();

    // Verify the row is gone from the list
    await areaPage.dismissSuccessAlert('deleted');
    await areaPage.searchRow(area.name);
    await expect(page.getByRole('row', { name: area.name })).toBeHidden();
  });

  test('TC_02 - Delete a created area via checkbox selection (bulk delete) @regression @area', async ({ page, areaPage }) => {
    const area = generateAreaData();
    await areaPage.createEntity(area);

    await areaPage.searchRow(area.name);
    await areaPage.bulkDeleteRow(area.name);
    await expect(areaPage.bulkDeleteSuccessAlert).toBeVisible();

    await areaPage.searchRow(area.name);
    await expect(page.getByRole('row', { name: area.name })).toBeHidden();
  });

});
