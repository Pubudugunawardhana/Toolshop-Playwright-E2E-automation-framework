import { ApiClient, expectValid } from './ApiClient';
import { CartCreatedSchema, CartSchema, CartUpdatedSchema } from './schemas';
import type { Cart } from './types';

/** /carts endpoints. Carts are anonymous: anyone with the cart id can use it, no token needed. */
export class CartsApi extends ApiClient {
  create() {
    return this.post('/carts', {});
  }

  addItem(cartId: string, productId: string, quantity: number) {
    return this.post(`/carts/${cartId}`, { product_id: productId, quantity });
  }

  byId(cartId: string) {
    return this.get(`/carts/${cartId}`);
  }

  updateQuantity(cartId: string, productId: string, quantity: number) {
    return this.put(`/carts/${cartId}/product/quantity`, { product_id: productId, quantity });
  }

  removeProduct(cartId: string, productId: string) {
    return this.delete(`/carts/${cartId}/product/${productId}`);
  }

  remove(cartId: string) {
    return this.delete(`/carts/${cartId}`);
  }

  /** Creates an empty cart and returns its id. */
  async createOrFail(): Promise<string> {
    return (await expectValid(await this.create(), CartCreatedSchema, 201)).id;
  }

  /** A new cart holding `quantity` of the product. Returns the cart as the API reports it. */
  async cartWith(productId: string, quantity = 1): Promise<Cart> {
    const cartId = await this.createOrFail();
    await expectValid(await this.addItem(cartId, productId, quantity), CartUpdatedSchema);
    return expectValid(await this.byId(cartId), CartSchema);
  }
}
