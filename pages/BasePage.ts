import type { Locator, Page } from '@playwright/test';
import { NavBar } from '../components/NavBar';
import { Toast } from '../components/Toast';

/** What every page shares: the nav bar, toasts and the page title (data-test="page-title"). */
export abstract class BasePage {
  readonly nav: NavBar;
  readonly toast: Toast;
  readonly heading: Locator;

  /** The path this page lives at, used by goto(). */
  protected abstract readonly path: string;

  constructor(readonly page: Page) {
    this.nav = new NavBar(page);
    this.toast = new Toast(page);
    this.heading = page.getByTestId('page-title');
  }

  /** Opens the page. A relative path, so the baseURL from the config applies. */
  async goto(suffix = '') {
    await this.page.goto(`${this.path}${suffix}`, { waitUntil: 'domcontentloaded' });
  }
}
