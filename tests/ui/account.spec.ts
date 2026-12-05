import { test, expect } from '../../fixtures/pageFixtures';
import { addProductToCart, checkoutToPayment, openProduct, payAndPlaceOrder } from '../../fixtures/flows';
import { labelTest, Severity } from '../../utils/allure';
import testData from '../../data/testData.json';

test.describe('My account', () => {
  // These change account data, so each gets a brand-new customer.
  test.describe('Own data', () => {
    test.use({ session: 'fresh-customer' });

    test('TC29 - Customer adds a product to favorites and removes it', async ({
      productsApi,
      productDetailsPage,
      favoritesPage,
    }) => {
      await labelTest({ feature: 'My account', story: 'Favorites', severity: Severity.NORMAL });
      const name = testData.products.hammer;

      await test.step('Add the product to favorites', async () => {
        await openProduct({ productsApi, productDetailsPage }, name);
        await productDetailsPage.addToFavoritesButton.click();
        await expect(productDetailsPage.toast.message(testData.messages.addedToFavorites)).toBeVisible();
      });

      await test.step('It is listed under favorites, and can be removed', async () => {
        await favoritesPage.goto();
        await expect(favoritesPage.heading).toHaveText('Favorites');
        await expect(favoritesPage.item(name)).toBeVisible();
        await favoritesPage.remove(name);
        await expect(favoritesPage.item(name)).toBeHidden();
        await expect(favoritesPage.emptyMessage).toBeVisible();
      });
    });

    test('TC30 - Profile changes are saved', async ({ page, accountPage, profilePage, customer }) => {
      await labelTest({ feature: 'My account', story: 'Profile', severity: Severity.CRITICAL });
      const changes = { firstName: 'Edited', phone: '0779998888' };

      await test.step('Open the profile from the account page', async () => {
        await accountPage.goto();
        await expect(accountPage.heading).toHaveText('My account');
        await accountPage.profileLink.click();
        await expect(page).toHaveURL(/\/account\/profile$/);
      });

      await test.step('Change the first name and phone', async () => {
        await profilePage.goto();
        await expect(profilePage.email).toHaveValue(customer.email);
        await profilePage.updateDetails(changes);
        await expect(profilePage.successMessage).toHaveText(testData.messages.profileUpdated);
      });

      await test.step('The changes are still there after a reload', async () => {
        await profilePage.goto();
        await expect(profilePage.firstName).toHaveValue(changes.firstName);
        await expect(profilePage.phone).toHaveValue(changes.phone);
        await expect(profilePage.nav.userMenu).toHaveText(`${changes.firstName} ${customer.last_name}`);
      });
    });
  });

  test('TC31 - A placed order shows in the invoices', async ({
    productsApi,
    productDetailsPage,
    cartPage,
    addressApi,
    invoicesPage,
    customer,
  }) => {
    await labelTest({ feature: 'My account', story: 'Invoices', severity: Severity.CRITICAL });
    const product = await addProductToCart({ productsApi, productDetailsPage }, testData.products.cheapPliers);
    await checkoutToPayment({ cartPage, addressApi }, customer);
    const invoiceNumber = await payAndPlaceOrder({ cartPage }, 'bank-transfer', {
      bank_name: 'Test Bank',
      account_name: 'Test Customer',
      account_number: '1234567890',
    });

    await invoicesPage.goto();

    await expect(invoicesPage.row(invoiceNumber)).toBeVisible();
    await expect(invoicesPage.row(invoiceNumber)).toContainText(`$${product.price.toFixed(2)}`);
  });
});
