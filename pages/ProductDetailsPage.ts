import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /product/:id — one product, with quantity, add to cart and add to favorites. */
export class ProductDetailsPage extends BasePage {
  protected readonly path = '/product/';

  readonly name: Locator;
  readonly unitPrice: Locator;
  readonly description: Locator;
  readonly quantity: Locator;
  readonly increaseQuantity: Locator;
  readonly decreaseQuantity: Locator;
  readonly addToCartButton: Locator;
  readonly addToFavoritesButton: Locator;
  readonly outOfStock: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.getByTestId('product-name');
    this.unitPrice = page.getByTestId('unit-price');
    this.description = page.getByTestId('product-description');
    this.quantity = page.getByTestId('quantity');
    this.increaseQuantity = page.getByTestId('increase-quantity');
    this.decreaseQuantity = page.getByTestId('decrease-quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.addToFavoritesButton = page.getByTestId('add-to-favorites');
    this.outOfStock = page.getByTestId('out-of-stock');
  }

  /** Opens a product and waits until it has loaded, so the buttons act on that product. */
  async open(productId: string) {
    await this.goto(productId);
    await this.name.filter({ hasText: /\S/ }).waitFor();
  }

  /**
   * Clicks "Add to cart" and waits for the API to store the item (POST /carts/{id}). On the shared public
   * API that call can take well over the usual 10 s assertion timeout, and the toast only shows once it is done.
   */
  async addToCart(quantity = 1) {
    if (quantity !== 1) await this.quantity.fill(String(quantity));
    const itemAdded = this.page.waitForResponse(
      (r) => /^\/carts\/[^/]+$/.test(new URL(r.url()).pathname) && r.request().method() === 'POST',
      { timeout: 30_000 },
    );
    await this.addToCartButton.click();
    await itemAdded;
  }
}
