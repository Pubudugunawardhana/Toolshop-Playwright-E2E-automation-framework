import { test, expect } from '../../fixtures/pageFixtures';
import { expectValid } from '../../api/ApiClient';
import { ApiMessageSchema, LoginResponseSchema, UserProfileSchema } from '../../api/schemas';
import { labelTest, Severity } from '../../utils/allure';
import { newCustomer } from '../../utils/testUser';

test.describe('Users API', { tag: '@api' }, () => {
  test('API05 - Register a customer, then the same email again is refused', async ({ usersApi }) => {
    await labelTest({ feature: 'Users API', story: 'Register', severity: Severity.BLOCKER });
    const customer = newCustomer('api');

    const response = await usersApi.register(customer);
    const created = await expectValid(response, UserProfileSchema, 201);
    expect(created).toMatchObject({
      email: customer.email,
      first_name: customer.first_name,
      last_name: customer.last_name,
    });
    // The schema drops fields it does not know, so look at the raw body for this one.
    expect(await response.json(), 'the password is never sent back').not.toHaveProperty('password');

    const duplicate = await usersApi.register(customer);
    expect(duplicate.status()).toBe(409);
    expect(await duplicate.json()).toEqual({ email: ['A customer with this email address already exists.'] });
  });

  test('API06 - Login returns a bearer token that opens /users/me', { tag: '@smoke' }, async ({ usersApi }) => {
    await labelTest({ feature: 'Users API', story: 'Login', severity: Severity.BLOCKER });
    const customer = newCustomer('api');
    await usersApi.registerOrFail(customer);

    const login = await expectValid(await usersApi.login(customer.email, customer.password), LoginResponseSchema);
    expect(login.access_token.split('.'), 'a JWT has three parts').toHaveLength(3);

    const me = await expectValid(await usersApi.me(login.access_token), UserProfileSchema);
    expect(me).toMatchObject({ email: customer.email, first_name: customer.first_name });
  });

  test('API07 - Login with a wrong password is refused, and /users/me needs a token', async ({ usersApi }) => {
    await labelTest({ feature: 'Users API', story: 'Login', severity: Severity.CRITICAL });
    const customer = newCustomer('api');
    await usersApi.registerOrFail(customer);

    const wrong = await usersApi.login(customer.email, 'WrongPassword#1');
    expect(wrong.status()).toBe(401);
    expect(await wrong.json()).not.toHaveProperty('access_token');

    await expectValid(await usersApi.me(), ApiMessageSchema, 401);
  });
});
