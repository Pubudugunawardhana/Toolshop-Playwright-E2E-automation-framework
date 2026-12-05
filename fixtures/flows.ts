import { expect, test } from '@playwright/test';
import type { Apis, Pages } from './pageFixtures';
import type { Product } from '../api/types';
import type { PaymentDetails, PaymentMethod } from '../pages/CartPage';
import { INVOICE_NUMBER } from '../utils/constants';
import type { Address, Customer } from '../utils/testUser';

/** How long placing an order may take on the shared public API. */
const ORDER_TIMEOUT = 30_000;

/** Opens a product's page, looking its id up by name through the API. Returns the API's view of it. */
export async function openProduct(
  { productsApi, productDetailsPage }: Pick<Apis, 'productsApi'> & Pick<Pages, 'productDetailsPage'>,
  productName: string,
): Promise<Product> {
  return test.step(`Open the "${productName}" product page`, async () => {
    const product = await productsApi.findByName(productName);
    await productDetailsPage.open(product.id);
    await expect(productDetailsPage.name).toHaveText(productName);
    return product;
  });
}

/** Adds a product to the cart from its page and waits for the shop to confirm. */
export async function addProductToCart(
  fixtures: Pick<Apis, 'productsApi'> & Pick<Pages, 'productDetailsPage'>,
  productName: string,
  quantity = 1,
): Promise<Product> {
  const product = await openProduct(fixtures, productName);
  await test.step(`Add ${quantity} × "${productName}" to the cart`, async () => {
    const { productDetailsPage } = fixtures;
    // The badge only shows once the cart has something in it.
    const badge = productDetailsPage.nav.cartQuantity;
    const before = (await badge.count()) ? Number(await badge.textContent()) : 0;
    await productDetailsPage.addToCart(quantity);
    await expect(productDetailsPage.toast.message('Product added to shopping cart.')).toBeVisible();
    await expect(productDetailsPage.nav.cartQuantity).toHaveText(String(before + quantity));
  });
  return product;
}

/** Signs in through the login form and waits for the account page. */
export async function signInThroughForm(
  { loginPage }: Pick<Pages, 'loginPage'>,
  customer: Pick<Customer, 'email' | 'password'>,
) {
  await test.step(`Sign in as ${customer.email}`, async () => {
    await loginPage.goto();
    await loginPage.login(customer.email, customer.password);
    await expect(loginPage.page).toHaveURL(/\/account$/);
  });
}

/**
 * Billing step: enters country, postcode and house number, then checks the shop completed street, city and
 * state with its postcode lookup (the only address the order API accepts, see CartPage.enterBillingAddress).
 */
export async function fillBillingAddress(
  { cartPage, addressApi }: Pick<Pages, 'cartPage'> & Pick<Apis, 'addressApi'>,
  address: Address,
) {
  await test.step(`Billing address: ${address.country} ${address.postal_code}, no. ${address.house_number}`, async () => {
    const suggestion = await addressApi.suggestionFor(address);
    await cartPage.enterBillingAddress(address);
    await expect(cartPage.street).toHaveValue(suggestion.street);
    await expect(cartPage.city).toHaveValue(suggestion.city);
    await expect(cartPage.state).toHaveValue(suggestion.state);
  });
}

/**
 * Takes a signed-in customer's cart through steps 1–3 of the checkout, to the payment step.
 * The cart must already hold something.
 */
export async function checkoutToPayment(
  fixtures: Pick<Pages, 'cartPage'> & Pick<Apis, 'addressApi'>,
  customer: Customer,
) {
  const { cartPage } = fixtures;
  await test.step('Checkout: cart → sign in → billing address', async () => {
    await cartPage.goto();
    await cartPage.proceedToSignIn.click();
    // A signed-in customer only confirms at step 2.
    await cartPage.proceedToBilling.click();
    await fillBillingAddress(fixtures, customer.address);
    await expect(cartPage.proceedToPayment).toBeEnabled();
    await cartPage.proceedToPayment.click();
    await expect(cartPage.paymentMethod).toBeVisible();
  });
}

/**
 * Pays and places the order from the payment step. Returns the invoice number.
 * The first click on "Confirm" checks the payment; the second places the order.
 */
export async function payAndPlaceOrder(
  { cartPage }: Pick<Pages, 'cartPage'>,
  method: PaymentMethod = 'cash-on-delivery',
  details: PaymentDetails = {},
): Promise<string> {
  return test.step(`Pay by ${method} and place the order`, async () => {
    await cartPage.choosePayment(method, details);
    await cartPage.finishButton.click();
    await expect(cartPage.paymentSuccess).toHaveText('Payment was successful');

    // Creating the invoice is the slowest call in the shop, and slower still while other tests share the
    // public API, so wait for it explicitly: a refusal then fails here with the API's own message.
    const invoiceCreated = cartPage.page.waitForResponse(
      (r) => r.url().endsWith('/invoices') && r.request().method() === 'POST',
      { timeout: ORDER_TIMEOUT },
    );
    await cartPage.finishButton.click();
    const response = await invoiceCreated;
    expect(response.status(), `POST /invoices → ${await response.text()}`).toBe(201);

    await expect(cartPage.orderConfirmation).toContainText('Thanks for your order!', { timeout: ORDER_TIMEOUT });
    const invoiceNumber = (await cartPage.orderConfirmation.textContent())?.match(INVOICE_NUMBER)?.[0];
    expect(invoiceNumber, 'invoice number on the confirmation').toBeTruthy();
    return invoiceNumber!;
  });
}
