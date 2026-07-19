import { expect } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { BasePage } from '../../../../base.page.js';
import { TIMEOUTS } from '../../../../../utils/constants.js';

/**
 * AI Prompts module (System Administration > Managements > AI Prompts).
 *
 * Unlike the other Managements entries this is not a CRUD table — it is a
 * single form: pick a module from the "select-module" dropdown, type the
 * prompt into the textbox, and Save. So it extends BasePage directly and
 * declares its own `navigateToModule` (matching the fixture contract used
 * by every other module page) rather than reusing the CRUD/Configuration
 * base classes.
 */
export class AiPromptsPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);

    // Navigation
    this.sidebarSystemAdministration = page.getByTestId('sidebar-menu-system-administration');
    this.sidebarManagements = page.getByTestId('sidebar-submenu-managements');
    this.dismissBtn = page.getByRole('button', { name: 'Dismiss' });
    this.moduleLink = page.getByRole('link', { name: 'AI Prompts AI Prompts' });

    // Form
    this.selectModuleTrigger = page.getByTestId('select-module');
    this.promptTextbox = page.getByRole('textbox').first();
    this.saveBtn = page.getByTestId('save');
  }

  /** Navigate: System Administration > Managements > AI Prompts. */
  async navigateToModule() {
    await this.clickElement(this.sidebarSystemAdministration, 'System Administration menu');
    await this.clickElement(this.sidebarManagements, 'Managements submenu');
    if (await this.isElementVisible(this.dismissBtn, 2000)) {
      await this.dismissBtn.click();
    }
    await this.clickElement(this.moduleLink, 'AI Prompts link');
    await expect(this.saveBtn, 'AI Prompts form should load').toBeVisible({ timeout: TIMEOUTS.NAVIGATION });
  }

  /**
   * Open the module dropdown and pick a random module option.
   * @returns {Promise<string>} the module chosen
   */
  async selectRandomModule() {
    await this.clickElement(this.selectModuleTrigger, 'Module dropdown');
    const options = this.page.getByRole('option');
    await expect(options.first(), 'Module options should load').toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    const texts = await options.allTextContents();
    const uniqueOptions = [...new Set(texts.map((t) => t.trim()).filter(Boolean))];
    const picked = faker.helpers.arrayElement(uniqueOptions);

    await this.page.getByRole('option').filter({ hasText: picked }).first().click();
    this.logger.info(`✓ Selected module: ${picked}`);
    return picked;
  }

  /** Replace the prompt textbox content with `text`. */
  async fillPrompt(text) {
    await this.clearAndFillInput(this.promptTextbox, text, 'AI prompt');
  }

  async save() {
    await this.clickElement(this.saveBtn, 'Save button');
  }

  /**
   * Fill and save a prompt for whatever module is currently selected.
   * @param {string} text
   */
  async savePrompt(text) {
    await this.fillPrompt(text);
    await this.save();
  }

  /**
   * Pick a random module first, then fill and save a prompt.
   * @param {string} text
   * @returns {Promise<string>} the module the prompt was saved for
   */
  async savePromptForRandomModule(text) {
    const module = await this.selectRandomModule();
    await this.fillPrompt(text);
    await this.save();
    return module;
  }
}

export default AiPromptsPage;
