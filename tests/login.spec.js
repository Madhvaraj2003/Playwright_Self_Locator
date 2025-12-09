const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const fs = require('fs');
const path = require('path');

test('real login test (practicetestautomation) with self-heal capture', async ({ page }, testInfo) => {
  const login = new LoginPage(page);
  // navigate to real login page
  await page.goto('https://practicetestautomation.com/practice-test-login/');

  try {
    // use real credentials
    await login.type('usernameField', 'student');
    await login.type('passwordField', 'Password123');
    await login.click('loginButton');

    // Assert logged-in success
    await expect(page.locator('.post-title')).toHaveText(/Logged In Successfully/);
  } catch (err) {
    // Capture page HTML and screenshot and failure metadata
    const failuresDir = path.resolve(process.cwd(), 'failures');
    if (!fs.existsSync(failuresDir)) fs.mkdirSync(failuresDir, { recursive: true });
    const ts = Date.now();
    const htmlPath = path.join(failuresDir, `failure-${ts}.html`);
    const screenshotPath = path.join(failuresDir, `failure-${ts}.png`);
    const metaPath = path.join(failuresDir, `failure-${ts}.json`);
    const html = await page.content();
    fs.writeFileSync(htmlPath, html, 'utf8');
    await page.screenshot({ path: screenshotPath });

    const meta = {
      test: testInfo.title,
      errorMessage: err.message,
      failedSelector: err.failedSelector || (err.locator && err.locator.selector) || null,
      fieldName: err.locatorKey || null,
      locatorKey: err.locatorKey || null,
      locatorFile: err.locatorFile || null,
      htmlPath: htmlPath,
      screenshotPath: screenshotPath
    };
    fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf8');

    // Try to notify MCP immediately (best-effort)
    try {
      await fetch('http://localhost:9000/mcp/locator-analyzer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ field: meta.fieldName, failure: meta })
      });
    } catch (e) {
      // ignore
    }

    // rethrow so Playwright marks the test failed
    throw err;
  }
});
