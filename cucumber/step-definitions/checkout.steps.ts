import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { USERS } from '../../src/config/constants';

Given('the user is logged in as {string}', async function (this: CustomWorld, userType: string) {
  await this.loginPage.navigate();
  const user = userType === 'standard_user' ? USERS.STANDARD : USERS.STANDARD;
  await this.loginPage.loginAndExpectSuccess(user);
});

Given(
  'the user has added {string} to the cart',
  async function (this: CustomWorld, productName: string) {
    await this.inventoryPage.addItemToCart(productName);
  },
);

Given('the user navigates to the cart page', async function (this: CustomWorld) {
  await this.page.goto('/cart.html');
});

When('the user proceeds to checkout', async function (this: CustomWorld) {
  await this.cartPage.proceedToCheckout();
});

When(
  'the user fills in first name {string}, last name {string}, postal code {string}',
  async function (this: CustomWorld, firstName: string, lastName: string, postalCode: string) {
    await this.checkoutPage.fillCustomerInfo({ firstName, lastName, postalCode });
  },
);

When('the user continues to the order overview', async function (this: CustomWorld) {
  await this.checkoutPage.continueButton.click();
});

When('the user finishes the order', async function (this: CustomWorld) {
  await this.checkoutPage.finishOrder();
});

When('the user cancels the checkout', async function (this: CustomWorld) {
  await this.checkoutPage.cancelButton.click();
});

Then('the order confirmation should be displayed', async function (this: CustomWorld) {
  await this.checkoutPage.assertOrderConfirmed();
});

Then(
  'the order summary should display item total and tax',
  async function (this: CustomWorld) {
    await expect(this.checkoutPage.itemTotalLabel).toBeVisible();
    await expect(this.checkoutPage.taxLabel).toBeVisible();
    await expect(this.checkoutPage.totalLabel).toBeVisible();
  },
);

Then(
  'a validation error should appear for {string}',
  async function (this: CustomWorld, errorText: string) {
    await expect(this.checkoutPage.errorMessage).toBeVisible();
    await expect(this.checkoutPage.errorMessage).toContainText(errorText);
  },
);

Then('the user should be on the cart page', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/cart/);
});

Then('the total should equal item total plus tax', async function (this: CustomWorld) {
  await this.checkoutPage.assertTaxCalculation();
});
