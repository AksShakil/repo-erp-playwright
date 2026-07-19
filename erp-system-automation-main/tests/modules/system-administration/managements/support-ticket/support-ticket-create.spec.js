import { test, expect } from '../../../../../utils/fixtures.js';
import { generateSupportTicketData } from '../../../../../test-data/factories/support-ticket.factory.js';

test.describe('Support Ticket management — Create', () => {

  test('TC_01 - Create a support ticket with random data and verify it in the table @smoke @support-ticket', async ({ page, supportTicketPage }) => {
    const ticket = generateSupportTicketData({ priority: 'High' });

    await supportTicketPage.createTicket(ticket);

    // Verify the created ticket surfaces via search on its unique subject
    await supportTicketPage.dismissSuccessAlert('saved');
    await supportTicketPage.searchRow(ticket.subject);
    await expect(page.getByRole('row', { name: ticket.subject }).first()).toBeVisible();
  });

  test('TC_02 - Create a support ticket with a random priority @regression @support-ticket', async ({ page, supportTicketPage }) => {
    const ticket = generateSupportTicketData();

    await supportTicketPage.createTicket(ticket);

    await supportTicketPage.dismissSuccessAlert('saved');
    await supportTicketPage.searchRow(ticket.subject);
    await expect(page.getByRole('row', { name: ticket.subject }).first()).toBeVisible();
  });

});
