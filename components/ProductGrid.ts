import type { Locator, Page } from '@playwright/test';
import { parsePrice } from '../utils/price';

/** The grid of product cards on the home page, category pages and search results. */
export class ProductGrid {
  readonly cards: Locator;
  readonly names: Locator;
  readonly prices: Locator;

  constructor(private readonly page: Page) {
    // Each card is a link with data-test="product-<id>".
    this.cards = page.locator('a.card[data-test^="product-"]');
    this.names = page.getByTestId('product-name');
    this.prices = page.getByTestId('product-price');
  }

  card(name: string): Locator {
    return this.cards.filter({ has: this.page.getByTestId('product-name').getByText(name, { exact: true }) });
  }

  outOfStockBadge(name: string): Locator {
    return this.card(name).getByTestId('out-of-stock');
  }

  /** The product names currently shown, trimmed. Read it after the grid has settled (see ProductFilters). */
  async productNames(): Promise<string[]> {
    return (await this.names.allTextContents()).map((name) => name.trim());
  }

  async productPrices(): Promise<string[]> {
    return (await this.prices.allTextContents()).map((price) => price.trim());
  }

  /** Names as text, or prices as numbers: what the sort options order by. */
  async values(by: 'name' | 'price'): Promise<string[] | number[]> {
    if (by === 'name') return this.productNames();
    return (await this.productPrices()).map(parsePrice);
  }

  async openProduct(name: string) {
    await this.card(name).click();
  }
}
