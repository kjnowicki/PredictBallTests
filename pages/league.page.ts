import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class LeaguePage extends BasePage {
  readonly standingsTitle: Locator;
  readonly casualBadge: Locator;
  readonly standingsTable: Locator;
  readonly standingsRows: Locator;
  readonly shareCode: Locator;

  constructor(page: Page) {
    super(page);
    this.standingsTitle = page.locator('mat-card-title').first();
    this.casualBadge = this.standingsTitle.getByText('Casual League', { exact: true });
    this.standingsTable = page.locator('table').first();
    this.standingsRows = this.standingsTable.locator('tbody tr');
    this.shareCode = page.locator('mat-card').filter({ hasText: 'Share Code' }).locator('h3');
  }

  getPlayerRow(playerName: string): Locator {
    return this.standingsRows.filter({
      has: this.page.locator('td').nth(1).getByText(playerName, { exact: true }),
    });
  }
}
