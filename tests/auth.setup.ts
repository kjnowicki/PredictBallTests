import fs from 'fs';
import path from 'path';
import { test as setup, expect } from '../fixtures/pages.fixture';
import { ENV } from '../config/env';

const REQUIRED_COMPETITIONS = ['Premier League', 'Primera Division'] as const;

setup('authenticate as tester and save storageState', async ({ page, loginPage, homePage, testData }) => {
  if (testData.isConfigured()) {
    await testData.seed();
  }

  await loginPage.goto();
  await loginPage.login(ENV.tester.username, ENV.tester.password);

  await page.waitForURL('**/home');
  await expect(homePage.yourCompetitionsCard).toBeVisible();

  for (const competition of REQUIRED_COMPETITIONS) {
    await homePage.ensureCompetitionJoined(competition);
    await expect(homePage.getCompetitionLink(competition)).toBeVisible();
  }

  // Verify auth cookies are present before capturing storageState
  const cookies = await page.context().cookies();
  expect(cookies.some((c) => c.name === 'isAuthenticated' && c.value === 'true')).toBe(true);
  expect(cookies.some((c) => c.name === 'session' && c.value.length > 0)).toBe(true);

  fs.mkdirSync(path.dirname(ENV.authFile), { recursive: true });
  await page.context().storageState({ path: ENV.authFile });
});
