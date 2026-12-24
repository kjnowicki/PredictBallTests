import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface RegisterUserData {
  displayName: string;
  username: string;
  password: string;
  confirmPassword?: string;
}

export class LoginPage extends BasePage {
  readonly loginCard: Locator;
  readonly registerCard: Locator;
  readonly loginError: Locator;
  readonly registerError: Locator;
  readonly snackBar: Locator;
  readonly loginUsernameInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginSubmitButton: Locator;

  readonly registerDisplayNameInput: Locator;
  readonly registerUsernameInput: Locator;
  readonly registerPasswordInput: Locator;
  readonly registerConfirmPasswordInput: Locator;
  readonly registerSubmitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.loginCard = page.locator('mat-card').filter({ has: page.locator('#login-username') });
    this.registerCard = page.locator('mat-card').filter({ has: page.locator('#reg-username') });
    this.loginError = this.loginCard.locator('mat-card-content > div').first();
    this.registerError = this.registerCard.locator('mat-card-content > div').first();
    this.snackBar = page.locator('mat-snack-bar-container:not([mat-exit])').last();

    this.loginUsernameInput = page.locator('#login-username');
    this.loginPasswordInput = page.locator('#login-password');
    this.loginSubmitButton = this.loginCard.getByRole('button', { name: 'Login' });

    this.registerDisplayNameInput = page.locator('#reg-display-name');
    this.registerUsernameInput = page.locator('#reg-username');
    this.registerPasswordInput = page.locator('#reg-password');
    this.registerConfirmPasswordInput = page.locator('#reg-confirm-password');
    this.registerSubmitButton = this.registerCard.getByRole('button', { name: 'Register' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/login', { waitUntil: 'networkidle' });
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.loginUsernameInput.fill(username);
    await this.loginPasswordInput.fill(password);
    await this.loginSubmitButton.click();
  }

  async loginExpectingFailure(username: string, password: string): Promise<number> {
    const authResponsePromise = this.page.waitForResponse(
      (res) =>
        res.request().method() === 'POST' && res.url().includes('/user/authenticate'),
      { timeout: 15_000 }
    );
    await this.login(username, password);
    const response = await authResponsePromise;
    return response.status();
  }

  async register(data: RegisterUserData): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.registerDisplayNameInput.fill(data.displayName);
    await this.registerUsernameInput.fill(data.username);
    await this.registerPasswordInput.fill(data.password);
    await this.registerConfirmPasswordInput.fill(data.confirmPassword ?? data.password);
    await this.registerSubmitButton.click();
  }
}
