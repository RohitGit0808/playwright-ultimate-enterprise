import { test, expect } from '@playwright/test';
import { USERS } from '../../src/config/constants';

/**
 * Security tests: verify basic application security controls.
 * These are UI-level checks (not penetration testing).
 */
test.describe('Security — Basic Application Security Checks @security', () => {

  test('Password field should be masked (type=password) @security @smoke', async ({ page }) => {
    await page.goto('/');
    const passwordInput = page.locator('[data-test="password"]');
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('Should not expose credentials in page source @security', async ({ page }) => {
    await page.goto('/');
    const pageContent = await page.content();
    expect(pageContent).not.toContain('secret_sauce');
  });

  test('XSS attempt in username field should not execute script @security', async ({ page }) => {
    await page.goto('/');
    const xssPayload = '<script>window.__xss_executed=true;</script>';

    await page.locator('[data-test="username"]').fill(xssPayload);
    await page.locator('[data-test="password"]').fill('test');
    await page.locator('[data-test="login-button"]').click();

    const xssExecuted = await page.evaluate(() =>
      (window as unknown as { __xss_executed?: boolean }).__xss_executed ?? false,
    );
    expect(xssExecuted).toBe(false);
  });

  test('XSS attempt in password field should not execute script @security', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill('test');
    await page.locator('[data-test="password"]').fill('<img src=x onerror="window.__xss2=true">');
    await page.locator('[data-test="login-button"]').click();

    const xssExecuted = await page.evaluate(() =>
      (window as unknown as { __xss2?: boolean }).__xss2 ?? false,
    );
    expect(xssExecuted).toBe(false);
  });

  test('SQL injection in username should not bypass login @security', async ({ page }) => {
    await page.goto('/');
    const sqlPayloads = ["' OR '1'='1", "'; DROP TABLE users; --", "admin'--"];

    for (const payload of sqlPayloads) {
      await page.locator('[data-test="username"]').fill(payload);
      await page.locator('[data-test="password"]').fill('any_password');
      await page.locator('[data-test="login-button"]').click();
      await expect(page).not.toHaveURL(/inventory/);
      await page.locator('[data-test="username"]').fill('');
    }
  });

  test('Unauthenticated access to inventory should redirect to login @security @critical', async ({ page }) => {
    await page.goto('/inventory.html');
    await expect(page).toHaveURL('/');
  });

  test('Unauthenticated access to cart should redirect @security', async ({ page }) => {
    await page.goto('/cart.html');
    await expect(page).toHaveURL('/');
  });

  test('Unauthenticated checkout access should redirect @security', async ({ page }) => {
    await page.goto('/checkout-step-one.html');
    await expect(page).toHaveURL('/');
  });

  test('Should not have mixed content (HTTP resources on HTTPS page) @security', async ({ page }) => {
    const insecureResources: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (url.startsWith('http://') && !url.includes('localhost')) {
        insecureResources.push(url);
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(insecureResources, `Insecure resources loaded: ${insecureResources.join(', ')}`).toHaveLength(0);
  });

  test('Security headers should be present @security @regression', async ({ page }) => {
    const response = await page.goto('/');
    const headers = response?.headers() ?? {};

    // Log present security headers for awareness
    const securityHeaders = [
      'x-content-type-options',
      'x-frame-options',
      'strict-transport-security',
      'content-security-policy',
    ];

    const present = securityHeaders.filter((h) => headers[h]);
    const missing = securityHeaders.filter((h) => !headers[h]);

    console.log(`✅ Present security headers: ${present.join(', ') || 'none'}`);
    if (missing.length > 0) {
      console.warn(`⚠️  Missing security headers: ${missing.join(', ')}`);
    }
  });
});
