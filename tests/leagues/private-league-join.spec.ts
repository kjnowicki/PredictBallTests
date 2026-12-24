import { test, expect } from '../../fixtures/pages.fixture';
import { ENV } from '../../config/env';
import { createUniqueUser, deleteAccountSafely } from '../../helpers/test-user';
import { LoginPage } from '../../pages/login.page';
import { HomePage } from '../../pages/home.page';
import { CompetitionPage } from '../../pages/competition.page';
import { LeaguePage } from '../../pages/league.page';

test.use({ storageState: { cookies: [], origins: [] } });

test('user creates a private league and a second user joins via share code', async ({
  page,
  browser,
  loginPage,
  homePage,
  competitionPage,
  leaguePage,
}) => {
  const owner = createUniqueUser('own');
  const member = createUniqueUser('mem');
  const leagueName = `E2E League ${owner.username.slice(-5)}`;

  const memberContext = await browser.newContext({
    baseURL: ENV.baseUrl,
    permissions: ['local-network-access'],
    storageState: { cookies: [], origins: [] },
    viewport: { width: 1440, height: 900 },
  });
  const memberPage = await memberContext.newPage();

  try {
    // Owner registers, joins Premier League, and creates private league
    await loginPage.goto();
    await loginPage.register(owner);
    await expect(page).toHaveURL(/\/home$/);

    await homePage.ensureCompetitionJoined('Premier League');

    await homePage.openCompetition('Premier League');
    await competitionPage.openTab('Leagues');
    await competitionPage.createPrivateLeague(leagueName, false);

    await expect(leaguePage.standingsTitle).toContainText(`${leagueName} Standings`);
    await expect(leaguePage.shareCode).toBeVisible();
    const joinCode = (await leaguePage.shareCode.innerText()).trim();
    expect(joinCode.length).toBeGreaterThan(0);

    // Second user registers, joins Premier League, and joins private league via code
    const memberLogin = new LoginPage(memberPage);
    const memberHome = new HomePage(memberPage);
    const memberComp = new CompetitionPage(memberPage);
    const memberLeague = new LeaguePage(memberPage);

    await memberLogin.goto();
    await memberLogin.register(member);
    await expect(memberPage).toHaveURL(/\/home$/);

    await memberHome.ensureCompetitionJoined('Premier League');

    await memberHome.openCompetition('Premier League');
    await memberComp.openTab('Leagues');
    await memberComp.joinPrivateLeague(joinCode);

    await expect(memberComp.getLeagueLink(leagueName)).toBeVisible();
    await memberComp.openLeague(leagueName);

    await expect(memberLeague.standingsTitle).toContainText(`${leagueName} Standings`);
    await expect(memberLeague.getPlayerRow(owner.displayName)).toBeVisible();
    await expect(memberLeague.getPlayerRow(member.displayName)).toBeVisible();
  } finally {
    await deleteAccountSafely(memberPage, member.password);
    await memberContext.close();
    await deleteAccountSafely(page, owner.password);
  }
});
