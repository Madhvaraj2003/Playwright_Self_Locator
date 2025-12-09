# self-healing-playwright-mcp-js

Playwright (JavaScript) sample project with a simple MCP-based self-healing mechanism for locators.

Project structure (important files):

- `tests/` - Playwright tests (JavaScript)
- `pages/` - Page Object Model classes
- `locators/` - JSON files containing locator metadata
- `tools/` - helper scripts: `mcp-mock.js` and `fixLocators.js`
- `failures/` - generated when tests fail (HTML, screenshots, metadata)
- `backups/` - where locator JSON backups are stored when updated
- `playwright.config.js` - Playwright config (retries, reporter, screenshots)

Quick start

1. Install dependencies

```powershell
npm install
npx playwright install
```

2. Start the MCP mock server (in a separate terminal)

```powershell
npm run mcp-mock
# This runs node tools/mcp-mock.js which listens on http://localhost:9000
```

3. Run tests

```powershell
npx playwright test
```

How self-healing works

- Tests use POM classes (`pages/*`) which read locators from `locators/<page>.json`.
- When an action (click/type) fails to find any of the provided selectors, the test captures the page HTML and a screenshot and writes a failure metadata JSON under `failures/`.
- The failure metadata includes `failedSelector`, `locatorKey`, and `locatorFile` when available.
- Run the fixer script which will call the MCP endpoint and update locator JSON automatically if MCP returns a suggestion with `score >= 0.8`:

```powershell
npm run fix-locators
```

- The fixer backs up any modified locator JSON into `backups/` before updating.

MCP mock

`tools/mcp-mock.js` is a simple Express server that accepts POST requests to `/mcp/locator-analyzer` and returns a JSON body like:

```json
{ "suggestedLocator": "button[data-qa='abc123']", "score": 0.87 }
```

Notes and next steps

- This sample uses a mock MCP server. For a real MCP service, point `MCP_ENDPOINT` env var to your service.
- The locator update heuristics here are minimal — in production you should do additional validation (e.g., run a quick smoke test with the new locator before committing it).
