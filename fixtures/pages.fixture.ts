import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { HomePage } from '../pages/home.page';
import { CompetitionPage } from '../pages/competition.page';
import { LeaguePage } from '../pages/league.page';
import { CalendarPage } from '../pages/calendar.page';

type PageFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  competitionPage: CompetitionPage;
  leaguePage: LeaguePage;
  calendarPage: CalendarPage;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  competitionPage: async ({ page }, use) => {
    await use(new CompetitionPage(page));
  },
  leaguePage: async ({ page }, use) => {
    await use(new LeaguePage(page));
  },
  calendarPage: async ({ page }, use) => {
    await use(new CalendarPage(page));
  },
});

export { expect } from '@playwright/test';
