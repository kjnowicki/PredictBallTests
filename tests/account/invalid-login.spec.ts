import { test, expect } from '../../fixtures/pages.fixture';
import { ENV } from '../../config/env';

test.use({ storageState: { cookies: [], origins: [] } });

test('shows an error and stays on login page for invalid credentials', async ({ page, loginPage }) => {
  await loginPage.goto();
  const status = await loginPage.loginExpectingFailure(
    ENV.tester.username,
    'definitely-wrong-password'
  );

  expect(status).toBeGreaterThanOrEqual(400);
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginPage.snackBar).toBeVisible();
  await expect(loginPage.snackBar).toContainText(/invalid|failed|incorrect|unauthorized|try again/i);
});
