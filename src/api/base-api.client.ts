import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { testLogger } from '../utils/logger';
import { HTTP_STATUS } from '../config/constants';

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number>;
  timeout?: number;
}

export abstract class BaseApiClient {
  protected readonly request: APIRequestContext;
  protected readonly baseUrl: string;

  constructor(request: APIRequestContext, baseUrl: string) {
    this.request = request;
    this.baseUrl = baseUrl;
  }

  protected buildUrl(path: string, params?: Record<string, string | number>): string {
    const url = new URL(path, this.baseUrl);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }
    return url.toString();
  }

  protected async get<T>(path: string, options: RequestOptions = {}): Promise<{ data: T; status: number; headers: Record<string, string> }> {
    const url = this.buildUrl(path, options.params);
    testLogger.step(`GET ${url}`);

    const response = await this.request.get(url, {
      headers: options.headers,
      timeout: options.timeout ?? 30_000,
    });

    return this.parseResponse<T>(response);
  }

  protected async post<T>(path: string, body: unknown, options: RequestOptions = {}): Promise<{ data: T; status: number; headers: Record<string, string> }> {
    const url = this.buildUrl(path);
    testLogger.step(`POST ${url}`);

    const response = await this.request.post(url, {
      data: body,
      headers: { 'Content-Type': 'application/json', ...options.headers },
      timeout: options.timeout ?? 30_000,
    });

    return this.parseResponse<T>(response);
  }

  protected async put<T>(path: string, body: unknown, options: RequestOptions = {}): Promise<{ data: T; status: number; headers: Record<string, string> }> {
    const url = this.buildUrl(path);
    testLogger.step(`PUT ${url}`);

    const response = await this.request.put(url, {
      data: body,
      headers: { 'Content-Type': 'application/json', ...options.headers },
      timeout: options.timeout ?? 30_000,
    });

    return this.parseResponse<T>(response);
  }

  protected async patch<T>(path: string, body: unknown, options: RequestOptions = {}): Promise<{ data: T; status: number; headers: Record<string, string> }> {
    const url = this.buildUrl(path);
    testLogger.step(`PATCH ${url}`);

    const response = await this.request.patch(url, {
      data: body,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });

    return this.parseResponse<T>(response);
  }

  protected async delete(path: string, options: RequestOptions = {}): Promise<{ status: number }> {
    const url = this.buildUrl(path);
    testLogger.step(`DELETE ${url}`);

    const response = await this.request.delete(url, { headers: options.headers });
    expect(response.status(), `DELETE ${url} failed`).toBeLessThan(300);
    return { status: response.status() };
  }

  private async parseResponse<T>(response: APIResponse): Promise<{ data: T; status: number; headers: Record<string, string> }> {
    const status = response.status();
    const headers = response.headers();

    let data: T;
    const contentType = headers['content-type'] ?? '';
    if (contentType.includes('application/json')) {
      data = await response.json() as T;
    } else {
      data = await response.text() as unknown as T;
    }

    testLogger.debug(`Response: ${status} ${JSON.stringify(data).substring(0, 200)}`);
    return { data, status, headers };
  }

  assertStatus(actual: number, expected: number = HTTP_STATUS.OK): void {
    expect(actual, `Expected HTTP ${expected}, got ${actual}`).toBe(expected);
  }
}
