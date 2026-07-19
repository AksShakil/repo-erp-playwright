import { faker } from '@faker-js/faker';

/**
 * Shared "Select Date" table filter used across the Managements modules
 * (Warehouses, Units, ...).
 *
 * Options render as list items inside the dropdown; anchored-regex matching
 * keeps "Last Month" from colliding with "Last 3 Months" and avoids the
 * strict-mode violations that plain text matching hits on some options.
 * "Custom Date Range" is intentionally excluded from the random pool because
 * it requires extra date-picker input and would stall a random pick.
 */
export const DATE_FILTER_OPTIONS = [
  'Today',
  'Yesterday',
  'Current Week',
  'Last Week',
  'Current Month',
  'Last Month',
  'Last 3 Months',
  'This Quarter',
  'Previous Quarter',
  'Last 6 Months',
  'Current Year',
  'Last Year',
];

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Open the "Select Date" filter and apply the given option.
 * The apply button shows a dynamic date (e.g. "14/07/2026"), so it is matched
 * by date pattern and clicked best-effort — some options auto-apply.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} optionName
 */
export async function pickDateRange(page, optionName) {
  if (!DATE_FILTER_OPTIONS.includes(optionName) && optionName !== 'Custom Date Range') {
    throw new Error(`Unknown date option "${optionName}" — valid options: ${DATE_FILTER_OPTIONS.join(', ')}`);
  }
  await page.getByRole('button', { name: 'Select Date' }).click();

  const option = page
    .getByRole('listitem')
    .filter({ hasText: new RegExp(`^${escapeRegex(optionName)}$`) })
    .first();
  await option.click();

  const applyBtn = page.getByRole('button', { name: /\d{2}\/\d{4}/ }).first();
  const applyVisible = await applyBtn
    .waitFor({ state: 'visible', timeout: 2000 })
    .then(() => true)
    .catch(() => false);
  if (applyVisible) {
    await applyBtn.click();
  }
}

/**
 * Apply a random date-range option (excluding "Custom Date Range").
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<string>} the option that was applied
 */
export async function pickRandomDateRange(page) {
  const optionName = faker.helpers.arrayElement(DATE_FILTER_OPTIONS);
  await pickDateRange(page, optionName);
  return optionName;
}
