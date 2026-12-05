import { test as base } from '@playwright/test';
import { AddressApi } from '../api/AddressApi';
import { CartsApi } from '../api/CartsApi';
import { CatalogApi } from '../api/CatalogApi';
import { FavoritesApi } from '../api/FavoritesApi';
import { InvoicesApi } from '../api/InvoicesApi';
import { ProductsApi } from '../api/ProductsApi';
import { UsersApi } from '../api/UsersApi';
import { AccountPage } from '../pages/AccountPage';
import { CartPage } from '../pages/CartPage';
import { CategoryPage } from '../pages/CategoryPage';
import { ContactPage } from '../pages/ContactPage';
import { FavoritesPage } from '../pages/FavoritesPage';
import { HomePage } from '../pages/HomePage';
import { InvoicesPage } from '../pages/InvoicesPage';
import { LoginPage } from '../pages/LoginPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { ProfilePage } from '../pages/ProfilePage';
import { RegisterPage } from '../pages/RegisterPage';
import { AUTH_TOKEN_KEY, SIGNED_OUT } from '../utils/constants';
import { env } from '../utils/env';
import { newCustomer, type Customer } from '../utils/testUser';

export type Pages = {
  homePage: HomePage;
  categoryPage: CategoryPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  accountPage: AccountPage;
  favoritesPage: FavoritesPage;
  profilePage: ProfilePage;
  invoicesPage: InvoicesPage;
  contactPage: ContactPage;
};

export type Apis = {
  usersApi: UsersApi;
  productsApi: ProductsApi;
  catalogApi: CatalogApi;
  addressApi: AddressApi;
  cartsApi: CartsApi;
  favoritesApi: FavoritesApi;
  invoicesApi: InvoicesApi;
};

/**
 * Who the browser is signed in as when the test starts:
 *  - 'customer'        the customer registered for this worker (default)
 *  - 'fresh-customer'  a brand-new customer just for this test, for tests that change account data
 *  - 'signed-out'      nobody
 * Pick one per file or describe block: test.use({ session: 'signed-out' }).
 */
export type Session = 'customer' | 'fresh-customer' | 'signed-out';

type TestFixtures = Pages &
  Apis & {
    session: Session;
    /** The customer the test is signed in as (for 'signed-out', the worker's customer, not signed in). */
    customer: Customer;
  };

type WorkerFixtures = { workerCustomer: Customer };

/**
 * Extends Playwright's `test` so every test can ask for ready-made page objects and API clients:
 *   test('...', async ({ homePage, cartPage, productsApi }) => { ... });
 * A page object is only created when a test actually uses it.
 */
export const test = base.extend<TestFixtures, WorkerFixtures>({
  session: ['customer', { option: true }],

  // One customer per worker, registered through the API. Tests in a worker run one at a time,
  // so they never fight over the same cart or favorites, and nothing touches the public demo accounts.
  workerCustomer: [
    async ({ playwright }, use, workerInfo) => {
      const request = await playwright.request.newContext();
      const customer = newCustomer(`worker${workerInfo.workerIndex}`);
      await new UsersApi(request).registerOrFail(customer);
      await request.dispose();
      await use(customer);
    },
    { scope: 'worker' },
  ],

  customer: async ({ session, workerCustomer, usersApi }, use) => {
    if (session !== 'fresh-customer') return use(workerCustomer);
    const customer = newCustomer('fresh');
    await usersApi.registerOrFail(customer);
    await use(customer);
  },

  // Signs in through the API and hands the browser the token the shop keeps in localStorage.
  // The shop's tokens only live 5 minutes, so every test gets a fresh one instead of a saved session.
  storageState: async ({ session, customer, usersApi }, use) => {
    if (session === 'signed-out') return use(SIGNED_OUT);
    const token = await usersApi.token(customer.email, customer.password);
    await use({
      cookies: [],
      origins: [{ origin: new URL(env.baseURL).origin, localStorage: [{ name: AUTH_TOKEN_KEY, value: token }] }],
    });
  },

  usersApi: async ({ request }, use) => {
    await use(new UsersApi(request));
  },
  productsApi: async ({ request }, use) => {
    await use(new ProductsApi(request));
  },
  catalogApi: async ({ request }, use) => {
    await use(new CatalogApi(request));
  },
  addressApi: async ({ request }, use) => {
    await use(new AddressApi(request));
  },
  cartsApi: async ({ request }, use) => {
    await use(new CartsApi(request));
  },
  favoritesApi: async ({ request }, use) => {
    await use(new FavoritesApi(request));
  },
  invoicesApi: async ({ request }, use) => {
    await use(new InvoicesApi(request));
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  categoryPage: async ({ page }, use) => {
    await use(new CategoryPage(page));
  },
  productDetailsPage: async ({ page }, use) => {
    await use(new ProductDetailsPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },
  favoritesPage: async ({ page }, use) => {
    await use(new FavoritesPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  invoicesPage: async ({ page }, use) => {
    await use(new InvoicesPage(page));
  },
  contactPage: async ({ page }, use) => {
    await use(new ContactPage(page));
  },
});

export { expect } from '@playwright/test';
