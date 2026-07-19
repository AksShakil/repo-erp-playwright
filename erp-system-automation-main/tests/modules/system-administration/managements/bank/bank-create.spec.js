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

test.describe('Bank management — Create', () => {

  test('TC_01 - Open add bank modal and cancel without filling anything @regression @bank', async ({ bankPage }) => {
    await bankPage.openAddModal();
    await bankPage.closeModalBtn.click();
    await expect(bankPage.txtName).toBeHidden();
  });

  test('TC_02 - Create a Bank account with random data and verify it in the table @smoke @bank', async ({ page, bankPage }) => {
    const bank = generateBankData({ type: 'Bank' });

    await bankPage.createEntity(bank);

    await bankPage.dismissSuccessAlert('saved');
    await bankPage.searchRow(bank.name);
    await expect(page.getByRole('row', { name: bank.name }).first()).toBeVisible();

    lastFilledData = bank;
  });

  test('TC_03 - Create a Wallet account with random data @regression @bank', async ({ page, bankPage }) => {
    const wallet = generateBankData({ type: 'Wallet' });

    await bankPage.createEntity(wallet);

    await bankPage.dismissSuccessAlert('saved');
    await bankPage.searchRow(wallet.name);
    await expect(page.getByRole('row', { name: wallet.name }).first()).toBeVisible();

    lastFilledData = wallet;
  });

  test('TC_04 - Save button stays disabled until the bank name is filled @regression @bank', async ({ bankPage }) => {
    await bankPage.openAddModal();
    await bankPage.selectType('Bank');
    await expect(bankPage.saveBtn, 'Save must be disabled without a bank name').toBeDisabled();
  });

});
