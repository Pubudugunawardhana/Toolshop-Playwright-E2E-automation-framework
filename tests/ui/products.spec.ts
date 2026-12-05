import { test, expect } from '../../fixtures/pageFixtures';
import type { SortOption } from '../../components/ProductFilters';
import { labelTest, Severity } from '../../utils/allure';
import { PRICE_FORMAT } from '../../utils/constants';
import { sortedCopy, type SortOrder } from '../../utils/sorting';
import testData from '../../data/testData.json';

test.use({ session: 'signed-out' });

test.describe('Product catalogue', () => {
  test(
    'TC05 - Home page lists products with a name and a price',
    { tag: '@smoke' },
    async ({ homePage, productsApi }) => {
      await labelTest({ feature: 'Product catalogue', story: 'Product grid', severity: Severity.BLOCKER });
      const firstPage = await productsApi.shopPage();

      await homePage.goto();

      await expect(homePage.grid.cards).toHaveCount(firstPage.per_page);
      await expect(homePage.grid.names).toHaveText(firstPage.data.map((p) => p.name));
      for (const price of await homePage.grid.productPrices()) expect(price).toMatch(PRICE_FORMAT);
    },
  );

  for (const term of testData.searchTerms) {
    test(`TC06 - Search for "${term}" shows only matching products`, async ({ homePage }) => {
      await labelTest({ feature: 'Product catalogue', story: 'Search', severity: Severity.CRITICAL });
      await homePage.goto();

      await homePage.filters.search(term);

      await expect(homePage.filters.searchCaption).toHaveText(`Searched for: ${term}`);
      const names = await homePage.grid.productNames();
      expect(names.length, 'search results').toBeGreaterThan(0);
      for (const name of names) expect(name.toLowerCase()).toContain(term);
    });
  }

  test('TC07 - Search with no matches shows the empty message', async ({ homePage }) => {
    await labelTest({ feature: 'Product catalogue', story: 'Search', severity: Severity.NORMAL });
    await homePage.goto();

    await homePage.filters.search(testData.searchNoResults);

    await expect(homePage.filters.noResults).toHaveText(testData.messages.noProducts);
    await expect(homePage.grid.cards).toHaveCount(0);
  });

  for (const scenario of testData.sortScenarios) {
    test(`TC08 - Sort by ${scenario.label}`, async ({ homePage }) => {
      await labelTest({ feature: 'Product catalogue', story: 'Sort', severity: Severity.NORMAL });
      await homePage.goto();

      await homePage.filters.sortBy(scenario.label as SortOption);

      const shown = await homePage.grid.values(scenario.by as 'name' | 'price');
      expect(shown, `products sorted by ${scenario.label}`).toEqual(sortedCopy(shown, scenario.order as SortOrder));
    });
  }

  test('TC09 - Category filter shows only that category', async ({ homePage, productsApi, catalogApi }) => {
    await labelTest({ feature: 'Product catalogue', story: 'Filter', severity: Severity.NORMAL });
    const category = await catalogApi.categoryByName(testData.categoryFilter);
    const expected = await productsApi.shopPage({ by_category: category.id });
    await homePage.goto();

    await homePage.filters.filterByCategory(testData.categoryFilter);

    await expect(homePage.filters.category(testData.categoryFilter)).toBeChecked();
    expect((await homePage.grid.productNames()).sort()).toEqual(expected.data.map((p) => p.name).sort());
  });

  test('TC10 - Brand filter shows only that brand', async ({ homePage, productsApi, catalogApi }) => {
    await labelTest({ feature: 'Product catalogue', story: 'Filter', severity: Severity.NORMAL });
    const brand = await catalogApi.brandByName(testData.brandFilter);
    const expected = await productsApi.shopPage({ by_brand: brand.id });
    await homePage.goto();

    await homePage.filters.filterByBrand(testData.brandFilter);

    await expect(homePage.filters.brand(testData.brandFilter)).toBeChecked();
    expect((await homePage.grid.productNames()).sort()).toEqual(expected.data.map((p) => p.name).sort());
  });

  test('TC11 - Pagination moves to the next page of products', async ({ homePage, productsApi }) => {
    await labelTest({ feature: 'Product catalogue', story: 'Pagination', severity: Severity.NORMAL });
    const secondPage = await productsApi.shopPage({ page: 2 });
    await homePage.goto();
    await expect(homePage.pagination.activePage).toHaveText('1');

    await homePage.pagination.goToPage(2);

    await expect(homePage.pagination.activePage).toHaveText('2');
    await expect(homePage.grid.names).toHaveText(secondPage.data.map((p) => p.name));
  });
});
