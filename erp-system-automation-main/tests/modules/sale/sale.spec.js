import { test, expect } from '../../../utils/test-base.js';
import { TIMEOUTS } from '../../../utils/constants.js';
import { generateSaleData, saveSale } from '../../../test-data/factories/sale.factory.js';
import { goToSales } from './sale-test-helpers.js';

let lastSaleData = null;

// Automatically saves sale data after every passed test
test.afterEach(async ({}, testInfo) => {
    if (testInfo.status === 'passed' && lastSaleData) {
        saveSale(lastSaleData);
        lastSaleData = null;
    }
});

test.describe('Sale management', () => {

test('TC_01 - Create a sale and verify stock decrease and journal entries @smoke @sale', async ({ page }) => {
    const salePage = await goToSales(page);
    const sale = generateSaleData();

    // Fixed values
    const product       = 'Petromax (12kg,C004), cylinder';
    const type          = 'Refill';
    const qty           = 5;
    const price         = '1,420';
    const totalAmount   = '7100.0000';
    const cogsAmount    = '6490.0000';

    // Read the stock baseline before creating the sale, instead of
    // asserting a memorized snapshot of the shared trial tenant.
    await salePage.navigateToCylinderStock();
    const beforeQty = await salePage.readStockQty('R-0004');

    await salePage.navigateToSales();
    await salePage.openAddModal();
    await salePage.fillSaleForm({ invoiceNo: sale.invoiceNo });
    await salePage.selectClient('Seller');
    await salePage.selectTransactionBy();
    await salePage.selectVehicle();
    await salePage.selectProduct(product);
    await salePage.selectType(type);
    await salePage.selectBatch();
    await salePage.fillSaleForm({ qty, price });
    await salePage.saveSale();
    await expect(salePage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    lastSaleData = {
        invoiceNo: sale.invoiceNo,
        product,
        type,
        qty,
        price,
        totalAmount,
        cogsAmount,
    };

    await salePage.navigateToCylinderStock();
    const afterQty = await salePage.readStockQty('R-0004');
    expect(afterQty, 'R-0004 stock should decrease by exactly the sold qty').toBe(beforeQty - qty);

    await page.getByTestId('sidebar-menu-account-management').click();
    await page.getByTestId('sidebar-submenu-transactions').click();
    await expect(
        page.getByRole('gridcell', { name: 'Sale' }).first()
    ).toBeVisible({ timeout: TIMEOUTS.LONG });

    const saleRevenueRow = page.getByRole('row', { name: /Sale Revenue/ }).first();
    await expect(saleRevenueRow.getByText('credit')).toBeVisible();
    await expect(saleRevenueRow.getByText(totalAmount).first()).toBeVisible();

    const accountsReceivableRow = page.getByRole('row', { name: /Accounts Receivable/ }).first();
    await expect(accountsReceivableRow.getByText('debit')).toBeVisible();
    await expect(accountsReceivableRow.getByText(totalAmount).first()).toBeVisible();

    const cogsRow = page.getByRole('row', { name: /Costs Of Goods Sold/ }).first();
    await expect(cogsRow.getByText('debit')).toBeVisible();
    await expect(cogsRow.getByText(cogsAmount).first()).toBeVisible();

    const sellerRow = page.getByRole('row', { name: /Seller/ }).first();
    await expect(sellerRow.getByText('debit')).toBeVisible();
    await expect(sellerRow.getByText(totalAmount).first()).toBeVisible();

    const inventoryRow = page.getByRole('row', { name: /Inventory/ }).first();
    await expect(inventoryRow.getByText('credit')).toBeVisible();
    await expect(inventoryRow.getByText(cogsAmount).first()).toBeVisible();
});

test('TC_02 - Create a sale then delete it and verify stock restored and journal entries @regression @sale', async ({ page }) => {
    const salePage = await goToSales(page);
    const sale = generateSaleData();

    const product       = 'Petromax (12kg,C004), cylinder';
    const type          = 'Refill';
    const qty           = 5;
    const price         = '1,420';
    const totalAmount   = '7100.0000';
    const cogsAmount    = '6490.0000';

    await salePage.navigateToCylinderStock();
    const beforeQty = await salePage.readStockQty('R-0004');

    await salePage.navigateToSales();
    await salePage.openAddModal();
    await salePage.fillSaleForm({ invoiceNo: sale.invoiceNo });
    await salePage.selectClient('Seller');
    await salePage.selectTransactionBy();
    await salePage.selectVehicle();
    await salePage.selectProduct(product);
    await salePage.selectType(type);
    await salePage.selectBatch();
    await salePage.fillSaleForm({ qty, price });
    await salePage.saveSale();
    await expect(salePage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });
    await salePage.successSavedAlert.waitFor({ state: 'hidden', timeout: TIMEOUTS.FORM_SUBMISSION }).catch(() => {});
    await salePage.deleteSale(sale.invoiceNo);
    await expect(salePage.successDeletedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    await salePage.navigateToCylinderStock();
    const afterQty = await salePage.readStockQty('R-0004');
    expect(afterQty, 'R-0004 stock should be restored to its pre-sale level after delete').toBe(beforeQty);

    await page.getByTestId('sidebar-menu-account-management').click();
    await page.getByTestId('sidebar-submenu-transactions').click();
    await expect(
        page.getByRole('gridcell', { name: 'Sale Delete' }).first()
    ).toBeVisible({ timeout: TIMEOUTS.LONG });

    const inventoryRow = page.getByRole('row', { name: /Inventory/ }).first();
    await expect(inventoryRow.getByText('debit')).toBeVisible();
    await expect(inventoryRow.getByText(cogsAmount).first()).toBeVisible();

    const saleRevenueRow = page.getByRole('row', { name: /Sale Revenue/ }).first();
    await expect(saleRevenueRow.getByText('debit')).toBeVisible();
    await expect(saleRevenueRow.getByText(totalAmount).first()).toBeVisible();

    const accountsReceivableRow = page.getByRole('row', { name: /Accounts Receivable/ }).first();
    await expect(accountsReceivableRow.getByText('credit')).toBeVisible();
    await expect(accountsReceivableRow.getByText(totalAmount).first()).toBeVisible();

    const cogsRow = page.getByRole('row', { name: /Costs Of Goods Sold/ }).first();
    await expect(cogsRow.getByText('credit')).toBeVisible();
    await expect(cogsRow.getByText(cogsAmount).first()).toBeVisible();

    const sellerRow = page.getByRole('row', { name: /Seller/ }).first();
    await expect(sellerRow.getByText('credit')).toBeVisible();
    await expect(sellerRow.getByText(totalAmount).first()).toBeVisible();
});

test('TC_03 - Create sale with Refill and Empty Receive, verify stocks and journal entries @regression @sale', async ({ page }) => {
    const salePage = await goToSales(page);
    const sale = generateSaleData();

    const product       = 'Petromax (12kg,C004), cylinder';
    const productShort  = 'Petromax (12kg,C004)';
    const refillType    = 'Refill';
    const emptyType     = 'Empty Receive';
    const qty           = 5;
    const price         = '1,420';
    const totalAmount   = '7100.0000';
    const cogsAmount    = '6490.0000';

    await salePage.navigateToCylinderStock();
    const beforeRefillQty = await salePage.readStockQty('R-0004');
    const beforeEmptyQty = await salePage.readStockQty('E-0004');

    await salePage.navigateToSales();
    await salePage.openAddModal();
    await salePage.fillSaleForm({ invoiceNo: sale.invoiceNo });
    await salePage.selectClient('Seller');
    await salePage.selectTransactionBy();
    await salePage.selectVehicle();
    await salePage.selectProduct(product);
    await salePage.selectType(refillType);
    await salePage.selectBatch();
    await salePage.fillSaleForm({ qty, price });
    await salePage.addNewRow();
    await salePage.selectSecondRowType(emptyType);
    await salePage.selectSecondRowProduct(productShort);
    await salePage.selectSecondRowBatch();
    await salePage.fillSecondRowQty(qty);
    await salePage.saveSale();
    await expect(salePage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    lastSaleData = {
        invoiceNo: sale.invoiceNo,
        product,
        refillType,
        emptyType,
        qty,
        price,
        totalAmount,
        cogsAmount,
    };

    await salePage.navigateToCylinderStock();
    const afterRefillQty = await salePage.readStockQty('R-0004');
    expect(afterRefillQty, 'R-0004 (Refill) stock should decrease by the sold qty').toBe(beforeRefillQty - qty);
    const afterEmptyQty = await salePage.readStockQty('E-0004');
    expect(afterEmptyQty, 'E-0004 (Empty Receive) stock should increase by the received qty').toBe(
        beforeEmptyQty + qty
    );

    await page.getByTestId('sidebar-menu-account-management').click();
    await page.getByTestId('sidebar-submenu-transactions').click();

    await expect(
        page.getByRole('gridcell', { name: 'Sale' }).first()
    ).toBeVisible({ timeout: TIMEOUTS.LONG });

    const saleRevenueRow = page.getByRole('row', { name: /Sale Revenue/ }).first();
    await expect(saleRevenueRow.getByText('credit')).toBeVisible();
    await expect(saleRevenueRow.getByText(totalAmount).first()).toBeVisible();

    const accountsReceivableRow = page.getByRole('row', { name: /Accounts Receivable/ }).first();
    await expect(accountsReceivableRow.getByText('debit')).toBeVisible();
    await expect(accountsReceivableRow.getByText(totalAmount).first()).toBeVisible();

    const cogsRow = page.getByRole('row', { name: /Costs Of Goods Sold/ }).first();
    await expect(cogsRow.getByText('debit')).toBeVisible();
    await expect(cogsRow.getByText(cogsAmount).first()).toBeVisible();

    const sellerRow = page.getByRole('row', { name: /Seller/ }).first();
    await expect(sellerRow.getByText('debit')).toBeVisible();
    await expect(sellerRow.getByText(totalAmount).first()).toBeVisible();

    const inventoryRow = page.getByRole('row', { name: /Inventory/ }).first();
    await expect(inventoryRow.getByText('credit')).toBeVisible();
    await expect(inventoryRow.getByText(cogsAmount).first()).toBeVisible();
});

test('TC_04 - Delete sale with Refill and Empty Receive, verify stocks restored and journal entries @regression @sale', async ({ page }) => {
    const salePage = await goToSales(page);
    const sale = generateSaleData();

    const product       = 'Petromax (12kg,C004), cylinder';
    const productShort  = 'Petromax (12kg,C004)';
    const refillType    = 'Refill';
    const emptyType     = 'Empty Receive';
    const qty           = 5;
    const price         = '1,420';
    const totalAmount   = '7100.0000';
    const cogsAmount    = '6490.0000';

    await salePage.navigateToCylinderStock();
    const beforeRefillQty = await salePage.readStockQty('R-0004');
    const beforeEmptyQty = await salePage.readStockQty('E-0004');

    await salePage.navigateToSales();
    await salePage.openAddModal();
    await salePage.fillSaleForm({ invoiceNo: sale.invoiceNo });
    await salePage.selectClient('Seller');
    await salePage.selectTransactionBy();
    await salePage.selectVehicle();

    await salePage.selectProduct(product);
    await salePage.selectType(refillType);
    await salePage.selectBatch();
    await salePage.fillSaleForm({ qty, price });

    await salePage.addNewRow();
    await salePage.selectSecondRowType(emptyType);
    await salePage.selectSecondRowProduct(productShort);
    await salePage.selectSecondRowBatch();
    await salePage.fillSecondRowQty(qty);

    await salePage.saveSale();
    await expect(salePage.successSavedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    await salePage.successSavedAlert.waitFor({ state: 'hidden', timeout: TIMEOUTS.FORM_SUBMISSION }).catch(() => {});
    await salePage.deleteSale(sale.invoiceNo);
    await expect(salePage.successDeletedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });

    await salePage.navigateToCylinderStock();
    const afterRefillQty = await salePage.readStockQty('R-0004');
    expect(afterRefillQty, 'R-0004 stock should be restored after delete').toBe(beforeRefillQty);
    const afterEmptyQty = await salePage.readStockQty('E-0004');
    expect(afterEmptyQty, 'E-0004 stock should be restored after delete').toBe(beforeEmptyQty);

    await page.getByTestId('sidebar-menu-account-management').click();
    await page.getByTestId('sidebar-submenu-transactions').click();

    await expect(
        page.getByRole('gridcell', { name: 'Sale Delete' }).first()
    ).toBeVisible({ timeout: TIMEOUTS.LONG });

    const inventoryRow = page.getByRole('row', { name: /Inventory/ }).first();
    await expect(inventoryRow.getByText('debit')).toBeVisible();
    await expect(inventoryRow.getByText(cogsAmount).first()).toBeVisible();

    const saleRevenueRow = page.getByRole('row', { name: /Sale Revenue/ }).first();
    await expect(saleRevenueRow.getByText('debit')).toBeVisible();
    await expect(saleRevenueRow.getByText(totalAmount).first()).toBeVisible();

    const accountsReceivableRow = page.getByRole('row', { name: /Accounts Receivable/ }).first();
    await expect(accountsReceivableRow.getByText('credit')).toBeVisible();
    await expect(accountsReceivableRow.getByText(totalAmount).first()).toBeVisible();

    const cogsRow = page.getByRole('row', { name: /Costs Of Goods Sold/ }).first();
    await expect(cogsRow.getByText('credit')).toBeVisible();
    await expect(cogsRow.getByText(cogsAmount).first()).toBeVisible();

    const sellerRow = page.getByRole('row', { name: /Seller/ }).first();
    await expect(sellerRow.getByText('credit')).toBeVisible();
    await expect(sellerRow.getByText(totalAmount).first()).toBeVisible();
});

});
