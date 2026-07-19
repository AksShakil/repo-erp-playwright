import { expect } from '@playwright/test';
import { BasePage } from '../../base.page.js';
import { waitForRow, triggerRowAction } from '../../components/data-table.component.js';
import { TIMEOUTS } from '../../../utils/constants.js';

export class SalePage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);

    // Navigation
    this.sidebarSales = page.getByTestId('sidebar-menu-sales');
    this.sidebarSubmenuSales = page.getByTestId('sidebar-submenu-sales');

    // Form fields
    this.addBtn = page.getByTestId('table-add');
    this.dateInput = page.locator('[data-test="dp-input"]');
    this.invoiceNo = page.getByTestId('invoice-no');
    this.txtQty = page.getByTestId('qty');
    this.txtPrice = page.getByTestId('price');
    this.saveBtn = page.getByTestId('save');

    // Add row button — adds a new product row in the sale form
    this.addRowBtn = page.locator('.add-icon');
  }

  async navigateToSales() {
    await this.sidebarSales.click();
    await this.sidebarSubmenuSales.click();
  }

  async openAddModal() {
    await this.addBtn.click();
    await expect(this.invoiceNo).toBeVisible({ timeout: TIMEOUTS.LONG });
  }

  async selectClient(clientName) {
    await this.page.getByText('Client *').click();
    await this.page.getByText(clientName).click();
  }

  async selectTransactionBy() {
    // Optional field (no required marker in the form) — skip if none seeded
    const option = await this.selectRandomDropdownOption(this.page.getByText('Transaction By'), 'Transaction by', {
      required: false,
    });
    if (!option) return;
    await option.click();
  }

  async selectVehicle() {
    // Optional field (no required marker in the form) — skip if none seeded
    const option = await this.selectRandomDropdownOption(
      this.page.getByText('Vehicle', { exact: true }),
      'Vehicle',
      { required: false }
    );
    if (!option) return;
    await option.click();
  }

  async selectProduct(productName) {
    await this.page.getByText('Product *').first().click();
    await this.page.getByText(productName).first().click();
  }

  async selectType(typeName) {
    await this.page.getByText('Type *').first().click();
    await this.page.getByRole('listbox').getByText(typeName).click();
  }

  async selectBatch() {
    const option = await this.selectRandomDropdownOption(this.page.getByText('Batch *').first(), 'Batch');
    await option.click();
  }

  async addNewRow() {
    // Click the + icon to add a new product row
    await this.addRowBtn.click();
    // Wait for the second row Type dropdown to appear
    await this.page.getByText('Type *').nth(1).waitFor({ timeout: TIMEOUTS.MEDIUM });
  }

  async selectSecondRowType(typeName) {
    await this.page.getByText('Type *').nth(1).click();
    await this.page.getByRole('listbox').getByText(typeName).click();
  }

  async selectSecondRowProduct(productName) {
    await this.page.getByText('Product *').nth(1).click();
    await this.page.getByRole('listbox').getByText(productName).click();
  }

  async selectSecondRowBatch() {
    const option = await this.selectRandomDropdownOption(this.page.getByText('Batch *').nth(1), 'Batch (row 2)');
    await option.click();
  }

  async fillSecondRowQty(qty) {
    // Second row qty uses a different locator — textbox with name Qty exact
    const qtyInput = this.page.getByRole('textbox', { name: 'Qty', exact: true });
    await this.clearAndFillInput(qtyInput, qty, 'Second Row Qty');
  }

  async fillSaleForm(data) {
    if (data.invoiceNo !== undefined) {
      await this.clearAndFillInput(this.invoiceNo, data.invoiceNo, 'Invoice No');
    }
    if (data.qty !== undefined) {
      await this.clearAndFillInput(this.txtQty, data.qty, 'Qty');
    }
    if (data.price !== undefined) {
      await this.clearAndFillInput(this.txtPrice, data.price, 'Price');
    }
  }

  async saveSale() {
    await this.saveBtn.click();
  }

  async deleteSale(invoiceNo) {
    const row = await waitForRow(this.page, invoiceNo, TIMEOUTS.LONG);
    await triggerRowAction(row, 'delete');

    // Click Delete button in confirmation modal
    await this.page.locator('button').filter({ hasText: 'Delete' }).click();

    // Confirm using the standard safety delete code flow
    await this.confirmDeleteWithCode();
  }

  /**
   * Navigate to Stock Management and open the cylinder stock list, where
   * sale.spec.js reads batch quantities before/after each sale.
   */
  async navigateToCylinderStock() {
    await this.page.getByTestId('sidebar-menu-stock-managements').click();
    await this.page.getByTestId('sidebar-submenu-stocks').click();
    await this.page.getByText('cylinder', { exact: true }).nth(3).click();
  }

  /**
   * Read a batch's current stock quantity, e.g. readStockQty('R-0004').
   * Assumes the quantity renders as a two-decimal number (e.g. "45.00"),
   * matching every value previously hardcoded in this suite.
   * @param {string} batchCode
   * @returns {Promise<number>}
   */
  async readStockQty(batchCode) {
    const row = this.page.getByRole('row', { name: new RegExp(batchCode) }).first();
    await expect(row).toBeVisible({ timeout: TIMEOUTS.LONG });
    const qtyCell = row.getByRole('gridcell', { name: /^\d+\.\d{2}$/ }).first();
    await expect(qtyCell).toBeVisible({ timeout: TIMEOUTS.SHORT });
    const qtyText = await qtyCell.innerText();
    return parseFloat(qtyText);
  }
}

export default SalePage;
