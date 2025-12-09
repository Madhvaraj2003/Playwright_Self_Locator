const BasePage = require('./BasePage');

class ProductPage extends BasePage {
  constructor(page) {
    super(page, 'product');
  }

  async addFirstProductToCart() {
    await this.click('firstProductAddButton');
  }
}

module.exports = ProductPage;
