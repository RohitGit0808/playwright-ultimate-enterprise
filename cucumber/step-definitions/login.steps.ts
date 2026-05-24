import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { USERS } from '../../src/config/constants';

Given('the user is on the login page', async function (this: CustomWorld) {
  await this.loginPage.navigate();
});

When(
  'the user enters username {string} and password {string}',
  async function (this: CustomWorld, username: string, password: string) {
    await this.loginPage.login({ username, password });
  },
);

When(
  'the user enters only password {string}',
  async function (this: CustomWorld, password: string) {
    await this.loginPage.fillPasswordOnly(password);
    await this.loginPage.submitForm();
  },
);

When(
  'the user enters only username {string}',
  async function (this: CustomWorld, username: string) {
    await this.loginPage.fillUsernameOnly(username);
    await this.loginPage.submitForm();
  },
);

When('the user clicks the login button', async function (this: CustomWorld) {
  // Login already submits via loginPage.login; this step handles cases where submit was not called
});

Then('the user should be redirected to the inventory page', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/inventory/);
});

Then(
  'an error message should be displayed containing {string}',
  async function (this: CustomWorld, errorText: string) {
    await expect(this.loginPage.errorMessage).toBeVisible();
    await expect(this.loginPage.errorMessage).toContainText(errorText);
  },
);

Then(
  'the user should see {string}',
  async function (this: CustomWorld, expected: string) {
    if (expected === 'inventory') {
      await expect(this.page).toHaveURL(/inventory/);
    } else {
      await expect(this.loginPage.errorMessage).toContainText(expected);
    }
  },
);
