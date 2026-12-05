import { test, expect } from '../../fixtures/pageFixtures';
import type { CategoryMenuItem, Language } from '../../components/NavBar';
import { labelTest, Severity } from '../../utils/allure';
import testData from '../../data/testData.json';

test.use({ session: 'signed-out' });

test.describe('Navigation', () => {
  test('TC01 - Main nav links open their pages', async ({ page, contactPage, homePage, loginPage }) => {
    await labelTest({ feature: 'Navigation', story: 'Main links', severity: Severity.CRITICAL });
    await contactPage.goto();

    await test.step('Home', async () => {
      await homePage.nav.home.click();
      await expect(page).toHaveURL(/\/$/);
      await expect(homePage.grid.names.first()).toBeVisible();
    });

    await test.step('Contact', async () => {
      await homePage.nav.contact.click();
      await expect(page).toHaveURL(/\/contact$/);
      await expect(contactPage.submitButton).toBeVisible();
    });

    await test.step('Sign in', async () => {
      await homePage.nav.signIn.click();
      await expect(page).toHaveURL(/\/auth\/login$/);
      await expect(loginPage.submitButton).toBeVisible();
    });
  });

  for (const category of testData.categoryPages) {
    test(`TC02 - Categories menu opens "${category.menuItem}"`, async ({ page, homePage, categoryPage }) => {
      await labelTest({ feature: 'Navigation', story: 'Categories menu', severity: Severity.NORMAL });

      await homePage.goto();
      await homePage.nav.openCategory(category.menuItem as CategoryMenuItem);

      await expect(page).toHaveURL(new RegExp(`/category/${category.slug}$`));
      await expect(categoryPage.heading).toHaveText(category.title);
      await expect(categoryPage.grid.names.first()).toBeVisible();
    });
  }

  test('TC03 - Phone menu opens and navigates', { tag: '@mobile-only' }, async ({ page, homePage }) => {
    await labelTest({ feature: 'Navigation', story: 'Mobile menu', severity: Severity.NORMAL });
    await homePage.goto();

    await expect(homePage.nav.contact).toBeHidden();
    await homePage.nav.menuToggle.click();
    await expect(homePage.nav.contact).toBeVisible();
    await homePage.nav.contact.click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  for (const language of testData.languages) {
    test(`TC04 - Switching the language to ${language.code} translates the menu`, async ({ homePage }) => {
      await labelTest({ feature: 'Navigation', story: 'Language', severity: Severity.MINOR });
      await homePage.goto();

      await homePage.nav.switchLanguage(language.code as Language);

      await expect(homePage.nav.languageSelect).toContainText(language.code);
      await expect(homePage.nav.home).toHaveText(language.home);
      await expect(homePage.nav.contact).toHaveText(language.contact);
      await expect(homePage.nav.signIn).toHaveText(language.signIn);
    });
  }
});
