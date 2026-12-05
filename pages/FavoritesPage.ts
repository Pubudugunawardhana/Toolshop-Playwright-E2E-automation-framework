import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /account/favorites — the customer's favorite products. */
export class FavoritesPage extends BasePage {
  protected readonly path = '/account/favorites';

  readonly items: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.locator('[data-test^="favorite-"]');
    this.emptyMessage = page.getByText('There are no favorites yet.');
  }

  item(productName: string): Locator {
    return this.items.filter({ has: this.page.getByTestId('product-name').getByText(productName, { exact: true }) });
  }

  async remove(productName: string) {
    await this.item(productName).getByTestId('delete').click();
  }
}
