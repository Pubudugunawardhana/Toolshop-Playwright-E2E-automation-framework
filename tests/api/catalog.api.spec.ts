import { test, expect } from '../../fixtures/pageFixtures';
import { expectValid } from '../../api/ApiClient';
import { BrandListSchema, CategoryTreeSchema } from '../../api/CatalogApi';
import { ProductPageSchema } from '../../api/ProductsApi';
import { labelTest, Severity } from '../../utils/allure';
import testData from '../../data/testData.json';

test.describe('Catalog API', { tag: '@api' }, () => {
  test('API08 - GET /brands lists every brand with an id, name and slug', async ({ catalogApi }) => {
    await labelTest({ feature: 'Catalog API', story: 'Brands', severity: Severity.NORMAL });

    const brands = await expectValid(await catalogApi.brands(), BrandListSchema);

    expect(brands.length).toBeGreaterThan(0);
    expect(brands.map((b) => b.name)).toContain(testData.brandFilter);
  });

  test('API09 - GET /categories/tree nests sub-categories under their parent', async ({ catalogApi }) => {
    await labelTest({ feature: 'Catalog API', story: 'Categories', severity: Severity.NORMAL });

    const tree = await expectValid(await catalogApi.categoriesTree(), CategoryTreeSchema);

    const topLevel = tree.map((c) => c.name);
    for (const { menuItem } of testData.categoryPages) expect(topLevel).toContain(menuItem);
    for (const category of tree) {
      expect(category.parent_id).toBeNull();
      for (const sub of category.sub_categories ?? []) expect(sub.parent_id).toBe(category.id);
    }
  });

  test('API10 - Filtering products by category returns only that category', async ({ catalogApi, productsApi }) => {
    await labelTest({ feature: 'Catalog API', story: 'Filter', severity: Severity.NORMAL });
    const category = await catalogApi.categoryByName(testData.categoryFilter);

    const page = await expectValid(await productsApi.list({ by_category: category.id }), ProductPageSchema);

    expect(page.data.length).toBeGreaterThan(0);
    for (const product of page.data) expect(product.category.id).toBe(category.id);
  });
});
