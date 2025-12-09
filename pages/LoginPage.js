const BasePage = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page, 'login');
  }

  async goto() {
    await this.page.goto('https://example.com');
  }

  async login(username, password) {
    // type user and pass and click login
    await this.type('usernameField', username);
    await this.type('passwordField', password);
    await this.click('loginButton');
  }
}

module.exports = LoginPage;
