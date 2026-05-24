import { test, expect } from '../../../src/fixtures';
import { USERS } from '../../../src/config/constants';

test.describe('Authentication — Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
  });

  test('should login successfully with valid credentials @smoke @critical', async ({ loginPage }) => {
    await loginPage.loginAndExpectSuccess(USERS.STANDARD);
  });

  test('should display error for locked-out user @regression', async ({ loginPage }) => {
    await loginPage.loginAndExpectError(
      USERS.LOCKED_OUT,
      'Sorry, this user has been locked out',
    );
  });

  test('should display error for invalid credentials @regression', async ({ loginPage }) => {
    await loginPage.loginAndExpectError(
      { username: 'invalid_user', password: 'wrong_password' },
      'Username and password do not match',
    );
  });

  test('should display error when username is empty @regression', async ({ loginPage }) => {
    await loginPage.fillPasswordOnly(USERS.STANDARD.password);
    await loginPage.submitForm();
    await expect(loginPage.errorMessage).toContainText('Username is required');
  });

  test('should display error when password is empty @regression', async ({ loginPage }) => {
    await loginPage.fillUsernameOnly(USERS.STANDARD.username);
    await loginPage.submitForm();
    await expect(loginPage.errorMessage).toContainText('Password is required');
  });

  test('should be able to dismiss error message @regression', async ({ loginPage }) => {
    await loginPage.login(USERS.LOCKED_OUT);
    await expect(loginPage.errorMessage).toBeVisible();
    await loginPage.clearError();
    await expect(loginPage.errorMessage).not.toBeVisible();
  });

  test('password field should be masked @security', async ({ loginPage }) => {
    await loginPage.assertPasswordFieldMasked();
  });

  test('login form should be fully visible on load @smoke', async ({ loginPage }) => {
    await loginPage.assertLoginFormVisible();
  });

  test('should redirect to inventory after login @smoke', async ({ loginPage, page }) => {
    await loginPage.loginAndExpectSuccess(USERS.STANDARD);
    await expect(page).toHaveURL(/inventory\.html/);
  });
});
