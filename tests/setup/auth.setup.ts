import { test as setup, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { USERS, STORAGE_STATE_PATH } from '../../src/config/constants';
import { testLogger } from '../../src/utils/logger';

const authDir = path.dirname(STORAGE_STATE_PATH);

setup('Authenticate as standard user', async ({ page }) => {
  testLogger.section('AUTH SETUP: Saving standard_user session');

  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });

  await page.goto('/');
  await page.locator('[data-test="username"]').fill(USERS.STANDARD.username);
  await page.locator('[data-test="password"]').fill(USERS.STANDARD.password);
  await page.locator('[data-test="login-button"]').click();

  await expect(page).toHaveURL(/inventory/);
  await page.context().storageState({ path: STORAGE_STATE_PATH });

  testLogger.pass(`Auth state saved to ${STORAGE_STATE_PATH}`);
});
