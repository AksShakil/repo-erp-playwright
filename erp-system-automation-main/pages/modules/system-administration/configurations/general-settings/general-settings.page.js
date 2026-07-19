import { ConfigurationPage } from '../configuration-base.page.js';
import { clickRandomMapLocation } from '../../../../components/map.component.js';

export class GeneralSettingsPage extends ConfigurationPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, {
      entityName: 'General Settings',
      linkName: 'General Settings General',
      urlPath: '/configurations/general-settings',
    });

    // Company info
    this.txtCompanyName = page.getByTestId('company-name');
    this.txtCompanyShortName = page.getByTestId('company-short-name');
    this.map = page.locator('#map');

    // Contact info
    this.txtPhone1 = page.getByTestId('phone-1');
    this.txtPhone2 = page.getByTestId('phone-2');
    this.txtProprietorName = page.getByTestId('proprietor-name');
    this.txtPrimaryEmail = page.getByTestId('primary-email');
    this.txtSecondaryEmail = page.getByTestId('secondary-email');
  }

  /**
   * Fill the company info section and pick a random map location, then save.
   * Assertion of the "Successfully Updated" toast stays in the spec.
   * @param {import('../../../../../test-data/factories/general-settings.factory.js').CompanyInfoData} data
   */
  async updateCompanyInfo(data) {
    await this.clearAndFillInput(this.txtCompanyName, data.companyName, 'Company Name');
    await this.clearAndFillInput(this.txtCompanyShortName, data.shortName, 'Company Short Name');
    await clickRandomMapLocation(this.page, { logger: this.logger });
    await this.saveSettings();
  }

  /**
   * Fill the contact info section, then save.
   * @param {import('../../../../../test-data/factories/general-settings.factory.js').ContactInfoData} data
   */
  async updateContactInfo(data) {
    await this.clearAndFillInput(this.txtPhone1, data.phone1, 'Phone 1');
    await this.clearAndFillInput(this.txtPhone2, data.phone2, 'Phone 2');
    await this.clearAndFillInput(this.txtProprietorName, data.proprietorName, 'Proprietor Name');
    await this.clearAndFillInput(this.txtPrimaryEmail, data.primaryEmail, 'Primary Email');
    await this.clearAndFillInput(this.txtSecondaryEmail, data.secondaryEmail, 'Secondary Email');
    await this.saveSettings();
  }
}

export default GeneralSettingsPage;
