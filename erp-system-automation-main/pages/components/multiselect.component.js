import { TIMEOUTS } from '../../utils/constants.js';

/**
 * Click a dropdown/multiselect trigger and resolve a random option from the
 * resulting list. Shared by every "pick a random option" flow across the
 * Client/Supplier/Sale forms (party type, area, transaction-by, vehicle,
 * batch, ...) — those dropdowns are all built from the same underlying
 * multiselect/listbox markup.
 *
 * If the dropdown opens with no options (e.g. master data hasn't been
 * seeded in this environment), an optional field resolves to `null` so the
 * caller can skip it, while a required field fails with a clear message
 * instead of a raw Playwright timeout.
 *
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').Locator} trigger
 * @param {string} [name]
 * @param {{ required?: boolean }} [opts]
 * @returns {Promise<import('@playwright/test').Locator | null>}
 */
export async function pickRandomOption(page, trigger, name = 'Dropdown', { required = true } = {}) {
  await trigger.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
  await trigger.click();

  const options = page
    .locator('.multiselect__element label, .dropdown-menu label, ul li label')
    .filter({ hasText: /\S/ });
  const hasOptions = await options
    .first()
    .waitFor({ timeout: TIMEOUTS.MEDIUM })
    .then(() => true)
    .catch(() => false);

  if (!hasOptions) {
    if (required) {
      throw new Error(
        `${name} dropdown opened with no options — seed master data for "${name}" or mark this field as optional`
      );
    }
    return null;
  }

  const count = await options.count();
  return options.nth(Math.floor(Math.random() * count));
}
