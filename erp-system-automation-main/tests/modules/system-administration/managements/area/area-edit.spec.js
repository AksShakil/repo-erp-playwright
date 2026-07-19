import { test, expect } from '../../../../../utils/fixtures.js';
import { generateAreaData, saveArea } from '../../../../../test-data/factories/area.factory.js';

let lastFilledData = null;

// Automatically persists area data after every passed test
test.afterEach(async ({}, testInfo) => {
  if (testInfo.status === 'passed' && lastFilledData) {
    saveArea(lastFilledData);
    lastFilledData = null;
  }
});

test.describe('Area management — Edit', () => {

  test('TC_01 - Edit a created area and verify the updated name in the table @smoke @area', async ({ page, areaPage }) => {
    const area = generateAreaData();
    const updated = generateAreaData();
    await areaPage.createEntity(area);

    // Target the row we just created (deterministic, parallel-safe)
    await areaPage.searchRow(area.name);
    await areaPage.openEditForm(area.name);
    await areaPage.fillForm({ name: updated.name });
    await areaPage.update();
    await expect(areaPage.successUpdatedAlert).toBeVisible();

    // Verify the rename is reflected in the list
    await areaPage.dismissSuccessAlert('updated');
    await areaPage.searchRow(updated.name);
    await expect(page.getByRole('row', { name: updated.name }).first()).toBeVisible();

    lastFilledData = { name: updated.name };
  });

  test('TC_02 - Toggle the status of a created area @regression @area', async ({ areaPage }) => {
    const area = generateAreaData();
    await areaPage.createEntity(area);

    await areaPage.searchRow(area.name);
    await areaPage.toggleRowStatus(area.name);
    await expect(areaPage.successUpdatedAlert).toBeVisible();

    lastFilledData = area;
  });

});
