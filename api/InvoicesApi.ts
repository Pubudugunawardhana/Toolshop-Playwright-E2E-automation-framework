import { ApiClient } from './ApiClient';
import type { OrderRequest, SuggestedAddress } from './types';

/** /invoices endpoints: placing an order and reading the customer's orders. Every call takes their token. */
export class InvoicesApi extends ApiClient {
  create(order: OrderRequest, token?: string) {
    return this.post('/invoices', order, token);
  }

  list(token?: string) {
    return this.get('/invoices', undefined, token);
  }

  byId(invoiceId: string, token?: string) {
    return this.get(`/invoices/${invoiceId}`, undefined, token);
  }
}

/**
 * A cash-on-delivery order for the cart, billed to the address the postcode lookup suggests: the only billing
 * address POST /invoices accepts (see AddressApi.suggestionFor).
 */
export function orderFor(cartId: string, address: SuggestedAddress): OrderRequest {
  return {
    cart_id: cartId,
    payment_method: 'cash-on-delivery',
    payment_details: {},
    billing_street: address.street,
    billing_city: address.city,
    billing_state: address.state,
    billing_country: address.country,
    billing_postal_code: address.postcode,
  };
}
