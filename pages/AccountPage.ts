import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /account — the signed-in customer's overview, with tiles to favorites, profile, invoices and messages. */
export class AccountPage extends BasePage {
  protected readonly path = '/account';

  readonly favoritesLink: Locator;
  readonly profileLink: Locator;
  readonly invoicesLink: Locator;
  readonly messagesLink: Locator;

  constructor(page: Page) {
    super(page);
    this.favoritesLink = page.getByTestId('nav-favorites');
    this.profileLink = page.getByTestId('nav-profile');
    this.invoicesLink = page.getByTestId('nav-invoices');
    this.messagesLink = page.getByTestId('nav-messages');
  }
}
