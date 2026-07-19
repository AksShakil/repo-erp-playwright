import { expect } from '@playwright/test';
import { ConfigurationPage } from '../configuration-base.page.js';
import { TIMEOUTS } from '../../../../../utils/constants.js';

/**
 * Names of the templates in the "select-template" dropdown.
 */
export const EMAIL_TEMPLATE_OPTIONS = [
  'Client Payment',
  'Supplier Payment',
  'Empty Cylinder Receive',
  'Empty Cylinder Return',
  'Advance Payment Client In',
  'Advance Payment Client Out',
  'Advance Payment Supplier In',
];

/**
 * Email Template module (System Administration > Configurations > Email
 * Template). A settings form: pick a template, edit its subject/body, Save.
 * Reuses the Configurations shell (sidebar nav + `save` button + loader
 * overlay) from ConfigurationPage.
 *
 * Its sidebar link opens the editor directly (no dedicated URL fragment to
 * assert against like Module/General Settings), so `navigateToModule` is
 * overridden to skip the URL check and just wait for the template picker.
 */
export class EmailTemplatePage extends ConfigurationPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Email Template',
      linkName: 'Email Template Email Template',
      urlPath: '/configurations/email-template',
    });

    this.selectTemplateTrigger = page.getByTestId('select-template');
    this.subjectInput = page.getByTestId('subject');
    // Every seeded template body starts with "Dear [name]," — a stable anchor
    // for locating the correct body textbox on the page.
    this.bodyTextbox = page.getByRole('textbox').filter({ hasText: 'Dear [name],' });
  }

  /** Navigate: System Administration > Configurations > Email Template. */
  async navigateToModule() {
    await this.clickElement(this.sidebarSystemAdministration, 'System Administration menu');
    await this.clickElement(this.sidebarConfigurations, 'Configurations submenu');
    await this.clickElement(this.moduleLink, 'Email Template link');
    await expect(this.selectTemplateTrigger, 'Email Template form should load')
      .toBeVisible({ timeout: TIMEOUTS.NAVIGATION });
    await this.waitForLoaderGone();
  }

  /**
   * Open the template dropdown and pick a specific template by name. The
   * dropdown has rendered options inconsistently (role="option", <label>,
   * or plain text), so `.or()` covers all three variants.
   * @param {string} templateName
   */
  async selectTemplate(templateName) {
    await this.clickElement(this.selectTemplateTrigger, 'Template dropdown');
    const listbox = this.page.getByRole('listbox');
    await expect(listbox, 'Template listbox should open').toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    const option = listbox
      .getByRole('option', { name: templateName, exact: true })
      .or(listbox.locator('label').filter({ hasText: templateName }))
      .or(listbox.getByText(templateName, { exact: true }))
      .first();
    await this.clickElement(option, `Template option: ${templateName}`);
  }

  /** Replace the subject field content. */
  async fillSubject(text) {
    await this.clearAndFillInput(this.subjectInput, text, 'Subject');
  }

  /** Replace the body textbox content. */
  async fillBody(text) {
    await this.clearAndFillInput(this.bodyTextbox, text, 'Body');
  }

  /**
   * Select a named template, optionally update the subject, replace the
   * body, and save.
   * @param {{ templateName: string, subject?: string, body: string }} params
   */
  async updateTemplate({ templateName, subject, body }) {
    await this.selectTemplate(templateName);
    if (subject) {
      await this.fillSubject(subject);
    }
    await this.fillBody(body);
    await this.saveSettings();
  }
}

export default EmailTemplatePage;
