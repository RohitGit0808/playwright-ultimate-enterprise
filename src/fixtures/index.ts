import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { HeaderComponent } from '../components/header.component';
import { PostsApiClient } from '../api/posts.api.client';
import { UsersApiClient } from '../api/users.api.client';
import { USERS, STORAGE_STATE_PATH } from '../config/constants';
import { testLogger } from '../utils/logger';

// ─── Page Fixture Types ───────────────────────────────────────────────────────

interface PageFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  header: HeaderComponent;
  authenticatedPage: { loginPage: LoginPage; inventoryPage: InventoryPage };
}

interface ApiFixtures {
  postsApiClient: PostsApiClient;
  usersApiClient: UsersApiClient;
  apiBaseUrl: string;
}

// ─── Extended Test ────────────────────────────────────────────────────────────

export const test = base.extend<PageFixtures & ApiFixtures>({
  // ─── Page Fixtures ──────────────────────────────────────────────────────────

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },

  // ─── Authenticated Page Fixture ─────────────────────────────────────────────
  // Uses saved auth state — no need to log in manually for every test
  authenticatedPage: async ({ page }, use) => {
    await page.goto('/inventory.html');
    await use({
      loginPage: new LoginPage(page),
      inventoryPage: new InventoryPage(page),
    });
  },

  // ─── API Fixtures ────────────────────────────────────────────────────────────

  apiBaseUrl: async ({}, use) => {
    await use(process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com');
  },

  postsApiClient: async ({ request, apiBaseUrl }, use) => {
    testLogger.step('Initializing PostsApiClient');
    await use(new PostsApiClient(request, apiBaseUrl));
  },

  usersApiClient: async ({ request, apiBaseUrl }, use) => {
    testLogger.step('Initializing UsersApiClient');
    await use(new UsersApiClient(request, apiBaseUrl));
  },
});

export { expect };
export type { PageFixtures, ApiFixtures };
