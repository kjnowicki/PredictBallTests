import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { HomePage } from '../pages/home.page';
import { CompetitionPage } from '../pages/competition.page';
import { LeaguePage } from '../pages/league.page';
import { CalendarPage } from '../pages/calendar.page';
import { ProfilePage } from '../pages/profile.page';
import { TestDataClient } from '../helpers/test-data';

type PageFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  competitionPage: CompetitionPage;
  leaguePage: LeaguePage;
  calendarPage: CalendarPage;
  profilePage: ProfilePage;
  testData: TestDataClient;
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
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  testData: async ({ request }, use) => {
    await use(new TestDataClient(request));
  },
});

export { expect } from '@playwright/test';
