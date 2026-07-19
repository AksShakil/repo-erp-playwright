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

test.describe('Area management — Create', () => {

  test('TC_01 - Open add area modal and cancel without filling anything @regression @area', async ({ areaPage }) => {
    await areaPage.openAddModal();
    await areaPage.closeModalBtn.click();
    await expect(areaPage.txtName).toBeHidden();
  });

  test('TC_02 - Create area with random data and verify it appears in the table @smoke @area', async ({ page, areaPage }) => {
    const area = generateAreaData();

    await areaPage.createEntity(area);

    // Verify the created area actually appears in the table
    await areaPage.dismissSuccessAlert('saved');
    await areaPage.searchRow(area.name);
    await expect(page.getByRole('row', { name: area.name }).first()).toBeVisible();

    lastFilledData = area;
  });

  test('TC_03 - Save button stays disabled until the area name is filled @regression @area', async ({ areaPage }) => {
    await areaPage.openAddModal();
    await expect(areaPage.saveBtn, 'Save must be disabled without an area name').toBeDisabled();
  });

});
