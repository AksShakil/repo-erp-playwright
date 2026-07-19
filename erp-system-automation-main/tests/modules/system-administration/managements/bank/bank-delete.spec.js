import { test, expect } from '../../../../../utils/fixtures.js';
import { generateBankData } from '../../../../../test-data/factories/bank.factory.js';

test.describe('Bank management — Delete', () => {

  test('TC_01 - Delete a created bank via row action with confirmation code @smoke @bank', async ({ page, bankPage }) => {
    const bank = generateBankData({ type: 'Bank' });
    await bankPage.createEntity(bank);

    await bankPage.searchRow(bank.name);
    await bankPage.deleteRow(bank.name);
    await expect(bankPage.successDeletedAlert).toBeVisible();

    await bankPage.dismissSuccessAlert('deleted');
    await bankPage.searchRow(bank.name);
    await expect(page.getByRole('row', { name: bank.name })).toBeHidden();
  });

  test('TC_02 - Delete a created bank via checkbox selection (bulk delete) @regression @bank', async ({ page, bankPage }) => {
    const bank = generateBankData({ type: 'Bank' });
    await bankPage.createEntity(bank);

    await bankPage.searchRow(bank.name);
    await bankPage.bulkDeleteRow(bank.name);
    await expect(bankPage.bulkDeleteSuccessAlert).toBeVisible();

    await bankPage.searchRow(bank.name);
    await expect(page.getByRole('row', { name: bank.name })).toBeHidden();
  });

});
