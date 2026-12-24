import { test, expect } from '../../fixtures/pages.fixture';

test('loads Premier League predictions and Global League standings', async ({
  page,
  homePage,
  competitionPage,
  leaguePage,
}) => {
  await homePage.goto();
  await homePage.openCompetition('Premier League');

  await expect(page).toHaveURL(/\/competition\/PL/);
  await expect(competitionPage.title).toContainText('Premier League');
  await expect(competitionPage.matchdayHeading).toContainText(/Matchday \d+/);
  await expect(competitionPage.predictionsSummary).toContainText(/Predictions:\s*\d+\s*\/\s*\d+/);
  await expect(competitionPage.predictionTiles.first()).toBeVisible();
  expect(await competitionPage.editableScoreInputs.count()).toBeGreaterThan(0);

  await competitionPage.openTab('Leagues');
  await expect(competitionPage.getLeagueLink('Global League')).toBeVisible();
  await competitionPage.openLeague('Global League');

  await expect(page).toHaveURL(/\/competition\/PL\/league\/0/);
  await expect(leaguePage.standingsTitle).toContainText('Global League Standings');
  await expect(leaguePage.getPlayerRow('Tester')).toBeVisible();
});
