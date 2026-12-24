import { Locator, Page } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly topNav: Locator;
  readonly navHomeLink: Locator;
  readonly navProfileLink: Locator;
  readonly navCalendarLink: Locator;
  readonly navAboutLink: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.topNav = page.locator('app-top-navigation');
    this.navHomeLink = this.topNav.locator('a[href="/home"]');
    this.navProfileLink = this.topNav.locator('a[href="/profile"]');
    this.navCalendarLink = this.topNav.locator('a[href="/competitions"]');
    this.navAboutLink = this.topNav.locator('a[href="/about"]');
    this.logoutButton = this.topNav.getByRole('button', { name: 'Logout' });
  }

  async goToHome(): Promise<void> {
    await this.navHomeLink.click();
    await this.page.waitForURL('**/home');
  }

  async goToProfile(): Promise<void> {
    await this.navProfileLink.click();
    await this.page.waitForURL('**/profile');
  }

  async goToPredictionsCalendar(): Promise<void> {
    await this.navCalendarLink.click();
    await this.page.waitForURL('**/competitions');
  }

  async goToAbout(): Promise<void> {
    await this.navAboutLink.click();
    await this.page.waitForURL('**/about');
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
    await this.page.waitForURL('**/login');
  }
}
