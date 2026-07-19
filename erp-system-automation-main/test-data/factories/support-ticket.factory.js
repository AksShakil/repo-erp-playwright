import { faker } from '@faker-js/faker';

/**
 * @typedef {Object} SupportTicketData
 * @property {string} priority
 * @property {string} category
 * @property {string} subject
 * @property {string} message
 */

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const CATEGORIES = [
  'Billing & Subscription',
  'Technical Issue',
  'General Inquiry',
  'Feature Request',
];

/**
 * Generates support ticket data with a unique subject so a created ticket can
 * be found again in the table via search on the shared trial tenant.
 *
 * Priority/category default to the first known-safe options; override them to
 * exercise a random pick.
 * @param {{ priority?: string, category?: string }} [overrides]
 * @returns {SupportTicketData}
 */
export function generateSupportTicketData({ priority, category } = {}) {
  const uniqueSuffix = faker.string.alphanumeric(6).toUpperCase();
  return {
    priority: priority ?? faker.helpers.arrayElement(PRIORITIES),
    category: category ?? CATEGORIES[0],
    subject: `Test ticket ${uniqueSuffix}`,
    message: faker.lorem.sentence(),
  };
}

export { PRIORITIES as SUPPORT_TICKET_PRIORITIES, CATEGORIES as SUPPORT_TICKET_CATEGORIES };
