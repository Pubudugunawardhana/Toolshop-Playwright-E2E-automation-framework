import { test, expect } from '../../fixtures/pageFixtures';
import { addProductToCart, openProduct } from '../../fixtures/flows';
import { labelTest, Severity } from '../../utils/allure';
import testData from '../../data/testData.json';

test.use({ session: 'signed-out' });

test.describe('Product details', () => {
  test('TC12 - Product page shows the name, price and description', async ({ productsApi, productDetailsPage }) => {
    await labelTest({ feature: 'Product details', story: 'Details', severity: Severity.CRITICAL });

    const product = await openProduct({ productsApi, productDetailsPage }, testData.products.pliers);

    await expect(productDetailsPage.unitPrice).toHaveText(product.price.toFixed(2));
    await expect(productDetailsPage.description).toContainText(product.description.slice(0, 40));
    await expect(productDetailsPage.addToCartButton).toBeEnabled();
  });

  test('TC13 - Quantity buttons go up and down, but not below 1', async ({ productsApi, productDetailsPage }) => {
    await labelTest({ feature: 'Product details', story: 'Quantity', severity: Severity.NORMAL });
    await openProduct({ productsApi, productDetailsPage }, testData.products.pliers);
    await expect(productDetailsPage.quantity).toHaveValue('1');

    await productDetailsPage.increaseQuantity.click();
    await productDetailsPage.increaseQuantity.click();
    await expect(productDetailsPage.quantity).toHaveValue('3');

    await productDetailsPage.decreaseQuantity.click();
    await expect(productDetailsPage.quantity).toHaveValue('2');

    await productDetailsPage.decreaseQuantity.click();
    await productDetailsPage.decreaseQuantity.click();
    await expect(productDetailsPage.quantity).toHaveValue('1');
  });

  test(
    'TC14 - Adding to the cart shows a message and updates the cart badge',
    { tag: '@smoke' },
    async ({ productsApi, productDetailsPage }) => {
      await labelTest({ feature: 'Product details', story: 'Add to cart', severity: Severity.BLOCKER });

      // The flow checks the toast and that the badge goes from empty to 2. (On phones the cart icon sits in
      // the collapsed menu, so the badge's text is checked, not whether it is on screen.)
      await addProductToCart({ productsApi, productDetailsPage }, testData.products.pliers, 2);
      await expect(productDetailsPage.nav.cartQuantity).toHaveText('2');
    },
  );

  test('TC15 - An out-of-stock product cannot be added to the cart', async ({ productsApi, productDetailsPage }) => {
    await labelTest({ feature: 'Product details', story: 'Stock', severity: Severity.NORMAL });
    const product = await productsApi.findOutOfStock();

    await productDetailsPage.open(product.id);

    await expect(productDetailsPage.name).toHaveText(product.name);
    await expect(productDetailsPage.outOfStock).toBeVisible();
    await expect(productDetailsPage.addToCartButton).toBeDisabled();
  });
});
