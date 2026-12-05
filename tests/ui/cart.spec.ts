import { test, expect } from '../../fixtures/pageFixtures';
import { addProductToCart } from '../../fixtures/flows';
import { labelTest, Severity } from '../../utils/allure';
import { parsePrice, toCents } from '../../utils/price';
import testData from '../../data/testData.json';

const { pliers, cheapPliers } = testData.products;

/** "$28.30" from a number of cents. */
const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`;

// The cart lives in the browser session, so it starts empty in every test.
test.use({ session: 'signed-out' });

test.describe('Shopping cart', () => {
  test('TC16 - Cart shows line totals and the right order total', async ({
    productsApi,
    productDetailsPage,
    cartPage,
  }) => {
    await labelTest({ feature: 'Shopping cart', story: 'Totals', severity: Severity.CRITICAL });
    const first = await addProductToCart({ productsApi, productDetailsPage }, pliers, 2);
    const second = await addProductToCart({ productsApi, productDetailsPage }, cheapPliers, 1);

    await cartPage.goto();

    await expect(cartPage.rows).toHaveCount(2);
    await expect(cartPage.quantityInput(pliers)).toHaveValue('2');
    await expect(cartPage.unitPrice(pliers)).toHaveText(dollars(toCents(first.price)));
    await expect(cartPage.linePrice(pliers)).toHaveText(dollars(toCents(first.price) * 2));
    await expect(cartPage.linePrice(cheapPliers)).toHaveText(dollars(toCents(second.price)));
    const expectedCents = toCents(first.price) * 2 + toCents(second.price);
    expect(toCents(parsePrice((await cartPage.cartTotal.textContent()) ?? ''))).toBe(expectedCents);
  });

  test('TC17 - Changing a quantity recalculates the line and the total', async ({
    productsApi,
    productDetailsPage,
    cartPage,
  }) => {
    await labelTest({ feature: 'Shopping cart', story: 'Update quantity', severity: Severity.NORMAL });
    const product = await addProductToCart({ productsApi, productDetailsPage }, pliers);
    await cartPage.goto();

    await cartPage.setQuantity(pliers, 3);

    await expect(cartPage.toast.message(testData.messages.quantityUpdated)).toBeVisible();
    const expected = dollars(toCents(product.price) * 3);
    await expect(cartPage.linePrice(pliers)).toHaveText(expected);
    await expect(cartPage.cartTotal).toHaveText(expected);
    await expect(cartPage.nav.cartQuantity).toHaveText('3');
  });

  test('TC18 - Removing the last item empties the cart', async ({ productsApi, productDetailsPage, cartPage }) => {
    await labelTest({ feature: 'Shopping cart', story: 'Remove item', severity: Severity.NORMAL });
    await addProductToCart({ productsApi, productDetailsPage }, pliers);
    await cartPage.goto();

    await cartPage.remove(pliers);

    await expect(cartPage.toast.message(testData.messages.productDeleted)).toBeVisible();
    await expect(cartPage.emptyMessage).toBeVisible();
    await expect(cartPage.nav.cartQuantity).toBeHidden();
  });
});
