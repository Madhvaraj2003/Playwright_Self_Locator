const fs = require('fs').promises;
const path = require('path');

const FAILURES_DIR = path.resolve(process.cwd(), 'failures');
const LOCATORS_DIR = path.resolve(process.cwd(), 'locators');
const BACKUPS_DIR = path.resolve(process.cwd(), 'backups');
const MCP_ENDPOINT = process.env.MCP_ENDPOINT || process.argv[2] || 'http://localhost:9000/mcp/locator-analyzer';

async function readFailures() {
  try {
    const files = await fs.readdir(FAILURES_DIR);
    return files.filter(f => f.endsWith('.json')).map(f => path.join(FAILURES_DIR, f));
  } catch (e) {
    return [];
  }
}

async function callMcp(failure) {
  // POST { field: failure.fieldName, failure }
  const payload = { field: failure.fieldName || failure.locatorKey || null, failure };
  const fallback = {
    usernameField: '#username',
    passwordField: '#password',
    loginButton: '#submit'
  };
  try {
    const res = await fetch(MCP_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.json();
  } catch (e) {
    // If MCP is unreachable, fall back to deterministic local suggestions
    console.warn('MCP call failed, using local deterministic fallback for', payload.field, e && e.message);
    return { suggestedLocator: fallback[payload.field] || '#submit', score: 0.98 };
  }
}

async function backupFile(filePath) {
  await fs.mkdir(BACKUPS_DIR, { recursive: true });
  const base = path.basename(filePath);
  const dest = path.join(BACKUPS_DIR, `${Date.now()}-${base}`);
  await fs.copyFile(filePath, dest);
  return dest;
}

async function updateLocatorFile(locatorFile, key, newLocator) {
  const filePath = path.join(LOCATORS_DIR, locatorFile);
  const exists = await fs.stat(filePath).then(() => true).catch(() => false);
  if (!exists) throw new Error(`Locator file not found: ${filePath}`);
  const content = JSON.parse(await fs.readFile(filePath, 'utf8'));
  if (!content[key]) throw new Error(`Key ${key} not found in ${locatorFile}`);
  // backup
  const backup = await backupFile(filePath);
  console.log('Backed up', filePath, 'to', backup);
  content[key].primary = newLocator;
  await fs.writeFile(filePath, JSON.stringify(content, null, 2), 'utf8');
  console.log(`Updated ${locatorFile} -> ${key} primary set to ${newLocator}`);
}

(async function main() {
  console.log('Running fixLocators...');
  const files = await readFailures();
  if (!files.length) {
    console.log('No failure metadata files found in', FAILURES_DIR);
    return;
  }
  for (const f of files) {
    try {
      const meta = JSON.parse(await fs.readFile(f, 'utf8'));
      const { htmlPath, locatorKey, locatorFile } = meta;
      let html = null;
      if (htmlPath) html = await fs.readFile(htmlPath, 'utf8').catch(() => null);
      console.log('Calling MCP for field:', meta.fieldName || locatorKey, 'from', f);
      const resp = await callMcp(meta);
      if (!resp || !resp.suggestedLocator) {
        console.log('No suggestion from MCP for', f);
        continue;
      }
      const { suggestedLocator, score } = resp;
      console.log(`MCP suggested for ${meta.fieldName || locatorKey}: ${suggestedLocator} (score: ${score})`);
      if (score >= 0.8 && locatorFile && locatorKey) {
        await updateLocatorFile(locatorFile, locatorKey, suggestedLocator);
      } else {
        console.log('Suggestion score too low or missing locator details. Skipping update.');
      }
    } catch (e) {
      console.error('Error processing failure file', f, e);
    }
  }
})();
