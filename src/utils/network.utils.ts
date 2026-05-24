import { Page, Route, Request } from '@playwright/test';
import type { NetworkRequest, NetworkResponse } from '../types';

export async function interceptAndModifyRequest(
  page: Page,
  urlPattern: string | RegExp,
  modifier: (route: Route, request: Request) => Promise<void>,
): Promise<void> {
  await page.route(urlPattern, modifier);
}

export async function mockApiResponse<T>(
  page: Page,
  urlPattern: string | RegExp,
  mockData: T,
  statusCode = 200,
): Promise<void> {
  await page.route(urlPattern, async (route) => {
    await route.fulfill({
      status: statusCode,
      contentType: 'application/json',
      body: JSON.stringify(mockData),
    });
  });
}

export async function simulateApiError(
  page: Page,
  urlPattern: string | RegExp,
  statusCode = 500,
  errorMessage = 'Internal Server Error',
): Promise<void> {
  await page.route(urlPattern, async (route) => {
    await route.fulfill({
      status: statusCode,
      contentType: 'application/json',
      body: JSON.stringify({ error: errorMessage, code: statusCode }),
    });
  });
}

export async function simulateNetworkDelay(
  page: Page,
  urlPattern: string | RegExp,
  delayMs: number,
): Promise<void> {
  await page.route(urlPattern, async (route) => {
    await new Promise((r) => setTimeout(r, delayMs));
    await route.continue();
  });
}

export async function blockRequests(
  page: Page,
  urlPatterns: (string | RegExp)[],
): Promise<void> {
  for (const pattern of urlPatterns) {
    await page.route(pattern, (route) => route.abort());
  }
}

export async function captureNetworkRequests(
  page: Page,
  urlFilter?: string | RegExp,
): Promise<NetworkRequest[]> {
  const captured: NetworkRequest[] = [];
  page.on('request', (req) => {
    if (!urlFilter || req.url().match(urlFilter)) {
      captured.push({
        url: req.url(),
        method: req.method(),
        postData: req.postData() ?? undefined,
        headers: req.headers(),
      });
    }
  });
  return captured;
}

export async function captureNetworkResponses(
  page: Page,
  urlFilter?: string | RegExp,
): Promise<NetworkResponse[]> {
  const captured: NetworkResponse[] = [];
  page.on('response', async (res) => {
    if (!urlFilter || res.url().match(urlFilter)) {
      let body: string | undefined;
      try {
        body = await res.text();
      } catch {
        body = undefined;
      }
      captured.push({
        url: res.url(),
        status: res.status(),
        headers: res.headers(),
        body,
      });
    }
  });
  return captured;
}

export async function injectAuthHeader(
  page: Page,
  token: string,
  urlPattern: string | RegExp = '**/*',
): Promise<void> {
  await page.route(urlPattern, async (route) => {
    await route.continue({
      headers: {
        ...route.request().headers(),
        Authorization: `Bearer ${token}`,
      },
    });
  });
}

export async function throttleNetwork(
  page: Page,
  preset: 'slow3g' | 'fast3g' | 'offline',
): Promise<void> {
  const presets = {
    slow3g: { download: 500_000, upload: 500_000, latency: 400 },
    fast3g: { download: 1_500_000, upload: 750_000, latency: 100 },
    offline: { download: 0, upload: 0, latency: 0 },
  };
  const cdp = await page.context().newCDPSession(page);
  const config = presets[preset];
  if (preset === 'offline') {
    await cdp.send('Network.emulateNetworkConditions', {
      offline: true,
      downloadThroughput: 0,
      uploadThroughput: 0,
      latency: 0,
    });
  } else {
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: config.download / 8,
      uploadThroughput: config.upload / 8,
      latency: config.latency,
    });
  }
}
