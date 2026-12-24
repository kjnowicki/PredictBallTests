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
- `pages/` — Page Object Models (`BasePage`, `LoginPage`, `HomePage`, `CompetitionPage`, `LeaguePage`, `CalendarPage`)
- `fixtures/pages.fixture.ts` — Custom Playwright test fixtures injecting POMs
- `tests/auth.setup.ts` — Authenticates `tester` once and stores `playwright/.auth/tester.json`
- `tests/smokes/` — Small, focused smoke specs (auth guard, home, competition view, calendar view)
