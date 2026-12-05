import { test, expect } from '../../fixtures/pageFixtures';
import { expectValid } from '../../api/ApiClient';
import { ProductPageSchema } from '../../api/ProductsApi';
import { ApiMessageSchema, ProductSchema } from '../../api/schemas';
import { labelTest, Severity } from '../../utils/allure';
import testData from '../../data/testData.json';

test.describe('Products API', { tag: '@api' }, () => {
  test('API01 - GET /products is paginated', { tag: '@smoke' }, async ({ productsApi }) => {
    await labelTest({ feature: 'Products API', story: 'List', severity: Severity.BLOCKER });

    // The schema checks every product on the page: ids, names, prices, stock flags, image, category and brand.
    const page = await expectValid(await productsApi.list(), ProductPageSchema);

    expect(page.current_page).toBe(1);
    expect(page.data).toHaveLength(page.per_page);
    expect(page.last_page).toBe(Math.ceil(page.total / page.per_page));

    const second = await expectValid(await productsApi.list({ page: 2 }), ProductPageSchema);
    expect(second.current_page).toBe(2);
    expect(second.data.map((p) => p.id)).not.toContain(page.data[0].id);
  });

  for (const term of testData.searchTerms) {
    test(`API02 - GET /products/search?q=${term} returns only matches`, async ({ productsApi }) => {
      await labelTest({ feature: 'Products API', story: 'Search', severity: Severity.CRITICAL });

      const result = await expectValid(await productsApi.search(term), ProductPageSchema);

      expect(result.total).toBeGreaterThan(0);
      for (const product of result.data) expect(product.name.toLowerCase()).toContain(term);
    });
  }

  test('API03 - GET /products/{id} returns the product, and 404 for an unknown id', async ({ productsApi }) => {
    await labelTest({ feature: 'Products API', story: 'Details', severity: Severity.CRITICAL });
    const listed = await productsApi.findByName(testData.products.pliers);

    const product = await expectValid(await productsApi.byId(listed.id), ProductSchema);
    expect(product).toMatchObject({ id: listed.id, name: listed.name, price: listed.price });

    const missing = await expectValid(await productsApi.byId('01NOTAREALPRODUCTID0000000'), ApiMessageSchema, 404);
    expect(missing).toEqual({ message: 'Requested item not found' });
  });

  test('API04 - Sorting by price returns ascending prices', async ({ productsApi }) => {
    await labelTest({ feature: 'Products API', story: 'Sort', severity: Severity.NORMAL });

    const page = await expectValid(await productsApi.list({ sort: 'price,asc' }), ProductPageSchema);

    const prices = page.data.map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});
