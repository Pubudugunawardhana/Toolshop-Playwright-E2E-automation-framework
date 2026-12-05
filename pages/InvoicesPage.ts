import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /account/invoices — one row per order: invoice number, billing street, date, total. */
export class InvoicesPage extends BasePage {
  protected readonly path = '/account/invoices';

  readonly rows: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('tbody tr');
  }

  row(invoiceNumber: string): Locator {
    return this.rows.filter({ hasText: invoiceNumber });
  }
}
