import { IConfiguration } from '@cucumber/cucumber/api';

const config: Partial<IConfiguration> = {
  paths: ['cucumber/features/**/*.feature'],
  require: [
    'cucumber/support/world.ts',
    'cucumber/support/hooks.ts',
    'cucumber/step-definitions/**/*.ts',
  ],
  requireModule: ['ts-node/register'],
  format: [
    'progress-bar',
    'html:test-results/cucumber-report.html',
    'json:test-results/cucumber-report.json',
    '@cucumber/pretty-formatter',
  ],
  formatOptions: { snippetInterface: 'async-await' },
  parallel: 2,
  retry: 1,
  tags: process.env.CUCUMBER_TAGS ?? '',
};

export default config;
