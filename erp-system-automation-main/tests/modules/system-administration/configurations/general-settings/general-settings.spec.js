import { test, expect } from '../../../../../utils/fixtures.js';
import { generateCompanyInfoData, generateContactInfoData } from '../../../../../test-data/factories/general-settings.factory.js';

test.describe('General Settings', () => {

  test('TC_01 - General Settings page loads with the correct URL @smoke @general-settings', async ({ page, generalSettingsPage }) => {
    await generalSettingsPage.waitForLoaderGone();
    await expect(page).toHaveURL(/\/configurations\/general-settings/);
  });

  test('TC_02 - Update company info with random data and a random map location @smoke @general-settings', async ({ page, generalSettingsPage }) => {
    const companyInfo = generateCompanyInfoData();

    await generalSettingsPage.updateCompanyInfo(companyInfo);
    await expect(generalSettingsPage.successUpdatedAlert).toBeVisible();

    // Verify the saved value survives a reload, not just the toast
    await generalSettingsPage.dismissSuccessAlert('updated');
    await page.reload();
    await generalSettingsPage.waitForLoaderGone();
    await expect(generalSettingsPage.txtCompanyName).toHaveValue(companyInfo.companyName);
  });

  test('TC_03 - Update contact info with random data @regression @general-settings', async ({ page, generalSettingsPage }) => {
    const contactInfo = generateContactInfoData();

    await generalSettingsPage.updateContactInfo(contactInfo);
    await expect(generalSettingsPage.successUpdatedAlert).toBeVisible();

    // Verify the saved values survive a reload, not just the toast
    await generalSettingsPage.dismissSuccessAlert('updated');
    await page.reload();
    await generalSettingsPage.waitForLoaderGone();
    await expect(generalSettingsPage.txtProprietorName).toHaveValue(contactInfo.proprietorName);
    await expect(generalSettingsPage.txtPrimaryEmail).toHaveValue(contactInfo.primaryEmail);
  });

});
