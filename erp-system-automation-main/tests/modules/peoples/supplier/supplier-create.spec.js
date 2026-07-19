import { test, expect } from '../../../../utils/fixtures.js';
import { TIMEOUTS } from '../../../../utils/constants.js';
import { generateSupplierData, saveSupplier } from '../../../../test-data/factories/supplier.factory.js';

let lastFilledData = null;

// Automatically saves supplier data after every passed test
test.afterEach(async ({}, testInfo) => {
    if (testInfo.status === 'passed' && lastFilledData) {
        saveSupplier(lastFilledData);
        lastFilledData = null;
    }
});

test.describe('Supplier management — Create', () => {

test('TC_01 - Open add supplier modal and cancel without filling anything @regression @supplier', async ({ supplierPage }) => {
    await supplierPage.addBtn.click();
    await supplierPage.closeModalBtn.click();
    await expect(supplierPage.txtFirstName).toBeHidden();
});

test('TC_02 - Create supplier with mandatory fields only @smoke @supplier', async ({ supplierPage }) => {
    const supplier = generateSupplierData();

    await supplierPage.openAddModal();
    await supplierPage.fillForm({
        firstName: supplier.firstName,
        phone: supplier.phone,
    });
    await supplierPage.save();
    await expect(supplierPage.successSavedAlert).toBeVisible();

    lastFilledData = {
        firstName: supplier.firstName,
        phone: supplier.phone,
    };
});

test('TC_03 - Create supplier with all fields @regression @supplier', async ({ supplierPage }) => {
    const supplier = generateSupplierData();

    await supplierPage.openAddModal();
    await supplierPage.fillForm({
        firstName: supplier.firstName,
        lastName: supplier.lastName,
        phone: supplier.phone,
        email: supplier.email,
        previousAmountDue: supplier.previousAmountDue,
        address: supplier.address,
    });
    await supplierPage.save();
    await expect(supplierPage.successSavedAlert).toBeVisible();

    lastFilledData = {
        firstName: supplier.firstName,
        lastName: supplier.lastName,
        phone: supplier.phone,
        email: supplier.email,
        previousAmountDue: supplier.previousAmountDue,
        address: supplier.address,
    };
});

test('TC_04 - Create supplier then verify journal entry in transactions @regression @supplier', async ({ page, supplierPage }) => {
    const supplier = generateSupplierData();

    await supplierPage.openAddModal();
    await supplierPage.fillForm({
        firstName: supplier.firstName,
        lastName: supplier.lastName,
        phone: supplier.phone,
        email: supplier.email,
        previousAmountDue: supplier.previousAmountDue,
    });
    await supplierPage.save();
    await expect(supplierPage.successSavedAlert).toBeVisible();

    lastFilledData = {
        firstName: supplier.firstName,
        lastName: supplier.lastName,
        phone: supplier.phone,
        email: supplier.email,
        previousAmountDue: supplier.previousAmountDue,
    };

    // Wait for page to settle
    await supplierPage.dismissSuccessAlert('saved');

    // Navigate to Account Management > Transactions
    await page.getByTestId('sidebar-menu-account-management').click();
    await page.getByTestId('sidebar-submenu-transactions').click();

    // Must verify transaction type is Supplier Opening Balance
    await expect(
        page.getByRole('gridcell', { name: 'Supplier Opening Balance' }).first()
    ).toBeVisible({ timeout: TIMEOUTS.LONG });

    // Must verify supplier name is Credit
    const supplierRow = page.getByRole('row', { name: `${supplier.firstName} ${supplier.lastName}` }).first();
    await expect(supplierRow.getByText('credit')).toBeVisible();

    // Must verify 201110 Accounts Payable(Previous) is Credit
    const accountsPayableRow = page.getByRole('row', { name: /Accounts Payable\(Previous\)/ }).first();
    await expect(accountsPayableRow.getByText('credit')).toBeVisible();

    // Must verify 301103 Capital is Debit
    const capitalRow = page.getByRole('row', { name: /Capital/ }).first();
    await expect(capitalRow.getByText('debit')).toBeVisible();
});

});
