import { expect } from '@playwright/test';
import { BaseCRUDPage } from '../../../../crud-base.page.js';
import { waitForRow, triggerRowAction } from '../../../../components/data-table.component.js';
import { TIMEOUTS } from '../../../../../utils/constants.js';

/**
 * Support Tickets module (System Administration > Managements > Support
 * Tickets). A data table like the other Managements modules — add / search /
 * date filter / row actions — but its create form has no "name" field:
 * instead it takes a priority, a category, a subject, and a message. So it
 * extends BaseCRUDPage directly (not ManagementPage) and treats the Subject
 * field as the "form is open" signal.
 *
 * Support Tickets sits under the Managements submenu but is reached through
 * its own `sidebar-menu-support-tickets` entry rather than a listing link,
 * hence the custom `navigateToModule`.
 */
export class SupportTicketPage extends BaseCRUDPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'Support Ticket',
      nav: {
        menuTestId: 'sidebar-menu-system-administration',
        submenuTestId: 'sidebar-submenu-managements',
      },
      formReadyTestId: 'subject',
    });

    // Support-tickets specific sidebar entry + form fields
    this.supportTicketsMenu = page.getByTestId('sidebar-menu-support-tickets');
    this.priorityTrigger = page.getByText('Select Ticket Priority');
    this.categoryTrigger = page.getByText('Select Ticket Category');
    this.subjectInput = page.getByTestId('subject');
    // The message editor is the second textbox on the form (the first is the
    // subject); it exposes no dedicated test id.
    this.messageInput = page.getByRole('textbox').nth(1);

    // Reply flow
    this.replyMessageInput = page.getByTestId('type-message-here');
    this.viewHeading = page.getByRole('heading', { name: 'Support Ticket View' });
  }

  /** Navigate: System Administration > Managements > Support Tickets. */
  async navigateToModule() {
    await this.clickElement(this.sidebarMenu, 'System Administration menu');
    await this.clickElement(this.sidebarSubmenu, 'Managements submenu');
    await this.dismissPopupIfPresent();
    await this.clickElement(this.supportTicketsMenu, 'Support Tickets menu');
    await expect(this.addBtn, 'Support Tickets table should load').toBeVisible({ timeout: TIMEOUTS.NAVIGATION });
  }

  /**
   * Pick a ticket priority (Low / Medium / High / Urgent). Options render as
   * `<label>`s inside the dropdown; anchored-regex matching avoids partial
   * collisions.
   * @param {string} priority
   */
  async selectPriority(priority) {
    await this.clickElement(this.priorityTrigger, 'Ticket priority dropdown');
    await this.clickElement(
      this.page.locator('label').filter({ hasText: new RegExp(`^${priority}$`) }),
      `Priority: ${priority}`
    );
  }

  /**
   * Pick a ticket category by its visible label.
   * @param {string} category
   */
  async selectCategory(category) {
    await this.clickElement(this.categoryTrigger, 'Ticket category dropdown');
    await this.clickElement(this.page.getByText(category, { exact: true }), `Category: ${category}`);
  }

  /**
   * Create a support ticket through the UI and assert the success toast.
   * @param {{ priority: string, category: string, subject: string, message: string }} data
   */
  async createTicket({ priority, category, subject, message }) {
    await this.openAddModal();
    await this.selectPriority(priority);
    await this.selectCategory(category);
    await this.clearAndFillInput(this.subjectInput, subject, 'Subject');
    await this.clearAndFillInput(this.messageInput, message, 'Message');
    await this.save();
    await this.expectSuccessAlert('saved');
  }

  /**
   * Open the View modal for the ticket row matching `keyword` (subject text),
   * verify the view heading, then close it.
   * @param {string} keyword
   */
  async viewTicket(keyword) {
    const row = await waitForRow(this.page, keyword, TIMEOUTS.EXTRA_LONG);
    await triggerRowAction(row, 'view');
    await expect(this.viewHeading, 'Support Ticket View modal should open')
      .toBeVisible({ timeout: TIMEOUTS.LONG });
    await this.closeModalBtn.click();
    await expect(this.viewHeading).toBeHidden({ timeout: TIMEOUTS.MEDIUM });
  }

  /**
   * Reply to the ticket row matching `keyword` with `message`, then assert
   * the update toast.
   * @param {string} keyword
   * @param {string} message
   */
  async replyToTicket(keyword, message) {
    const row = await waitForRow(this.page, keyword, TIMEOUTS.EXTRA_LONG);
    await triggerRowAction(row, 'replay');
    await this.clearAndFillInput(this.replyMessageInput, message, 'Reply message');
    await this.replyMessageInput.press('Enter');
    await this.expectSuccessAlert('updated');
  }
}

export default SupportTicketPage;
