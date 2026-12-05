import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import type { Address } from '../utils/testUser';

export type PaymentMethod = 'bank-transfer' | 'cash-on-delivery' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';

/** Extra fields per payment method, keyed by data-test ("bank_name", "credit_card_number"…). */
export type PaymentDetails = Record<string, string>;

/**
 * /checkout — a four-step wizard on one page: 1 Cart → 2 Sign in → 3 Billing address → 4 Payment.
 * All steps are in the DOM at once; only the current one is visible.
 */
export class CartPage extends BasePage {
  protected readonly path = '/checkout';

  // Step 1: cart
  readonly rows: Locator;
  readonly cartTotal: Locator;
  readonly emptyMessage: Locator;
  readonly continueShopping: Locator;
  readonly proceedToSignIn: Locator;
  // Step 2: sign in (a signed-in customer just confirms)
  readonly proceedToBilling: Locator;
  // Step 3: billing address
  readonly country: Locator;
  readonly postalCode: Locator;
  readonly houseNumber: Locator;
  readonly street: Locator;
  readonly city: Locator;
  readonly state: Locator;
  readonly proceedToPayment: Locator;
  // Step 4: payment
  readonly paymentMethod: Locator;
  readonly finishButton: Locator;
  readonly paymentSuccess: Locator;
  readonly paymentError: Locator;
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('tbody tr').filter({ has: page.getByTestId('product-title') });
    this.cartTotal = page.getByTestId('cart-total');
    this.emptyMessage = page.getByText('The cart is empty. Nothing to display.');
    this.continueShopping = page.getByTestId('continue-shopping');
    this.proceedToSignIn = page.getByTestId('proceed-1');
    this.proceedToBilling = page.getByTestId('proceed-2');
    this.country = page.getByTestId('country');
    this.postalCode = page.getByTestId('postal_code');
    this.houseNumber = page.getByTestId('house_number');
    this.street = page.getByTestId('street');
    this.city = page.getByTestId('city');
    this.state = page.getByTestId('state');
    this.proceedToPayment = page.getByTestId('proceed-3');
    this.paymentMethod = page.getByTestId('payment-method');
    this.finishButton = page.getByTestId('finish');
    this.paymentSuccess = page.getByTestId('payment-success-message');
    this.paymentError = page.locator('.alert-danger');
    this.orderConfirmation = page.locator('#order-confirmation');
  }

  row(productName: string): Locator {
    return this.rows.filter({ has: this.page.getByTestId('product-title').getByText(productName, { exact: true }) });
  }

  quantityInput(productName: string): Locator {
    return this.row(productName).getByTestId('product-quantity');
  }

  unitPrice(productName: string): Locator {
    return this.row(productName).getByTestId('product-price');
  }

  linePrice(productName: string): Locator {
    return this.row(productName).getByTestId('line-price');
  }

  async setQuantity(productName: string, quantity: number) {
    await this.quantityInput(productName).fill(String(quantity));
    // The cart updates when the field loses focus.
    await this.quantityInput(productName).press('Tab');
  }

  async remove(productName: string) {
    await this.row(productName).locator('.btn-danger').click();
  }

  /**
   * Enters the billing address the way the form asks for it: country, postcode and house number.
   * The shop then looks the address up and fills in street, city and state itself, and the order is only
   * accepted with that suggested address ("The city does not belong to the selected country" otherwise).
   * Check the filled-in fields against AddressApi.suggestionFor() before going on.
   */
  async enterBillingAddress(address: Pick<Address, 'country' | 'postal_code' | 'house_number'>) {
    await this.country.selectOption(address.country);
    await this.postalCode.fill(address.postal_code);
    await this.houseNumber.fill(address.house_number ?? '1');
  }

  async choosePayment(method: PaymentMethod, details: PaymentDetails = {}) {
    await this.paymentMethod.selectOption(method);
    for (const [field, value] of Object.entries(details)) {
      const input = this.page.getByTestId(field);
      if ((await input.evaluate((el) => el.tagName)) === 'SELECT') await input.selectOption(value);
      else await input.fill(value);
    }
  }
}
