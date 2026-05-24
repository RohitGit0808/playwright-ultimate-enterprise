import { test, expect } from '../../../src/fixtures';
import { assertArraySortedAscending, assertArraySortedDescending, assertPriceSortedAscending } from '../../../src/utils/assertions';
import productsData from '../../../src/data/fixtures/products.json';

test.use({ storageState: '.auth/standard-user.json' });

test.describe('Inventory — Product Listing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory.html');
  });

  test('should display all 6 products @smoke @critical', async ({ inventoryPage }) => {
    expect(await inventoryPage.getProductCount()).toBe(productsData.allProducts.length);
  });

  test('should display product names, prices and images @smoke', async ({ inventoryPage, page }) => {
    const names = await inventoryPage.getProductNames();
    expect(names.length).toBeGreaterThan(0);
    expect(names).toEqual(expect.arrayContaining(productsData.smokeProducts));

    const images = page.locator('.inventory_item_img img');
    const count = await images.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const src = await images.nth(i).getAttribute('src');
      expect(src, `Image #${i} has no src`).toBeTruthy();
    }
  });

  test('should sort products A to Z @regression', async ({ inventoryPage }) => {
    await inventoryPage.sortProducts('az');
    const names = await inventoryPage.getProductNames();
    assertArraySortedAscending(names);
  });

  test('should sort products Z to A @regression', async ({ inventoryPage }) => {
    await inventoryPage.sortProducts('za');
    const names = await inventoryPage.getProductNames();
    assertArraySortedDescending(names);
  });

  test('should sort products by price low to high @regression', async ({ inventoryPage }) => {
    await inventoryPage.sortProducts('lohi');
    const prices = await inventoryPage.getProductPrices();
    assertPriceSortedAscending(prices);
  });

  test('should sort products by price high to low @regression', async ({ inventoryPage }) => {
    await inventoryPage.sortProducts('hilo');
    const prices = await inventoryPage.getProductPrices();
    const reversed = [...prices].reverse();
    assertPriceSortedAscending(reversed);
  });

  test('should add item to cart and update badge @smoke @critical', async ({ inventoryPage }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.assertCartBadgeCount(1);
  });

  test('should add multiple items and show correct badge count @regression', async ({ inventoryPage }) => {
    await inventoryPage.addMultipleItemsToCart(['Sauce Labs Backpack', 'Sauce Labs Bike Light']);
    await inventoryPage.assertCartBadgeCount(2);
  });

  test('should remove item from cart @regression', async ({ inventoryPage }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.assertCartBadgeCount(1);
    await inventoryPage.removeItemFromCart('Sauce Labs Backpack');
    await inventoryPage.assertCartBadgeCount(0);
  });

  test('should navigate to product detail page @regression', async ({ inventoryPage, page }) => {
    await inventoryPage.clickProductByName('Sauce Labs Backpack');
    await expect(page).toHaveURL(/inventory-item/);
    await expect(page.locator('.inventory_details_name')).toContainText('Sauce Labs Backpack');
  });
});
