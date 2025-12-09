const fs = require('fs');
const path = require('path');

class BasePage {
  constructor(page, pageName) {
    this.page = page;
    this.pageName = pageName; // used to locate file under locators/<pageName>.json
    this.locators = this._loadLocators();
  }

  _loadLocators() {
    try {
      const locFile = path.resolve(process.cwd(), 'locators', `${this.pageName}.json`);
      if (fs.existsSync(locFile)) {
        const raw = fs.readFileSync(locFile, 'utf8');
        try {
          const parsed = JSON.parse(raw);
          // Conditional debug logging: set DEBUG_LOCATORS=1 to enable
          if (process.env.DEBUG_LOCATORS === '1') {
            console.log(`[BasePage] loaded locators from ${locFile}: keys=${Object.keys(parsed).join(',')}`);
          }
          return parsed;
        } catch (e) {
          if (process.env.DEBUG_LOCATORS === '1') {
            console.error(`[BasePage] failed to parse JSON from ${locFile}:`, e && e.message);
          }
          return {};
        }
      }
      if (process.env.DEBUG_LOCATORS === '1') console.log(`[BasePage] locator file not found at ${locFile}`);
      return {};
    } catch (e) {
      return {};
    }
  }

  _saveLocators(newObj) {
    const locFile = path.resolve(process.cwd(), 'locators', `${this.pageName}.json`);
    fs.writeFileSync(locFile, JSON.stringify(newObj, null, 2), 'utf8');
  }

  async getPrimarySelector(key) {
    const meta = this.locators[key];
    if (!meta) throw new Error(`Locator ${key} not found in ${this.pageName}.json`);
    return meta.primary;
  }

  // click with fallback to alternates; throws an object with failedSelector info if all attempts fail
  async click(key) {
    const meta = this.locators[key];
    if (!meta) throw new Error(`Locator ${key} not found in ${this.pageName}.json`);
    const attempts = [meta.primary].concat(meta.alternates || []);
    for (const sel of attempts) {
      try {
        await this.page.click(sel, { timeout: 3000 });
        return { success: true, used: sel };
      } catch (err) {
        // continue to next attempt
      }
    }
    const error = new Error('Element not found for clicks');
    error.failedSelector = meta.primary;
    error.locatorKey = key;
    error.locatorFile = `${this.pageName}.json`;
    throw error;
  }

  async type(key, text) {
    const meta = this.locators[key];
    if (!meta) throw new Error(`Locator ${key} not found in ${this.pageName}.json`);
    const attempts = [meta.primary].concat(meta.alternates || []);
    for (const sel of attempts) {
      try {
        await this.page.fill(sel, text, { timeout: 3000 });
        return { success: true, used: sel };
      } catch (err) {
        // continue
      }
    }
    const error = new Error('Element not found for type');
    error.failedSelector = meta.primary;
    error.locatorKey = key;
    error.locatorFile = `${this.pageName}.json`;
    throw error;
  }
}

module.exports = BasePage;
