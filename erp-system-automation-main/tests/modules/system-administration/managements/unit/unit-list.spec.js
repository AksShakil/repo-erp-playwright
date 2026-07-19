import { test, expect } from '../../../../../utils/fixtures.js';
import { generateUnitData } from '../../../../../test-data/factories/unit.factory.js';

test.describe('Unit management — List (navigation, filter, refresh, search, view)', () => {

  test('TC_01 - Navigate to the Units page @smoke @unit', async ({ page, unitPage }) => {
    await expect(page).toHaveURL(/\/managements\/units/);
    await expect(unitPage.addBtn).toBeVisible();
  });

  test('TC_02 - Filter units using a randomly selected date range option @regression @unit', async ({ unitPage }) => {
    const selectedOption = await unitPage.selectRandomDateRange();
    console.log('Selected Date Option:', selectedOption);

    // Table must remain functional after the filter is applied
    await expect(unitPage.addBtn).toBeVisible();
  });

  test('TC_03 - Refresh the units list successfully @regression @unit', async ({ unitPage }) => {
    await unitPage.refreshTable();
    await expect(unitPage.addBtn).toBeVisible();
  });

  test('TC_04 - Search finds a created unit and hides it for a non-matching keyword @smoke @unit', async ({ page, unitPage }) => {
    const unit = generateUnitData();
    await unitPage.createEntity(unit);
    await unitPage.dismissSuccessAlert('saved');

    // Positive: unique name must surface exactly this row
    await unitPage.searchRow(unit.name);
    await expect(page.getByRole('row', { name: unit.name }).first()).toBeVisible();

    // Negative (empty state): a nonsense keyword must not show the row
    await unitPage.searchRow(`no-match-${Date.now()}`);
    await expect(page.getByRole('row', { name: unit.name })).toBeHidden();
  });

  test('TC_05 - View a created unit row and close the modal @regression @unit', async ({ unitPage }) => {
    const unit = generateUnitData();
    await unitPage.createEntity(unit);
    await unitPage.dismissSuccessAlert('saved');

    await unitPage.searchRow(unit.name);
    await unitPage.viewRow(unit.name);
  });

});
