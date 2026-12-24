import { test, expect } from '../../fixtures/pages.fixture';

test('shows joined competitions and pending tasks on Home', async ({ page, homePage }) => {
  await homePage.goto();
  await expect(page).toHaveURL(/\/home$/);

  await expect(homePage.getCompetitionLink('Premier League')).toBeVisible();
  await expect(homePage.getCompetitionLink('Primera Division')).toBeVisible();
  await expect(homePage.taskRows.first()).toBeVisible();
});
