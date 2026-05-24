export const TIMEOUTS = {
  SHORT: 5_000,
  MEDIUM: 15_000,
  LONG: 30_000,
  EXTRA_LONG: 60_000,
  PAGE_LOAD: 30_000,
  ANIMATION: 500,
} as const;

export const URLS = {
  BASE: 'https://www.saucedemo.com',
  LOGIN: '/',
  INVENTORY: '/inventory.html',
  CART: '/cart.html',
  CHECKOUT_STEP_ONE: '/checkout-step-one.html',
  CHECKOUT_STEP_TWO: '/checkout-step-two.html',
  CHECKOUT_COMPLETE: '/checkout-complete.html',
  API_BASE: 'https://jsonplaceholder.typicode.com',
} as const;

export const USERS = {
  STANDARD: { username: 'standard_user', password: 'secret_sauce' },
  LOCKED_OUT: { username: 'locked_out_user', password: 'secret_sauce' },
  PROBLEM: { username: 'problem_user', password: 'secret_sauce' },
  PERFORMANCE_GLITCH: { username: 'performance_glitch_user', password: 'secret_sauce' },
  ERROR: { username: 'error_user', password: 'secret_sauce' },
  VISUAL: { username: 'visual_user', password: 'secret_sauce' },
} as const;

export const STORAGE_STATE_PATH = '.auth/standard-user.json';

export const PERFORMANCE_BUDGETS = {
  LCP_THRESHOLD_MS: 2500,
  FID_THRESHOLD_MS: 100,
  CLS_THRESHOLD: 0.1,
  TTFB_THRESHOLD_MS: 800,
  TTI_THRESHOLD_MS: 3800,
  PAGE_LOAD_THRESHOLD_MS: 5000,
} as const;

export const VISUAL = {
  DIFF_THRESHOLD: 0.1,
  SCREENSHOT_DIR: 'test-results/screenshots',
  BASELINE_DIR: 'tests/visual/baselines',
} as const;

export const API = {
  POSTS_ENDPOINT: '/posts',
  USERS_ENDPOINT: '/users',
  COMMENTS_ENDPOINT: '/comments',
  TODOS_ENDPOINT: '/todos',
  ALBUMS_ENDPOINT: '/albums',
  MAX_POST_ID: 100,
  MAX_USER_ID: 10,
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const TEST_TAGS = {
  SMOKE: '@smoke',
  REGRESSION: '@regression',
  CRITICAL: '@critical',
  VISUAL: '@visual',
  A11Y: '@a11y',
  PERFORMANCE: '@performance',
  API: '@api',
  HYBRID: '@hybrid',
  SECURITY: '@security',
  NETWORK: '@network',
  MOBILE: '@mobile',
  FLAKY: '@flaky',
} as const;
