import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { PredictionTileComponent } from './prediction-tile.component';

export type CompetitionTab = 'Predictions' | 'Leagues' | 'Teams' | 'About';

export class CompetitionPage extends BasePage {
  readonly title: Locator;
  readonly matchdayHeading: Locator;
  readonly predictionsSummary: Locator;
  readonly predictionTiles: Locator;
  readonly editableScoreInputs: Locator;
  readonly matchOfTheWeekToggleButton: Locator;
  readonly publicLeaguesTable: Locator;
  readonly yourLeaguesTable: Locator;
  readonly joinLeagueCodeInput: Locator;
  readonly joinLeagueButton: Locator;
  readonly createLeagueNameInput: Locator;
  readonly createLeagueCasualCheckbox: Locator;
  readonly createLeagueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.locator('mat-card-title').first();
    this.matchdayHeading = page.locator('h2').first();
    this.predictionsSummary = page.locator('.score-summary');
    this.predictionTiles = page.locator('app-prediction-tile');
    this.editableScoreInputs = this.predictionTiles.locator('input[type="number"]:not([disabled])');
    this.matchOfTheWeekToggleButton = page.getByRole('button', {
      name: /View Matches of the Week only|View all matches/i,
    });
    this.publicLeaguesTable = page.locator('h2', { hasText: 'Public Leagues' }).locator('+ table');
    this.yourLeaguesTable = page.locator('h2', { hasText: 'Your Leagues' }).locator('+ table');
    this.joinLeagueCodeInput = page.getByPlaceholder('Enter join code');
    this.joinLeagueButton = page.getByRole('button', { name: 'Join League' });
    this.createLeagueNameInput = page.getByPlaceholder('Enter league name');
    this.createLeagueCasualCheckbox = page.locator('label', { hasText: 'Casual League' }).locator('input[type="checkbox"]');
    this.createLeagueButton = page.getByRole('button', { name: 'Create', exact: true });
  }

  async goto(competitionCode: string): Promise<void> {
    await this.page.goto(`/competition/${competitionCode}`);
  }

  async openTab(tab: CompetitionTab): Promise<void> {
    await this.page.getByRole('tab', { name: tab, exact: true }).click();
  }

  getLeagueLink(name: string, scope: 'public' | 'your' = 'your'): Locator {
    const table = scope === 'public' ? this.publicLeaguesTable : this.yourLeaguesTable;
    return table.locator('a.league-link').filter({ hasText: name }).first();
  }

  async openLeague(name: string, scope: 'public' | 'your' = 'your'): Promise<void> {
    await this.getLeagueLink(name, scope).click();
    await this.page.waitForURL('**/league/**');
  }

  getTile(index: number): PredictionTileComponent {
    return new PredictionTileComponent(this.page, this.predictionTiles.nth(index));
  }

  getEditableTile(index = 0): PredictionTileComponent {
    const editableTiles = this.predictionTiles.filter({
      has: this.page.locator('input[type="number"]:not([disabled])'),
    });
    return new PredictionTileComponent(this.page, editableTiles.nth(index));
  }

  async toggleMatchOfTheWeekFilter(): Promise<void> {
    const prefPromise = this.page.waitForResponse(
      (res) =>
        res.request().method() === 'PUT' &&
        res.url().includes('/league-preferences') &&
        res.ok(),
      { timeout: 15_000 }
    );
    await this.matchOfTheWeekToggleButton.click();
    await prefPromise;
  }

  async createPrivateLeague(name: string, isCasual = false): Promise<void> {
    await this.createLeagueNameInput.fill(name);
    if (isCasual) {
      await this.createLeagueCasualCheckbox.check();
    } else if (await this.createLeagueCasualCheckbox.isChecked()) {
      await this.createLeagueCasualCheckbox.uncheck();
    }
    await this.createLeagueButton.click();
    await this.page.waitForURL('**/league/**');
  }

  async joinPrivateLeague(code: string): Promise<void> {
    const joinPromise = this.page.waitForResponse(
      (res) =>
        res.request().method() === 'PUT' &&
        res.url().includes('/join-by-code') &&
        res.ok(),
      { timeout: 15_000 }
    );
    await this.joinLeagueCodeInput.fill(code);
    await this.joinLeagueButton.click();
    await joinPromise;
  }
}
