import { test, expect } from '../../fixtures/pages.fixture';

test('filters competitions and loads additional upcoming matches on Predictions Calendar', async ({
  calendarPage,
}) => {
  await calendarPage.goto();
  await expect(calendarPage.heading).toBeVisible();
  await expect(calendarPage.predictionTiles.first()).toBeVisible();

  const initialDateRange = (await calendarPage.dateRangeBadge.innerText()).trim();
  const initialCount = await calendarPage.predictionTiles.count();

  if (await calendarPage.loadMoreButton.isVisible()) {
    await calendarPage.loadMore();
    await expect(calendarPage.dateRangeBadge).not.toHaveText(initialDateRange);
    expect(await calendarPage.predictionTiles.count()).toBeGreaterThanOrEqual(initialCount);
  }

  // Deselect Premier League -> no tile should display Premier League header
  await calendarPage.toggleCompetitionFilter('Premier League');
  await expect(
    calendarPage.predictionTiles.locator('.competition-card-header', { hasText: 'Premier League' })
  ).toHaveCount(0);

  // Re-select Premier League -> Premier League tiles reappear
  await calendarPage.toggleCompetitionFilter('Premier League');
  await expect(
    calendarPage.predictionTiles
      .locator('.competition-card-header', { hasText: 'Premier League' })
      .first()
  ).toBeVisible();
});
