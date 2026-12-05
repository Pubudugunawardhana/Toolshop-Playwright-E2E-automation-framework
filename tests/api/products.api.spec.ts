import { test, expect } from '../../fixtures/pageFixtures';
import { expectJson } from '../../api/ApiClient';
import type { Paginated, Product } from '../../api/types';
import { labelTest, Severity } from '../../utils/allure';
import testData from '../../data/testData.json';

test.describe('Products API', { tag: '@api' }, () => {
  test('API01 - GET /products is paginated', { tag: '@smoke' }, async ({ productsApi }) => {
    await labelTest({ feature: 'Products API', story: 'List', severity: Severity.BLOCKER });

    const page = await expectJson<Paginated<Product>>(await productsApi.list());

    expect(page.current_page).toBe(1);
    expect(page.data).toHaveLength(page.per_page);
    expect(page.last_page).toBe(Math.ceil(page.total / page.per_page));
    for (const product of page.data) {
      expect(product).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        price: expect.any(Number),
        in_stock: expect.any(Boolean),
        category: { id: expect.any(String), name: expect.any(String) },
        brand: { id: expect.any(String), name: expect.any(String) },
      });
    }

    const second = await expectJson<Paginated<Product>>(await productsApi.list({ page: 2 }));
    expect(second.current_page).toBe(2);
    expect(second.data.map((p) => p.id)).not.toContain(page.data[0].id);
  });

  for (const term of testData.searchTerms) {
    test(`API02 - GET /products/search?q=${term} returns only matches`, async ({ productsApi }) => {
      await labelTest({ feature: 'Products API', story: 'Search', severity: Severity.CRITICAL });

      const result = await expectJson<Paginated<Product>>(await productsApi.search(term));

      expect(result.total).toBeGreaterThan(0);
      for (const product of result.data) expect(product.name.toLowerCase()).toContain(term);
    });
  }

  test('API03 - GET /products/{id} returns the product, and 404 for an unknown id', async ({ productsApi }) => {
    await labelTest({ feature: 'Products API', story: 'Details', severity: Severity.CRITICAL });
    const listed = await productsApi.findByName(testData.products.pliers);

    const product = await expectJson<Product>(await productsApi.byId(listed.id));
    expect(product).toMatchObject({ id: listed.id, name: listed.name, price: listed.price });

    const missing = await productsApi.byId('01NOTAREALPRODUCTID0000000');
    expect(missing.status()).toBe(404);
    expect(await missing.json()).toEqual({ message: 'Requested item not found' });
  });

  test('API04 - Sorting by price returns ascending prices', async ({ productsApi }) => {
    await labelTest({ feature: 'Products API', story: 'Sort', severity: Severity.NORMAL });

    const page = await expectJson<Paginated<Product>>(await productsApi.list({ sort: 'price,asc' }));

    const prices = page.data.map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});
