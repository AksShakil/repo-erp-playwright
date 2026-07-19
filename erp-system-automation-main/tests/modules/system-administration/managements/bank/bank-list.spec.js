import { test, expect } from '../../../../../utils/fixtures.js';
import { generateBankData } from '../../../../../test-data/factories/bank.factory.js';

test.describe('Bank management — List (filter, refresh, search, view)', () => {

  test('TC_01 - Filter banks using a randomly selected date range option @regression @bank', async ({ bankPage }) => {
    const selectedOption = await bankPage.selectRandomDateRange();
    console.log('Selected Date Option:', selectedOption);

    await expect(bankPage.addBtn).toBeVisible();
  });

  test('TC_02 - Refresh the banks list successfully @regression @bank', async ({ bankPage }) => {
    await bankPage.refreshTable();
    await expect(bankPage.addBtn).toBeVisible();
  });

  test('TC_03 - Search finds a created bank and hides it for a non-matching keyword @smoke @bank', async ({ page, bankPage }) => {
    const bank = generateBankData({ type: 'Bank' });
    await bankPage.createEntity(bank);
    await bankPage.dismissSuccessAlert('saved');

    await bankPage.searchRow(bank.name);
    await expect(page.getByRole('row', { name: bank.name }).first()).toBeVisible();

    await bankPage.searchRow(`no-match-${Date.now()}`);
    await expect(page.getByRole('row', { name: bank.name })).toBeHidden();
  });

  test('TC_04 - View a created bank row and close the modal @regression @bank', async ({ bankPage }) => {
    const bank = generateBankData({ type: 'Bank' });
    await bankPage.createEntity(bank);
    await bankPage.dismissSuccessAlert('saved');

    await bankPage.searchRow(bank.name);
    await bankPage.viewDetails(bank.name);
  });

});
