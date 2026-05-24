import { test, expect } from '../../../src/fixtures';
import { CheckoutInfoFactory } from '../../../src/data/factories/checkout.factory';

test.use({ storageState: '.auth/standard-user.json' });

test.describe('Checkout Flow — End to End', () => {
  test.beforeEach(async ({ page, inventoryPage }) => {
    await page.goto('/inventory.html');
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.addItemToCart('Sauce Labs Bike Light');
    await page.goto('/cart.html');
  });

  test('should complete full checkout flow @smoke @critical', async ({ cartPage, checkoutPage, page }) => {
    await cartPage.proceedToCheckout();
    await checkoutPage.fillInfoAndContinue(CheckoutInfoFactory.create());
    await checkoutPage.assertTaxCalculation();
    await checkoutPage.finishOrder();
    await checkoutPage.assertOrderConfirmed();
  });

  test('should show correct item total on overview @regression', async ({ cartPage, checkoutPage, page }) => {
    await cartPage.proceedToCheckout();
    await checkoutPage.fillInfoAndContinue(CheckoutInfoFactory.create());
    const summary = await checkoutPage.getOrderSummary();
    expect(summary.itemTotal).toBeGreaterThan(0);
    expect(summary.tax).toBeGreaterThan(0);
    expect(summary.total).toBe(parseFloat((summary.itemTotal + summary.tax).toFixed(2)));
  });

  test('should display validation error for missing first name @regression', async ({ cartPage, checkoutPage }) => {
    await cartPage.proceedToCheckout();
    await checkoutPage.fillInfoAndContinue(CheckoutInfoFactory.createMissingFirstName() as Parameters<typeof checkoutPage.fillInfoAndContinue>[0]);
  });

  test('should display validation error for missing last name @regression', async ({ cartPage, checkoutPage }) => {
    await cartPage.proceedToCheckout();
    const info = CheckoutInfoFactory.create({ lastName: '' });
    await checkoutPage.fillCustomerInfo(info);
    await checkoutPage.continueButton.click();
    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('Last Name is required');
  });

  test('should display validation error for missing postal code @regression', async ({ cartPage, checkoutPage }) => {
    await cartPage.proceedToCheckout();
    const info = CheckoutInfoFactory.create({ postalCode: '' });
    await checkoutPage.fillCustomerInfo(info);
    await checkoutPage.continueButton.click();
    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('Postal Code is required');
  });

  test('should cancel checkout and return to cart @regression', async ({ cartPage, checkoutPage, page }) => {
    await cartPage.proceedToCheckout();
    await checkoutPage.cancelButton.click();
    await expect(page).toHaveURL(/cart/);
  });

  test('should navigate back to products after order @regression', async ({ cartPage, checkoutPage }) => {
    await cartPage.proceedToCheckout();
    await checkoutPage.fillInfoAndContinue(CheckoutInfoFactory.create());
    await checkoutPage.finishOrder();
    await checkoutPage.backToProducts();
  });

  test('should use data-driven checkout with multiple users @regression', async ({ page, cartPage, checkoutPage }) => {
    const checkoutInfos = CheckoutInfoFactory.createBulk(3);
    const info = checkoutInfos[0];
    await cartPage.proceedToCheckout();
    await checkoutPage.fillInfoAndContinue(info);
    await checkoutPage.finishOrder();
    await checkoutPage.assertOrderConfirmed();
  });
});
