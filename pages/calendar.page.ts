import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CalendarPage extends BasePage {
  readonly heading: Locator;
  readonly predictionTiles: Locator;
  readonly loadMoreButton: Locator;
  readonly filterCompetitionsSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator('mat-card-title').filter({ hasText: 'Predictions Calendar' });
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
}
