import { test, expect } from '../../../../../utils/fixtures.js';

test.describe('Module Settings', () => {

  test('TC_01 - Module Settings page loads with the correct URL @smoke @module-settings', async ({ page, moduleSettingsPage }) => {
    await moduleSettingsPage.waitForLoaderGone();
    await expect(page).toHaveURL(/\/configurations\/module-settings/);
  });

  test('TC_02 - Toggle a random module setting and save @smoke @module-settings', async ({ moduleSettingsPage }) => {
    const toggledIndex = await moduleSettingsPage.toggleRandomSettingAndSave();
    console.log('Toggled setting index:', toggledIndex);

    // Restore the shared tenant to its original state
    await moduleSettingsPage.toggleAndSave(toggledIndex);
  });

  test('TC_03 - Select a random module option from the dropdown @regression @module-settings', async ({ moduleSettingsPage }) => {
    const selectedModule = await moduleSettingsPage.selectRandomModule();
    console.log('Selected module:', selectedModule);

    // The module's toggle list must render after selection
    await expect(moduleSettingsPage.visibleToggles.first()).toBeVisible();
  });

  test('TC_04 - Toggle a setting inside a randomly selected module and save @regression @module-settings', async ({ moduleSettingsPage }) => {
    const selectedModule = await moduleSettingsPage.selectRandomModule();
    console.log('Selected module:', selectedModule);

    const toggledIndex = await moduleSettingsPage.toggleRandomSettingAndSave();
    console.log('Toggled setting index:', toggledIndex);

    // Restore the shared tenant to its original state
    await moduleSettingsPage.toggleAndSave(toggledIndex);
  });

  test('TC_05 - Toggle and restore the first three default settings @regression @module-settings', async ({ moduleSettingsPage }) => {
    // Covers the raw suite's fixed-index toggle sets (Return / Adjust /
    // Over Cylinder, payment, discount, ...) without brittle nth-CSS chains:
    // each switch is flipped twice so its original state is restored.
    const count = await moduleSettingsPage.countVisibleToggles();
    const togglesToVerify = Math.min(count, 3);

    for (let index = 0; index < togglesToVerify; index++) {
      await moduleSettingsPage.toggleTwiceAndRestore(index);
    }
  });

});
