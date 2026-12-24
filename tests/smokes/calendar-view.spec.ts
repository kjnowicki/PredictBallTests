import { test, expect } from '../../fixtures/pages.fixture';

test('loads upcoming matches on Predictions Calendar', async ({ page, calendarPage }) => {
  await calendarPage.goto();
  await expect(page).toHaveURL(/\/competitions$/);
  await expect(calendarPage.heading).toBeVisible();
  await expect(calendarPage.predictionTiles.first()).toBeVisible();
});
