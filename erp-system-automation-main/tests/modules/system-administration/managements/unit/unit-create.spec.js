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

test.describe('Unit management — Create', () => {

  test('TC_01 - Open add unit modal and cancel without filling anything @regression @unit', async ({ unitPage }) => {
    await unitPage.openAddModal();
    await unitPage.closeModalBtn.click();
    await expect(unitPage.txtName).toBeHidden();
  });

  test('TC_02 - Create unit with name, code and details @smoke @unit', async ({ page, unitPage }) => {
    const unit = generateUnitData();

    await unitPage.openAddModal();
    await unitPage.fillForm(unit);
    await unitPage.save();
    await expect(unitPage.successSavedAlert).toBeVisible();

    // Verify the created unit actually appears in the table
    await unitPage.dismissSuccessAlert('saved');
    await unitPage.searchRow(unit.name);
    await expect(page.getByRole('row', { name: unit.name }).first()).toBeVisible();

    lastFilledData = unit;
  });

  test('TC_03 - Reject a duplicate unit name with a validation error @regression @unit', async ({ unitPage }) => {
    const unit = generateUnitData();

    // First creation succeeds
    await unitPage.createEntity(unit);
    await unitPage.dismissSuccessAlert('saved');

    // Second creation with the same name must be rejected
    await unitPage.openAddModal();
    await unitPage.fillForm({ ...generateUnitData(), name: unit.name });
    await unitPage.save();
    await expect(unitPage.duplicateNameError).toBeVisible();

    lastFilledData = unit;
  });

});
