import { ApiClient, expectJson } from './ApiClient';
import type { Paginated, Product, ProductQuery } from './types';

/** The filters the shop's product grid always sends: no rentals, price slider at 1–100. */
export const SHOP_DEFAULTS: ProductQuery = { is_rental: false, between: 'price,1,100' };

/** /products endpoints. */
export class ProductsApi extends ApiClient {
  list(query: ProductQuery = {}) {
    return this.get('/products', query);
  }

  search(q: string, page = 1) {
    return this.get('/products/search', { q, page });
  }

  byId(id: string) {
    return this.get(`/products/${id}`);
  }

  /** The first page of products, filtered the same way the shop's grid is. */
  async shopPage(query: ProductQuery = {}): Promise<Paginated<Product>> {
    return expectJson<Paginated<Product>>(await this.list({ ...SHOP_DEFAULTS, ...query }));
  }

  /** Finds a product by its exact name. IDs are generated, so tests look products up by name. */
  async findByName(name: string): Promise<Product> {
    const page = await expectJson<Paginated<Product>>(await this.search(name));
    const product = page.data.find((p) => p.name === name);
    if (!product) throw new Error(`No product named "${name}" (search returned: ${page.data.map((p) => p.name)})`);
    return product;
  }

  /** The first product that is out of stock, wherever it sits in the catalogue. */
  async findOutOfStock(): Promise<Product> {
    for (let page = 1; ; page++) {
      const result = await expectJson<Paginated<Product>>(await this.list({ page }));
      const product = result.data.find((p) => !p.in_stock);
      if (product) return product;
      if (page >= result.last_page) throw new Error('No out-of-stock product found');
    }
  }
}
