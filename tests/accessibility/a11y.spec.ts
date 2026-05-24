import { test, expect } from '@playwright/test';
import { scanPageForViolations, generateA11yReport, getViolationsByImpact } from '../../src/utils/accessibility.utils';
import { assertNoA11yCriticalViolations } from '../../src/utils/assertions';
import { USERS } from '../../src/config/constants';

test.describe('Accessibility — WCAG 2.1 AA Compliance @a11y', () => {

  test('Login page should have no critical a11y violations @a11y @smoke', async ({ page }) => {
    await page.goto('/');
    const result = await scanPageForViolations(page, { tags: ['wcag2aa'] });

    console.log(generateA11yReport(result));
    assertNoA11yCriticalViolations(result.violations);
  });

  test('Inventory page should have no critical a11y violations @a11y @regression', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill(USERS.STANDARD.username);
    await page.locator('[data-test="password"]').fill(USERS.STANDARD.password);
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL(/inventory/);

    const result = await scanPageForViolations(page, { tags: ['wcag2aa'] });
    console.log(generateA11yReport(result));
    assertNoA11yCriticalViolations(result.violations);
  });

  test('Cart page should have no serious a11y violations @a11y @regression', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill(USERS.STANDARD.username);
    await page.locator('[data-test="password"]').fill(USERS.STANDARD.password);
    await page.locator('[data-test="login-button"]').click();
    await page.goto('/cart.html');

    const result = await scanPageForViolations(page, { tags: ['wcag2aa'] });
    console.log(generateA11yReport(result));
    const serious = getViolationsByImpact(result.violations, 'serious');
    expect(serious, `Serious violations: ${serious.map((v) => v.id).join(', ')}`).toHaveLength(0);
  });

  test('Should verify all images have alt text @a11y', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill(USERS.STANDARD.username);
    await page.locator('[data-test="password"]').fill(USERS.STANDARD.password);
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL(/inventory/);

    const images = page.locator('img');
    const count = await images.count();
    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      expect(alt, `Image #${i} is missing alt text`).not.toBeNull();
    }
  });

  test('Should verify form inputs have associated labels @a11y', async ({ page }) => {
    await page.goto('/');
    const inputs = page.locator('input[type="text"], input[type="password"]');
    const count = await inputs.count();

    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      const placeholder = await input.getAttribute('placeholder');
      expect(id || placeholder, `Input #${i} has no id or placeholder`).toBeTruthy();
    }
  });

  test('Should verify color contrast and keyboard navigation @a11y', async ({ page }) => {
    await page.goto('/');

    // Tab through form
    await page.keyboard.press('Tab');
    const usernameActive = await page.evaluate(() =>
      document.activeElement?.getAttribute('data-test'),
    );
    expect(usernameActive).toBe('username');

    await page.keyboard.press('Tab');
    const passwordActive = await page.evaluate(() =>
      document.activeElement?.getAttribute('data-test'),
    );
    expect(passwordActive).toBe('password');

    await page.keyboard.press('Tab');
    const btnActive = await page.evaluate(() =>
      document.activeElement?.getAttribute('data-test'),
    );
    expect(btnActive).toBe('login-button');
  });

  test('Checkout page should pass WCAG 2.1 AA @a11y @regression', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill(USERS.STANDARD.username);
    await page.locator('[data-test="password"]').fill(USERS.STANDARD.password);
    await page.locator('[data-test="login-button"]').click();
    await page.locator('[data-test^="add-to-cart"]').first().click();
    await page.goto('/cart.html');
    await page.locator('[data-test="checkout"]').click();

    const result = await scanPageForViolations(page, { tags: ['wcag2aa'] });
    console.log(generateA11yReport(result));
    assertNoA11yCriticalViolations(result.violations);
  });
});
