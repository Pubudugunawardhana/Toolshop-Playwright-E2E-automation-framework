import type { BrowserContextOptions } from '@playwright/test';

/** A storage state object (cookies + localStorage), as `test.use({ storageState })` accepts it. */
export type StorageState = Exclude<BrowserContextOptions['storageState'], string | undefined>;

export type Paginated<T> = {
  current_page: number;
  data: T[];
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
};

export type Brand = { id: string; name: string; slug: string };

export type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  sub_categories?: Category[];
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  in_stock: boolean;
  is_rental: boolean;
  is_location_offer: boolean;
  co2_rating?: string;
  category: Pick<Category, 'id' | 'name' | 'slug'>;
  brand: Pick<Brand, 'id' | 'name'>;
};

export type ProductQuery = {
  page?: number;
  sort?: 'name,asc' | 'name,desc' | 'price,asc' | 'price,desc';
  by_category?: string;
  by_brand?: string;
  is_rental?: boolean;
  /** e.g. "price,1,100" — the range the shop's price slider starts with. */
  between?: string;
};

export type LoginResponse = { access_token: string; token_type: string; expires_in: number };

export type UserProfile = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  dob: string | null;
  address: Record<string, string | null>;
};
