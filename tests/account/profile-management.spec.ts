import { test, expect } from '../../fixtures/pages.fixture';
import { createUniqueUser, deleteAccountSafely } from '../../helpers/test-user';

test.use({ storageState: { cookies: [], origins: [] } });

test('fresh user can update display name, change password, re-login, and delete account', async ({
  page,
  loginPage,
  homePage,
  profilePage,
}) => {
  const user = createUniqueUser('prof');
  let activePassword = user.password;
  const updatedDisplayName = `${user.displayName} Updated`;
  const updatedPassword = `${user.password}New`;

  try {
    await loginPage.goto();
    await loginPage.register(user);
    await expect(page).toHaveURL(/\/home$/);

    await homePage.goToProfile();
    await expect(page).toHaveURL(/\/profile$/);

    const nameMsg = await profilePage.changeDisplayName(updatedDisplayName);
    expect(nameMsg).toContain('Display name updated successfully');
    await expect(profilePage.contentTitle).toContainText(updatedDisplayName);

    const passMsg = await profilePage.changePassword(activePassword, updatedPassword);
    expect(passMsg).toContain('Password changed successfully');
    activePassword = updatedPassword;

    await profilePage.logout();
    await expect(page).toHaveURL(/\/login$/);

    // Old password should no longer work
    const oldPassStatus = await loginPage.loginExpectingFailure(user.username, user.password);
    expect(oldPassStatus).toBeGreaterThanOrEqual(400);
    await expect(loginPage.snackBar).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);

    // New password should authenticate cleanly
    await loginPage.login(user.username, activePassword);
    await expect(page).toHaveURL(/\/home$/);

    // Delete account and confirm credentials are removed
    await homePage.goToProfile();
    const deleteMessages = await profilePage.deleteAccount(activePassword);
    expect(deleteMessages.some((m) => /deleted successfully/i.test(m))).toBe(true);
    await expect(page).toHaveURL(/\/login$/);

    const deletedStatus = await loginPage.loginExpectingFailure(user.username, activePassword);
    expect(deletedStatus).toBeGreaterThanOrEqual(400);
    await expect(loginPage.snackBar).toBeVisible();
  } finally {
    await deleteAccountSafely(page, activePassword);
  }
});
