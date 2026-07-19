import { expect } from '@playwright/test';
import { Logger } from '../utils/logger.js';
import { pickRandomOption } from './components/multiselect.component.js';
import { TIMEOUTS } from '../utils/constants.js';
import { isVisualMode, humanMoveTo, HUMAN_TYPE_DELAY_MS } from '../utils/visualUtils.js';

/**
 * BasePage - Base class for all Page Objects
 * Provides common functionality and helper methods
 */
export class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.logger = new Logger(this.constructor.name);

    // Global alert locators shared by modules
    this.successSavedAlert = page.getByRole('listitem').filter({ hasText: 'Successfully Saved' });
    this.successUpdatedAlert = page.getByRole('listitem').filter({ hasText: 'Successfully Updated' });
    this.successDeletedAlert = page.getByRole('listitem').filter({ hasText: 'Successfully Deleted' });
  }

  /**
   * Wait for an element with custom timeout
   */
  async waitForElement(locator, timeout = TIMEOUTS.MEDIUM, message = 'Element to appear') {
    try {
      await locator.waitFor({ timeout });
      this.logger.info(`✓ ${message}`);
    } catch (error) {
      this.logger.error(`Timeout waiting for: ${message}`);
      throw error;
    }
  }

  /**
   * Click with validation
   */
  async clickElement(locator, elementName = 'Element') {
    try {
      await this.waitForElement(locator, TIMEOUTS.MEDIUM, `${elementName} to be visible`);
      await humanMoveTo(this.page, locator); // smooth cursor glide (headed local runs only)
      await locator.click();
      this.logger.info(`✓ Clicked: ${elementName}`);
    } catch (error) {
      this.logger.error(`Failed to click ${elementName}`);
      throw error;
    }
  }

  /**
   * Type into an input the way a human would (headed local runs only): glide
   * the cursor to the field, click it, then type character by character.
   * On CI/headless it falls back to an instant fill() so nothing slows down.
   */
  async typeLikeHuman(locator, value) {
    if (!isVisualMode) {
      await locator.fill(String(value));
      return;
    }
    await humanMoveTo(this.page, locator);
    await locator.click();
    await locator.clear();
    await locator.pressSequentially(String(value), { delay: HUMAN_TYPE_DELAY_MS });
  }

  /**
   * Fill text input with validation
   */
  async fillInput(locator, value, fieldName = 'Field') {
    try {
      await this.waitForElement(locator, TIMEOUTS.MEDIUM, `${fieldName} to be visible`);
      await this.typeLikeHuman(locator, value);
      this.logger.info(`✓ Filled ${fieldName}: ${value}`);
    } catch (error) {
      this.logger.error(`Failed to fill ${fieldName}`);
      throw error;
    }
  }

  /**
   * Generic form filler
   */
  async fillForm(fieldData) {
    try {
      for (const [testId, value] of Object.entries(fieldData)) {
        if (value) {
          const locator = this.page.getByTestId(testId);
          await this.fillInput(locator, value, testId);
        }
      }
      this.logger.success(`Form filled successfully`);
    } catch (error) {
      this.logger.error('Form filling failed');
      throw error;
    }
  }

  /**
   * Click a dropdown trigger, then resolve the resulting option list.
   * Shared by every "pick a random option" flow across Client/Supplier/Sale
   * forms (party type, area, transaction-by, vehicle, batch, ...).
   */
  async selectRandomDropdownOption(triggerLocator, dropdownName = 'Dropdown', opts = {}) {
    return pickRandomOption(this.page, triggerLocator, dropdownName, opts);
  }

  /**
   * Select dropdown option by text
   */
  async selectDropdown(dropdownLocator, optionText, dropdownName = 'Dropdown') {
    try {
      await this.clickElement(dropdownLocator, `${dropdownName} dropdown`);
      const option = this.page.getByRole('option', { name: optionText });
      await this.clickElement(option, `Option: ${optionText}`);
      this.logger.success(`Selected option: ${optionText}`);
    } catch (error) {
      this.logger.error(`Failed to select ${dropdownName}`);
      throw error;
    }
  }

  /**
   * Get and validate element text
   */
  async getElementText(locator, elementName = 'Element') {
    try {
      await this.waitForElement(locator, TIMEOUTS.MEDIUM);
      const text = await locator.textContent();
      this.logger.info(`✓ Text content: ${text}`);
      return text;
    } catch (error) {
      this.logger.error(`Failed to get text from ${elementName}`);
      throw error;
    }
  }

  /**
   * Wait for navigation after action
   */
  async waitForNavigation(actionFn, timeout = TIMEOUTS.NAVIGATION) {
    try {
      const [response] = await Promise.all([
        this.page.waitForNavigation({ timeout }),
        actionFn(),
      ]);
      this.logger.info(`✓ Navigation complete. Status: ${response.status()}`);
      return response;
    } catch (error) {
      this.logger.error('Navigation timeout or failed');
      throw error;
    }
  }

  /**
   * Check if element is visible
   */
  async isElementVisible(locator, timeout = TIMEOUTS.SHORT) {
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if element is hidden
   */
  async isElementHidden(locator, timeout = TIMEOUTS.SHORT) {
    try {
      await locator.waitFor({ state: 'hidden', timeout });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Take screenshot for debugging
   */
  async takeScreenshot(fileName) {
    try {
      await this.page.screenshot({
        path: `./test-results/screenshots/${fileName}-${Date.now()}.png`,
      });
      this.logger.info(`✓ Screenshot saved: ${fileName}`);
    } catch {
      this.logger.error(`Failed to take screenshot: ${fileName}`);
    }
  }

  /**
   * Hover over element
   */
  async hoverElement(locator, elementName = 'Element') {
    try {
      await locator.hover();
      this.logger.info(`✓ Hovered on: ${elementName}`);
    } catch (error) {
      this.logger.error(`Failed to hover on ${elementName}`);
      throw error;
    }
  }

  /**
   * Wait for element with retry logic
   */
  async waitWithRetry(actionFn, maxRetries = 3, delay = 1000) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await actionFn();
      } catch (error) {
        if (i < maxRetries - 1) {
          this.logger.warning(`Retry attempt ${i + 1}/${maxRetries} after ${delay}ms`);
          await this.page.waitForTimeout(delay);
        } else {
          this.logger.error(`All ${maxRetries} retry attempts failed`);
          throw error;
        }
      }
    }
  }

  /**
   * Clear and fill text input
   */
  async clearAndFillInput(locator, value, fieldName = 'Field') {
    try {
      await this.waitForElement(locator, TIMEOUTS.MEDIUM, `${fieldName} to be visible`);
      await humanMoveTo(this.page, locator); // smooth cursor glide (headed local runs only)
      await locator.click({ clickCount: 3 }); // select existing text so typing replaces it
      await this.typeLikeHuman(locator, value);
      this.logger.info(`✓ Filled ${fieldName}: ${value}`);
    } catch (error) {
      this.logger.error(`Failed to clear and fill ${fieldName}`);
      throw error;
    }
  }

  /**
   * Fill a date-picker input. Unlike a plain text field, date pickers usually
   * open a calendar popup on focus and need the typed value committed with
   * Enter (and the popup dismissed with Escape) before the form can be saved.
   * Works with `[data-test="dp-input"]`-style pickers as well as native
   * `<input type="date">`. Pass an ISO string (e.g. "2026-07-15").
   */
  async fillDate(locator, value, fieldName = 'Date') {
    try {
      await this.waitForElement(locator, TIMEOUTS.MEDIUM, `${fieldName} to be visible`);
      await locator.click();
      await locator.fill(String(value));
      // Commit the typed value / close the calendar popup. Both are best-effort
      // because some pickers auto-commit and have no popup to dismiss.
      await locator.press('Enter').catch(() => {});
      await this.page.keyboard.press('Escape').catch(() => {});
      this.logger.info(`✓ Set ${fieldName}: ${value}`);
    } catch (error) {
      this.logger.error(`Failed to set date ${fieldName}`);
      throw error;
    }
  }

  /**
   * Type into the table search box to filter rows. Returns the search locator
   * so callers can chain further assertions/keystrokes.
   */
  async searchInTable(term, testId = 'table-search') {
    const search = this.page.getByTestId(testId);
    await this.clearAndFillInput(search, term, 'Table search');
    return search;
  }

  /**
   * Assert the matching success toast is shown after a save/update/delete.
   * Centralises the `Successfully Saved/Updated/Deleted` assertion so specs
   * read `await page.expectSuccessAlert('saved')` instead of repeating the
   * `expect(locator).toBeVisible()` boilerplate.
   *
   * @param {'saved'|'updated'|'deleted'} action
   */
  async expectSuccessAlert(action = 'saved', timeout = TIMEOUTS.LONG) {
    const alerts = {
      saved: this.successSavedAlert,
      updated: this.successUpdatedAlert,
      deleted: this.successDeletedAlert,
    };
    const alert = alerts[action];
    if (!alert) {
      throw new Error(`Unknown success action "${action}" — use "saved", "updated", or "deleted".`);
    }
    await expect(alert, `"${action}" success alert should be visible`).toBeVisible({ timeout });
    return alert;
  }

  /**
   * Wait for a success toast to disappear before the next action (they can
   * overlap row menus / block clicks). Best-effort — never throws.
   * Called without an action, it waits for every success toast variant,
   * so flows don't need to know whether the last action saved or updated.
   *
   * @param {'saved'|'updated'|'deleted'} [action]
   */
  async dismissSuccessAlert(action) {
    const alerts = {
      saved: this.successSavedAlert,
      updated: this.successUpdatedAlert,
      deleted: this.successDeletedAlert,
    };
    const targets = action ? [alerts[action]].filter(Boolean) : Object.values(alerts);
    await Promise.all(
      targets.map((alert) =>
        alert.waitFor({ state: 'hidden', timeout: TIMEOUTS.FORM_SUBMISSION }).catch(() => {})
      )
    );
  }

  /**
   * Standard delete confirmation flow that requires copying and inputting a temporary code.
   */
  async confirmDeleteWithCode() {
    const copyBtn = this.page.getByTestId('copy-delete-code');
    const input = this.page.getByTestId('confirm-delete-code');
    const confirmBtn = this.page.getByTestId('delete-confirm-btn');
    const prefixCode = this.page.getByTestId('delete-prefix-code');

    await copyBtn.click();
    const code = await prefixCode.inputValue();
    await input.click({ clickCount: 3 });
    await input.fill(code);
    await confirmBtn.click();
  }

  /**
   * Select a random user from the 'Select Users' dropdown.
   */
  async selectRandomUser() {
    const option = await this.selectRandomDropdownOption(this.page.getByText('Select Users'), 'Users', {
      required: false,
    });
    if (!option) return null;
    const selectedUser = await option.innerText();
    await option.click();
    return selectedUser.trim();
  }
}
