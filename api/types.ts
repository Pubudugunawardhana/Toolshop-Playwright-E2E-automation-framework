import type { BrowserContextOptions } from '@playwright/test';
import type { z } from 'zod';
import type {
  BrandSchema,
  CartItemSchema,
  CartSchema,
  CategorySchema,
  FavoriteSchema,
  FavoriteWithProductSchema,
  InvoiceCreatedSchema,
  InvoiceSchema,
  LoginResponseSchema,
  ProductSchema,
  SuggestedAddressSchema,
  UserProfileSchema,
} from './schemas';

/** A storage state object (cookies + localStorage), as `test.use({ storageState })` accepts it. */
export type StorageState = Exclude<BrowserContextOptions['storageState'], string | undefined>;

/** Laravel's paginated list; validated at run time by `paginated(itemSchema)` in schemas.ts. */
export type Paginated<T> = {
  current_page: number;
  data: T[];
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
};

// Response types, inferred from the schemas the responses are checked against.
export type Brand = z.infer<typeof BrandSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Product = z.infer<typeof ProductSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type SuggestedAddress = z.infer<typeof SuggestedAddressSchema>;
export type Cart = z.infer<typeof CartSchema>;
export type CartItem = z.infer<typeof CartItemSchema>;
export type Favorite = z.infer<typeof FavoriteSchema>;
export type FavoriteWithProduct = z.infer<typeof FavoriteWithProductSchema>;
export type InvoiceCreated = z.infer<typeof InvoiceCreatedSchema>;
export type Invoice = z.infer<typeof InvoiceSchema>;

export type ProductQuery = {
  page?: number;
  sort?: 'name,asc' | 'name,desc' | 'price,asc' | 'price,desc';
  by_category?: string;
  by_brand?: string;
  is_rental?: boolean;
  /** e.g. "price,1,100" — the range the shop's price slider starts with. */
  between?: string;
};

/** The body of POST /invoices. */
export type OrderRequest = {
  cart_id: string;
  payment_method: 'cash-on-delivery' | 'bank-transfer' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';
  payment_details: Record<string, string>;
  billing_street: string;
  billing_city: string;
  billing_state: string;
  billing_country: string;
  billing_postal_code: string;
};
