import type { Locator, Page, TestInfo } from '@playwright/test';
import { test, expect, type Apis, type Pages } from '../../fixtures/pageFixtures';
import { addProductToCart, openProduct } from '../../fixtures/flows';
import { describeViolations, scanAccessibility } from '../../utils/a11y';
import { labelTest, Severity } from '../../utils/allure';
import testData from '../../data/testData.json';

type PublicFixtures = Pick<
  Pages,
  'homePage' | 'categoryPage' | 'productDetailsPage' | 'loginPage' | 'registerPage' | 'contactPage'
> &
  Pick<Apis, 'productsApi'>;
type AccountFixtures = Pick<Pages, 'accountPage' | 'favoritesPage' | 'profilePage' | 'invoicesPage'>;

/** A page to scan: `open` navigates to it and returns the element that shows its content has rendered. */
type Target<F> = { name: string; open: (fixtures: F) => Promise<Locator> };

const publicPages: Target<PublicFixtures>[] = [
  {
    name: 'Home',
    open: async ({ homePage }) => {
      await homePage.goto();
      return homePage.grid.names.first();
    },
  },
  {
    name: 'Category',
    open: async ({ categoryPage }) => {
      await categoryPage.open(testData.categoryPages[0].slug);
      return categoryPage.grid.names.first();
    },
  },
  {
    name: 'Product details',
    open: async (fixtures) => {
      await openProduct(fixtures, testData.products.pliers);
      return fixtures.productDetailsPage.name;
    },
  },
  {
    name: 'Login',
    open: async ({ loginPage }) => {
      await loginPage.goto();
      return loginPage.emailInput;
    },
  },
  {
    name: 'Register',
    open: async ({ registerPage }) => {
      await registerPage.goto();
      return registerPage.submitButton;
    },
  },
  {
    name: 'Contact',
    open: async ({ contactPage }) => {
      await contactPage.goto();
      return contactPage.firstName;
    },
  },
];

const accountPages: Target<AccountFixtures>[] = [
  {
    name: 'Account',
    open: async ({ accountPage }) => {
      await accountPage.goto();
      return accountPage.heading;
    },
  },
  {
    name: 'Favorites',
    open: async ({ favoritesPage }) => {
      await favoritesPage.goto();
      return favoritesPage.heading;
    },
  },
  {
    name: 'Profile',
    open: async ({ profilePage }) => {
      await profilePage.goto();
      return profilePage.firstName;
    },
  },
  {
    name: 'Invoices',
    open: async ({ invoicesPage }) => {
      await invoicesPage.goto();
      return invoicesPage.heading;
    },
  },
];

/** Waits for the page's content, scans it, and fails on any serious issue that is not on the baseline. */
async function expectNoNewIssues(page: Page, testInfo: TestInfo, name: string, ready: Locator) {
  await expect(ready).toBeVisible();

  const violations = await test.step(`Scan "${name}" against WCAG 2.1 AA`, () =>
    scanAccessibility(page, testInfo, name));

  expect(violations, `New serious accessibility issues on "${name}":\n\n${describeViolations(violations)}`).toEqual([]);
}

// Accessibility does not depend on the browser engine, so these run on Chromium only (see playwright.config.ts).
test.describe('Accessibility', { tag: '@a11y' }, () => {
  test.describe('Signed out', () => {
    test.use({ session: 'signed-out' });

    for (const target of publicPages) {
      test(`TC34 - ${target.name} page has no new serious accessibility issues`, async ({
        page,
        homePage,
        categoryPage,
        productDetailsPage,
        loginPage,
        registerPage,
        contactPage,
        productsApi,
      }, testInfo) => {
        await labelTest({ feature: 'Accessibility', story: 'Public pages', severity: Severity.CRITICAL });
        const fixtures = {
          homePage,
          categoryPage,
          productDetailsPage,
          loginPage,
          registerPage,
          contactPage,
          productsApi,
        };

        const ready = await test.step(`Open the ${target.name} page`, () => target.open(fixtures));

        await expectNoNewIssues(page, testInfo, target.name, ready);
      });
    }

    test('TC36 - Cart with a product has no new serious accessibility issues', async ({
      page,
      productsApi,
      productDetailsPage,
      cartPage,
    }, testInfo) => {
      await labelTest({ feature: 'Accessibility', story: 'Cart', severity: Severity.CRITICAL });
      await addProductToCart({ productsApi, productDetailsPage }, testData.products.pliers);

      await test.step('Open the cart', () => cartPage.goto());

      await expectNoNewIssues(page, testInfo, 'Cart', cartPage.rows.first());
    });
  });

  test.describe('Signed in', () => {
    test.use({ session: 'customer' });

    for (const target of accountPages) {
      test(`TC35 - ${target.name} page has no new serious accessibility issues`, async ({
        page,
        accountPage,
        favoritesPage,
        profilePage,
        invoicesPage,
      }, testInfo) => {
        await labelTest({ feature: 'Accessibility', story: 'Account pages', severity: Severity.CRITICAL });

        const ready = await test.step(`Open the ${target.name} page`, () =>
          target.open({ accountPage, favoritesPage, profilePage, invoicesPage }));

        await expectNoNewIssues(page, testInfo, target.name, ready);
      });
    }
  });
});
