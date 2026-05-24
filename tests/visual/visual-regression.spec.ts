import { test, expect } from '@playwright/test';
import { USERS } from '../../src/config/constants';

test.use({ storageState: '.auth/standard-user.json' });

/**
 * Visual regression tests using Playwright's built-in snapshot comparison.
 * Run with --update-snapshots to create/update baselines.
 */
test.describe('Visual Regression — Pixel-Perfect UI @visual', () => {

  test('Login page should match visual baseline @visual @smoke', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveScreenshot('login-page.png', {
      fullPage: false,
      threshold: 0.1,
      maxDiffPixelRatio: 0.05,
    });
  });

  test('Inventory page should match visual baseline @visual @smoke', async ({ page }) => {
    await page.goto('/inventory.html');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveScreenshot('inventory-page.png', {
      fullPage: true,
      threshold: 0.1,
    });
  });

  test('Cart page (empty) should match visual baseline @visual', async ({ page }) => {
    await page.goto('/cart.html');
    await expect(page).toHaveScreenshot('cart-empty.png', { fullPage: true });
  });

  test('Cart page (with items) should match visual baseline @visual', async ({ page }) => {
    await page.goto('/inventory.html');
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await page.goto('/cart.html');
    await expect(page).toHaveScreenshot('cart-with-items.png', { fullPage: true });
  });

  test('Checkout step one form should match visual baseline @visual', async ({ page }) => {
    await page.goto('/inventory.html');
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.goto('/cart.html');
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveScreenshot('checkout-step-one.png', { fullPage: true });
  });

  test('Login error message should match visual baseline @visual', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill('locked_out_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.locator('[data-test="error"]').waitFor({ state: 'visible' });
    await expect(page.locator('[data-test="error"]')).toHaveScreenshot('login-error.png', {
      threshold: 0.05,
    });
  });

  test('Product sort dropdown should match visual baseline @visual', async ({ page }) => {
    await page.goto('/inventory.html');
    await page.locator('[data-test="product-sort-container"]').waitFor();
    await expect(page.locator('[data-test="product-sort-container"]')).toHaveScreenshot(
      'sort-dropdown.png',
    );
  });

  test('Mobile viewport — inventory should match baseline @visual @mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/inventory.html');
    await expect(page).toHaveScreenshot('inventory-mobile.png', { fullPage: true });
  });
});
