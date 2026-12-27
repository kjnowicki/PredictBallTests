import { Locator, Page } from '@playwright/test';

export class PredictionTileComponent {
  readonly page: Page;
  readonly root: Locator;
  readonly homeScoreInput: Locator;
  readonly awayScoreInput: Locator;
  readonly scorerField: Locator;
  readonly scorerInput: Locator;
  readonly motwBanner: Locator;

  constructor(page: Page, root: Locator) {
    this.page = page;
    this.root = root;
    this.homeScoreInput = root.locator('input[type="number"]').nth(0);
    this.awayScoreInput = root.locator('input[type="number"]').nth(1);
    this.scorerField = root.locator('mat-form-field').filter({ hasText: 'Scorer' }).first();
    this.scorerInput = this.scorerField.locator('input');
    this.motwBanner = root.locator('.motw-banner');
  }

  async waitForSave(action: () => Promise<void>): Promise<void> {
    const savePromise = this.page.waitForResponse(
      (res) =>
        res.request().method() === 'PUT' &&
        /\/user\/\d+\/competition\/\d+\/prediction\/\d+/.test(res.url()),
      { timeout: 15_000 }
    );
    await action();
    const res = await savePromise;
    if (!res.ok()) {
      const body = await res.text().catch(() => '');
      throw new Error(
        `Saving prediction failed (${res.status()} ${res.url()}): ${body.trim()}`
      );
    }
  }

  async setScore(home: number, away: number): Promise<void> {
    await this.waitForSave(async () => {
      await this.homeScoreInput.fill(String(home));
      await this.awayScoreInput.fill(String(away));
    });
  }

  async selectScorer(excludeName?: string): Promise<string> {
    await this.scorerField.click();
    const dialog = this.page.locator('mat-dialog-container');
    await dialog.waitFor({ state: 'visible' });

    const playerRows = dialog.locator('tr.player-row');
    await playerRows.first().waitFor({ state: 'visible', timeout: 15_000 });

    const count = await playerRows.count();
    let chosenRow = playerRows.first();
    let chosenName = '';

    for (let i = 0; i < Math.min(count, 10); i++) {
      const row = playerRows.nth(i);
      const name = (await row.locator('td').nth(1).innerText()).trim();
      if (name && name !== excludeName) {
        chosenRow = row;
        chosenName = name;
        break;
      }
    }

    if (!chosenName) {
      chosenName = (await chosenRow.locator('td').nth(1).innerText()).trim();
    }

    await this.waitForSave(async () => {
      await chosenRow.click();
      await dialog.waitFor({ state: 'hidden' });
    });

    return chosenName;
  }

  async clearScorer(): Promise<void> {
    const current = (await this.scorerInput.inputValue()).trim();
    if (current === 'None' || current === '') return;

    await this.scorerField.click();
    const dialog = this.page.locator('mat-dialog-container');
    await dialog.waitFor({ state: 'visible' });

    await this.waitForSave(async () => {
      await dialog.getByRole('button', { name: 'None', exact: true }).click();
      await dialog.waitFor({ state: 'hidden' });
    });
  }
}
