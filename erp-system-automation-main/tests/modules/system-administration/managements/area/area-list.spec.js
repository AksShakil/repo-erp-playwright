import { test, expect } from '../../../../../utils/fixtures.js';
import { generateAreaData } from '../../../../../test-data/factories/area.factory.js';

test.describe('Area management — List (filter, refresh, search)', () => {

  test('TC_01 - Filter areas using a randomly selected date range option @regression @area', async ({ areaPage }) => {
    const selectedOption = await areaPage.selectRandomDateRange();
    console.log('Selected Date Option:', selectedOption);

    // Table must remain functional after the filter is applied
    await expect(areaPage.addBtn).toBeVisible();
  });

  test('TC_02 - Refresh the areas list successfully @regression @area', async ({ areaPage }) => {
    await areaPage.refreshTable();
    await expect(areaPage.addBtn).toBeVisible();
  });

  test('TC_03 - Search finds a created area and hides it for a non-matching keyword @smoke @area', async ({ page, areaPage }) => {
    const area = generateAreaData();
    await areaPage.createEntity(area);
    await areaPage.dismissSuccessAlert('saved');

    // Positive: unique name must surface exactly this row
    await areaPage.searchRow(area.name);
    await expect(page.getByRole('row', { name: area.name }).first()).toBeVisible();

    // Negative (empty state): a nonsense keyword must not show the row
    await areaPage.searchRow(`no-match-${Date.now()}`);
    await expect(page.getByRole('row', { name: area.name })).toBeHidden();
  });

});
