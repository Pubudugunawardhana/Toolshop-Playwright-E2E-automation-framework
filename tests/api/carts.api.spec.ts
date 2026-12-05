import { test, expect } from '../../fixtures/pageFixtures';
import { expectValid } from '../../api/ApiClient';
import { ApiMessageSchema, CartSchema, CartUpdatedSchema, ValidationErrorSchema } from '../../api/schemas';
import { labelTest, Severity } from '../../utils/allure';
import testData from '../../data/testData.json';

test.describe('Carts API', { tag: '@api' }, () => {
  test('API11 - Create a cart, add a product and read it back', async ({ cartsApi, productsApi }) => {
    await labelTest({ feature: 'Carts API', story: 'Add to cart', severity: Severity.BLOCKER });
    const product = await productsApi.findByName(testData.products.pliers);

    const cartId = await test.step('Create an empty cart', async () => {
      const id = await cartsApi.createOrFail();
      const cart = await expectValid(await cartsApi.byId(id), CartSchema);
      expect(cart.cart_items).toEqual([]);
      return id;
    });

    await test.step(`Add 2 × "${product.name}"`, async () => {
      await expectValid(await cartsApi.addItem(cartId, product.id, 2), CartUpdatedSchema);
    });

    await test.step('The cart holds that product, at its catalogue price', async () => {
      const cart = await expectValid(await cartsApi.byId(cartId), CartSchema);
      expect(cart.id).toBe(cartId);
      expect(cart.cart_items).toHaveLength(1);
      expect(cart.cart_items[0]).toMatchObject({
        cart_id: cartId,
        product_id: product.id,
        quantity: 2,
        product: { id: product.id, name: product.name, price: product.price },
      });
    });
  });

  test('API12 - Change a quantity, remove the product, then delete the cart', async ({ cartsApi, productsApi }) => {
    await labelTest({ feature: 'Carts API', story: 'Update cart', severity: Severity.CRITICAL });
    const product = await productsApi.findByName(testData.products.pliers);
    const cart = await cartsApi.cartWith(product.id, 1);

    await test.step('Change the quantity to 3', async () => {
      await expectValid(await cartsApi.updateQuantity(cart.id, product.id, 3), CartUpdatedSchema);
      const updated = await expectValid(await cartsApi.byId(cart.id), CartSchema);
      expect(updated.cart_items.map((item) => item.quantity)).toEqual([3]);
    });

    await test.step('Remove the product: the cart is empty', async () => {
      expect((await cartsApi.removeProduct(cart.id, product.id)).status()).toBe(204);
      const emptied = await expectValid(await cartsApi.byId(cart.id), CartSchema);
      expect(emptied.cart_items).toEqual([]);
    });

    await test.step('Delete the cart: it is gone, and nothing can be added to it', async () => {
      expect((await cartsApi.remove(cart.id)).status()).toBe(204);
      const missing = await expectValid(await cartsApi.byId(cart.id), ApiMessageSchema, 404);
      expect(missing.message).toBe('Requested item not found');
      const refused = await expectValid(await cartsApi.addItem(cart.id, product.id, 1), ApiMessageSchema, 404);
      expect(refused.message).toBe('Cart not found');
    });
  });

  for (const scenario of testData.cartErrorScenarios) {
    test(`API13 - Adding to a cart is refused for ${scenario.title}`, async ({ cartsApi, productsApi }) => {
      await labelTest({ feature: 'Carts API', story: 'Validation', severity: Severity.NORMAL });
      const product = await productsApi.findByName(testData.products.pliers);
      const cartId = await cartsApi.createOrFail();

      const response = await cartsApi.addItem(cartId, productIdFor(scenario, product.id), scenario.quantity);

      const error = await expectValid(response, ValidationErrorSchema, 422);
      expect(error.message).toBe(scenario.message);
      expect(error.errors).toEqual({ [scenario.field]: [scenario.message] });
      const cart = await expectValid(await cartsApi.byId(cartId), CartSchema);
      expect(cart.cart_items, 'nothing was added').toEqual([]);
    });
  }
});

/** The product a scenario adds: a made-up id for "unknown product", otherwise a real one. */
function productIdFor(scenario: { unknownProduct?: boolean }, realId: string): string {
  return scenario.unknownProduct ? testData.unknownId : realId;
}
