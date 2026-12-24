import crypto from 'crypto';
import { Page } from '@playwright/test';
import { ProfilePage } from '../pages/profile.page';

export interface TestUserCredentials {
  displayName: string;
  username: string;
  password: string;
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

function randomLetters(length: number): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += LETTERS[bytes[i] % LETTERS.length];
  }
  return out;
}

/**
 * Generates unique credentials matching LoginPage's HTML pattern (`^[a-zA-Z]+$`, 5-32 chars).
 */
export function createUniqueUser(prefix = 'e2e'): TestUserCredentials {
  const cleanPrefix = prefix.replace(/[^a-zA-Z]/g, '').toLowerCase() || 'e2e';
  const suffix = randomLetters(10);
  const username = `${cleanPrefix}${suffix}`.slice(0, 24);
  return {
    displayName: `E2E ${suffix.slice(0, 6).toUpperCase()}`,
    username,
    password: `Pass_${suffix}!`,
  };
}

/**
 * Best-effort cleanup for self-contained fresh-user tests.
 */
export async function deleteAccountSafely(page: Page, password: string): Promise<void> {
  if (page.isClosed()) return;
  try {
    const cookies = await page.context().cookies();
    const isAuthed = cookies.some((c) => c.name === 'isAuthenticated' && c.value === 'true');
    if (!isAuthed) return;

    const profilePage = new ProfilePage(page);
    await profilePage.goto();
    await profilePage.deleteAccount(password);
  } catch {
    // Ignore cleanup errors if the account was already deleted or session expired
  }
}
