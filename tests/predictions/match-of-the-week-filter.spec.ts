import { test, expect } from '../../fixtures/pages.fixture';
import { createUniqueUser, deleteAccountSafely } from '../../helpers/test-user';

test.use({ storageState: { cookies: [], origins: [] } });

test('Match of the Week filter narrows match list and persists preference across reload', async ({
  page,
  loginPage,
  homePage,
  competitionPage,
}) => {
  const user = createUniqueUser('motw');

  try {
    await loginPage.goto();
    await loginPage.register(user);
    await expect(page).toHaveURL(/\/home$/);

    await homePage.ensureCompetitionJoined('Premier League');

    await homePage.openCompetition('Premier League');
    await expect(competitionPage.predictionTiles.first()).toBeVisible();

    const allMatchesCount = await competitionPage.predictionTiles.count();
    expect(allMatchesCount).toBeGreaterThan(1);

    await competitionPage.toggleMatchOfTheWeekFilter();
    await expect(competitionPage.matchOfTheWeekToggleButton).toContainText('View all matches');

    const motwCount = await competitionPage.predictionTiles.count();
    expect(motwCount).toBeGreaterThan(0);
    expect(motwCount).toBeLessThan(allMatchesCount);

    for (let i = 0; i < motwCount; i++) {
      await expect(competitionPage.getTile(i).motwBanner).toBeVisible();
    }

    // Preference should persist after reload
    await page.reload({ waitUntil: 'networkidle' });
    await expect(competitionPage.matchOfTheWeekToggleButton).toContainText('View all matches');
    await expect(competitionPage.predictionTiles).toHaveCount(motwCount);

    // Toggle back to all matches
    await competitionPage.toggleMatchOfTheWeekFilter();
    await expect(competitionPage.matchOfTheWeekToggleButton).toContainText(
      'View Matches of the Week only'
    );
    await expect(competitionPage.predictionTiles).toHaveCount(allMatchesCount);
  } finally {
    await deleteAccountSafely(page, user.password);
  }
});
