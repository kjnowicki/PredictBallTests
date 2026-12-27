import fs from 'fs';
import path from 'path';

function loadDotEnv(): void {
  const envPath = path.resolve(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

const baseUrl = (process.env.BASE_URL || 'https://test.predict-ball.eu').replace(/\/+$/, '');

export const ENV = {
  baseUrl,
  apiBaseUrl: (process.env.API_BASE_URL || baseUrl).replace(/\/+$/, ''),
  tester: {
    username: process.env.TEST_USERNAME || 'tester',
    password: process.env.TEST_PASSWORD || 'test',
  },
  testDataToken: (process.env.TEST_DATA_TOKEN || '').trim(),
  authFile: path.resolve(__dirname, '..', 'playwright', '.auth', 'tester.json'),
} as const;
