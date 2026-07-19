import { test, expect } from '../../../../utils/fixtures.js';
import { TIMEOUTS } from '../../../../utils/constants.js';
import { generateClientData, saveClient } from '../../../../test-data/factories/client.factory.js';

let lastFilledData = null;

test.afterEach(async ({}, testInfo) => {
    if (testInfo.status === 'passed' && lastFilledData) {
        saveClient(lastFilledData);
        lastFilledData = null;
    }
});

test.describe('Client management — Edit', () => {

test('TC_05 - Edit client and update successfully @regression @client', async ({ clientPage }) => {
    const client = generateClientData();
    const updatedClient = generateClientData();

    await clientPage.createEntity({
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
    });

    lastFilledData = {
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
    };

    await clientPage.openEditForm(`${client.firstName} ${client.lastName}`);
    await clientPage.fillForm({
        firstName: updatedClient.firstName,
        lastName: updatedClient.lastName,
        phone: updatedClient.phone,
        email: updatedClient.email,
        selectPartyType: true,
        selectArea: true,
        address: updatedClient.address,
    });
    await clientPage.update();
    await expect(clientPage.successUpdatedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });
});

test('TC_06 - Edit client: delete avatar and update @regression @client', async ({ clientPage }) => {
    const client = generateClientData();

    await clientPage.openAddModal();
    await clientPage.fillForm({
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
    });
    await clientPage.uploadAvatar('joel.jpg');
    await clientPage.save();
    await expect(clientPage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    lastFilledData = {
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
    };

    await clientPage.openEditForm(`${client.firstName} ${client.lastName}`);
    await clientPage.deleteFileWithCode(clientPage.deleteAvatarBtn);
    await expect(clientPage.successDeletedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });
    await clientPage.update();
    await expect(clientPage.successUpdatedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });
});

test('TC_07 - Edit client: delete attachment and update @regression @client', async ({ clientPage }) => {
    const client = generateClientData();

    await clientPage.openAddModal();
    await clientPage.fillForm({
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
    });
    await clientPage.uploadAttachment('joel.jpg');
    await clientPage.save();
    await expect(clientPage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    lastFilledData = {
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
    };

    await clientPage.openEditForm(`${client.firstName} ${client.lastName}`);
    await clientPage.deleteFileWithCode(clientPage.deleteAttachmentBtn, true);
    await expect(clientPage.successDeletedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });
    await clientPage.update();
    await expect(clientPage.successUpdatedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });
});

test('TC_08 - Create client then adjust due and verify journal entry @regression @client', async ({ page, clientPage }) => {
    const client = generateClientData();

    await clientPage.openAddModal();
    await clientPage.fillForm({
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        previousAmountDue: '5,000',
    });
    await clientPage.save();
    await expect(clientPage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    lastFilledData = {
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        previousAmountDue: '7,000',
    };

    // Wait for page to settle
    await clientPage.dismissSuccessAlert('saved');

    // Find the client row and adjust due
    const row = page.getByRole('row', { name: `${client.firstName} ${client.lastName}` }).first();
    await expect(row).toBeVisible({ timeout: TIMEOUTS.EXTRA_LONG });
    await row.getByTestId('action-dropdown-trigger').click();
    await row.getByTestId('adjust-due').click();

    // Adjust due to 7k
    await clientPage.adjustAmount('7,000');
    await expect(clientPage.successUpdatedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    // Navigate to Account Management > Transactions
    await page.getByTestId('sidebar-menu-account-management').click();
    await page.getByTestId('sidebar-submenu-transactions').click();

    // Must verify transaction type is Client Previous Due Adjustment
    await expect(
        page.getByRole('gridcell', { name: 'Client Previous Due Adjustment' }).first()
    ).toBeVisible({ timeout: TIMEOUTS.LONG });

    // Must verify client name is Debit
    const clientRow = page.getByRole('row', { name: `${client.firstName} ${client.lastName}` }).first();
    await expect(clientRow.getByText('debit')).toBeVisible();

    // Must verify 301103 Capital is Credit
    const capitalRow = page.getByRole('row', { name: /Capital/ }).first();
    await expect(capitalRow.getByText('credit')).toBeVisible();

    // Must verify 104150 Accounts Receivable(Previous) is Debit
    const accountsReceivableRow = page.getByRole('row', { name: /Accounts Receivable\(Previous\)/ }).first();
    await expect(accountsReceivableRow.getByText('debit')).toBeVisible();
});

});
