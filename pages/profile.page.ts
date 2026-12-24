import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProfilePage extends BasePage {
  readonly changePasswordTab: Locator;
  readonly displayNameTab: Locator;
  readonly deleteAccountTab: Locator;
  readonly contentTitle: Locator;

  readonly oldPasswordInput: Locator;
  readonly newPasswordInput: Locator;
  readonly confirmNewPasswordInput: Locator;
  readonly updatePasswordButton: Locator;

  readonly newDisplayNameInput: Locator;
  readonly updateDisplayNameButton: Locator;

  readonly deleteConfirmPasswordInput: Locator;
  readonly permanentlyDeleteButton: Locator;

  constructor(page: Page) {
    super(page);
    const sidebar = page.locator('mat-card.sidebar');
    this.changePasswordTab = sidebar.getByRole('button', { name: /Change Password/i });
    this.displayNameTab = sidebar.getByRole('button', { name: /Display Name/i });
    this.deleteAccountTab = sidebar.getByRole('button', { name: /Delete Account/i });
    this.contentTitle = page.locator('mat-card.content mat-card-title');

    this.oldPasswordInput = page.locator('input[name="oldPassword"]');
    this.newPasswordInput = page.locator('input[name="newPassword"]');
    this.confirmNewPasswordInput = page.locator('input[name="confirmPassword"]');
    this.updatePasswordButton = page.getByRole('button', { name: 'Update Password' });

    this.newDisplayNameInput = page.locator('input[name="newDisplayName"]');
    this.updateDisplayNameButton = page.getByRole('button', { name: 'Update Display Name' });

    this.deleteConfirmPasswordInput = page.locator('input[name="deleteConfirmPassword"]');
    this.permanentlyDeleteButton = page.getByRole('button', { name: 'Permanently Delete Account' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/profile', { waitUntil: 'networkidle' });
  }

  async changeDisplayName(newDisplayName: string): Promise<string> {
    await this.displayNameTab.click();
    await this.newDisplayNameInput.fill(newDisplayName);

    const dialogPromise = this.page.waitForEvent('dialog');
    await this.updateDisplayNameButton.click();
    const dialog = await dialogPromise;
    const message = dialog.message();
    await dialog.accept();
    return message;
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<string> {
    await this.changePasswordTab.click();
    await this.oldPasswordInput.fill(oldPassword);
    await this.newPasswordInput.fill(newPassword);
    await this.confirmNewPasswordInput.fill(newPassword);

    const dialogPromise = this.page.waitForEvent('dialog');
    await this.updatePasswordButton.click();
    const dialog = await dialogPromise;
    const message = dialog.message();
    await dialog.accept();
    return message;
  }

  async deleteAccount(password: string): Promise<string[]> {
    await this.deleteAccountTab.click();
    await this.deleteConfirmPasswordInput.fill(password);

    const messages: string[] = [];
    const onDialog = async (dialog: import('@playwright/test').Dialog) => {
      messages.push(dialog.message());
      await dialog.accept();
    };
    this.page.on('dialog', onDialog);
    try {
      await this.permanentlyDeleteButton.click();
      await this.page.waitForURL('**/login', { timeout: 15_000 });
    } finally {
      this.page.off('dialog', onDialog);
    }
    return messages;
  }
}
