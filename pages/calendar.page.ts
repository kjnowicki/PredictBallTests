import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CalendarPage extends BasePage {
  readonly heading: Locator;
  readonly dateRangeBadge: Locator;
  readonly predictionTiles: Locator;
  readonly loadMoreButton: Locator;
  readonly filterCompetitionsSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator('mat-card-title').filter({ hasText: 'Predictions Calendar' });
    this.dateRangeBadge = this.heading.locator('span').nth(1);
    this.predictionTiles = page.locator('app-prediction-tile');
    this.loadMoreButton = page.getByRole('button', { name: /Load more/i });
    this.filterCompetitionsSelect = page
      .locator('mat-form-field')
      .filter({ hasText: 'Filter Competitions' })
      .locator('mat-select');
  }

  async goto(): Promise<void> {
    await this.page.goto('/competitions');
  }

  async toggleCompetitionFilter(competitionName: string): Promise<void> {
    await this.filterCompetitionsSelect.click();
    const option = this.page.getByRole('option', { name: competitionName, exact: true });
    await option.click();
    await this.page.keyboard.press('Escape');
  }

  async loadMore(): Promise<void> {
    await this.loadMoreButton.click();
  }
}
