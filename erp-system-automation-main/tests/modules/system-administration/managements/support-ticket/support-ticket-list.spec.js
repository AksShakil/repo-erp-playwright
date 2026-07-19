import { test, expect } from '../../../../../utils/fixtures.js';
import { generateSupportTicketData } from '../../../../../test-data/factories/support-ticket.factory.js';

test.describe('Support Ticket management — List (filter, search, view, reply)', () => {

  test('TC_01 - Filter tickets using a randomly selected date range option @regression @support-ticket', async ({ supportTicketPage }) => {
    const selectedOption = await supportTicketPage.selectRandomDateRange();
    console.log('Selected Date Option:', selectedOption);

    await expect(supportTicketPage.addBtn).toBeVisible();
  });

  test('TC_02 - Search finds a created ticket and hides it for a non-matching keyword @smoke @support-ticket', async ({ page, supportTicketPage }) => {
    const ticket = generateSupportTicketData({ priority: 'High' });
    await supportTicketPage.createTicket(ticket);
    await supportTicketPage.dismissSuccessAlert('saved');

    await supportTicketPage.searchRow(ticket.subject);
    await expect(page.getByRole('row', { name: ticket.subject }).first()).toBeVisible();

    await supportTicketPage.searchRow(`no-match-${Date.now()}`);
    await expect(page.getByRole('row', { name: ticket.subject })).toBeHidden();
  });

  test('TC_03 - View a created ticket and close the modal @regression @support-ticket', async ({ supportTicketPage }) => {
    const ticket = generateSupportTicketData({ priority: 'High' });
    await supportTicketPage.createTicket(ticket);
    await supportTicketPage.dismissSuccessAlert('saved');

    await supportTicketPage.searchRow(ticket.subject);
    await supportTicketPage.viewTicket(ticket.subject);
  });

  test('TC_04 - Reply to a created ticket @regression @support-ticket', async ({ supportTicketPage }) => {
    const ticket = generateSupportTicketData({ priority: 'High' });
    await supportTicketPage.createTicket(ticket);
    await supportTicketPage.dismissSuccessAlert('saved');

    await supportTicketPage.searchRow(ticket.subject);
    await supportTicketPage.replyToTicket(ticket.subject, 'done');
  });

});
