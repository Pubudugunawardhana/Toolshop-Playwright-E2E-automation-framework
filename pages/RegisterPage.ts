import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import type { Customer } from '../utils/testUser';
import { waitForPostcodeLookup } from '../utils/postcodeLookup';

export type RegisterField =
  | 'first-name'
  | 'last-name'
  | 'dob'
  | 'country'
  | 'postal_code'
  | 'house_number'
  | 'street'
  | 'city'
  | 'state'
  | 'phone'
  | 'email'
  | 'password';

/** /auth/register — customer sign-up. On success the shop sends the customer to /auth/login. */
export class RegisterPage extends BasePage {
  protected readonly path = '/auth/register';

  readonly submitButton: Locator;
  /** The error under the form when the API refuses the registration (duplicate email, under 18…). */
  readonly registerError: Locator;

  constructor(page: Page) {
    super(page);
    this.submitButton = page.getByTestId('register-submit');
    this.registerError = page.getByTestId('register-error');
  }

  field(name: RegisterField): Locator {
    return this.page.getByTestId(name);
  }

  fieldError(name: RegisterField): Locator {
    return this.page.getByTestId(`${name}-error`);
  }

  /** Fills every field it is given and submits. Leave a value empty to test the "required" message. */
  async register(customer: Customer) {
    const { address } = customer;
    await this.field('first-name').fill(customer.first_name);
    await this.field('last-name').fill(customer.last_name);
    await this.field('dob').fill(customer.dob);
    if (address.country) await this.field('country').selectOption(address.country);
    // Postcode and house number first: they trigger a lookup that overwrites street, city and state.
    await this.field('postal_code').fill(address.postal_code);
    await waitForPostcodeLookup(this.page, () => this.field('house_number').fill(address.house_number ?? ''));
    await this.field('street').fill(address.street);
    await this.field('city').fill(address.city);
    await this.field('state').fill(address.state);
    await this.field('phone').fill(customer.phone);
    await this.field('email').fill(customer.email);
    await this.field('password').fill(customer.password);
    await this.submitButton.click();
  }
}
