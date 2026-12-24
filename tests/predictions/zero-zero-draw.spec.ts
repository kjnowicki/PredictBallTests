import { test, expect } from '../../fixtures/pages.fixture';

test('0-0 draw prediction persists and counts as complete without a scorer', async ({
  page,
  competitionPage,
}) => {
  await competitionPage.goto('PD');
  await expect(competitionPage.predictionTiles.first()).toBeVisible();

  const tile = competitionPage.getEditableTile(0);
  await expect(tile.homeScoreInput).toBeEnabled();

  // Ensure a real change occurs if tile is already 0-0 from a prior run
  const currentHome = await tile.homeScoreInput.inputValue();
  const currentAway = await tile.awayScoreInput.inputValue();
  if (currentHome === '0' && currentAway === '0') {
    await tile.setScore(1, 0);
  }

  await tile.setScore(0, 0);
  await tile.clearScorer();

  await expect(tile.homeScoreInput).toHaveValue('0');
  await expect(tile.awayScoreInput).toHaveValue('0');
  await expect(tile.scorerInput).toHaveValue('None');
  await expect(competitionPage.predictionsSummary).toContainText(/Predictions:\s*[1-9]\d*\s*\/\s*\d+/);

  await page.reload({ waitUntil: 'networkidle' });
  const reloadedTile = competitionPage.getEditableTile(0);
  await expect(reloadedTile.homeScoreInput).toHaveValue('0');
  await expect(reloadedTile.awayScoreInput).toHaveValue('0');
  await expect(reloadedTile.scorerInput).toHaveValue('None');
  await expect(competitionPage.predictionsSummary).toContainText(/Predictions:\s*[1-9]\d*\s*\/\s*\d+/);
});
