import { expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { BaseCRUDPage } from '../../crud-base.page.js';
import { TIMEOUTS } from '../../../utils/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(__dirname, '..', '..', '..', 'fixtures', 'files');

/**
 * Shared page object for the "Peoples" CRUD modules (Suppliers, Clients).
 * On top of the BaseCRUDPage shell they share: an Existing tab, avatar +
 * attachment uploads with the copy-the-code file deletion, an adjust-due
 * modal, and the Stay/Leave close confirmation.
 *
 * Subclasses declare their sidebar submenu + form fields, and bind
 * `this.avatarInput` / `this.attachmentInput` for the upload helpers.
 */
export class PeoplesPage extends BaseCRUDPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {Object} config
   * @param {string} config.entityName     Human name used in logs/assertions (e.g. "Supplier")
   * @param {string} config.submenuTestId  data-testid of the Peoples sidebar submenu entry
   * @param {string} config.formReadyTestId data-testid of the first-name input
   *                                        (doubles as the "form is open" signal)
   * @param {string} [config.saveTestId]   data-testid of the save/submit button when the
   *                                        module doesn't use the default "Save" button text
   */
  constructor(page, { entityName, submenuTestId, formReadyTestId, saveTestId }) {
    super(page, {
      entityName,
      nav: { menuTestId: 'sidebar-menu-peoples', submenuTestId },
      formReadyTestId,
      saveTestId,
    });

    // File uploads — subclasses bind the module's real inputs
    /** @type {import('@playwright/test').Locator|null} */
    this.avatarInput = null;
    /** @type {import('@playwright/test').Locator|null} */
    this.attachmentInput = null;
    this.deleteAvatarBtn = page.locator('.single-trash > .close-icon');
    this.deleteAttachmentBtn = page.locator('.actions > .close-icon').last();

    // Adjust due modal — the modal keeps the "Update" button text even in
    // modules whose main form uses a test-id submit button
    this.adjustAmountInput = page.getByTestId('adjust-amount');
    this.adjustUpdateBtn = page.locator('button').filter({ hasText: 'Update' });

    // Close confirmation
    this.stayBtn = page.locator('button').filter({ hasText: 'Stay' });
    this.leaveBtn = page.locator('button').filter({ hasText: 'Leave' });
  }

  async openExistingTab() {
    await this.page.getByText('Existing').click();
  }

  async uploadAvatar(filename) {
    await this.avatarInput.setInputFiles(path.join(fixturesDir, filename));
  }

  async uploadAttachment(filename) {
    await this.attachmentInput.setInputFiles(path.join(fixturesDir, filename));
  }

  /**
   * Delete an uploaded avatar/attachment via its trash icon using the
   * copy-the-code confirmation flow. Attachment delete buttons only render
   * on hover, hence the extra scroll + hover for `isAttachment`.
   */
  async deleteFileWithCode(deleteBtn, isAttachment = false) {
    if (isAttachment) {
      await deleteBtn.scrollIntoViewIfNeeded();
      await this.page.locator('.file-item-box').last().hover();
      await expect(deleteBtn).toBeVisible({ timeout: TIMEOUTS.SHORT });
    }
    await deleteBtn.click();
    await this.confirmDeleteWithCode();
  }

  /** Fill the adjust-due modal amount and confirm with its Update button. */
  async adjustAmount(amount) {
    await this.clearAndFillInput(this.adjustAmountInput, amount, 'Adjust Amount');
    await this.adjustUpdateBtn.click();
  }

  /** Close the form modal, then choose "Stay" on the confirmation prompt. */
  async confirmCloseAndStay() {
    await this.closeModalBtn.click();
    await expect(this.stayBtn).toBeVisible({ timeout: TIMEOUTS.LONG });
    await this.stayBtn.click();
  }
}

export default PeoplesPage;
