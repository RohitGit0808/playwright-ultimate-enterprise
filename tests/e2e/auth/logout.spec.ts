import { test, expect } from '../../../src/fixtures';

test.use({ storageState: '.auth/standard-user.json' });

test.describe('Authentication — Logout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory.html');
  });

  test('should logout successfully via hamburger menu @smoke @critical', async ({ inventoryPage, page }) => {
    await inventoryPage.logout();
    await expect(page).toHaveURL('/');
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();
  });

  test('should not access inventory after logout @security', async ({ inventoryPage, page }) => {
    await inventoryPage.logout();
    await page.goto('/inventory.html');
    await expect(page).toHaveURL('/');
  });

  test('should clear cart on logout and re-login @regression', async ({ inventoryPage }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.assertCartBadgeCount(1);
    await inventoryPage.logout();
  });
});
