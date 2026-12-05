import { z } from 'zod';
import { ApiClient, expectValid } from './ApiClient';
import { BrandSchema, CategorySchema } from './schemas';
import type { Brand, Category } from './types';

export const BrandListSchema = z.array(BrandSchema);
export const CategoryTreeSchema = z.array(CategorySchema);

/** /brands and /categories endpoints. */
export class CatalogApi extends ApiClient {
  brands() {
    return this.get('/brands');
  }

  categoriesTree() {
    return this.get('/categories/tree');
  }

  async brandByName(name: string): Promise<Brand> {
    const brands = await expectValid(await this.brands(), BrandListSchema);
    const brand = brands.find((b) => b.name === name);
    if (!brand) throw new Error(`No brand named "${name}"`);
    return brand;
  }

  /** Searches the whole category tree (top level and sub-categories) by name. */
  async categoryByName(name: string): Promise<Category> {
    const tree = await expectValid(await this.categoriesTree(), CategoryTreeSchema);
    const all = tree.flatMap((c) => [c, ...(c.sub_categories ?? [])]);
    const category = all.find((c) => c.name === name);
    if (!category) throw new Error(`No category named "${name}"`);
    return category;
  }
}
