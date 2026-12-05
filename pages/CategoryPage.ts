import { ProductListPage } from './ProductListPage';

/** /category/:slug — products of one top-level category ("Category: Power Tools"). */
export class CategoryPage extends ProductListPage {
  protected readonly path = '/category/';

  async open(slug: string) {
    await this.goto(slug);
  }
}
