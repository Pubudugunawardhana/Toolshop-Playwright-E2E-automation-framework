import { test, expect } from '../../fixtures/pageFixtures';
import { expectValid } from '../../api/ApiClient';
import { orderFor } from '../../api/InvoicesApi';
import { InvoiceCreatedSchema, InvoiceSchema, paginated } from '../../api/schemas';
import { labelTest, Severity } from '../../utils/allure';
import { newCustomer } from '../../utils/testUser';
import testData from '../../data/testData.json';

const InvoicePageSchema = paginated(InvoiceSchema);

/** Money is in dollars and cents; compare in cents so 0.1 + 0.2 never fails a total. */
const cents = (amount: number) => Math.round(amount * 100);

test.describe('Invoices API', { tag: '@api' }, () => {
  test('API15 - Placing an order returns an invoice that the customer can list and open', async ({
    usersApi,
    productsApi,
    cartsApi,
    addressApi,
    invoicesApi,
  }) => {
    await labelTest({ feature: 'Invoices API', story: 'Place order', severity: Severity.BLOCKER });
    const customer = newCustomer('api');
    const me = await usersApi.registerOrFail(customer);
    const token = await usersApi.token(customer.email, customer.password);
    const product = await productsApi.findByName(testData.products.pliers);
    const quantity = 3;
    const cart = await cartsApi.cartWith(product.id, quantity);
    const address = await addressApi.suggestionFor(customer.address);

    const invoice = await test.step(`Order ${quantity} × "${product.name}", cash on delivery`, async () => {
      const created = await expectValid(
        await invoicesApi.create(orderFor(cart.id, address), token),
        InvoiceCreatedSchema,
        201,
      );
      expect(created.user_id).toBe(me.id);
      expect(cents(created.total), 'total = price × quantity').toBe(cents(product.price) * quantity);
      expect(created).toMatchObject({ billing_city: address.city, billing_country: address.country });
      return created;
    });

    await test.step('The customer’s invoice list shows it', async () => {
      const page = await expectValid(await invoicesApi.list(token), InvoicePageSchema);
      expect(page.data.map((i) => i.invoice_number)).toEqual([invoice.invoice_number]);
    });

    await test.step('Opening it shows the order line and the payment method', async () => {
      const opened = await expectValid(await invoicesApi.byId(invoice.id, token), InvoiceSchema);
      expect(opened).toMatchObject({ invoice_number: invoice.invoice_number, total: invoice.total });
      expect(opened.payment.payment_method).toBe('cash-on-delivery');
      expect(opened.invoicelines).toHaveLength(1);
      expect(opened.invoicelines[0]).toMatchObject({ product_id: product.id, quantity, unit_price: product.price });
      const lineTotal = opened.invoicelines.reduce((sum, line) => sum + cents(line.unit_price) * line.quantity, 0);
      expect(cents(opened.total), 'total = sum of the lines').toBe(lineTotal);
    });
  });
});
