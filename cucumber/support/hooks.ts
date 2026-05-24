import { Before, After, BeforeAll, AfterAll, Status, ITestCaseHookParameter } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { testLogger } from '../../src/utils/logger';
import * as fs from 'fs';
import * as path from 'path';

const screenshotsDir = 'test-results/cucumber-screenshots';

BeforeAll(async function () {
  testLogger.section('CUCUMBER: Test run starting');
  if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });
});

Before(async function (this: CustomWorld) {
  await this.init();
});

After(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  if (scenario.result?.status === Status.FAILED) {
    testLogger.fail(`Scenario failed: ${scenario.pickle.name}`);

    if (this.page && !this.page.isClosed()) {
      const screenshotName = scenario.pickle.name
        .replace(/[^a-zA-Z0-9]/g, '-')
        .toLowerCase();
      const screenshotPath = path.join(screenshotsDir, `${screenshotName}-${Date.now()}.png`);
      const screenshot = await this.page.screenshot({ fullPage: true });
      fs.writeFileSync(screenshotPath, screenshot);

      await this.attach(screenshot, 'image/png');
      testLogger.info(`Screenshot saved: ${screenshotPath}`);
    }
  } else {
    testLogger.pass(`Scenario passed: ${scenario.pickle.name}`);
  }

  await this.teardown();
});

AfterAll(async function () {
  testLogger.section('CUCUMBER: Test run complete');
});
