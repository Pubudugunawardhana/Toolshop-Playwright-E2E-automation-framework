import { ApiClient } from './ApiClient';

/** /favorites endpoints. They belong to the signed-in customer, so every call takes their token. */
export class FavoritesApi extends ApiClient {
  list(token?: string) {
    return this.get('/favorites', undefined, token);
  }

  add(productId: string, token?: string) {
    return this.post('/favorites', { product_id: productId }, token);
  }

  remove(favoriteId: string, token?: string) {
    return this.delete(`/favorites/${favoriteId}`, token);
  }
}
