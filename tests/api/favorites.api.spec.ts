import { z } from 'zod';
import { test, expect } from '../../fixtures/pageFixtures';
import { expectValid } from '../../api/ApiClient';
import { FavoriteSchema, FavoriteWithProductSchema } from '../../api/schemas';
import { labelTest, Severity } from '../../utils/allure';
import { newCustomer } from '../../utils/testUser';
import testData from '../../data/testData.json';

const FavoriteListSchema = z.array(FavoriteWithProductSchema);

test.describe('Favorites API', { tag: '@api' }, () => {
  test('API14 - A customer adds a favorite, sees it listed, then removes it', async ({
    usersApi,
    favoritesApi,
    productsApi,
  }) => {
    await labelTest({ feature: 'Favorites API', story: 'Favorites', severity: Severity.NORMAL });
    const customer = newCustomer('api');
    const me = await usersApi.registerOrFail(customer);
    const token = await usersApi.token(customer.email, customer.password);
    const product = await productsApi.findByName(testData.products.hammer);

    const favorite = await test.step(`Add "${product.name}" to the favorites`, async () => {
      const created = await expectValid(await favoritesApi.add(product.id, token), FavoriteSchema, 201);
      expect(created).toMatchObject({ user_id: me.id, product_id: product.id });
      return created;
    });

    await test.step('The favorites list shows it, with the product', async () => {
      const favorites = await expectValid(await favoritesApi.list(token), FavoriteListSchema);
      expect(favorites).toHaveLength(1);
      expect(favorites[0]).toMatchObject({ id: favorite.id, product: { id: product.id, name: product.name } });
    });

    await test.step('Remove it: the list is empty again', async () => {
      expect((await favoritesApi.remove(favorite.id, token)).status()).toBe(204);
      expect(await expectValid(await favoritesApi.list(token), FavoriteListSchema)).toEqual([]);
    });
  });
});
