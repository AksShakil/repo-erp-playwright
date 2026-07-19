import { test, expect } from '../../../../utils/fixtures.js';
import { generateBuyerData, saveBuyer } from '../../../../test-data/factories/buyer.factory.js';

let lastFilledData = null;

// Automatically persists buyer data after every passed test
test.afterEach(async ({}, testInfo) => {
  if (testInfo.status === 'passed' && lastFilledData) {
    saveBuyer(lastFilledData);
    lastFilledData = null;
  }
});

test.describe('Buyer management — Edit & Status', () => {
  test('TC_01 - Edit a created buyer and verify the update in the table @smoke @buyer', async ({
    page,
    buyerPage,
  }) => {
    const buyer = generateBuyerData();
    const updated = generateBuyerData();
    await buyerPage.createEntity(buyer);

    // Target the row we just created (deterministic, parallel-safe) instead
    // of mutating a random pre-existing row
    await buyerPage.searchRow(`${buyer.firstName} ${buyer.lastName}`);
    await buyerPage.openEditForm(`${buyer.firstName} ${buyer.lastName}`);
    await buyerPage.fillForm({ firstName: updated.firstName });
    await buyerPage.update();
    await expect(buyerPage.successUpdatedAlert).toBeVisible();

    // Verify the change is reflected in the list
    await buyerPage.dismissSuccessAlert('updated');
    await buyerPage.searchRow(updated.firstName);
    await expect(page.getByRole('row', { name: updated.firstName }).first()).toBeVisible();

    lastFilledData = { ...buyer, firstName: updated.firstName };
  });

  test('TC_02 - Toggle the status of a created buyer @regression @buyer', async ({ buyerPage }) => {
    const buyer = generateBuyerData();
    await buyerPage.createEntity(buyer);

    await buyerPage.searchRow(`${buyer.firstName} ${buyer.lastName}`);
    await buyerPage.toggleRowStatus(`${buyer.firstName} ${buyer.lastName}`);
    await expect(buyerPage.successUpdatedAlert).toBeVisible();

    lastFilledData = buyer;
  });
});
