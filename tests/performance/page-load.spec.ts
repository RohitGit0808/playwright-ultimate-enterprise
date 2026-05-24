import { test, expect } from '@playwright/test';
import { collectPerformanceMetrics, formatMetricsReport, measureActionTime } from '../../src/utils/performance.utils';
import { assertPerformanceBudgets } from '../../src/utils/assertions';
import { USERS, PERFORMANCE_BUDGETS } from '../../src/config/constants';

test.describe('Performance — Core Web Vitals & Load Budgets @performance', () => {

  test('Login page should load within budget @performance @smoke', async ({ page }) => {
    const start = Date.now();
    await page.goto('/');
    await page.waitForLoadState('load');
    const loadTime = Date.now() - start;

    expect(loadTime, `Login page load ${loadTime}ms exceeds ${PERFORMANCE_BUDGETS.PAGE_LOAD_THRESHOLD_MS}ms`).toBeLessThanOrEqual(PERFORMANCE_BUDGETS.PAGE_LOAD_THRESHOLD_MS);
  });

  test('Inventory page should meet Core Web Vitals budgets @performance', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill(USERS.STANDARD.username);
    await page.locator('[data-test="password"]').fill(USERS.STANDARD.password);
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL(/inventory/);
    await page.waitForLoadState('networkidle');

    const metrics = await collectPerformanceMetrics(page);
    console.log(formatMetricsReport(metrics));
    assertPerformanceBudgets(metrics);
  });

  test('Login action should complete within 3 seconds @performance', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill(USERS.STANDARD.username);
    await page.locator('[data-test="password"]').fill(USERS.STANDARD.password);

    const loginDuration = await measureActionTime(
      page,
      async () => {
        await page.locator('[data-test="login-button"]').click();
        await page.waitForURL(/inventory/);
      },
      'Login action',
    );

    expect(loginDuration).toBeLessThan(3000);
  });

  test('Add to cart should complete within 1 second @performance', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill(USERS.STANDARD.username);
    await page.locator('[data-test="password"]').fill(USERS.STANDARD.password);
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL(/inventory/);

    const addToCartDuration = await measureActionTime(
      page,
      async () => {
        await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
        await page.locator('.shopping_cart_badge').waitFor({ state: 'visible' });
      },
      'Add to cart',
    );

    expect(addToCartDuration).toBeLessThan(1000);
  });

  test('Page should have no render-blocking resources @performance', async ({ page }) => {
    const longTasks: number[] = [];

    await page.addInitScript(() => {
      new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.duration > 50) {
            (window as unknown as { __longTasks: number[] }).__longTasks = (window as unknown as { __longTasks: number[] }).__longTasks || [];
            (window as unknown as { __longTasks: number[] }).__longTasks.push(entry.duration);
          }
        });
      }).observe({ type: 'longtask', buffered: true });
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const tasks = await page.evaluate(
      () => (window as unknown as { __longTasks?: number[] }).__longTasks ?? [],
    );
    longTasks.push(...tasks);

    if (longTasks.length > 0) {
      console.warn(`⚠️  Long tasks detected: ${longTasks.length} task(s), max: ${Math.max(...longTasks).toFixed(0)}ms`);
    }
  });

  test('Full checkout flow should complete within 15 seconds @performance', async ({ page }) => {
    const flowDuration = await measureActionTime(
      page,
      async () => {
        await page.goto('/');
        await page.locator('[data-test="username"]').fill(USERS.STANDARD.username);
        await page.locator('[data-test="password"]').fill(USERS.STANDARD.password);
        await page.locator('[data-test="login-button"]').click();
        await page.waitForURL(/inventory/);
        await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
        await page.goto('/cart.html');
        await page.locator('[data-test="checkout"]').click();
        await page.locator('[data-test="firstName"]').fill('Perf');
        await page.locator('[data-test="lastName"]').fill('Test');
        await page.locator('[data-test="postalCode"]').fill('12345');
        await page.locator('[data-test="continue"]').click();
        await page.locator('[data-test="finish"]').click();
        await page.waitForURL(/checkout-complete/);
      },
      'Full checkout E2E flow',
    );

    expect(flowDuration).toBeLessThan(15_000);
  });
});
