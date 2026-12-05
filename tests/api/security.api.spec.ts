import type { APIResponse } from '@playwright/test';
import { test, expect } from '../../fixtures/pageFixtures';
import { expectValid } from '../../api/ApiClient';
import type { Apis } from '../../fixtures/pageFixtures';
import { orderFor } from '../../api/InvoicesApi';
import { ApiMessageSchema, InvoiceCreatedSchema } from '../../api/schemas';
import { labelTest, Severity } from '../../utils/allure';
import { newCustomer } from '../../utils/testUser';
import testData from '../../data/testData.json';

/** Endpoints that only answer a signed-in customer. */
const protectedEndpoints: { name: string; call: (apis: Apis, token?: string) => Promise<APIResponse> }[] = [
  { name: 'GET /users/me', call: ({ usersApi }, token) => usersApi.me(token) },
  { name: 'GET /favorites', call: ({ favoritesApi }, token) => favoritesApi.list(token) },
  { name: 'GET /invoices', call: ({ invoicesApi }, token) => invoicesApi.list(token) },
];

/** A real JWT with its signature changed: the header and payload are valid, the signature is not. */
function tamper(token: string): string {
  const [header, payload, signature] = token.split('.');
  const last = signature.at(-1) === 'A' ? 'B' : 'A';
  return `${header}.${payload}.${signature.slice(0, -1)}${last}`;
}

/** The kinds of bad credentials an attacker might try, built from a real token. */
const badTokens: { title: string; make: (realToken: string) => string | undefined }[] = [
  { title: 'no token', make: () => undefined },
  { title: 'a malformed token', make: () => 'not-a-jwt' },
  { title: 'a token with a tampered signature', make: tamper },
];

test.describe('API security', { tag: '@api' }, () => {
  for (const endpoint of protectedEndpoints) {
    test(`API16 - ${endpoint.name} refuses requests without a valid token`, async ({
      usersApi,
      favoritesApi,
      invoicesApi,
      productsApi,
      catalogApi,
      addressApi,
      cartsApi,
    }) => {
      await labelTest({ feature: 'API security', story: 'Authentication', severity: Severity.CRITICAL });
      const apis = { usersApi, favoritesApi, invoicesApi, productsApi, catalogApi, addressApi, cartsApi };
      const customer = newCustomer('api');
      await usersApi.registerOrFail(customer);
      const realToken = await usersApi.token(customer.email, customer.password);

      await test.step('With a valid token it answers', async () => {
        expect((await endpoint.call(apis, realToken)).status()).toBe(200);
      });

      for (const bad of badTokens) {
        await test.step(`With ${bad.title} it answers 401`, async () => {
          const refused = await expectValid(await endpoint.call(apis, bad.make(realToken)), ApiMessageSchema, 401);
          expect(refused.message).toBe('Unauthorized');
        });
      }
    });
  }

  test('API17 - A customer cannot open another customer’s invoice', async ({
    usersApi,
    productsApi,
    cartsApi,
    addressApi,
    invoicesApi,
  }) => {
    await labelTest({ feature: 'API security', story: 'Access control', severity: Severity.CRITICAL });
    const owner = newCustomer('api-owner');
    const intruder = newCustomer('api-intruder');
    await usersApi.registerOrFail(owner);
    await usersApi.registerOrFail(intruder);
    const ownerToken = await usersApi.token(owner.email, owner.password);
    const intruderToken = await usersApi.token(intruder.email, intruder.password);

    const invoice = await test.step('The owner places an order', async () => {
      const product = await productsApi.findByName(testData.products.pliers);
      const cart = await cartsApi.cartWith(product.id);
      const address = await addressApi.suggestionFor(owner.address);
      return expectValid(await invoicesApi.create(orderFor(cart.id, address), ownerToken), InvoiceCreatedSchema, 201);
    });

    await test.step('Another customer asking for it by id gets "not found", not the invoice', async () => {
      const refused = await expectValid(await invoicesApi.byId(invoice.id, intruderToken), ApiMessageSchema, 404);
      expect(refused.message).toBe('Requested item not found');
    });

    await test.step('…and it is not in their own invoice list', async () => {
      const response = await invoicesApi.list(intruderToken);
      expect(response.status()).toBe(200);
      expect(JSON.stringify(await response.json())).not.toContain(invoice.id);
    });
  });
});
