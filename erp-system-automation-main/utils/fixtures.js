/**
 * Page-object injection fixtures — import `test`/`expect` from this file in
 * module specs instead of utils/test-base.js. Each fixture hands the test an
 * already-navigated page object (authenticated via storageState, see
 * tests/auth.setup.js), so specs read:
 *
 *   test('creates a unit', async ({ unitPage }) => { ... });
 *
 * All fixtures are lazy: a page object is only instantiated (and its module
 * only navigated to) when the test destructures it.
 */
import { test as base, expect } from './test-base.js';
import { showTestNameBanner } from './visualUtils.js';
import { SupplierPage } from '../pages/modules/peoples/supplier/supplier.page.js';
import { ClientPage } from '../pages/modules/peoples/client/client.page.js';
import { UnitPage } from '../pages/modules/system-administration/managements/unit/unit.page.js';
import { WarehousePage } from '../pages/modules/system-administration/managements/warehouse/warehouse.page.js';
import { BeneficiaryAccountPage } from '../pages/modules/system-administration/managements/beneficiary-account/beneficiary-account.page.js';
import { AreaPage } from '../pages/modules/system-administration/managements/area/area.page.js';
import { BankPage } from '../pages/modules/system-administration/managements/bank/bank.page.js';
import { AiPromptsPage } from '../pages/modules/system-administration/managements/ai-prompts/ai-prompts.page.js';
import { SupportTicketPage } from '../pages/modules/system-administration/managements/support-ticket/support-ticket.page.js';
import { GeneralSettingsPage } from '../pages/modules/system-administration/configurations/general-settings/general-settings.page.js';
import { ModuleSettingsPage } from '../pages/modules/system-administration/configurations/module-settings/module-settings.page.js';
import { EmailTemplatePage } from '../pages/modules/system-administration/configurations/email-template/email-template.page.js';
import { BuyerPage } from '../pages/modules/peoples/buyer/buyer.page.js';
/**
 * Build a fixture that instantiates the page object and navigates to its
 * module (every CRUD/configuration page exposes `navigateToModule`).
 * @template T
 * @param {new (page: import('@playwright/test').Page) => T} PageObject
 */
const modulePageFixture =
  (PageObject) =>
  async ({ page }, use, testInfo) => {
    await page.goto('/dashboard');
    const modulePage = new PageObject(page);
    await modulePage.navigateToModule();
    // Live "🚀 Running Test: ..." toast on the module page before the test
    // body runs (headed local runs only — no-op on CI/headless).
    await showTestNameBanner(page, testInfo.title);
    await use(modulePage);
  };

export const test = base.extend({
  supplierPage: modulePageFixture(SupplierPage),
  clientPage: modulePageFixture(ClientPage),
  unitPage: modulePageFixture(UnitPage),
  warehousePage: modulePageFixture(WarehousePage),
  beneficiaryAccountPage: modulePageFixture(BeneficiaryAccountPage),
  areaPage: modulePageFixture(AreaPage),
  bankPage: modulePageFixture(BankPage),
  aiPromptsPage: modulePageFixture(AiPromptsPage),
  supportTicketPage: modulePageFixture(SupportTicketPage),
  generalSettingsPage: modulePageFixture(GeneralSettingsPage),
  moduleSettingsPage: modulePageFixture(ModuleSettingsPage),
  emailTemplatePage: modulePageFixture(EmailTemplatePage),
  buyerPage: modulePageFixture(BuyerPage),
});

export { expect };
