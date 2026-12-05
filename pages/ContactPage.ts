import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type ContactSubject = 'customer-service' | 'webmaster' | 'return' | 'payments' | 'warranty' | 'status-of-order';

export type ContactForm = {
  firstName: string;
  lastName: string;
  email: string;
  subject: ContactSubject | '';
  message: string;
};

export type ContactField = 'first-name' | 'last-name' | 'email' | 'subject' | 'message';

/** /contact — the contact form. When signed in, name and email are filled in from the account. */
export class ContactPage extends BasePage {
  protected readonly path = '/contact';

  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly subject: Locator;
  readonly message: Locator;
  readonly attachment: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.getByTestId('first-name');
    this.lastName = page.getByTestId('last-name');
    this.email = page.getByTestId('email');
    this.subject = page.getByTestId('subject');
    this.message = page.getByTestId('message');
    this.attachment = page.getByTestId('attachment');
    this.submitButton = page.getByTestId('contact-submit');
    this.successMessage = page.locator('.alert-success');
  }

  fieldError(name: ContactField): Locator {
    return this.page.getByTestId(`${name}-error`);
  }

  async send(form: ContactForm) {
    await this.firstName.fill(form.firstName);
    await this.lastName.fill(form.lastName);
    await this.email.fill(form.email);
    if (form.subject) await this.subject.selectOption(form.subject);
    await this.message.fill(form.message);
    await this.submitButton.click();
  }
}
