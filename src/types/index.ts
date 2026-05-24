// ─── User & Auth ─────────────────────────────────────────────────────────────

export interface User {
  username: string;
  password: string;
}

export interface AuthToken {
  token: string;
  expiresAt: number;
}

// ─── Product ──────────────────────────────────────────────────────────────────

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
}

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

// ─── Checkout ─────────────────────────────────────────────────────────────────

export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface OrderSummary {
  itemTotal: number;
  tax: number;
  total: number;
}

// ─── API Models ───────────────────────────────────────────────────────────────

export interface ApiPost {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export interface ApiUser {
  id: number;
  name: string;
  username: string;
  email: string;
  address: ApiAddress;
  phone: string;
  website: string;
  company: ApiCompany;
}

export interface ApiAddress {
  street: string;
  suite: string;
  city: string;
  zipcode: string;
  geo: { lat: string; lng: string };
}

export interface ApiCompany {
  name: string;
  catchPhrase: string;
  bs: string;
}

export interface ApiComment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
}

export interface ApiTodo {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

// ─── Performance ──────────────────────────────────────────────────────────────

export interface PerformanceMetrics {
  navigationStart: number;
  domContentLoaded: number;
  loadEventEnd: number;
  firstPaint?: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  cumulativeLayoutShift?: number;
  totalBlockingTime?: number;
  timeToInteractive?: number;
  ttfb?: number;
  pageLoadTime: number;
}

// ─── Test Config ──────────────────────────────────────────────────────────────

export interface TestMetadata {
  testName: string;
  suiteName: string;
  tags: string[];
  startTime: number;
  endTime?: number;
  status?: 'passed' | 'failed' | 'skipped';
  retryCount?: number;
}

// ─── Network ──────────────────────────────────────────────────────────────────

export interface NetworkRequest {
  url: string;
  method: string;
  postData?: string;
  headers: Record<string, string>;
}

export interface NetworkResponse {
  url: string;
  status: number;
  headers: Record<string, string>;
  body?: string;
}

// ─── Reporter ─────────────────────────────────────────────────────────────────

export interface TestResultSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  flaky: number;
  duration: number;
  passRate: number;
  suites: SuiteResult[];
}

export interface SuiteResult {
  name: string;
  tests: TestCaseResult[];
}

export interface TestCaseResult {
  title: string;
  status: 'passed' | 'failed' | 'skipped' | 'timedOut';
  duration: number;
  error?: string;
  retries: number;
}

// ─── Accessibility ────────────────────────────────────────────────────────────

export interface A11yViolation {
  id: string;
  impact: 'minor' | 'moderate' | 'serious' | 'critical';
  description: string;
  help: string;
  helpUrl: string;
  nodes: number;
}

export interface A11yScanResult {
  url: string;
  violations: A11yViolation[];
  passes: number;
  incomplete: number;
  inapplicable: number;
}
