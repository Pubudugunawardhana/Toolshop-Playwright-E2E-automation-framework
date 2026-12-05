import type { Locator, Page } from '@playwright/test';
import { env } from '../utils/env';

/** The page buttons under the product grid. */
export class Pagination {
  readonly previous: Locator;
  readonly next: Locator;
  readonly activePage: Locator;

  constructor(private readonly page: Page) {
    this.previous = page.getByTestId('pagination-prev');
    this.next = page.getByTestId('pagination-next');
    this.activePage = page.locator('.pagination .page-item.active');
  }

  pageButton(number: number): Locator {
    return this.page.getByRole('button', { name: `Page-${number}`, exact: true });
  }

  /** Clicks a page number and waits for that page's products to arrive. */
  async goToPage(number: number) {
    const response = this.page.waitForResponse(
      (r) => r.url().startsWith(`${env.apiURL}/products`) && r.request().method() !== 'OPTIONS',
    );
    await this.pageButton(number).click();
    await response;
  }
}
