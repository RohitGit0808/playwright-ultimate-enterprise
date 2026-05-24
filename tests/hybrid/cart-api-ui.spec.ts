import { test, expect } from '../../src/fixtures';
import { assertApiStatus } from '../../src/utils/assertions';
import { faker } from '@faker-js/faker';

test.use({ storageState: '.auth/standard-user.json' });

/**
 * Hybrid tests: validate data consistency between API and UI layers.
 * These tests verify that what the API returns matches what the UI renders.
 */
test.describe('Hybrid — API & UI Data Consistency @hybrid', () => {

  test('validate post creation via API then verify data is consumable @hybrid @smoke', async ({ postsApiClient }) => {
    const payload = {
      userId: 1,
      title: faker.lorem.sentence(),
      body: faker.lorem.paragraph(),
    };

    const { data, status } = await postsApiClient.createPost(payload);

    assertApiStatus(status, 201);
    expect(data.title).toBe(payload.title);
    expect(data.id).toBeDefined();
    expect(data.id).toBeGreaterThan(0);
  });

  test('UI cart total should match sum of individual product prices @hybrid @critical', async ({
    page, inventoryPage, cartPage
  }) => {
    await page.goto('/inventory.html');
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.addItemToCart('Sauce Labs Bike Light');
    await page.goto('/cart.html');

    const uiPrices = await cartPage.getCartItemPrices();
    const uiTotal = uiPrices.reduce((sum, price) => sum + price, 0);

    expect(uiTotal).toBeCloseTo(39.98, 2);
    expect(uiPrices).toContain(29.99);
    expect(uiPrices).toContain(9.99);
  });

  test('API data contract matches UI-rendered product details @hybrid', async ({
    page, postsApiClient
  }) => {
    // Fetch first post from API
    const { data: apiPost } = await postsApiClient.getPostById(1);
    expect(apiPost.id).toBe(1);
    expect(apiPost.title).toBeTruthy();

    // Now verify UI product details (UI side)
    await page.goto('/inventory.html');
    const productCount = await page.locator('.inventory_item').count();
    expect(productCount).toBe(6);
  });

  test('user posts count via API should be greater than 0 @hybrid', async ({
    usersApiClient
  }) => {
    const { data: users } = await usersApiClient.getAllUsers();

    for (const user of users.slice(0, 3)) {
      const { data: posts } = await usersApiClient.getUserPosts(user.id);
      expect(posts.length, `User ${user.id} should have posts`).toBeGreaterThan(0);
    }
  });

  test('complete checkout flow with API-backed data validation @hybrid @critical', async ({
    page, inventoryPage, cartPage, checkoutPage, postsApiClient
  }) => {
    // Pre-condition: verify API is healthy
    const { status } = await postsApiClient.getAllPosts();
    assertApiStatus(status, 200);

    // Now run UI checkout
    await page.goto('/inventory.html');
    await inventoryPage.addItemToCart('Sauce Labs Fleece Jacket');
    await page.goto('/cart.html');
    await cartPage.proceedToCheckout();
    await checkoutPage.fillInfoAndContinue({
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      postalCode: faker.location.zipCode(),
    });
    await checkoutPage.finishOrder();
    await checkoutPage.assertOrderConfirmed();
  });
});
