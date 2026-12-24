# PredictBall E2E Tests

Playwright + TypeScript end-to-end tests for PredictBall using Page Object Models (`pages/`) and shared `storageState` authentication (`tests/auth.setup.ts`).

## Setup

```bash
npm install
npx playwright install chromium
```

Optionally copy `.env.example` to `.env` to override defaults:

```env
BASE_URL=https://test.predict-ball.eu
TEST_USERNAME=tester
TEST_PASSWORD=test
```

## Running Tests

```bash
npm test              # Run headless
npm run test:headed   # Run with visible browser
npm run test:ui       # Open Playwright UI mode
npm run report        # View last HTML report
```

## Structure

- `config/env.ts` — Environment configuration and `.env` loader
- `helpers/test-user.ts` — Unique fresh-user generator and self-cleaning account deletion helper
- `pages/` — Page Object Models (`BasePage`, `LoginPage`, `HomePage`, `CompetitionPage`, `PredictionTileComponent`, `LeaguePage`, `CalendarPage`, `ProfilePage`)
- `fixtures/pages.fixture.ts` — Custom Playwright test fixtures injecting POMs
- `tests/auth.setup.ts` — Authenticates `tester` once and stores `playwright/.auth/tester.json`
- `tests/smokes/` — Small, focused smoke specs (auth guard, home, competition view, calendar view)
- `tests/predictions/` — Score & scorer persistence, 0-0 draw completion, Match of the Week filter, calendar filtering
- `tests/account/` — Invalid login, fresh-user registration + joining competition, profile display name / password / deletion
- `tests/leagues/` — Standard and casual private league creation & join-by-code flows
