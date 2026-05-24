import { FullConfig } from '@playwright/test';
import { testLogger } from '../../src/utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function globalTeardown(_config: FullConfig): Promise<void> {
  testLogger.section('GLOBAL TEARDOWN: Finalizing test run');

  // Read results and compute summary
  const resultsPath = path.join('test-results', 'results.json');
  if (fs.existsSync(resultsPath)) {
    try {
      const raw = fs.readFileSync(resultsPath, 'utf-8');
      const results = JSON.parse(raw);
      const suites = results.suites ?? [];

      let total = 0, passed = 0, failed = 0, skipped = 0;
      const countTests = (suites: unknown[]): void => {
        (suites as Array<{ specs?: Array<{ tests?: Array<{ results?: Array<{ status: string }> }> }>; suites?: unknown[] }>).forEach((suite) => {
          suite.specs?.forEach((spec) => {
            spec.tests?.forEach((t) => {
              total++;
              const status = t.results?.[0]?.status ?? 'skipped';
              if (status === 'passed') passed++;
              else if (status === 'failed' || status === 'timedOut') failed++;
              else skipped++;
            });
          });
          if (suite.suites) countTests(suite.suites);
        });
      };
      countTests(suites);

      const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0';

      testLogger.info(`Total:   ${total}`);
      testLogger.info(`Passed:  ${passed} ✅`);
      testLogger.info(`Failed:  ${failed} ❌`);
      testLogger.info(`Skipped: ${skipped} ⏭️`);
      testLogger.info(`Pass Rate: ${passRate}%`);

      if (failed > 0) {
        testLogger.warn(`${failed} test(s) failed — review the HTML report for details`);
      }
    } catch {
      testLogger.warn('Could not parse results.json for summary');
    }
  }

  testLogger.pass('Global teardown complete');
}

export default globalTeardown;
