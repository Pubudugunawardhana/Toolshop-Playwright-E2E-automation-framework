import type { Locator, Page } from '@playwright/test';

export type CategoryMenuItem = 'Hand Tools' | 'Power Tools' | 'Other' | 'Special Tools' | 'Rentals';
export type Language = 'DE' | 'EL' | 'EN' | 'ES' | 'FR' | 'NL' | 'TR';

/** The top navigation bar: main links, Categories dropdown, user menu, cart and language picker. */
export class NavBar {
  readonly home: Locator;
  readonly categories: Locator;
  readonly contact: Locator;
  readonly signIn: Locator;
  /** The signed-in user's dropdown; its label is the user's full name. */
  readonly userMenu: Locator;
  readonly myAccount: Locator;
  readonly myFavorites: Locator;
  readonly myProfile: Locator;
  readonly myInvoices: Locator;
  readonly signOutLink: Locator;
  readonly cart: Locator;
  readonly cartQuantity: Locator;
  readonly languageSelect: Locator;
  /** The hamburger button. Only visible on narrow screens. */
  readonly menuToggle: Locator;

  constructor(private readonly page: Page) {
    this.home = page.getByTestId('nav-home');
    this.categories = page.getByTestId('nav-categories');
    this.contact = page.getByTestId('nav-contact');
    this.signIn = page.getByTestId('nav-sign-in');
    this.userMenu = page.getByTestId('nav-menu');
    this.myAccount = page.getByTestId('nav-my-account');
    this.myFavorites = page.getByTestId('nav-my-favorites');
    this.myProfile = page.getByTestId('nav-my-profile');
    this.myInvoices = page.getByTestId('nav-my-invoices');
    this.signOutLink = page.getByTestId('nav-sign-out');
    this.cart = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.languageSelect = page.getByTestId('language-select');
    this.menuToggle = page.getByRole('button', { name: 'Toggle navigation' });
  }

  /** An entry of the Categories dropdown ("Hand Tools" → data-test="nav-hand-tools"). */
  category(name: CategoryMenuItem): Locator {
    return this.page.getByTestId(`nav-${name.toLowerCase().replace(/\s+/g, '-')}`);
  }

  async openCategory(name: CategoryMenuItem) {
    await this.categories.click();
    await this.category(name).click();
  }

  async signOut() {
    await this.userMenu.click();
    await this.signOutLink.click();
  }

  async switchLanguage(language: Language) {
    await this.languageSelect.click();
    await this.page.getByTestId(`lang-${language.toLowerCase()}`).click();
  }
}
