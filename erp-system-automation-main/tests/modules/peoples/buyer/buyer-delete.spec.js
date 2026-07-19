import { test, expect } from '../../../../utils/fixtures.js';
import { generateBuyerData } from '../../../../test-data/factories/buyer.factory.js';

test.describe('Buyer management — Delete', () => {
  test('TC_01 - Delete a created buyer via row action with confirmation code @smoke @buyer', async ({
    page,
    buyerPage,
  }) => {
    const buyer = generateBuyerData();
    await buyerPage.createEntity(buyer);

    // Delete the row this test created (deterministic, parallel-safe)
    // using the shared copy-the-code confirmation flow
    await buyerPage.searchRow(`${buyer.firstName} ${buyer.lastName}`);
    await buyerPage.deleteRow(`${buyer.firstName} ${buyer.lastName}`);
    await expect(buyerPage.successDeletedAlert).toBeVisible();

    // Verify the row is gone from the list
    await buyerPage.dismissSuccessAlert('deleted');
    await buyerPage.searchRow(`${buyer.firstName} ${buyer.lastName}`);
    await expect(
      page.getByRole('row', { name: `${buyer.firstName} ${buyer.lastName}` })
    ).toBeHidden();
  });

  test('TC_02 - Delete a created buyer via checkbox selection (bulk delete) @regression @buyer', async ({
    page,
    buyerPage,
  }) => {
    const buyer = generateBuyerData();
    await buyerPage.createEntity(buyer);

    await buyerPage.searchRow(`${buyer.firstName} ${buyer.lastName}`);
    await buyerPage.bulkDeleteRow(`${buyer.firstName} ${buyer.lastName}`);
    await expect(buyerPage.bulkDeleteSuccessAlert).toBeVisible();

    // Verify the row is gone from the list
    await buyerPage.searchRow(`${buyer.firstName} ${buyer.lastName}`);
    await expect(
      page.getByRole('row', { name: `${buyer.firstName} ${buyer.lastName}` })
    ).toBeHidden();
  });
});
