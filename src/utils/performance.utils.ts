import { Page } from '@playwright/test';
import type { PerformanceMetrics } from '../types';

export async function collectPerformanceMetrics(page: Page): Promise<PerformanceMetrics> {
  await page.waitForLoadState('networkidle');

  const metrics = await page.evaluate((): Partial<PerformanceMetrics> => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const paintEntries = performance.getEntriesByType('paint');

    const fp = paintEntries.find((e) => e.name === 'first-paint')?.startTime;
    const fcp = paintEntries.find((e) => e.name === 'first-contentful-paint')?.startTime;

    let lcp: number | undefined;
    let cls: number | undefined;

    // Capture LCP via PerformanceObserver results if available
    const lcpEntries = performance.getEntriesByType('largest-contentful-paint') as PerformanceEntry[];
    if (lcpEntries.length > 0) {
      lcp = lcpEntries[lcpEntries.length - 1].startTime;
    }

    return {
      navigationStart: nav?.startTime ?? 0,
      domContentLoaded: nav ? nav.domContentLoadedEventEnd - nav.startTime : 0,
      loadEventEnd: nav ? nav.loadEventEnd - nav.startTime : 0,
      firstPaint: fp,
      firstContentfulPaint: fcp,
      largestContentfulPaint: lcp,
      cumulativeLayoutShift: cls,
      ttfb: nav ? nav.responseStart - nav.requestStart : undefined,
      pageLoadTime: nav ? nav.loadEventEnd - nav.startTime : 0,
    };
  });

  return metrics as PerformanceMetrics;
}

export async function measureNavigationTime(
  page: Page,
  url: string,
): Promise<{ loadTimeMs: number; ttfbMs: number }> {
  const start = Date.now();
  const response = await page.goto(url, { waitUntil: 'load' });
  const loadTimeMs = Date.now() - start;

  const serverTiming = response?.headers()['server-timing'];
  const ttfbMs = serverTiming
    ? parseInt(serverTiming.match(/dur=(\d+)/)?.[1] ?? '0')
    : loadTimeMs * 0.2;

  return { loadTimeMs, ttfbMs };
}

export async function measureActionTime(
  page: Page,
  action: () => Promise<void>,
  label: string,
): Promise<number> {
  const start = performance.now();
  await action();
  const duration = Math.round(performance.now() - start);
  console.log(`[PERF] ${label}: ${duration}ms`);
  return duration;
}

export async function getMemoryUsage(page: Page): Promise<Record<string, number>> {
  return page.evaluate(() => {
    const memory = (performance as unknown as { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
    if (!memory) return {};
    return {
      usedJSHeapSize: Math.round(memory.usedJSHeapSize / 1024 / 1024),
      totalJSHeapSize: Math.round(memory.totalJSHeapSize / 1024 / 1024),
      jsHeapSizeLimit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024),
    };
  });
}

export function formatMetricsReport(metrics: PerformanceMetrics): string {
  const lines = [
    '┌──────────────────────────────────────────┐',
    '│         PERFORMANCE METRICS REPORT        │',
    '├──────────────────────────────────────────┤',
    `│  Page Load Time:     ${String(metrics.pageLoadTime).padEnd(8)} ms          │`,
    `│  DOM Content Loaded: ${String(metrics.domContentLoaded).padEnd(8)} ms          │`,
    `│  TTFB:               ${String(metrics.ttfb ?? 'N/A').padEnd(8)}              │`,
    `│  First Paint:        ${String(metrics.firstPaint ?? 'N/A').padEnd(8)}              │`,
    `│  FCP:                ${String(metrics.firstContentfulPaint ?? 'N/A').padEnd(8)}              │`,
    `│  LCP:                ${String(metrics.largestContentfulPaint ?? 'N/A').padEnd(8)}              │`,
    `│  CLS:                ${String(metrics.cumulativeLayoutShift ?? 'N/A').padEnd(8)}              │`,
    '└──────────────────────────────────────────┘',
  ];
  return lines.join('\n');
}
