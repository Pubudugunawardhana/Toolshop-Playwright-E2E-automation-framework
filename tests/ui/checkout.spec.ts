import { test, expect } from '../../fixtures/pageFixtures';
import { addProductToCart, checkoutToPayment, fillBillingAddress, payAndPlaceOrder } from '../../fixtures/flows';
import type { PaymentDetails, PaymentMethod } from '../../pages/CartPage';
import { labelTest, Severity } from '../../utils/allure';
import { INVOICE_NUMBER } from '../../utils/constants';
import testData from '../../data/testData.json';

const { pliers } = testData.products;

// Signed in as the worker's customer (the default session).
test.describe('Checkout', () => {
  test(
    'TC19 - Signed-in customer checks out and gets an invoice number',
    { tag: '@smoke' },
    async ({ productsApi, productDetailsPage, cartPage, addressApi, customer }) => {
      await labelTest({ feature: 'Checkout', story: 'Place order', severity: Severity.BLOCKER });
      await addProductToCart({ productsApi, productDetailsPage }, pliers);
      await checkoutToPayment({ cartPage, addressApi }, customer);

      const invoiceNumber = await payAndPlaceOrder({ cartPage }, 'cash-on-delivery');

      expect(invoiceNumber).toMatch(INVOICE_NUMBER);
      await expect(cartPage.nav.cartQuantity).toBeHidden();
    },
  );

  // Each method is checked up to "Payment was successful", without placing the order.
  for (const scenario of testData.paymentScenarios) {
    test(`TC20 - Payment by ${scenario.method} is accepted`, async ({
      productsApi,
      productDetailsPage,
      cartPage,
      addressApi,
      customer,
    }) => {
      await labelTest({ feature: 'Checkout', story: 'Payment methods', severity: Severity.CRITICAL });
      await addProductToCart({ productsApi, productDetailsPage }, pliers);
      await checkoutToPayment({ cartPage, addressApi }, customer);

      await cartPage.choosePayment(scenario.method as PaymentMethod, scenario.details as PaymentDetails);
      await cartPage.finishButton.click();

      await expect(cartPage.paymentSuccess).toHaveText('Payment was successful');
    });
  }

  test('TC21 - Billing address and card details are validated', async ({
    productsApi,
    productDetailsPage,
    cartPage,
    addressApi,
    customer,
  }) => {
    await labelTest({ feature: 'Checkout', story: 'Validation', severity: Severity.NORMAL });
    await addProductToCart({ productsApi, productDetailsPage }, pliers);
    await cartPage.goto();
    await cartPage.proceedToSignIn.click();
    await cartPage.proceedToBilling.click();

    // The flow also checks that the postcode lookup completes street, city and state.
    await fillBillingAddress({ cartPage, addressApi }, customer.address);

    await test.step('A missing state blocks the billing step', async () => {
      const state = await cartPage.state.inputValue();
      await cartPage.state.fill('');
      await expect(cartPage.proceedToPayment).toBeDisabled();
      await cartPage.state.fill(state);
      await expect(cartPage.proceedToPayment).toBeEnabled();
      await cartPage.proceedToPayment.click();
    });

    await test.step('An invalid card number and expiry date block the payment', async () => {
      const { details, errors } = testData.invalidCardScenario;
      await cartPage.choosePayment('credit-card', details);
      for (const error of errors) await expect(cartPage.paymentError.filter({ hasText: error })).toBeVisible();
      await expect(cartPage.finishButton).toBeDisabled();
    });
  });
});
