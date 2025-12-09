/**
 * Playwright config (JavaScript)
 */
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  retries: 1,
  reporter: [['html', { outputFolder: 'reports/playwright-report' }]],
  use: {
    screenshot: 'only-on-failure',
    trace: 'on-first-retry'
  },
  testDir: 'tests'
});
