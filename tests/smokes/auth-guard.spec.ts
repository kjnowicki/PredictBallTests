import { test, expect } from '../../fixtures/pages.fixture';
import { ENV } from '../../config/env';

test.use({ storageState: { cookies: [], origins: [] } });

test('redirects unauthenticated users to login, logs in as tester, and logs out cleanly', async ({
  page,
  loginPage,
  homePage,
}) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginPage.loginUsernameInput).toBeVisible();
  await expect(loginPage.loginPasswordInput).toBeVisible();

  await loginPage.login(ENV.tester.username, ENV.tester.password);
  await expect(page).toHaveURL(/\/home$/);
  await expect(homePage.yourCompetitionsCard).toBeVisible();

  await homePage.logout();
  await expect(page).toHaveURL(/\/login$/);

  await page.goto('/home');
  await expect(page).toHaveURL(/\/login$/);
});
