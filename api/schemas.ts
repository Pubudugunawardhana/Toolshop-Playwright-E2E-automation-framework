import { z } from 'zod';

/**
 * The API's response contracts. Every response the suite reads is checked against one of these (see expectValid in
 * ApiClient.ts), so a missing field or a wrong type fails the test that saw it, not some assertion further on.
 *
 * Objects are not strict: a field the API adds later does not break the contract, a field it drops or retypes does.
 * The TypeScript types in types.ts are inferred from these schemas, so the two can never drift apart.
 */

/** Ids are ULIDs: upper case in the seeded catalogue, lower case for data created at run time. */
const Id = z.string().regex(/^[0-9a-z]{26}$/i, 'a 26-character ULID');
const Money = z.number().nonnegative();

/** `{ "message": "..." }`: the body of 401, 404 and similar errors. */
export const ApiMessageSchema = z.object({ message: z.string().min(1) });

/** Laravel's 422 body: a summary message plus the messages per field. */
export const ValidationErrorSchema = z.object({
  message: z.string().min(1),
  errors: z.record(z.string(), z.array(z.string())),
});

export const BrandSchema = z.object({ id: Id, name: z.string().min(1), slug: z.string().min(1) });

export const CategorySchema = z.object({
  id: Id,
  name: z.string().min(1),
  slug: z.string().min(1),
  parent_id: Id.nullable(),
  get sub_categories() {
    return z.array(CategorySchema).optional();
  },
});

export const ProductImageSchema = z.object({
  id: Id,
  by_name: z.string(),
  by_url: z.string(),
  source_name: z.string(),
  source_url: z.string(),
  file_name: z.string().min(1),
  title: z.string(),
});

export const ProductSchema = z.object({
  id: Id,
  name: z.string().min(1),
  description: z.string(),
  price: Money,
  in_stock: z.boolean(),
  is_rental: z.boolean(),
  is_location_offer: z.boolean(),
  is_eco_friendly: z.boolean(),
  co2_rating: z.enum(['A', 'B', 'C', 'D', 'E']).optional(),
  product_image: ProductImageSchema,
  // GET /products/search leaves the category's slug out; GET /products and GET /products/{id} include it.
  category: CategorySchema.pick({ id: true, name: true }).extend({ slug: z.string().min(1).optional() }),
  brand: BrandSchema.pick({ id: true, name: true }),
});

/** Laravel's paginated list. */
export function paginated<T extends z.ZodType>(item: T) {
  return z.object({
    current_page: z.number().int().positive(),
    data: z.array(item),
    from: z.number().int().nullable(),
    last_page: z.number().int().nonnegative(),
    per_page: z.number().int().positive(),
    to: z.number().int().nullable(),
    total: z.number().int().nonnegative(),
  });
}

export const LoginResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.literal('bearer'),
  expires_in: z.number().int().positive(),
});

export const UserProfileSchema = z.object({
  id: Id,
  first_name: z.string(),
  last_name: z.string(),
  email: z.email(),
  phone: z.string().nullable(),
  dob: z.string().nullable(),
  address: z.object({
    street: z.string().nullable(),
    house_number: z.string().nullable().optional(),
    city: z.string().nullable(),
    state: z.string().nullable(),
    country: z.string().nullable(),
    postal_code: z.string().nullable(),
  }),
});

/** What the address forms fill in, from GET /postcode-lookup. */
export const SuggestedAddressSchema = z.object({
  street: z.string().min(1),
  house_number: z.string(),
  city: z.string().min(1),
  state: z.string(),
  country: z.string().min(1),
  postcode: z.string().min(1),
});

/** A product as the cart, favorites and invoices embed it: the core fields only. */
const EmbeddedProductSchema = ProductSchema.pick({ id: true, name: true, price: true });

export const CartCreatedSchema = z.object({ id: Id });
/** POST /carts/{id} and PUT /carts/{id}/product/quantity. */
export const CartUpdatedSchema = z.object({ result: z.literal('item added or updated') });

export const CartItemSchema = z.object({
  id: Id,
  cart_id: Id,
  product_id: Id,
  quantity: z.number().int().min(1).max(99),
  discount_percentage: z.number().nullable(),
  product: EmbeddedProductSchema,
});

export const CartSchema = z.object({
  id: Id,
  additional_discount_percentage: z.number().nullable(),
  cart_items: z.array(CartItemSchema),
});

export const FavoriteSchema = z.object({ id: Id, user_id: Id, product_id: Id });
export const FavoriteWithProductSchema = FavoriteSchema.extend({ product: EmbeddedProductSchema });

const InvoiceNumber = z.string().regex(/^INV-\d+$/, 'an invoice number like INV-2026000020');

const BillingAddress = {
  billing_street: z.string().min(1),
  billing_city: z.string().min(1),
  billing_state: z.string().nullable(),
  billing_country: z.string().min(1),
  billing_postal_code: z.string().nullable(),
};

/** The answer to POST /invoices. */
export const InvoiceCreatedSchema = z.object({
  id: Id,
  user_id: Id,
  invoice_number: InvoiceNumber,
  invoice_date: z.string().min(1),
  subtotal: Money,
  total: Money,
  ...BillingAddress,
});

export const InvoiceLineSchema = z.object({
  id: Id,
  invoice_id: Id,
  product_id: Id,
  unit_price: Money,
  quantity: z.number().int().positive(),
  discount_percentage: z.number().nullable(),
  discounted_price: Money.nullable(),
  product: EmbeddedProductSchema,
});

/** An invoice from GET /invoices and GET /invoices/{id}. */
export const InvoiceSchema = InvoiceCreatedSchema.extend({
  status: z.string().min(1),
  invoicelines: z.array(InvoiceLineSchema).min(1),
  payment: z.object({ payment_method: z.string().min(1) }),
});
