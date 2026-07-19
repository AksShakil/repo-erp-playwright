import { test, expect } from '../../../../../utils/fixtures.js';
import { generateBeneficiaryAccountData, saveBeneficiaryAccount } from '../../../../../test-data/factories/beneficiary-account.factory.js';

let lastFilledData = null;

// Automatically persists account data after every passed test
test.afterEach(async ({}, testInfo) => {
  if (testInfo.status === 'passed' && lastFilledData) {
    saveBeneficiaryAccount(lastFilledData);
    lastFilledData = null;
  }
});

test.describe('Beneficiary Account management — Create', () => {

  test('TC_01 - Open add beneficiary account modal and cancel without filling anything @regression @beneficiary-account', async ({ beneficiaryAccountPage }) => {
    await beneficiaryAccountPage.openAddModal();
    await beneficiaryAccountPage.closeModalBtn.click();
    await expect(beneficiaryAccountPage.txtName).toBeHidden();
  });

  test('TC_02 - Create a Bank beneficiary account with a random user and bank @smoke @beneficiary-account', async ({ page, beneficiaryAccountPage }) => {
    const account = generateBeneficiaryAccountData();

    await beneficiaryAccountPage.openAddModal();
    const selectedUser = await beneficiaryAccountPage.selectRandomUser();
    const selectedBank = await beneficiaryAccountPage.selectBankAccountType();
    await beneficiaryAccountPage.fillForm(account);
    await beneficiaryAccountPage.save();
    await expect(beneficiaryAccountPage.successSavedAlert).toBeVisible();

    // Verify the created account actually appears in the table
    await beneficiaryAccountPage.dismissSuccessAlert('saved');
    await beneficiaryAccountPage.searchRow(account.accountNumber);
    await expect(page.getByRole('row', { name: account.accountNumber }).first()).toBeVisible();

    lastFilledData = { ...account, user: selectedUser, bank: selectedBank };
  });

  test('TC_03 - Reject a duplicate account number with a validation error @regression @beneficiary-account', async ({ beneficiaryAccountPage }) => {
    const account = generateBeneficiaryAccountData();

    // First creation succeeds — createEntity picks the mandatory user and
    // account-type/bank dropdowns via the page's beforeSaveNewEntity hook
    await beneficiaryAccountPage.createEntity(account);
    await beneficiaryAccountPage.dismissSuccessAlert('saved');

    // Second creation with the same account number must be rejected
    await beneficiaryAccountPage.openAddModal();
    await beneficiaryAccountPage.selectRandomUser();
    await beneficiaryAccountPage.selectBankAccountType();
    await beneficiaryAccountPage.fillForm({ ...generateBeneficiaryAccountData(), accountNumber: account.accountNumber });
    await beneficiaryAccountPage.save();
    await expect(beneficiaryAccountPage.duplicateAccountNumberError).toBeVisible();

    lastFilledData = account;
  });

});
