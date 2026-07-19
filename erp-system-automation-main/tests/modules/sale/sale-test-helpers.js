import { DashboardPage } from '../../../pages/modules/dashboard/dashboard.page.js';
import { SalePage } from '../../../pages/modules/sale/sale.page.js';

/**
 * Switch to the Dhanmondi warehouse these sale tests run against.
 * Previously re-implemented inline in every test; now goes through
 * DashboardPage like every other warehouse switch does.
 * @param {import('@playwright/test').Page} page
 */
export async function switchToDhanmondiWarehouse(page) {
    await page.goto('/dashboard');
    const dashboard = new DashboardPage(page);
    await dashboard.switchWarehouseTo('Dhanmondi');
}

/**
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<SalePage>}
 */
export async function goToSales(page) {
    await switchToDhanmondiWarehouse(page);
    const salePage = new SalePage(page);
    await salePage.navigateToSales();
    return salePage;
}
