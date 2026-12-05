import type { Page } from '@playwright/test';
import { env } from './env';

/**
 * Runs `fill` (typing the house number) and waits for the postcode lookup it triggers.
 *
 * Why: once country, postcode and house number are set, the address forms call GET /postcode-lookup
 * (debounced) and overwrite street, city and state with whatever it returns. Typing those fields before the
 * answer lands means they get replaced a moment later. If no lookup fires within a few seconds, carry on.
 */
export async function waitForPostcodeLookup(page: Page, fill: () => Promise<void>) {
  const lookup = page
    .waitForResponse((r) => r.url().startsWith(`${env.apiURL}/postcode-lookup`), { timeout: 5_000 })
    .catch(() => null);
  await fill();
  await lookup;
}
