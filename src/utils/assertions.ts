import { expect, Page, Locator } from '@playwright/test';
import { HTTP_STATUS, PERFORMANCE_BUDGETS } from '../config/constants';
import type { PerformanceMetrics, A11yViolation } from '../types';

export async function assertPageTitle(page: Page, expectedTitle: string | RegExp): Promise<void> {
  await expect(page).toHaveTitle(expectedTitle);
}

export async function assertURL(page: Page, expectedUrl: string | RegExp): Promise<void> {
  await expect(page).toHaveURL(expectedUrl);
}

export async function assertElementVisible(locator: Locator, message?: string): Promise<void> {
  await expect(locator, message).toBeVisible();
}

export async function assertElementHidden(locator: Locator, message?: string): Promise<void> {
  await expect(locator, message).toBeHidden();
}

export async function assertElementText(locator: Locator, text: string | RegExp): Promise<void> {
  await expect(locator).toHaveText(text);
}

export async function assertElementCount(locator: Locator, count: number): Promise<void> {
  await expect(locator).toHaveCount(count);
}

export async function assertElementEnabled(locator: Locator): Promise<void> {
  await expect(locator).toBeEnabled();
}

export async function assertElementDisabled(locator: Locator): Promise<void> {
  await expect(locator).toBeDisabled();
}

export async function assertInputValue(locator: Locator, value: string): Promise<void> {
  await expect(locator).toHaveValue(value);
}

export function assertApiStatus(actual: number, expected: number = HTTP_STATUS.OK): void {
  expect(actual, `Expected HTTP ${expected} but got ${actual}`).toBe(expected);
}

export function assertApiResponseShape<T extends object>(
  data: unknown,
  requiredKeys: (keyof T)[],
): void {
  const record = data as Record<string, unknown>;
  for (const key of requiredKeys) {
    expect(record, `Missing key: ${String(key)}`).toHaveProperty(String(key));
  }
}

export function assertResponseTime(actualMs: number, thresholdMs: number, label: string): void {
  expect(
    actualMs,
    `${label} response time ${actualMs}ms exceeds threshold ${thresholdMs}ms`,
  ).toBeLessThanOrEqual(thresholdMs);
}

export function assertPerformanceBudgets(metrics: PerformanceMetrics): void {
  expect(
    metrics.pageLoadTime,
    `Page load ${metrics.pageLoadTime}ms exceeds budget ${PERFORMANCE_BUDGETS.PAGE_LOAD_THRESHOLD_MS}ms`,
  ).toBeLessThanOrEqual(PERFORMANCE_BUDGETS.PAGE_LOAD_THRESHOLD_MS);

  if (metrics.largestContentfulPaint !== undefined) {
    expect(
      metrics.largestContentfulPaint,
      `LCP ${metrics.largestContentfulPaint}ms exceeds budget`,
    ).toBeLessThanOrEqual(PERFORMANCE_BUDGETS.LCP_THRESHOLD_MS);
  }

  if (metrics.cumulativeLayoutShift !== undefined) {
    expect(
      metrics.cumulativeLayoutShift,
      `CLS ${metrics.cumulativeLayoutShift} exceeds budget`,
    ).toBeLessThanOrEqual(PERFORMANCE_BUDGETS.CLS_THRESHOLD);
  }

  if (metrics.ttfb !== undefined) {
    expect(
      metrics.ttfb,
      `TTFB ${metrics.ttfb}ms exceeds budget`,
    ).toBeLessThanOrEqual(PERFORMANCE_BUDGETS.TTFB_THRESHOLD_MS);
  }
}

export function assertNoA11yCriticalViolations(violations: A11yViolation[]): void {
  const critical = violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  expect(
    critical,
    `Found ${critical.length} critical/serious accessibility violations:\n` +
      critical.map((v) => `  • [${v.impact}] ${v.id}: ${v.description}`).join('\n'),
  ).toHaveLength(0);
}

export function assertArraySortedAscending(arr: (string | number)[]): void {
  const sorted = [...arr].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  expect(arr).toEqual(sorted);
}

export function assertArraySortedDescending(arr: (string | number)[]): void {
  const sorted = [...arr].sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
  expect(arr).toEqual(sorted);
}

export function assertPriceSortedAscending(prices: number[]): void {
  for (let i = 1; i < prices.length; i++) {
    expect(prices[i], `Price at index ${i} (${prices[i]}) < previous (${prices[i - 1]})`).toBeGreaterThanOrEqual(prices[i - 1]);
  }
}

export async function assertNoConsoleErrors(page: Page): Promise<void> {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.waitForTimeout(500);
  expect(errors, `Console errors found: ${errors.join(', ')}`).toHaveLength(0);
}
