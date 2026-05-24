import { FullConfig } from '@playwright/test';
import { testLogger } from '../../src/utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function globalSetup(config: FullConfig): Promise<void> {
  testLogger.section('GLOBAL SETUP: Initializing test run');

  // Ensure output directories exist
  const dirs = ['test-results', 'test-results/screenshots', 'test-results/logs', 'allure-results'];
  dirs.forEach((dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });

  // Write run metadata
  const metadata = {
    timestamp: new Date().toISOString(),
    environment: process.env.TEST_ENV ?? 'dev',
    baseUrl: config.projects[0]?.use?.baseURL ?? 'unknown',
    ci: !!process.env.CI,
    nodeVersion: process.version,
    playwrightVersion: require('@playwright/test/package.json').version,
  };

  fs.writeFileSync(
    path.join('test-results', 'run-metadata.json'),
    JSON.stringify(metadata, null, 2),
  );

  testLogger.info(`Environment: ${metadata.environment}`);
  testLogger.info(`Base URL: ${metadata.baseUrl}`);
  testLogger.info(`CI Mode: ${metadata.ci}`);
  testLogger.pass('Global setup complete');
}

export default globalSetup;
