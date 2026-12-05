import type { Locator, Page } from '@playwright/test';

/**
 * The toast notifications in the top-right corner ("Product added to shopping cart." and the like).
 * Toasts stack and fade out after a few seconds, so look for a message, not for "the" toast.
 */
export class Toast {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.locator('#toast-container');
  }

  message(text: string | RegExp): Locator {
    return this.root.getByText(text).first();
  }
}
