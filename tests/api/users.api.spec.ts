import { test, expect } from '../../fixtures/pageFixtures';
import { expectJson } from '../../api/ApiClient';
import type { LoginResponse, UserProfile } from '../../api/types';
import { labelTest, Severity } from '../../utils/allure';
import { newCustomer } from '../../utils/testUser';

test.describe('Users API', { tag: '@api' }, () => {
  test('API05 - Register a customer, then the same email again is refused', async ({ usersApi }) => {
    await labelTest({ feature: 'Users API', story: 'Register', severity: Severity.BLOCKER });
    const customer = newCustomer('api');

    const created = await expectJson<UserProfile>(await usersApi.register(customer), 201);
    expect(created).toMatchObject({
      id: expect.any(String),
      email: customer.email,
      first_name: customer.first_name,
      last_name: customer.last_name,
    });
    expect(created, 'the password is never sent back').not.toHaveProperty('password');

    const duplicate = await usersApi.register(customer);
    expect(duplicate.status()).toBe(409);
    expect(await duplicate.json()).toEqual({ email: ['A customer with this email address already exists.'] });
  });

  test('API06 - Login returns a bearer token that opens /users/me', { tag: '@smoke' }, async ({ usersApi }) => {
    await labelTest({ feature: 'Users API', story: 'Login', severity: Severity.BLOCKER });
    const customer = newCustomer('api');
    await usersApi.registerOrFail(customer);

    const login = await expectJson<LoginResponse>(await usersApi.login(customer.email, customer.password));
    expect(login.token_type).toBe('bearer');
    expect(login.access_token.split('.'), 'a JWT has three parts').toHaveLength(3);
    expect(login.expires_in).toBeGreaterThan(0);

    const me = await expectJson<UserProfile>(await usersApi.me(login.access_token));
    expect(me).toMatchObject({ email: customer.email, first_name: customer.first_name });
  });

  test('API07 - Login with a wrong password is refused, and /users/me needs a token', async ({ usersApi }) => {
    await labelTest({ feature: 'Users API', story: 'Login', severity: Severity.CRITICAL });
    const customer = newCustomer('api');
    await usersApi.registerOrFail(customer);

    const wrong = await usersApi.login(customer.email, 'WrongPassword#1');
    expect(wrong.status()).toBe(401);
    expect(await wrong.json()).not.toHaveProperty('access_token');

    const anonymous = await usersApi.me();
    expect(anonymous.status()).toBe(401);
  });
});
