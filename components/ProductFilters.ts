import type { Locator, Page } from '@playwright/test';
import { env } from '../utils/env';

export type SortOption =
  | 'Name (A - Z)'
  | 'Name (Z - A)'
  | 'Price (High - Low)'
  | 'Price (Low - High)'
  | 'CO₂ Rating (A - E)'
  | 'CO₂ Rating (E - A)';

/**
 * Sort, search and the category/brand checkboxes beside the product grid.
 *
 * The grid reloads from the API after every change. Each action waits for that response and for the
 * marker the shop adds when it has re-rendered (data-test="sorting_completed", "filter_completed",
 * "search_completed"), so the test can read the grid straight after.
 */
export class ProductFilters {
  readonly sort: Locator;
  readonly searchQuery: Locator;
  readonly searchSubmit: Locator;
  readonly searchReset: Locator;
  /** "Searched for: <term>" */
  readonly searchCaption: Locator;
  readonly noResults: Locator;
  readonly ecoFriendly: Locator;

  constructor(private readonly page: Page) {
    this.sort = page.getByTestId('sort');
    this.searchQuery = page.getByTestId('search-query');
    this.searchSubmit = page.getByTestId('search-submit');
    this.searchReset = page.getByTestId('search-reset');
    this.searchCaption = page.getByTestId('search-caption');
    this.noResults = page.getByTestId('no-results');
    this.ecoFriendly = page.getByTestId('eco-friendly-filter');
  }

  /** A category or sub-category checkbox, by its label ("Hammer", "Power Tools"…). */
  category(name: string): Locator {
    return this.page.getByRole('checkbox', { name, exact: true });
  }

  /** A brand checkbox, by its label ("ForgeFlex Tools"…). */
  brand(name: string): Locator {
    return this.page.getByRole('checkbox', { name, exact: true });
  }

  async sortBy(option: SortOption) {
    await this.untilGridSettles('/products', 'sorting_completed', () => this.sort.selectOption({ label: option }));
  }

  async search(term: string) {
    await this.searchQuery.fill(term);
    await this.untilGridSettles('/products/search', 'search_completed', () => this.searchSubmit.click());
  }

  async filterByCategory(name: string) {
    await this.untilGridSettles('/products', 'filter_completed', () => this.category(name).check());
  }

  async filterByBrand(name: string) {
    await this.untilGridSettles('/products', 'filter_completed', () => this.brand(name).check());
  }

  private async untilGridSettles(apiPath: string, marker: string, action: () => Promise<unknown>) {
    const response = this.page.waitForResponse(
      (r) => r.url().startsWith(`${env.apiURL}${apiPath}`) && r.request().method() !== 'OPTIONS',
    );
    await action();
    await response;
    await this.page.getByTestId(marker).waitFor({ state: 'attached' });
  }
}
