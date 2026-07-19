import { test, expect } from '../../../../../utils/fixtures.js';
import { generateBankData, saveBank } from '../../../../../test-data/factories/bank.factory.js';

let lastFilledData = null;

// Automatically persists bank data after every passed test
test.afterEach(async ({}, testInfo) => {
  if (testInfo.status === 'passed' && lastFilledData) {
    saveBank(lastFilledData);
    lastFilledData = null;
  }
});

test.describe('Bank management — Edit', () => {

  test('TC_01 - Edit a created bank name and verify the updated name in the table @smoke @bank', async ({ page, bankPage }) => {
    const bank = generateBankData({ type: 'Bank' });
    const updated = generateBankData({ type: 'Bank' });
    await bankPage.createEntity(bank);

    await bankPage.searchRow(bank.name);
    await bankPage.openEditForm(bank.name);
    await bankPage.fillForm({ name: updated.name });
    await bankPage.update();
    await expect(bankPage.successUpdatedAlert).toBeVisible();

    await bankPage.dismissSuccessAlert('updated');
    await bankPage.searchRow(updated.name);
    await expect(page.getByRole('row', { name: updated.name }).first()).toBeVisible();

    lastFilledData = { ...bank, name: updated.name };
  });

  test('TC_02 - Change the account type of a created bank to Wallet @regression @bank', async ({ bankPage }) => {
    const bank = generateBankData({ type: 'Bank' });
    await bankPage.createEntity(bank);

    await bankPage.searchRow(bank.name);
    await bankPage.editType(bank.name, 'Wallet');
    await expect(bankPage.successUpdatedAlert).toBeVisible();

    lastFilledData = { ...bank, type: 'Wallet' };
  });

});
