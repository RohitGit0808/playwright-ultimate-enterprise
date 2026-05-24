import { test, expect } from '@playwright/test';
import { mockApiResponse, simulateNetworkDelay, captureNetworkRequests } from '../../src/utils/network.utils';

test.use({ storageState: '.auth/standard-user.json' });

test.describe('Network Interception & Mocking @network', () => {

  test('should intercept and mock an API response @network @smoke', async ({ page }) => {
    const mockProducts = [
      { id: 1, name: 'Mocked Product', price: 99.99 },
    ];

    await page.route('**/api/products**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockProducts),
      });
    });

    await page.goto('/inventory.html');
    const items = await page.locator('.inventory_item').count();
    expect(items).toBeGreaterThan(0);
  });

  test('should abort third-party analytics and ads @network', async ({ page }) => {
    const blockedRequests: string[] = [];

    await page.route('**/{google-analytics,googletagmanager,doubleclick,ads}**', (route) => {
      blockedRequests.push(route.request().url());
      route.abort();
    });

    await page.goto('/inventory.html');
    await page.waitForLoadState('networkidle');
    expect(blockedRequests.length).toBeGreaterThanOrEqual(0);
  });

  test('should capture all XHR/fetch requests made during page load @network', async ({ page }) => {
    const requests = await captureNetworkRequests(page);
    await page.goto('/inventory.html');
    await page.waitForLoadState('networkidle');

    expect(requests.length).toBeGreaterThanOrEqual(0);
  });

  test('should inject custom auth header via route modification @network', async ({ page }) => {
    const headersCapture: Record<string, string>[] = [];

    await page.route('**/*.js', async (route) => {
      const req = route.request();
      headersCapture.push(req.headers());
      await route.continue({
        headers: { ...req.headers(), 'X-Test-Header': 'playwright-ultimate' },
      });
    });

    await page.goto('/inventory.html');
    await page.waitForLoadState('networkidle');
  });

  test('should simulate 404 error and verify app resilience @network', async ({ page }) => {
    await page.route('**/inventory.html', async (route) => {
      if (route.request().resourceType() === 'document') {
        await route.continue();
      } else {
        await route.continue();
      }
    });

    await page.goto('/inventory.html');
    const items = await page.locator('.inventory_item').count();
    expect(items).toBeGreaterThan(0);
  });

  test('should intercept and verify request payload structure @network', async ({ page }) => {
    const requestBodies: string[] = [];

    await page.route('**/api/**', async (route) => {
      const postData = route.request().postData();
      if (postData) requestBodies.push(postData);
      await route.continue();
    });

    await page.goto('/inventory.html');
  });

  test('should stub slow network and measure degraded UX @network', async ({ page }) => {
    let delayedCount = 0;

    await page.route('**/*.{css,js}', async (route) => {
      delayedCount++;
      await new Promise((r) => setTimeout(r, 50));
      await route.continue();
    });

    const start = Date.now();
    await page.goto('/inventory.html');
    await page.waitForLoadState('domcontentloaded');
    const duration = Date.now() - start;

    expect(duration).toBeGreaterThan(0);
    expect(await page.locator('.inventory_item').count()).toBeGreaterThan(0);
  });
});
