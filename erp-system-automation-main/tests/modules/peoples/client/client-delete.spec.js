import { test, expect } from '../../../../utils/fixtures.js';
import { TIMEOUTS } from '../../../../utils/constants.js';
import { generateClientData } from '../../../../test-data/factories/client.factory.js';

test.describe('Client management — Delete', () => {

test('TC_09 - Create client with no previous due then delete successfully @regression @client', async ({ clientPage }) => {
    const client = generateClientData();

    // Create client with no previous amount due
    await clientPage.createEntity({
        firstName: client.firstName,
        lastName: client.lastName,
        phone: client.phone,
    });

    // Delete client — should succeed with no due (deleteRow waits for the
    // success toast to settle first)
    await clientPage.deleteRow(`${client.firstName} ${client.lastName}`);
    await expect(clientPage.successDeletedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });
});

});
