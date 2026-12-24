import { test, expect } from '../../fixtures/pages.fixture';
import { createUniqueUser } from '../../helpers/test-user';

test.use({ storageState: { cookies: [], origins: [] } });

test('fresh user can register, join a competition, and see pending tasks', async ({
  page,
  loginPage,
  homePage,
}) => {
  const user = createUniqueUser('join');

  await loginPage.goto();
  await loginPage.register(user);
  await expect(page).toHaveURL(/\/home$/);

  await expect(homePage.joinNowButton).toBeEnabled();

  await homePage.openJoinCompetitionsModal();
  const competitionName = await homePage.getFirstAvailableCompetitionName();
  await homePage.joinCompetitionFromModal(competitionName);
  await homePage.closeJoinCompetitionsModal();

  await expect(homePage.getCompetitionLink(competitionName)).toBeVisible();
  await expect(homePage.taskRows.filter({ hasText: competitionName }).first()).toBeVisible();

  // Note: Account deletion is intentionally covered in profile-management.spec.ts (which does not join
  // competitions) because PredictBall's DeleteUser currently leaves userLeagues behind for recycled IDs.
});
