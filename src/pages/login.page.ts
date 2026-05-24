import { Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { testLogger } from '../utils/logger';
import type { User } from '../types';

export class LoginPage extends BasePage {
  readonly usernameInput = this.page.locator('[data-test="username"]');
  readonly passwordInput = this.page.locator('[data-test="password"]');
  readonly loginButton = this.page.locator('[data-test="login-button"]');
  readonly errorMessage = this.page.locator('[data-test="error"]');
  readonly errorCloseButton = this.page.locator('[data-test="error"] button');

  constructor(page: Page) {
    super(page);
  }

  get pageUrl() { return '/'; }
  get pageTitle() { return 'Swag Labs'; }

  async login(user: User): Promise<void> {
    testLogger.section(`LOGIN: ${user.username}`);
    await this.fillField(this.usernameInput, user.username, 'username');
    await this.fillField(this.passwordInput, user.password, 'password');
    await this.loginButton.click();
    testLogger.step('Clicked login button');
  }

  async loginAndExpectSuccess(user: User): Promise<void> {
    await this.login(user);
    await expect(this.page).toHaveURL(/inventory/);
    testLogger.pass(`Login successful for ${user.username}`);
  }

  async loginAndExpectError(user: User, expectedError: string | RegExp): Promise<void> {
    await this.login(user);
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(expectedError);
    testLogger.pass(`Error message displayed as expected`);
  }

  async clearError(): Promise<void> {
    await this.errorCloseButton.click();
    await expect(this.errorMessage).not.toBeVisible();
  }

  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorMessage);
  }

  async isLoginButtonEnabled(): Promise<boolean> {
    return this.loginButton.isEnabled();
  }

  async assertLoginFormVisible(): Promise<void> {
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  async fillUsernameOnly(username: string): Promise<void> {
    await this.fillField(this.usernameInput, username);
  }

  async fillPasswordOnly(password: string): Promise<void> {
    await this.fillField(this.passwordInput, password);
  }

  async submitForm(): Promise<void> {
    await this.loginButton.click();
  }

  async assertPasswordFieldMasked(): Promise<void> {
    await expect(this.passwordInput).toHaveAttribute('type', 'password');
  }
}
