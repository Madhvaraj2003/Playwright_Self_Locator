# Demo runner for the self-healing Playwright project (PowerShell)
# Usage: run from project root: .\tools\demo.ps1

Set-StrictMode -Version Latest
Push-Location (Split-Path -Path $MyInvocation.MyCommand.Definition -Parent) | Out-Null
Set-Location ..

$node = 'C:\Program Files\nodejs\node.exe'
if (-Not (Test-Path $node)) { $node = 'node' }

Write-Host 'Starting deterministic MCP mock on port 9010...'
$mock = Start-Process -FilePath $node -ArgumentList 'tools\mcp-mock.js','9010' -NoNewWindow -PassThru
Start-Sleep -Seconds 1

Write-Host 'Breaking `locators/login.json` (loginButton.primary -> #broken-submit)'
$jsonPath = 'locators\login.json'
$content = Get-Content -Raw $jsonPath
# Replace loginButton.primary selector with a broken one
$content = $content -replace '"primary":\s*"#submit"', '"primary": "#broken-submit"'
# Clear alternates for loginButton
$content = $content -replace '"alternates":\s*\["button#submit",\s*"button\[type=.submit.\]"\]', '"alternates": []'
Set-Content -Path $jsonPath -Value $content -Encoding UTF8

Write-Host 'Running Playwright tests (expect failure)...'
& $node 'node_modules\@playwright\test\cli.js' 'test' '--config=playwright.config.js' '--reporter=list'

Write-Host 'Running fixer (network-first with fallback)'
& $node 'tools\fixLocators.js'

Write-Host 'Re-running Playwright tests (expect pass)...'
& $node 'node_modules\@playwright\test\cli.js' 'test' '--config=playwright.config.js' '--reporter=list'

Write-Host 'Stopping mock process...'
try { Stop-Process -Id $mock.Id -Force -ErrorAction SilentlyContinue } catch {}

Pop-Location | Out-Null

Write-Host 'Demo complete.'
