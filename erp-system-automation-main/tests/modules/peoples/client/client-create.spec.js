import { test, expect } from '../../../../utils/fixtures.js';
import { TIMEOUTS } from '../../../../utils/constants.js';
import { generateClientData, saveClient } from '../../../../test-data/factories/client.factory.js';

let lastFilledData = null;

// Automatically saves client data after every passed test
test.afterEach(async ({}, testInfo) => {
    if (testInfo.status === 'passed' && lastFilledData) {
        saveClient(lastFilledData);
        lastFilledData = null;
    }
});

test.describe('Client management — Create', () => {

test('TC_01 - Open add client modal and cancel without filling anything @regression @client', async ({ clientPage }) => {
    await clientPage.addBtn.click();
    await clientPage.closeModalBtn.click();
    await expect(clientPage.txtFirstName).toBeHidden();
});

test('TC_02 - Create client with mandatory fields only @smoke @client', async ({ clientPage }) => {
    const client = generateClientData();

    await clientPage.openAddModal();
    await clientPage.fillForm({
        firstName: client.firstName,
        phone: client.phone,
    });
    await clientPage.save();
    await expect(clientPage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    lastFilledData = {
        firstName: client.firstName,
        phone: client.phone,
    };
});

test('TC_03 - Create client with all fields @regression @client', async ({ clientPage }) => {
    const client = generateClientData();

    await clientPage.openAddModal();
    await clientPage.fillForm({
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
        selectPartyType: true,
        selectArea: true,
        previousAmountDue: client.previousAmountDue,
        creditDueLimit: client.creditDueLimit,
        address: client.address,
    });
    await clientPage.save();
    await expect(clientPage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    lastFilledData = {
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
        previousAmountDue: client.previousAmountDue,
        creditDueLimit: client.creditDueLimit,
        address: client.address,
    };
});

test('TC_04 - Create client with avatar and attachment @regression @client', async ({ clientPage }) => {
    const client = generateClientData();

    await clientPage.openAddModal();
    await clientPage.fillForm({
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
        selectPartyType: true,
        selectArea: true,
        previousAmountDue: client.previousAmountDue,
        creditDueLimit: client.creditDueLimit,
        address: client.address,
    });
    await clientPage.uploadAvatar('joel.jpg');
    await clientPage.uploadAttachment('rdr.jpg');
    await clientPage.save();
    await expect(clientPage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    lastFilledData = {
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
        email: client.email,
        previousAmountDue: client.previousAmountDue,
        creditDueLimit: client.creditDueLimit,
        address: client.address,
    };
});

});
