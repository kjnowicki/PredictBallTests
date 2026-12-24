import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class HomePage extends BasePage {
  readonly yourCompetitionsCard: Locator;
  readonly yourTasksCard: Locator;
  readonly competitionRows: Locator;
  readonly taskRows: Locator;
  readonly joinNowButton: Locator;
  readonly joinDialog: Locator;

  constructor(page: Page) {
    super(page);
    this.yourCompetitionsCard = page.locator('mat-card').filter({ hasText: 'Your competitions' });
    this.yourTasksCard = page.locator('mat-card').filter({ hasText: 'Your Tasks' });
    this.competitionRows = this.yourCompetitionsCard.locator('tbody tr.mat-mdc-row');
    this.taskRows = this.yourTasksCard.locator('tbody tr.mat-mdc-row');
    this.joinNowButton = this.yourCompetitionsCard.getByRole('button', { name: 'Join now' });
    this.joinDialog = page.locator('mat-dialog-container');
  }

  async goto(): Promise<void> {
    await this.page.goto('/home');
  }

  getCompetitionLink(name: string): Locator {
    return this.yourCompetitionsCard.getByRole('link', { name, exact: true });
  }

  async openCompetition(name: string): Promise<void> {
    await this.getCompetitionLink(name).click();
    await this.page.waitForURL('**/competition/**');
  }

  async openJoinCompetitionsModal(): Promise<void> {
    await this.joinNowButton.click();
    await this.joinDialog.waitFor({ state: 'visible' });
  }

  async getFirstAvailableCompetitionName(): Promise<string> {
    const link = this.joinDialog.locator('tbody tr.mat-mdc-row a').first();
    await link.waitFor({ state: 'visible' });
    return (await link.innerText()).trim();
  }

  async joinCompetitionFromModal(name: string): Promise<void> {
    const row = this.joinDialog.locator('tbody tr').filter({ hasText: name }).first();
    const joinPromise = this.page.waitForResponse(
      (res) => res.request().method() === 'PUT' && /\/join\/\d+/.test(res.url()) && res.ok(),
      { timeout: 15_000 }
    );
    await row.getByRole('button', { name: 'Join', exact: true }).click();
    await joinPromise;
    await row.waitFor({ state: 'hidden' });
  }

  async closeJoinCompetitionsModal(): Promise<void> {
    await this.joinDialog.getByRole('button', { name: 'Close' }).click();
    await this.joinDialog.waitFor({ state: 'hidden' });
  }

  async ensureCompetitionJoined(name: string): Promise<void> {
    await this.yourCompetitionsCard.waitFor({ state: 'visible' });
    await this.page.waitForLoadState('networkidle');
    if (await this.getCompetitionLink(name).isVisible()) {
      return;
    }
    await this.openJoinCompetitionsModal();
    await this.joinCompetitionFromModal(name);
    await this.closeJoinCompetitionsModal();
  }
}
