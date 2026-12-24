import { test, expect } from '../../fixtures/pages.fixture';

test('saves score and scorer prediction and persists across reload', async ({
  page,
  competitionPage,
}) => {
  await competitionPage.goto('PL');
  await expect(competitionPage.predictionTiles.first()).toBeVisible();

  const tile = competitionPage.getEditableTile(0);
  await expect(tile.homeScoreInput).toBeEnabled();

  // Pick a different score than currently saved so ngModelChange always triggers save
  const currentHome = await tile.homeScoreInput.inputValue();
  const nextHome = currentHome === '2' ? 3 : 2;
  const nextAway = 1;
  await tile.setScore(nextHome, nextAway);

  const currentScorer = (await tile.scorerInput.inputValue()).trim();
  const chosenScorer = await tile.selectScorer(currentScorer);
  expect(chosenScorer.length).toBeGreaterThan(0);
  await expect(tile.scorerInput).toHaveValue(chosenScorer);

  // Reload and verify persistence from backend
  await page.reload({ waitUntil: 'networkidle' });
  const reloadedTile = competitionPage.getEditableTile(0);
  await expect(reloadedTile.homeScoreInput).toHaveValue(String(nextHome));
  await expect(reloadedTile.awayScoreInput).toHaveValue(String(nextAway));
  await expect(reloadedTile.scorerInput).toHaveValue(chosenScorer);
});
