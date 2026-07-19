import { expect } from '@playwright/test';
import { TIMEOUTS } from '../../utils/constants.js';

/**
 * Shared row-lookup + row-action pattern behind Client/Supplier/Sale's
 * edit, delete, and adjust-due flows: find the row by its visible name,
 * open its row-action menu, click a named action inside it.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} name
 * @returns {import('@playwright/test').Locator}
 */
export function findRowByName(page, name) {
  return page.getByRole('row', { name }).first();
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} name
 * @param {number} [timeout]
 * @returns {Promise<import('@playwright/test').Locator>}
 */
export async function waitForRow(page, name, timeout = TIMEOUTS.LONG) {
  const row = findRowByName(page, name);
  await expect(row, `row "${name}" should be visible in the table`).toBeVisible({ timeout });
  return row;
}

/**
 * @param {import('@playwright/test').Locator} row
 * @param {string} action
 * @param {number} [timeout]
 */
export async function triggerRowAction(row, action, timeout = TIMEOUTS.MEDIUM) {
  await row.getByTestId('action-dropdown-trigger').click();
  const actionBtn = row.getByTestId(action);
  await expect(actionBtn, `"${action}" action should appear in the row menu`).toBeVisible({ timeout });
  await actionBtn.click();
}
