import { test, expect } from '../../../../../utils/fixtures.js';
import { EMAIL_TEMPLATE_OPTIONS } from '../../../../../pages/modules/system-administration/configurations/email-template/email-template.page.js';
import { generateEmailTemplateData } from '../../../../../test-data/factories/email-template.factory.js';

test.describe('Email Template', () => {

  // One update test per seeded template — each selects the template, rewrites
  // its body with a fresh company name, saves, and asserts the update toast.
  for (const templateName of EMAIL_TEMPLATE_OPTIONS) {
    test(`TC - Update the "${templateName}" email template @regression @email-template`, async ({ emailTemplatePage }) => {
      const data = generateEmailTemplateData(templateName);

      await emailTemplatePage.updateTemplate(data);
      await expect(emailTemplatePage.successUpdatedAlert).toBeVisible();
    });
  }

});
