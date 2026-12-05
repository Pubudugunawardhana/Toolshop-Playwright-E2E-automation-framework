import { test, expect } from '../../fixtures/pageFixtures';
import { signInThroughForm } from '../../fixtures/flows';
import { labelTest, Severity } from '../../utils/allure';
import { AUTH_TOKEN_KEY } from '../../utils/constants';
import { env } from '../../utils/env';
import { fullName, newCustomer } from '../../utils/testUser';
import type { RegisterField } from '../../pages/RegisterPage';
import testData from '../../data/testData.json';

test.describe('Authentication', () => {
  // Sign-up and sign-in tests start signed out.
  test.describe('Signed out', () => {
    test.use({ session: 'signed-out' });

    test(
      'TC22 - New customer registers and signs in',
      { tag: '@smoke' },
      async ({ page, registerPage, loginPage, accountPage }) => {
        await labelTest({ feature: 'Authentication', story: 'Register', severity: Severity.BLOCKER });
        const customer = newCustomer('register');

        await test.step('Register through the form', async () => {
          await registerPage.goto();
          await registerPage.register(customer);
          await expect(page).toHaveURL(/\/auth\/login$/);
        });

        await signInThroughForm({ loginPage }, customer);
        await expect(accountPage.heading).toHaveText('My account');
        await expect(accountPage.nav.userMenu).toHaveText(fullName(customer));
      },
    );

    for (const scenario of testData.registerFieldErrorScenarios) {
      test(`TC23 - Registration is refused with ${scenario.title}`, async ({ page, registerPage }) => {
        await labelTest({ feature: 'Authentication', story: 'Register validation', severity: Severity.CRITICAL });

        await registerPage.goto();
        await registerPage.register({ ...newCustomer('invalid'), ...scenario.overrides });

        await expect(registerPage.fieldError(scenario.field as RegisterField)).toContainText(scenario.error);
        await expect(page).toHaveURL(/\/auth\/register$/);
      });
    }

    for (const scenario of testData.registerApiErrorScenarios) {
      test(`TC23 - Registration is refused for ${scenario.title}`, async ({ page, registerPage }) => {
        await labelTest({ feature: 'Authentication', story: 'Register validation', severity: Severity.CRITICAL });

        await registerPage.goto();
        await registerPage.register({ ...newCustomer('invalid'), ...scenario.overrides });

        await expect(registerPage.registerError).toContainText(scenario.error);
        await expect(page).toHaveURL(/\/auth\/register$/);
      });
    }

    for (const scenario of testData.loginErrorScenarios) {
      test(`TC24 - Sign-in is refused with ${scenario.title}`, async ({ page, loginPage }) => {
        await labelTest({ feature: 'Authentication', story: 'Login validation', severity: Severity.CRITICAL });
        const errorFor = {
          email: loginPage.emailError,
          password: loginPage.passwordError,
          login: loginPage.loginError,
        };

        await loginPage.goto();
        await loginPage.login(scenario.email, scenario.password);

        for (const [field, message] of Object.entries(scenario.errors)) {
          await expect(errorFor[field as keyof typeof errorFor]).toHaveText(message);
        }
        await expect(page).toHaveURL(/\/auth\/login$/);
      });
    }

    // Uses its own throwaway customer: the account stays locked afterwards.
    test('TC25 - A wrong password is refused, and too many lock the account', async ({ loginPage, usersApi }) => {
      await labelTest({ feature: 'Authentication', story: 'Account lockout', severity: Severity.CRITICAL });
      const customer = newCustomer('lockout');
      await usersApi.registerOrFail(customer);
      await loginPage.goto();

      await test.step('Three wrong passwords are refused', async () => {
        for (let attempt = 1; attempt <= 3; attempt++) {
          await loginPage.login(customer.email, 'WrongPassword#1');
          await expect(loginPage.loginError).toHaveText('Invalid email or password');
        }
      });

      await test.step('The fourth attempt finds the account locked, even with the right password', async () => {
        await loginPage.login(customer.email, 'WrongPassword#1');
        await expect(loginPage.loginError).toHaveText(testData.messages.accountLocked);
        await loginPage.login(customer.email, customer.password);
        await expect(loginPage.loginError).toHaveText(testData.messages.accountLocked);
      });
    });

    test('TC26 - The published demo customer can sign in', async ({ loginPage, accountPage, usersApi }) => {
      await labelTest({ feature: 'Authentication', story: 'Login', severity: Severity.NORMAL });
      // Anyone on the internet can lock the shared demo account with wrong passwords; that is not our bug.
      const probe = await usersApi.login(env.demoCustomer.email, env.demoCustomer.password);
      test.skip(probe.status() === 423, 'The public demo account is currently locked by someone else.');

      await signInThroughForm({ loginPage }, env.demoCustomer);
      await expect(accountPage.heading).toHaveText('My account');
    });

    for (const path of ['/account', '/account/favorites', '/account/profile', '/account/invoices']) {
      test(`TC27 - ${path} needs sign-in`, async ({ page }) => {
        await labelTest({ feature: 'Authentication', story: 'Protected pages', severity: Severity.CRITICAL });

        await page.goto(path);

        await expect(page).toHaveURL(/\/auth\/login$/);
      });
    }
  });

  test.describe('Signed in', () => {
    test('TC28 - Signed-in customer can sign out', async ({ page, accountPage, customer }) => {
      await labelTest({ feature: 'Authentication', story: 'Logout', severity: Severity.NORMAL });
      await accountPage.goto();
      await expect(accountPage.nav.userMenu).toHaveText(fullName(customer));

      await accountPage.nav.signOut();

      await expect(page).toHaveURL(/\/auth\/login$/);
      await expect(accountPage.nav.signIn).toBeVisible();
      expect(await page.evaluate((key) => localStorage.getItem(key), AUTH_TOKEN_KEY)).toBeNull();
      await page.goto('/account');
      await expect(page).toHaveURL(/\/auth\/login$/);
    });
  });
});
