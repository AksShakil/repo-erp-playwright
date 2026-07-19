import { test, expect } from '../../../../../utils/fixtures.js';
import { generateUnitData, saveUnit } from '../../../../../test-data/factories/unit.factory.js';

let lastFilledData = null;

// Automatically persists unit data after every passed test
test.afterEach(async ({}, testInfo) => {
  if (testInfo.status === 'passed' && lastFilledData) {
    saveUnit(lastFilledData);
    lastFilledData = null;
  }
});

test.describe('Unit management — Edit & Status', () => {

  test('TC_01 - Edit a created unit and verify the updated name in the table @smoke @unit', async ({ page, unitPage }) => {
    const unit = generateUnitData();
    const updated = generateUnitData();
    await unitPage.createEntity(unit);

    // Target the row we just created (deterministic, parallel-safe) instead
    // of mutating a random pre-existing row
    await unitPage.searchRow(unit.name);
    await unitPage.openEditForm(unit.name);
    await unitPage.fillForm({ name: updated.name });
    await unitPage.update();
    await expect(unitPage.successUpdatedAlert).toBeVisible();

    // Verify the rename is reflected in the list
    await unitPage.dismissSuccessAlert('updated');
    await unitPage.searchRow(updated.name);
    await expect(page.getByRole('row', { name: updated.name }).first()).toBeVisible();

    lastFilledData = { ...unit, name: updated.name };
  });

  test('TC_02 - Toggle the status of a created unit @regression @unit', async ({ unitPage }) => {
    const unit = generateUnitData();
    await unitPage.createEntity(unit);

    await unitPage.searchRow(unit.name);
    await unitPage.toggleRowStatus(unit.name);
    await expect(unitPage.successUpdatedAlert).toBeVisible();

    lastFilledData = unit;
  });

});
