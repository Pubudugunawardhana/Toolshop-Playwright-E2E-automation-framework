import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Pagination } from '../components/Pagination';
import { ProductFilters } from '../components/ProductFilters';
import { ProductGrid } from '../components/ProductGrid';

/** A page with the product grid, its filters and pagination (home page, category pages). */
export abstract class ProductListPage extends BasePage {
  readonly filters: ProductFilters;
  readonly grid: ProductGrid;
  readonly pagination: Pagination;

  constructor(page: Page) {
    super(page);
    this.filters = new ProductFilters(page);
    this.grid = new ProductGrid(page);
    this.pagination = new Pagination(page);
  }

  /** Opens the page and waits until the first products are on screen. */
  override async goto(suffix = '') {
    await super.goto(suffix);
    await this.grid.names.first().waitFor();
  }
}
