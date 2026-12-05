import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /account/profile — the customer's details, password change and two-factor setup. */
export class ProfilePage extends BasePage {
  protected readonly path = '/account/profile';

  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly updateButton: Locator;
  readonly successMessage: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.getByTestId('first-name');
    this.lastName = page.getByTestId('last-name');
    this.email = page.getByTestId('email');
    this.phone = page.getByTestId('phone');
    this.updateButton = page.getByTestId('update-profile-submit');
    this.successMessage = page.locator('.alert-success');
    this.errorMessage = page.locator('.alert-danger');
  }

  /**
   * Opens the page and waits until the profile has loaded into the form. Saving before that
   * would send empty fields ("Please correct the highlighted fields before saving.").
   */
  override async goto() {
    await super.goto();
    await this.page.waitForFunction(
      () => (document.querySelector('[data-test="email"]') as HTMLInputElement | null)?.value,
    );
  }

  async updateDetails(details: { firstName?: string; lastName?: string; phone?: string }) {
    if (details.firstName !== undefined) await this.firstName.fill(details.firstName);
    if (details.lastName !== undefined) await this.lastName.fill(details.lastName);
    if (details.phone !== undefined) await this.phone.fill(details.phone);
    await this.updateButton.click();
  }
}
