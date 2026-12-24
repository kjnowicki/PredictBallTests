import { test, expect } from '../../fixtures/pages.fixture';
import { createUniqueUser, deleteAccountSafely } from '../../helpers/test-user';

test.use({ storageState: { cookies: [], origins: [] } });

test('fresh user can create a casual private league', async ({
  page,
  loginPage,
  homePage,
  competitionPage,
  leaguePage,
}) => {
  const user = createUniqueUser('cas');
  const leagueName = `E2E Casual ${user.username.slice(-5)}`;

  try {
    await loginPage.goto();
    await loginPage.register(user);
    await expect(page).toHaveURL(/\/home$/);

    await homePage.ensureCompetitionJoined('Premier League');

    await homePage.openCompetition('Premier League');
    await competitionPage.openTab('Leagues');
    await competitionPage.createPrivateLeague(leagueName, true);

    await expect(leaguePage.standingsTitle).toContainText(`${leagueName} Standings`);
    await expect(leaguePage.casualBadge).toBeVisible();
    await expect(leaguePage.shareCode).toBeVisible();
    await expect(leaguePage.getPlayerRow(user.displayName)).toBeVisible();
  } finally {
    await deleteAccountSafely(page, user.password);
  }
});
