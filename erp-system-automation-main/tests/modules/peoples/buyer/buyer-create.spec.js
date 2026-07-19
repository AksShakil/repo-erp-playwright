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

test.describe('Buyer management — Create', () => {
  test('TC_01 - Open add buyer modal and cancel without filling anything @regression @buyer', async ({
    buyerPage,
  }) => {
    await buyerPage.openAddModal();
    await buyerPage.closeModalBtn.click();
    await expect(buyerPage.formReadyField).toBeHidden();
  });

  test('TC_02 - Create buyer with all fields @smoke @buyer', async ({ page, buyerPage }) => {
    const buyer = generateBuyerData();

    await buyerPage.createEntity(buyer);

    // Verify the created buyer actually appears in the table
    await buyerPage.dismissSuccessAlert('saved');
    await buyerPage.searchRow(`${buyer.firstName} ${buyer.lastName}`);
    await expect(
      page.getByRole('row', { name: `${buyer.firstName} ${buyer.lastName}` }).first()
    ).toBeVisible();

    lastFilledData = buyer;
  });
});
