import { faker } from '@faker-js/faker';

/**
 * @typedef {Object} EmailTemplateData
 * @property {string} templateName
 * @property {string} body
 */

/**
 * Body builders keyed by template name. Each keeps the app's `[placeholder]`
 * tokens intact and only varies the signing company name so a save produces
 * a genuinely different body each run.
 */
const BODY_BUILDERS = {
  'Client Payment': (company) =>
    `Dear [name],\n\nThank you for your recent payment.\n\nAmount Paid: Tk [amount]\nDiscount: Tk [discount]\nTransaction ID: [trxid]\nTotal Due Amount: Tk [due]\nDate: [date]\n\nWe appreciate your timely payment.\n\nBest regards,\n${company}`,
  'Supplier Payment': (company) =>
    `Dear [name],\n\nThank you for your payment towards your supply order.\n\nAmount Paid: Tk [amount]\nDiscount: Tk [discount]\nTransaction ID: [trxid]\nRemaining Due: Tk [due]\nDate: [date]\n\nWe value our partnership and appreciate your business.\n\nSincerely,\n${company}`,
  'Empty Cylinder Receive': (company) =>
    `Dear [name],\n\nWe have received [quantity] empty [cylinder_type] from you.\n\nAdvance Quantity: [advance_qty]\nEmpty Due: [due]\nDate: [date]\n\n${company}`,
  'Empty Cylinder Return': (company) =>
    `Dear [name],\n\nWe have returned [quantity] empty [cylinder_type].\n\nAdvance Quantity: [advance_qty]\nEmpty Due: [due]\nDate: [date]\n\n${company}`,
  'Advance Payment Client In': (company) =>
    `Dear [name],\n\nWe have received your advance payment.\n\nAmount Paid: Tk [amount]\nTransaction ID: [trxid]\nRemaining Due: Tk [due]\nDate: [date]\n\nThank you for your business. We look forward to serving you.\n\nBest regards,\n${company}`,
  'Advance Payment Client Out': (company) =>
    `Dear [name],\n\nWe have processed an advance payment adjustment.\n\nAmount Adjusted: Tk [amount]\nTransaction ID: [trxid]\nRemaining Due: Tk [due]\nDate: [date]\n\nThank you for choosing us.\n\nSincerely,\n${company}`,
  'Advance Payment Supplier In': (company) =>
    `Dear [name],\n\nWe have received your advance payment.\n\nAmount Paid: Tk [amount]\nTransaction ID: [trxid]\nRemaining Due: Tk [due]\nDate: [date]\n\nWe look forward to fulfilling your order.\n\nBest regards,\n${company}`,
};

/**
 * Builds an update payload for the given template with a random company name
 * baked into the body.
 * @param {string} templateName one of BODY_BUILDERS' keys
 * @returns {EmailTemplateData}
 */
export function generateEmailTemplateData(templateName) {
  const builder = BODY_BUILDERS[templateName];
  if (!builder) {
    throw new Error(
      `Unknown email template "${templateName}" — valid: ${Object.keys(BODY_BUILDERS).join(', ')}`
    );
  }
  return {
    templateName,
    body: builder(faker.company.name()),
  };
}
