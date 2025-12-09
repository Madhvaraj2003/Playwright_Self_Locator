Self-healing Playwright demo — Run notes
=====================================

What this demo shows
- A Playwright test against a real login page that intentionally fails when a locator is broken.
- A simple MCP mock (deterministic) and a `fixLocators.js` fixer that POSTs failure metadata, receives a suggested locator, backs up the locator file, and updates it.
- A full cycle: break locator → run tests (fail) → run fixer (apply suggestion) → re-run tests (pass).

Quick commands (PowerShell)
- Start the deterministic mock on port 9010 (background):

```powershell
Set-Location 'C:\Users\Dell\Desktop\abeum_qa_assignment\self-healing-playwright-mcp-js'
Start-Process -FilePath 'C:\Program Files\nodejs\node.exe' -ArgumentList 'tools\mcp-mock.js','9010' -NoNewWindow -PassThru
```

- Break the login button locator (the repo includes a demo script `tools\demo.ps1` that does this for you). To run the demo script:

```powershell
Set-Location 'C:\Users\Dell\Desktop\abeum_qa_assignment\self-healing-playwright-mcp-js'
.\tools\demo.ps1
```

What `tools/demo.ps1` does (high level)
- Starts the deterministic mock (port 9010)
- Modifies `locators/login.json` to set `loginButton.primary` to `#broken-submit`
- Runs Playwright tests (they will fail and write failure artifacts into `failures/` and `test-results/`)
- Runs `tools/fixLocators.js --local` to apply deterministic suggestions (creates backups under `backups/`)
- Re-runs Playwright tests (should pass if suggestions applied)

Backups
- When `fixLocators.js` applies changes it creates timestamped copies in `backups/` (example names from a demo run):
  - `backups/1764577155569-login.json`
  - `backups/1764577155593-login.json`

Notes
- If Playwright or Node are not in your PATH, use the full node path: `C:\Program Files\nodejs\node.exe` (the demo script uses this path). Adjust if your Node is installed elsewhere.
- The `--local` flag forces `fixLocators.js` to apply local deterministic suggestions (useful for offline/demo runs). In CI you'd point `fixLocators.js` to a real MCP server: `node tools/fixLocators.js http://mcp-server:9000/mcp/locator-analyzer`.

Where to look after running
- Failure JSON files: `failures/*.json` — metadata created by the failing test runs.
- Backups: `backups/*.json` — previous locator files backed up before change.
- Current locators: `locators/login.json` — should contain updated `loginButton.primary` (e.g., `#submit`).
