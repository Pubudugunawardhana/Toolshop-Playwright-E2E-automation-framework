import { test, expect } from '../../fixtures/pageFixtures';
import type { ContactField, ContactForm } from '../../pages/ContactPage';
import { labelTest, Severity } from '../../utils/allure';
import { uniqueEmail } from '../../utils/testUser';
import testData from '../../data/testData.json';

test.use({ session: 'signed-out' });

const validMessage = (): ContactForm => ({
  ...(testData.contactMessage as Omit<ContactForm, 'email'>),
  email: uniqueEmail('contact'),
});

test.describe('Contact', () => {
  test('TC32 - Visitor sends a message', async ({ contactPage }) => {
    await labelTest({ feature: 'Contact', story: 'Send message', severity: Severity.CRITICAL });

    await contactPage.goto();
    await contactPage.send(validMessage());

    await expect(contactPage.successMessage).toHaveText(testData.messages.contactSent);
    await expect(contactPage.submitButton).toBeHidden();
  });

  for (const scenario of testData.contactErrorScenarios) {
    test(`TC33 - Contact form is refused with ${scenario.title}`, async ({ contactPage }) => {
      await labelTest({ feature: 'Contact', story: 'Validation', severity: Severity.NORMAL });

      await contactPage.goto();
      await contactPage.send({ ...validMessage(), ...(scenario.overrides as Partial<ContactForm>) });

      for (const [field, message] of Object.entries(scenario.errors)) {
        await expect(contactPage.fieldError(field as ContactField)).toHaveText(message);
      }
      await expect(contactPage.successMessage).toBeHidden();
    });
  }
});
