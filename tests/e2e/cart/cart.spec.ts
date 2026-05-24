import { test, expect } from '../../../src/fixtures';

test.use({ storageState: '.auth/standard-user.json' });

test.describe('Shopping Cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory.html');
  });

  test('should navigate to cart from header icon @smoke', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.openShoppingCart();
    await expect(page).toHaveURL(/cart/);
  });

  test('should display correct items added to cart @smoke @critical', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.addItemToCart('Sauce Labs Bike Light');
    await page.goto('/cart.html');
    await cartPage.assertItemInCart('Sauce Labs Backpack');
    await cartPage.assertItemInCart('Sauce Labs Bike Light');
    await cartPage.assertCartHasItemCount(2);
  });

  test('should remove item directly from cart @regression', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await page.goto('/cart.html');
    await cartPage.removeItem('Sauce Labs Backpack');
    await cartPage.assertItemNotInCart('Sauce Labs Backpack');
    await cartPage.assertCartIsEmpty();
  });

  test('should show empty cart when no items added @regression', async ({ page, cartPage }) => {
    await page.goto('/cart.html');
    await cartPage.assertCartIsEmpty();
  });

  test('continue shopping navigates back to inventory @regression', async ({ page, cartPage }) => {
    await page.goto('/cart.html');
    await cartPage.continueShopping();
    await expect(page).toHaveURL(/inventory/);
  });

  test('cart persists items across page navigation @regression', async ({ inventoryPage, page, cartPage }) => {
    await inventoryPage.addItemToCart('Sauce Labs Fleece Jacket');
    await page.goto('/inventory.html');
    await page.goto('/cart.html');
    await cartPage.assertItemInCart('Sauce Labs Fleece Jacket');
  });

  test('should show correct price for cart items @regression', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await page.goto('/cart.html');
    const prices = await cartPage.getCartItemPrices();
    expect(prices[0]).toBe(29.99);
  });

  test('quantity is always 1 per item @regression', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await page.goto('/cart.html');
    const quantities = await cartPage.cartItemQuantities.allTextContents();
    expect(quantities[0]).toBe('1');
  });
});
